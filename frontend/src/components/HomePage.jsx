import React, { useEffect, useState } from "react";
import { getTrackTheme } from "../trackTheme.js";
import LanguageSelector from "./LanguageSelector.jsx";
import { translateTrackList } from "../translate.js";

const FEATURES = [
  { icon: "📖", title: "O'zbek tilida darsliklar", text: "Har bir mavzu sodda tilda, misollar va kod namunalari bilan tushuntiriladi." },
  { icon: "💻", title: "Brauzerda amaliyot", text: "Hech narsa o'rnatmasdan kod yozasiz, test yechasiz va natijani shu zahoti ko'rasiz." },
  { icon: "🔒", title: "Ketma-ket o'zlashtirish", text: "Har bir mavzu va test muvaffaqiyatli yechilgandan so'ng keyingi mavzu avtomatik ochiladi." },
  { icon: "🤖", title: "AI Ustoz", text: "Kodingizni tahlil qiladi, xatoni tushuntiradi va savollaringizga javob beradi." },
  { icon: "📊", title: "Doimiy progress", text: "Bir marta kirganingizda natijalaringiz saqlanadi, kelgan joyingizdan davom etasiz." },
  { icon: "🎓", title: "Rasmiy PDF Sertifikat", text: "Har bir yo'nalish uchun alohida dizayndagi sertifikatni PDF qilib yuklab olasiz." },
];

const STEPS = [
  { title: "Kursni tanlang", text: "Frontend, Backend yoki Kompyuter savodxonligidan birini tanlang." },
  { title: "Bir marta kiring", text: "Kirish yoki ro'yxatdan o'tish tugmasini bosib hisob oching." },
  { title: "O'qing va yeching", text: "Darslikni o'qing, topshiriq yoki testni bajarib keyingi mavzuga o'ting." },
  { title: "Sertifikatni yuklang", text: "Kurs yakunida o'z yo'nalishingiz sertifikatini PDF qilib yuklab oling." },
];

