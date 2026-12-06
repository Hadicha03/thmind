import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";
import { runChecks, validateSpec } from "./checker.js";
import { analyzeCodeWithAi } from "./ai.js";
import {
  normalizeLang,
  translateCertificate,
  translateModuleMeta,
  translateTask,
  translateText,
  translateTrackMeta,
} from "./translator.js";

const app = express();
const PORT = process.env.PORT || 4000;
const isProduction = process.env.NODE_ENV === "production";
const HOST = process.env.HOST || (isProduction || process.env.RENDER ? "0.0.0.0" : "127.0.0.1");

if (isProduction && !process.env.JWT_SECRET) {
  console.warn("⚠️ JWT_SECRET env o'zgaruvchisi kiritilmagan — bazada saqlangan maxfiy kalit ishlatiladi. Render Environment'da JWT_SECRET belgilash tavsiya etiladi.");
}
if (isProduction && !process.env.ADMIN_PASSWORD) {
  console.warn("⚠️ ADMIN_PASSWORD env o'zgaruvchisi topilmadi — standart parol ishlatiladi. Render Environment'da ADMIN_PASSWORD belgilang.");
}

const frontendDist = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../frontend/dist"
);

function signStudentToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role || "student" },
    db.getJwtSecret(),
    { expiresIn: "365d" }
  );
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    const payload = jwt.verify(token, db.getJwtSecret());
    const user = db.findUserById(payload.id);
    if (!user) return null;
    const { password_hash: _, ...safeUser } = user;
    return safeUser;
  } catch {
    return null;
  }
}

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (!req.path.startsWith("/api/health")) {
      const ms = Date.now() - start;
      console.log(`[${req.method}] ${req.path} -> ${res.statusCode} (${ms}ms)`);
    }
  });
  next();
});

// Admin authorization middleware
function requireAdmin(req, res, next) {
  const adminPassHeader = req.headers["x-admin-password"];
  const authHeader = req.headers.authorization;
  const currentSettings = db.getFullSettings();
  const validPassword = process.env.ADMIN_PASSWORD || currentSettings.admin_password || "admin";

  let provided = adminPassHeader;
  if (!provided && authHeader && authHeader.startsWith("Bearer ")) {
    provided = authHeader.slice(7).trim();
  }

  if (provided === validPassword) {
    return next();
  }

  return res.status(401).json({ error: "Admin ruxsati talab qilinadi. Parol noto'g'ri." });
}

// ==========================================
// PUBLIC & STUDENT API
// ==========================================

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, status: "ready", timestamp: new Date().toISOString() });
});

// ==========================================
// STUDENT AUTH API
// ==========================================

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, guestUserId } = req.body || {};
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  if (cleanName.length < 2) {
    return res.status(400).json({ error: "Iltimos, kamida 2 ta harfdan iborat to'liq ism-familiya kiriting." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: "Iltimos, to'g'ri email manzilini kiriting (masalan: ism@gmail.com)." });
  }
  if (cleanPassword.length < 4) {
    return res.status(400).json({ error: "Parol kamida 4 ta belgidan iborat bo'lishi kerak." });
  }

  const result = db.registerUser({ name: cleanName, email: cleanEmail, password: cleanPassword });
  if (result.error) {
    return res.status(409).json({ error: result.error });
  }

  if (guestUserId) {
    db.migrateGuestProgress(String(guestUserId).trim(), result.user.id);
  }

  const token = signStudentToken(result.user);
  res.status(201).json({ user: result.user, token });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  if (!cleanEmail || !cleanPassword) {
    return res.status(400).json({ error: "Email va parolni kiriting." });
  }

  const result = db.authenticateUser(cleanEmail, cleanPassword);
  if (result.error) {
    return res.status(401).json({ error: result.error });
  }

  const token = signStudentToken(result.user);
  res.json({ user: result.user, token });
});

app.get("/api/auth/me", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: "Sessiya topilmadi yoki muddati tugagan." });
  }
  res.json({ user });
});

