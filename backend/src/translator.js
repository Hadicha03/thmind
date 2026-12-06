import crypto from "node:crypto";
import { db } from "./db.js";

export const SUPPORTED_LANGS = ["uz", "en", "ru", "ko", "zh", "tr", "es", "de", "fr"];

export const LANG_NAMES = {
  uz: "Uzbek",
  en: "English",
  ru: "Russian",
  ko: "Korean",
  zh: "Simplified Chinese",
  tr: "Turkish",
  es: "Spanish",
  de: "German",
  fr: "French",
};

const GOOGLE_TL_MAP = {
  uz: "uz",
  en: "en",
  ru: "ru",
  ko: "ko",
  zh: "zh-CN",
  tr: "tr",
  es: "es",
  de: "de",
  fr: "fr",
};

export function normalizeLang(lang) {
  const clean = String(lang || "uz").trim().toLowerCase().split("-")[0];
  return SUPPORTED_LANGS.includes(clean) ? clean : "uz";
}

export const TRACK_TRANSLATIONS = {
  frontend: {
    title: {
      uz: "Frontend dasturlash",
      en: "Frontend Development",
      ru: "Frontend-разработка",
      ko: "프론트엔드 개발",
      zh: "前端开发",
      tr: "Frontend Geliştirme",
      es: "Desarrollo Frontend",
      de: "Frontend-Entwicklung",
      fr: "Développement Frontend",
    },
    summary: {
      uz: "HTML, CSS va JavaScript — zamonaviy veb-saytlar yaratish asoslari.",
      en: "HTML, CSS, and JavaScript — fundamentals of building modern websites.",
      ru: "HTML, CSS и JavaScript — основы создания современных веб-сайтов.",
      ko: "HTML, CSS, JavaScript — 현대적인 웹사이트 제작 기초.",
      zh: "HTML、CSS 和 JavaScript — 构建现代网站的基础。",
      tr: "HTML, CSS ve JavaScript — modern web siteleri geliştirme temelleri.",
      es: "HTML, CSS y JavaScript — fundamentos para crear sitios web modernos.",
      de: "HTML, CSS und JavaScript — Grundlagen moderner Websites.",
      fr: "HTML, CSS et JavaScript — bases de création de sites web modernes.",
    },
    level: {
      uz: "Boshlang'ich",
      en: "Beginner",
      ru: "Начальный",
      ko: "초급",
      zh: "初级",
      tr: "Başlangıç",
      es: "Principiante",
      de: "Anfänger",
      fr: "Débutant",
    },
  },
  backend: {
    title: {
      uz: "Backend dasturlash",
      en: "Backend Development",
      ru: "Backend-разработка",
      ko: "백엔드 개발",
      zh: "后端开发",
      tr: "Backend Geliştirme",
      es: "Desarrollo Backend",
      de: "Backend-Entwicklung",
      fr: "Développement Backend",
    },
    summary: {
      uz: "Server mantig'i, validatsiya, API javoblari va ma'lumotlar bilan ishlash.",
      en: "Server logic, validation, API responses, and working with data.",
      ru: "Серверная логика, валидация, ответы API и работа с данными.",
      ko: "서버 로직, 유효성 검사, API 응답 및 데이터 처리.",
      zh: "服务器逻辑、数据验证、API 响应与数据处理。",
      tr: "Sunucu mantığı, doğrulama, API yanıtları ve veri işleme.",
      es: "Lógica del servidor, validación, respuestas API y manejo de datos.",
      de: "Serverlogik, Validierung, API-Antworten und Datenverarbeitung.",
      fr: "Logique serveur, validation, réponses API et gestion des données.",
    },
    level: {
      uz: "Boshlang'ich",
      en: "Beginner",
      ru: "Начальный",
      ko: "초급",
      zh: "初级",
      tr: "Başlangıç",
      es: "Principiante",
      de: "Anfänger",
      fr: "Débutant",
    },
  },
  savodxonlik: {
    title: {
      uz: "Kompyuter savodxonligi",
      en: "Computer Literacy",
      ru: "Компьютерная грамотность",
      ko: "컴퓨터 활용 능력",
      zh: "计算机基础",
      tr: "Bilgisayar Okuryazarlığı",
      es: "Alfabetización Informática",
      de: "Computerkenntnisse",
      fr: "Maîtrise de l'informatique",
    },
    summary: {
      uz: "Kompyuter, Windows, Word, Excel, Internet va PowerPoint — noldan amaliy ko'nikmagacha.",
      en: "Computer, Windows, Word, Excel, Internet & PowerPoint — from zero to practical skills.",
      ru: "Компьютер, Windows, Word, Excel, Интернет и PowerPoint — с нуля до практики.",
      ko: "컴퓨터, Windows, Word, Excel, 인터넷 및 PowerPoint — 기초부터 실무까지.",
      zh: "电脑、Windows、Word、Excel、互联网与 PowerPoint — 从零到实战。",
      tr: "Bilgisayar, Windows, Word, Excel, İnternet ve PowerPoint — sıfırdan pratiğe.",
      es: "Computadora, Windows, Word, Excel, Internet y PowerPoint — de cero a la práctica.",
      de: "Computer, Windows, Word, Excel, Internet & PowerPoint — von Grund auf.",
      fr: "Ordinateur, Windows, Word, Excel, Internet et PowerPoint — de zéro à la pratique.",
    },
    level: {
      uz: "Boshlang'ich",
      en: "Beginner",
      ru: "Начальный",
      ko: "초급",
      zh: "初级",
      tr: "Başlangıç",
      es: "Principiante",
      de: "Anfänger",
      fr: "Débutant",
    },
  },
};