export default function HomePage({
  theme,
  onToggleTheme,
  authUser,
  userName,
  userPoints,
  progressByTrack = {},
  currentTrackSlug,
  language,
  onLanguageChange,
  onStartLearning,
  onOpenAuth,
  onOpenVerify,
  onOpenProfile,
  onOpenAdmin,
}) {
  const [tracks, setTracks] = useState([]);

  useEffect(() => {
    fetch("/api/tracks?lang=uz")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => translateTrackList(Array.isArray(data) ? data : [], language))
      .then(setTracks)
      .catch(() => setTracks([]));
  }, [language]);

  const totalLessons = tracks.reduce((sum, t) => sum + (t.tasks_count || 0), 0);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="landing">
      {/* Top Navbar */}
      <header className="app-header landing-nav">
        <div
          className="brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Bosh sahifa"
        >
          <div className="brand-logo-badge">TH</div>
          <div className="brand-text">
            <div className="brand-title">
              <span className="red">TH</span>
              <span className="blue">Mind</span>
            </div>
            <div className="brand-subtitle">Online O'quv Markazi</div>
          </div>
        </div>

        <nav className="landing-links">
          <button type="button" onClick={() => scrollTo("kurslar")}>Kurslar</button>
          <button type="button" onClick={() => scrollTo("imkoniyatlar")}>Imkoniyatlar</button>
          <button type="button" onClick={() => scrollTo("qanday")}>Qanday ishlaydi</button>
          <button type="button" onClick={() => scrollTo("aloqa")}>Bog'lanish</button>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <LanguageSelector language={language} onChange={onLanguageChange} />
          <button
            className="btn btn-ghost"
            onClick={onOpenVerify}
            title="Sertifikat haqiqiyligini tekshirish"
            style={{ fontSize: "13px", padding: "6px 10px" }}
          >
            <span>🔍</span>
            <span className="hide-sm">Tekshiruv</span>
          </button>

          <button
            className="btn btn-ghost"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Kunduzgi rejim" : "Tungi rejim"}
            style={{ padding: "6px 10px", fontSize: "16px" }}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {authUser ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={onOpenProfile}
                style={{ fontSize: "13px", padding: "6px 12px" }}
              >
                <span>🟢</span>
                <span>{userName}</span>
                <span style={{ color: "var(--blue-500)", fontWeight: "700" }}>{userPoints} ball</span>
              </button>
              <button
                className="btn btn-primary glow-red-blue"
                onClick={() => onStartLearning(currentTrackSlug)}
                style={{ fontSize: "13px", padding: "7px 14px" }}
              >
                <span>🚀</span>
                <span>Darsni davom ettirish</span>
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-secondary"
                onClick={() => onOpenAuth("login")}
                style={{ fontSize: "13px", padding: "7px 14px" }}
              >
                <span>🔑</span>
                <span>Kirish</span>
              </button>
              <button
                className="btn btn-primary glow-red-blue"
                onClick={() => onOpenAuth("register")}
                style={{ fontSize: "13px", padding: "7px 14px" }}
              >
                <span>✨</span>
                <span>Ro'yxatdan o'tish</span>
              </button>
            </>
          )}

          <button
            className="btn btn-ghost"
            onClick={onOpenAdmin}
            title="Admin paneli"
            style={{ fontSize: "13px", padding: "6px 10px" }}
          >
            <span>🛡️</span>
            <span className="hide-sm">Admin</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-text">
          <span className="hero-badge">🇺🇿 O'zbek tilidagi amaliy ta'lim platformasi</span>
          <h1>
            Dasturlash va kompyuter savodxonligini <span className="grad">amalda</span> o'rganing
          </h1>
          <p>
            THMind — darslik, amaliy topshiriq, avtomatik test tekshiruvi, AI ustoz va rasmiy PDF sertifikatlar bitta
            joyda. Istalgan kursni tanlang va o'z tezligingizda o'rganing.
          </p>
          <div className="hero-actions">
            <button
              className="btn btn-primary glow-red-blue"
              style={{ padding: "12px 22px", fontSize: "15px" }}
              onClick={() => onStartLearning(currentTrackSlug || "frontend")}
            >
              {authUser ? "🚀 O'qishni davom ettirish →" : "🚀 Kursni o'qishni boshlash →"}
            </button>
            <button
              className="btn btn-secondary"
              style={{ padding: "12px 20px", fontSize: "15px" }}
              onClick={() => scrollTo("kurslar")}
            >
              📚 Kurslarni ko'rish
            </button>
          </div>

          <div className="hero-stats">
            <div><strong>{tracks.length || 3}</strong><span>yo'nalish</span></div>
            <div><strong>{totalLessons || 42}</strong><span>dars va test</span></div>
            <div><strong>24/7</strong><span>AI ustoz</span></div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="mock-window">
            <div className="mock-bar">
              <span className="dot r" /><span className="dot y" /><span className="dot g" />
              <span className="mock-title">index.html — THMind</span>
            </div>
            <pre className="mock-code">{`<h1>Salom, THMind!</h1>
<p>Men dasturlashni amalda
   o'rganyapman 🚀</p>`}</pre>
            <div className="mock-result ok">✅ Barcha tekshiruvlar to'g'ri bajarildi! (+10 ball)</div>
            <div className="mock-ai">
              🤖 <strong>AI Ustoz:</strong> Ajoyib! Keyingi mavzu ochildi — davom etamiz.
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="landing-section" id="biz">
        <div className="about-card">
          <h2>Biz kimmiz?</h2>
          <p>
            <strong>THMind Online O'quv Markazi</strong> — boshlang'ich va amaliyotchi o'quvchilar uchun yaratilgan
            zamonaviy o'zbek tilidagi ta'lim platformasi. Har bir mavzuda avval tushunarli darslik beriladi, so'ng
            amaliy kod topshirig'i yoki test orqali bilim tekshiriladi va kurs yakunida rasmiy PDF sertifikat taqdim
            etiladi.
          </p>
        </div>
      </section>

      {/* Courses */}
      <section className="landing-section" id="kurslar">
        <div className="section-head">
          <h2>Kurslarimiz</h2>
          <p>O'zingizga mos yo'nalishni tanlang va o'qishni boshlang</p>
        </div>
        <div className="course-grid">
          {tracks.map((track) => {
            const t = getTrackTheme(track.slug);
            const prog = progressByTrack[track.slug];
            return (
              <div key={track.slug} className={`course-card course-${t.slug}`}>
                <div className="course-card-top">
                  <span className="course-icon" style={{ background: t.light, color: t.color }}>
                    {t.icon}
                  </span>
                  <span className="course-level">{track.level || "Boshlang'ich"}</span>
                </div>
                <div className="course-title">{track.title}</div>
                <div className="course-summary">{track.summary}</div>
                <div className="course-meta">
                  <span>📚 {track.tasks_count} dars</span>
                  <span>⭐ {track.total_points} ball</span>
                  {authUser && prog && (
                    <span style={{ color: "var(--badge-green)", fontWeight: "700" }}>
                      ✅ {prog.percentage}%
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%", justifyContent: "center", marginTop: "6px" }}
                  onClick={() => onStartLearning(track.slug)}
                >
                  {authUser && prog?.completed_tasks > 0
                    ? "Davom ettirish →"
                    : "Kursni o'qishni boshlash →"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="landing-section" id="imkoniyatlar">
        <div className="section-head">
          <h2>Platforma imkoniyatlari</h2>
          <p>Samarali o'rganish uchun barcha zarur vositalar</p>
        </div>
        <div className="features-grid">
          {FEATURES.map((f, idx) => (
            <div key={idx} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section" id="qanday">
        <div className="section-head">
          <h2>Qanday ishlaydi?</h2>
          <p>4 oddiy qadamda o'rganishni boshlang</p>
        </div>
        <div className="steps-grid">
          {STEPS.map((s, idx) => (
            <div key={idx} className="step-card">
              <div className="step-num">{idx + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Contact */}
      <footer className="site-footer" id="aloqa">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="brand" style={{ cursor: "default", marginBottom: "10px" }}>
              <div className="brand-logo-badge">TH</div>
              <div className="brand-text">
                <div className="brand-title">
                  <span className="red">TH</span>
                  <span className="blue">Mind</span>
                </div>
                <div className="brand-subtitle">Online O'quv Markazi</div>
              </div>
            </div>
            <p>
              O'zbek tilidagi amaliy ta'lim platformasi: darslik, topshiriq, test, AI ustoz va rasmiy PDF sertifikatlar.
            </p>
          </div>

          <div className="footer-col">
            <h4>Kurslar</h4>
            {tracks.map((t) => (
              <button key={t.slug} type="button" className="footer-link" onClick={() => onStartLearning(t.slug)}>
                {t.title}
              </button>
            ))}
          </div>

          <div className="footer-col">
            <h4>Platforma</h4>
            {!authUser && (
              <>
                <button type="button" className="footer-link" onClick={() => onOpenAuth("login")}>Kirish</button>
                <button type="button" className="footer-link" onClick={() => onOpenAuth("register")}>Ro'yxatdan o'tish</button>
              </>
            )}
            <button type="button" className="footer-link" onClick={onOpenVerify}>Sertifikatni tekshirish</button>
          </div>

          <div className="footer-col">
            <h4>Admin bilan bog'lanish</h4>
            <a className="footer-link" href="https://t.me/ElevenHolmes" target="_blank" rel="noopener noreferrer">
              ✈️ Telegram: @ElevenHolmes
            </a>
            <a className="footer-link" href="tel:+998946939040">
              📞 Tel: +998 94 693 90 40
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} THMind Online O'quv Markazi. Barcha huquqlar himoyalangan.
        </div>
      </footer>
    </div>
  );
}