app.put("/api/auth/profile", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: "Avval tizimga kiring." });
  }
  const { name, last_track_slug } = req.body || {};
  const updated = db.updateUserProfile(user.id, { name, last_track_slug });
  if (!updated) {
    return res.status(404).json({ error: "Foydalanuvchi topilmadi." });
  }
  res.json({ user: updated });
});

// List tracks
app.get("/api/tracks", async (req, res) => {
  const lang = normalizeLang(req.query.lang);
  const tracks = db.getTracks();
  const allTasks = db.getAllTasks(false);

  const enriched = await Promise.all(
    tracks.map(async (t) => {
      const trackTasks = allTasks.filter((task) => task.track_slug === t.slug);
      const totalPoints = trackTasks.reduce((acc, cur) => acc + (cur.points || 10), 0);
      const localized = await translateTrackMeta(t, lang);
      return {
        ...localized,
        tasks_count: trackTasks.length,
        total_points: totalPoints,
      };
    })
  );

  res.json(enriched);
});

// Get track detail with modules and tasks
app.get("/api/tracks/:slug", async (req, res) => {
  const { slug } = req.params;
  const userId = String(req.query.userId || "").trim();
  const lang = normalizeLang(req.query.lang);
  const track = db.getTrackBySlug(slug);
  if (!track) {
    return res.status(404).json({ error: await translateText("Bunday yo'nalish topilmadi", lang) });
  }

  const modules = db.getModulesByTrackSlug(slug);
  const tasks = db.getTasksByTrackSlug(slug, false);
  const accessMap = db.getTaskAccessForTrack(userId, slug);
  const localizedTrack = await translateTrackMeta(track, lang);

  const modulesWithTasks = await Promise.all(
    modules.map(async (m) => {
      const localizedMod = await translateModuleMeta(m, lang);
      const modTasks = await Promise.all(
        tasks
          .filter((t) => t.module_id === m.id)
          .map(async (t) => {
            const access = accessMap.get(t.id) || { unlocked: false, isPassed: false };
            if (!access.unlocked) {
              const lockedTask = {
                id: t.id,
                module_id: t.module_id,
                track_id: t.track_id,
                track_slug: t.track_slug,
                title: t.title,
                language: t.language,
                points: t.points,
                sort_order: t.sort_order,
                locked: true,
                is_passed: access.isPassed,
              };
              return translateTask(lockedTask, lang, { titleOnly: true });
            }
            return translateTask(
              {
                ...t,
                locked: false,
                is_passed: access.isPassed,
              },
              lang
            );
          })
      );
      return {
        ...localizedMod,
        tasks: modTasks,
      };
    })
  );

  if (lang !== "uz") {
    db.save();
  }

  res.json({
    track: localizedTrack,
    modules: modulesWithTasks,
    total_tasks: tasks.length,
    total_points: tasks.reduce((sum, t) => sum + (t.points || 10), 0),
  });
});

// Get single task
app.get("/api/tasks/:id", async (req, res) => {
  const lang = normalizeLang(req.query.lang);
  const task = db.getTaskById(req.params.id, false);
  if (!task) {
    return res.status(404).json({ error: await translateText("Topshiriq topilmadi", lang) });
  }
  const userId = String(req.query.userId || "").trim();
  const access = db.getTaskAccess(userId, task.id);
  if (!access.unlocked) {
    return res.status(403).json({
      error: await translateText("Avval oldingi mavzu va testni muvaffaqiyatli yakunlang!", lang),
      locked: true,
    });
  }
  const localizedTask = await translateTask({ ...task, locked: false, is_passed: access.isPassed }, lang);
  res.json(localizedTask);
});

