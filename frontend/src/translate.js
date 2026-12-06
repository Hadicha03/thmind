const cache = new Map();
const inFlight = new Map();

function protectCode(text) {
  const placeholders = [];
  const protectedText = String(text || "").replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const index = placeholders.length;
    placeholders.push(match);
    return `[[THM_CODE_${index}]]`;
  });
  return { protectedText, placeholders };
}

function restoreCode(text, placeholders) {
  return String(text || "").replace(/\[\[\s*THM_CODE_(\d+)\s*\]\]/gi, (_, index) => {
    return placeholders[Number(index)] ?? _;
  });
}

function splitLongText(text) {
  if (text.length <= 1800) return [text];
  const chunks = [];
  let chunk = "";
  for (const line of text.split("\n")) {
    if (chunk.length + line.length + 1 > 1800 && chunk) {
      chunks.push(chunk);
      chunk = line;
    } else {
      chunk = chunk ? `${chunk}\n${line}` : line;
    }
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

async function fetchTranslation(text, language) {
  const target = language === "zh" ? "zh-CN" : language;
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.searchParams.set("client", "gtx");
  url.searchParams.set("sl", "uz");
  url.searchParams.set("tl", target);
  url.searchParams.set("dt", "t");
  url.searchParams.set("q", text);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((segment) => segment?.[0] || "").join("")
      : "";
    if (!translated) throw new Error("Translation response was empty");
    return translated;
  } finally {
    clearTimeout(timer);
  }
}

export async function translateText(text, language) {
  const raw = String(text ?? "");
  if (!raw.trim() || language === "uz") return raw;

  const key = `${language}:${raw}`;
  if (cache.has(key)) return cache.get(key);
  if (inFlight.has(key)) return inFlight.get(key);

  const job = (async () => {
    try {
      const { protectedText, placeholders } = protectCode(raw);
      const chunks = await Promise.all(
        splitLongText(protectedText).map((chunk) => fetchTranslation(chunk, language))
      );
      const translated = restoreCode(chunks.join("\n"), placeholders);
      if (translated !== raw) cache.set(key, translated);
      return translated;
    } catch (error) {
      console.warn(`Tarjima amalga oshmadi (${language}): ${error.message}`);
      return raw;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, job);
  return job;
}

async function translateFields(value, fields, language) {
  const entries = await Promise.all(
    fields.map(async (field) => [
      field,
      value?.[field] == null ? value?.[field] : await translateText(value[field], language),
    ])
  );
  return { ...value, ...Object.fromEntries(entries) };
}

async function translateTask(task, language) {
  const translatedTask = await translateFields(task, ["title"], language);
  if (task.locked) return translatedTask;

  const [theory, instructions] = await Promise.all([
    translateText(task.theory, language),
    translateText(task.instructions, language),
  ]);
  let checker = task.checker;
  if (Array.isArray(checker?.questions)) {
    const questions = await Promise.all(
      checker.questions.map(async (item) => ({
        ...item,
        q: await translateText(item.q, language),
        options: await Promise.all((item.options || []).map((option) => translateText(option, language))),
      }))
    );
    checker = { ...checker, questions };
  }
  return { ...translatedTask, theory, instructions, checker };
}

export async function translateTrackData(data, language) {
  if (!data || language === "uz") return data;
  const [track, modules] = await Promise.all([
    translateFields(data.track, ["title", "summary", "description", "level"], language),
    Promise.all(
      (data.modules || []).map(async (module) => {
        const [translatedModule, tasks] = await Promise.all([
          translateFields(module, ["title", "summary"], language),
          Promise.all((module.tasks || []).map((task) => translateTask(task, language))),
        ]);
        return { ...translatedModule, tasks };
      })
    ),
  ]);
  return { ...data, track, modules };
}

export async function translateTrackList(tracks, language) {
  if (language === "uz") return tracks;
  return Promise.all(
    tracks.map((track) => translateFields(track, ["title", "summary", "description", "level"], language))
  );
}

export async function translateCheckResult(result, language) {
  if (!result || language === "uz") return result;
  const [explanation, aiAnalysis, aiWarning, testResults] = await Promise.all([
    translateText(result.explanation, language),
    translateText(result.ai_analysis, language),
    translateText(result.ai_warning, language),
    Promise.all(
      (result.test_results || []).map(async (test) => ({
        ...test,
        name: await translateText(test.name, language),
        message: await translateText(test.message, language),
      }))
    ),
  ]);
  return {
    ...result,
    explanation,
    ai_analysis: aiAnalysis,
    ai_warning: aiWarning,
    test_results: testResults,
  };
}

export async function translateAiResult(result, language) {
  if (!result || language === "uz") return result;
  return {
    ...result,
    ai_analysis: await translateText(result.ai_analysis, language),
  };
}

export async function translateCertificate(certificate, language) {
  if (!certificate || language === "uz") return certificate;
  return translateFields(certificate, ["track_title", "grade", "issuer"], language);
}