export const CERT_GRADE_TRANSLATIONS = {
  uz: "A'lo (100%)",
  en: "Excellent (100%)",
  ru: "Отлично (100%)",
  ko: "최우수 (100%)",
  zh: "优秀 (100%)",
  tr: "Mükemmel (100%)",
  es: "Sobresaliente (100%)",
  de: "Ausgezeichnet (100%)",
  fr: "Excellent (100%)",
};

export const CERT_ISSUER_TRANSLATIONS = {
  uz: "THmind Online O'quv Markazi",
  en: "THmind Online Learning Center",
  ru: "Онлайн-учебный центр THmind",
  ko: "THmind 온라인 교육 센터",
  zh: "THmind 在线培训中心",
  tr: "THmind Çevrimiçi Eğitim Merkezi",
  es: "Centro de Formación Online THmind",
  de: "THmind Online-Bildungszentrum",
  fr: "Centre de Formation en Ligne THmind",
};

const memCache = new Map();
const inFlight = new Map();

function hashText(text) {
  return crypto.createHash("sha1").update(String(text)).digest("hex").slice(0, 16);
}

function getCached(lang, key) {
  const fullKey = `${lang}:${key}`;
  if (memCache.has(fullKey)) return memCache.get(fullKey);
  const stored = db.data?.translation_cache?.[lang]?.[key];
  if (stored) {
    memCache.set(fullKey, stored);
    return stored;
  }
  return null;
}

function setCached(lang, key, value) {
  const fullKey = `${lang}:${key}`;
  memCache.set(fullKey, value);
  if (!db.data.translation_cache) db.data.translation_cache = {};
  if (!db.data.translation_cache[lang]) db.data.translation_cache[lang] = {};
  db.data.translation_cache[lang][key] = value;
}

function protectCode(text) {
  const placeholders = [];
  const protectedText = String(text || "").replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const idx = placeholders.length;
    placeholders.push(match);
    return `[[THM_CODE_${idx}]]`;
  });
  return { protectedText, placeholders };
}

function restoreCode(text, placeholders) {
  return String(text || "").replace(/\[\[\s*THM_CODE_(\d+)\s*\]\]/gi, (_, idxStr) => {
    const idx = Number(idxStr);
    return placeholders[idx] ?? _;
  });
}

async function fetchGoogleTranslate(text, targetLang) {
  const tl = GOOGLE_TL_MAP[targetLang] || targetLang;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=uz&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const translated = Array.isArray(data?.[0]) ? data[0].map((seg) => seg?.[0] || "").join("") : "";
    if (!translated || translated.trim() === text.trim()) {
      throw new Error("Google Translate returned no translation");
    }
    return translated;
  } finally {
    clearTimeout(timer);
  }
}

function splitForMyMemory(text) {
  const maxBytes = 450;
  const chunks = [];
  let chunk = "";
  const flush = () => {
    if (chunk) chunks.push(chunk);
    chunk = "";
  };

  for (const token of String(text).match(/\s+|\S+/gu) || []) {
    if (Buffer.byteLength(chunk + token, "utf8") <= maxBytes) {
      chunk += token;
      continue;
    }
    flush();
    if (Buffer.byteLength(token, "utf8") <= maxBytes) {
      chunk = token;
      continue;
    }
    for (const char of Array.from(token)) {
      if (Buffer.byteLength(chunk + char, "utf8") > maxBytes) flush();
      chunk += char;
    }
  }
  flush();
  return chunks;
}

function decodeHtmlEntities(text) {
  return String(text)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-f]+);/gi, (match, hex) => {
      const codePoint = Number.parseInt(hex, 16);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    })
    .replace(/&#(\d+);/g, (match, decimal) => {
      const codePoint = Number(decimal);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    });
}