// Submit code for checking and AI review
app.post("/api/tasks/:id/check", async (req, res) => {
  try {
    const { id } = req.params;
    const { code, userId = "student-1", userName = "O'quvchi", lang: rawLang = "uz" } = req.body;
    const lang = normalizeLang(rawLang);

    const task = db.getTaskById(id, true);
    if (!task) {
      return res.status(404).json({ error: await translateText("Topshiriq topilmadi", lang) });
    }

    const access = db.getTaskAccess(String(userId || "").trim(), task.id);
    if (!access.unlocked) {
      return res.status(403).json({
        error: await translateText(
          "Avval oldingi mavzu va testni muvaffaqiyatli yakunlang! Keyingi mavzu va test hali ochilmagan.",
          lang
        ),
        locked: true,
      });
    }

    if (typeof code !== "string") {
      return res.status(400).json({ error: await translateText("Kod matni talab qilinadi", lang) });
    }

    // 1. Run automated unit tests
    const testResult = runChecks(task.language, code, task.checker);

    // 2. Run AI Tutor analysis in selected language
    const localizedTask = lang === "uz" ? task : await translateTask(task, lang);
    const aiResult = await analyzeCodeWithAi({
      language: task.language,
      code,
      task: localizedTask,
      testResult,
      lang,
    });

    const [localizedTests, localizedExplanation] =
      lang === "uz"
        ? [testResult.tests, testResult.explanation]
        : await Promise.all([
            Promise.all(
              (testResult.tests || []).map(async (t) => ({
                ...t,
                name: await translateText(t.name, lang),
                message: await translateText(t.message, lang),
              }))
            ),
            translateText(testResult.explanation, lang),
          ]);

    if (lang !== "uz") {
      db.save();
    }

    // 3. Save submission
    const submission = db.addSubmission({
      user_id: userId,
      user_name: userName,
      task_id: task.id,
      track_slug: task.track_slug,
      code,
      passed: testResult.passed,
      test_results: localizedTests,
      ai_feedback: aiResult.analysis,
    });

    // 4. Check user overall track progress
    const userProgress = db.getUserProgress(userId, task.track_slug);
    const trackProgress = userProgress.progress_by_track[task.track_slug];
    const courseCompleted = Boolean(trackProgress?.is_completed);

    res.json({
      passed: testResult.passed,
      test_results: localizedTests,
      explanation: localizedExplanation,
      ai_analysis: aiResult.analysis,
      ai_source: aiResult.source,
      ai_warning: aiResult.warning || null,
      points_earned: testResult.passed ? task.points : 0,
      score: testResult.score || null,
      course_completed: courseCompleted,
      track_progress: trackProgress,
      submission_id: submission.id,
    });
  } catch (err) {
    console.error("Tekshirishda xatolik:", err);
    res.status(500).json({ error: "Tekshiruv tizimida xatolik yuz berdi: " + err.message });
  }
});

// Ask AI for help / hints
app.post("/api/tasks/:id/ai-help", async (req, res) => {
  try {
    const { id } = req.params;
    const { code, question = "", userId = "", lang: rawLang = "uz" } = req.body;
    const lang = normalizeLang(rawLang);

    const task = db.getTaskById(id, false);
    if (!task) {
      return res.status(404).json({ error: await translateText("Topshiriq topilmadi", lang) });
    }

    const access = db.getTaskAccess(String(userId || "").trim(), task.id);
    if (!access.unlocked) {
      return res.status(403).json({
        error: await translateText("Avval oldingi mavzu va testni muvaffaqiyatli yakunlang!", lang),
        locked: true,
      });
    }

    const testResult = runChecks(task.language, code || task.starter_code, task.checker);
    const localizedTask = lang === "uz" ? task : await translateTask(task, lang);
    const aiResult = await analyzeCodeWithAi({
      language: task.language,
      code: code || task.starter_code,
      task: localizedTask,
      testResult,
      studentQuestion: question,
      lang,
    });

    res.json({
      ai_analysis: aiResult.analysis,
      ai_source: aiResult.source,
    });
  } catch (err) {
    console.error("AI yordam xatosi:", err);
    res.status(500).json({ error: "AI javob berishda xatolik: " + err.message });
  }
});

// Get user progress
app.get("/api/progress/:userId", (req, res) => {
  const { userId } = req.params;
  const progress = db.getUserProgress(userId);
  res.json(progress);
});

// Reset user progress
app.post("/api/progress/reset", (req, res) => {
  const authUser = getAuthenticatedUser(req);
  const targetUserId = authUser?.id || String(req.body?.userId || "").trim();
  if (!targetUserId) {
    return res.status(400).json({ error: "userId talab qilinadi" });
  }
  db.resetUserProgress(targetUserId);
  res.json({ success: true });
});

// Claim certificate
app.post("/api/certificates/claim", async (req, res) => {
  const { userId, userName, trackSlug, lang: rawLang = "uz" } = req.body;
  const lang = normalizeLang(rawLang);
  if (!userId || !trackSlug) {
    return res.status(400).json({ error: await translateText("userId va trackSlug talab qilinadi", lang) });
  }

  const result = db.issueCertificate({
    userId,
    userName: (userName || "").trim() || "O'quvchi",
    trackSlug,
  });

  if (result.error) {
    return res.status(400).json({ error: await translateText(result.error, lang) });
  }

  res.json({
    ...result,
    certificate: await translateCertificate(result.certificate, lang),
  });
});

// Verify certificate by ID
app.get("/api/certificates/:id", async (req, res) => {
  const lang = normalizeLang(req.query.lang);
  const cert = db.getCertificateById(req.params.id);
  if (!cert) {
    return res.status(404).json({ error: await translateText("Sertifikat topilmadi yoki haqiqiy emas.", lang) });
  }
  res.json(await translateCertificate(cert, lang));
});

// List certificates
app.get("/api/certificates", async (req, res) => {
  const { userId } = req.query;
  const lang = normalizeLang(req.query.lang);
  const list = db.getCertificates(userId || null);
  const localizedList = await Promise.all(list.map((c) => translateCertificate(c, lang)));
  res.json(localizedList);
});

// ==========================================
// ADMIN API
// ==========================================

// Admin login
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  const currentSettings = db.getFullSettings();
  const validPassword = process.env.ADMIN_PASSWORD || currentSettings.admin_password || "admin";

  if (password === validPassword) {
    return res.json({
      success: true,
      message: "Admin tizimiga xush kelibsiz",
      token: validPassword,
    });
  }

  return res.status(401).json({ error: "Parol noto'g'ri. Qaytadan urinib ko'ring." });
});

// Admin stats
app.get("/api/admin/stats", requireAdmin, (req, res) => {
  const tasks = db.getAllTasks(true);
  const submissions = db.getSubmissions(500);
  const certificates = db.getCertificates();
  const tracks = db.getTracks();

  const totalSubs = submissions.length;
  const passedSubs = submissions.filter((s) => s.passed).length;
  const uniqueStudents = new Set(submissions.map((s) => s.user_id)).size;

  res.json({
    total_tracks: tracks.length,
    total_tasks: tasks.length,
    frontend_tasks: tasks.filter((t) => t.track_slug === "frontend").length,
    backend_tasks: tasks.filter((t) => t.track_slug === "backend").length,
    savodxonlik_tasks: tasks.filter((t) => t.track_slug === "savodxonlik").length,
    total_submissions: totalSubs,
    passed_submissions: passedSubs,
    failed_submissions: totalSubs - passedSubs,
    success_rate: totalSubs > 0 ? Math.round((passedSubs / totalSubs) * 100) : 0,
    total_certificates: certificates.length,
    unique_students: uniqueStudents || 1,
  });
});

// Admin: all tasks with full test details
app.get("/api/admin/tasks", requireAdmin, (req, res) => {
  const tasks = db.getAllTasks(true);
  res.json(tasks);
});