async function fetchMyMemoryTranslate(text, targetLang) {
  if (!text.trim()) return text;
  if (Buffer.byteLength(text, "utf8") > 500) {
    throw new Error("MyMemory request exceeds its 500-byte limit");
  }

  const target = targetLang === "zh" ? "zh-CN" : targetLang;
  const url = new URL("https://api.mymemory.translated.net/get");
  url.searchParams.set("q", text);
  url.searchParams.set("langpair", `uz|${target}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const translated = decodeHtmlEntities(data?.responseData?.translatedText || "");
    if (Number(data?.responseStatus) !== 200 || !translated || translated.trim() === text.trim()) {
      throw new Error(`MyMemory response status ${data?.responseStatus ?? "unknown"}`);
    }
    const leading = text.match(/^\s*/u)?.[0] || "";
    const trailing = text.match(/\s*$/u)?.[0] || "";
    return `${leading}${translated.trim()}${trailing}`;
  } finally {
    clearTimeout(timer);
  }
}

async function translateChunk(text, targetLang) {
  try {
    return { text: await fetchGoogleTranslate(text, targetLang), translated: true };
  } catch (googleError) {
    try {
      const chunks = splitForMyMemory(text);
      const translated = [];
      for (const chunk of chunks) {
        translated.push(await fetchMyMemoryTranslate(chunk, targetLang));
      }
      return { text: translated.join(""), translated: true };
    } catch (fallbackError) {
      console.warn(
        `Tarjima amalga oshmadi (${targetLang}); Google: ${googleError.message}; MyMemory: ${fallbackError.message}`
      );
      return { text, translated: false };
    }
  }
}

export async function translateText(text, targetLang) {
  const lang = normalizeLang(targetLang);
  const raw = String(text ?? "");
  if (!raw.trim() || lang === "uz") return raw;

  const key = hashText(raw);
  const cached = getCached(lang, key);
  if (cached && cached !== raw) return cached;

  const inflightKey = `${lang}:${key}`;
  if (inFlight.has(inflightKey)) {
    return inFlight.get(inflightKey);
  }

  const job = (async () => {
    try {
      const { protectedText, placeholders } = protectCode(raw);
      // Split very long markdown into chunks under ~1800 chars by lines
      const chunks = [];
      if (protectedText.length <= 1800) {
        chunks.push(protectedText);
      } else {
        const lines = protectedText.split("\n");
        let buf = "";
        for (const line of lines) {
          if (buf.length + line.length + 1 > 1800 && buf.length > 0) {
            chunks.push(buf);
            buf = line;
          } else {
            buf = buf ? `${buf}\n${line}` : line;
          }
        }
        if (buf) chunks.push(buf);
      }

      const translatedChunks = await Promise.all(chunks.map((chunk) => translateChunk(chunk, lang)));
      const joined = translatedChunks.map((chunk) => chunk.text).join("\n");
      const finalText = restoreCode(joined, placeholders);
      if (finalText !== raw && translatedChunks.every((chunk) => chunk.translated)) {
        setCached(lang, key, finalText);
      }
      return finalText;
    } catch (error) {
      console.warn(`Tarjima matni qayta ishlanmadi (${lang}): ${error.message}`);
      return raw;
    } finally {
      inFlight.delete(inflightKey);
    }
  })();

  inFlight.set(inflightKey, job);
  return job;
}

export async function translateTrackMeta(track, targetLang) {
  const lang = normalizeLang(targetLang);
  if (!track || lang === "uz") return track;
  const preset = TRACK_TRANSLATIONS[track.slug];
  if (preset) {
    return {
      ...track,
      title: preset.title[lang] || track.title,
      summary: preset.summary[lang] || track.summary,
      level: preset.level[lang] || track.level,
      description: await translateText(track.description, lang),
    };
  }
  const [title, summary, description, level] = await Promise.all([
    translateText(track.title, lang),
    translateText(track.summary, lang),
    translateText(track.description, lang),
    translateText(track.level, lang),
  ]);
  return { ...track, title, summary, description, level };
}

export async function translateModuleMeta(mod, targetLang) {
  const lang = normalizeLang(targetLang);
  if (!mod || lang === "uz") return mod;
  const [title, summary] = await Promise.all([
    translateText(mod.title, lang),
    translateText(mod.summary, lang),
  ]);
  return { ...mod, title, summary };
}

export async function translateTask(task, targetLang, { titleOnly = false } = {}) {
  const lang = normalizeLang(targetLang);
  if (!task || lang === "uz") return task;

  const title = await translateText(task.title, lang);
  if (titleOnly || task.locked) {
    return { ...task, title };
  }

  const [theory, instructions, translatedQuestions] = await Promise.all([
    translateText(task.theory, lang),
    translateText(task.instructions, lang),
    task.language === "quiz" && Array.isArray(task.checker?.questions)
      ? Promise.all(
          task.checker.questions.map(async (item) => {
            const [q, ...opts] = await Promise.all([
              translateText(item.q, lang),
              ...(item.options || []).map((opt) => translateText(opt, lang)),
            ]);
            return { ...item, q, options: opts };
          })
        )
      : Promise.resolve(null),
  ]);

  const next = { ...task, title, theory, instructions };
  if (translatedQuestions) {
    next.checker = { ...task.checker, questions: translatedQuestions };
  }
  return next;
}

export async function translateCertificate(cert, targetLang) {
  const lang = normalizeLang(targetLang);
  if (!cert || lang === "uz") return cert;
  const trackPreset = TRACK_TRANSLATIONS[cert.track_slug];
  return {
    ...cert,
    track_title: trackPreset?.title[lang] || (await translateText(cert.track_title, lang)),
    grade: CERT_GRADE_TRANSLATIONS[lang] || cert.grade,
    issuer: CERT_ISSUER_TRANSLATIONS[lang] || cert.issuer,
  };
}