// Admin: create task
app.post("/api/admin/tasks", requireAdmin, (req, res) => {
  try {
    const { title, track_slug, module_id, language, points, starter_code, solution_code, instructions, checker } = req.body;
    if (!title || !track_slug || !language) {
      return res.status(400).json({ error: "Sarlavha, yo'nalish va til majburiy" });
    }

    if (checker) {
      const err = validateSpec(language, checker);
      if (err) return res.status(400).json({ error: `Checker xatosi: ${err}` });
    }

    const created = db.createTask(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: update task
app.put("/api/admin/tasks/:id", requireAdmin, (req, res) => {
  try {
    const { language, checker } = req.body;
    if (language && checker) {
      const err = validateSpec(language, checker);
      if (err) return res.status(400).json({ error: `Checker xatosi: ${err}` });
    }

    const updated = db.updateTask(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Topshiriq topilmadi" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete task
app.delete("/api/admin/tasks/:id", requireAdmin, (req, res) => {
  const ok = db.deleteTask(req.params.id);
  if (!ok) return res.status(404).json({ error: "Topshiriq topilmadi" });
  res.json({ success: true, message: "Topshiriq muvaffaqiyatli o'chirildi" });
});

// Admin: get recent submissions
app.get("/api/admin/submissions", requireAdmin, (req, res) => {
  const { track } = req.query;
  const submissions = db.getSubmissions(200, track || null);
  res.json(submissions);
});

// Admin: get all certificates
app.get("/api/admin/certificates", requireAdmin, (req, res) => {
  const list = db.getCertificates();
  res.json(list);
});

// Admin: get settings
app.get("/api/admin/settings", requireAdmin, (req, res) => {
  const settings = db.getFullSettings();
  res.json({
    gemini_api_key: settings.gemini_api_key ? "••••••••" + settings.gemini_api_key.slice(-4) : "",
    has_api_key: Boolean(settings.gemini_api_key),
    gemini_model: settings.gemini_model || "gemini-1.5-flash",
    use_real_ai: Boolean(settings.use_real_ai),
    system_prompt: settings.system_prompt,
  });
});

// Admin: update settings
app.put("/api/admin/settings", requireAdmin, (req, res) => {
  const { gemini_api_key, gemini_model, use_real_ai, system_prompt, new_admin_password } = req.body;
  const toUpdate = {};

  if (typeof gemini_api_key === "string" && gemini_api_key && !gemini_api_key.startsWith("••••")) {
    toUpdate.gemini_api_key = gemini_api_key.trim();
  } else if (gemini_api_key === "") {
    toUpdate.gemini_api_key = "";
  }

  if (gemini_model) toUpdate.gemini_model = gemini_model;
  if (typeof use_real_ai === "boolean") toUpdate.use_real_ai = use_real_ai;
  if (typeof system_prompt === "string") toUpdate.system_prompt = system_prompt;
  if (new_admin_password && new_admin_password.trim().length >= 3) {
    toUpdate.admin_password = new_admin_password.trim();
  }

  const updated = db.updateSettings(toUpdate);
  res.json({ success: true, settings: updated });
});

// Admin: reset to seed defaults
app.post("/api/admin/reset", requireAdmin, (req, res) => {
  db.reset();
  res.json({ success: true, message: "Ma'lumotlar bazasi standart holatga qaytarildi" });
});

if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API endpoint topilmadi." });
    }
    res.sendFile(path.join(frontendDist, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

process.on("uncaughtException", (err) => {
  console.error("⚠️ [Kutilmagan xatolik (uncaughtException)]:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("⚠️ [Kutilmagan rad etish (unhandledRejection)]:", reason);
});

async function startServer() {
  const storageInfo = await db.init();
  if (isProduction && storageInfo.storage !== "postgres" && !process.env.DATA_DIR && !process.env.DB_PATH) {
    console.warn("⚠️ Diqqat: DATABASE_URL sozlanmagan. Render free rejimda server uxlaganda db.json tozalanishi mumkin!");
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`🚀 TH Mind serveri ishga tushdi: http://${HOST}:${PORT} (${storageInfo.storage})`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`❌ Port ${PORT} allaqachon band qilingan!`);
    } else {
      console.error("❌ Server xatoligi:", err);
    }
  });
}

startServer();
