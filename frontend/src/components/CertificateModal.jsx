import React, { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

function ThMindLogo({ darkText = true }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", userSelect: "none" }}>
      <svg width="46" height="34" viewBox="0 0 64 46" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="thm-red" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff2e2e" />
            <stop offset="100%" stopColor="#c81e1e" />
          </linearGradient>
          <linearGradient id="thm-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        {/* Red T */}
        <path d="M8 10H32L29.5 16H22.5V34H15.5V16H6L8 10Z" fill="url(#thm-red)" />
        {/* Blue H */}
        <path d="M27 14H33.5V22H41.5V14H48V37H41.5V28H33.5V37H27V14Z" fill="url(#thm-blue)" />
        {/* Graduation cap */}
        <path d="M24 9L40 2L56 9L40 16L24 9Z" fill="#0ea5e9" stroke="#1d4ed8" strokeWidth="1" />
        <path d="M31 12.5V18C31 18 35.5 21 40 21C44.5 21 49 18 49 18V12.5" fill="#1d4ed8" />
        <path d="M54 10V20" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
        <circle cx="54" cy="21" r="2" fill="#ef4444" />
        {/* Swoosh */}
        <path d="M6 31C14 40 37 36 52 21" stroke="url(#thm-red)" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* </> code mark */}
        <text x="41" y="42" fontSize="10" fontWeight="900" fontFamily="monospace" fill="#2563eb">&lt;/&gt;</text>
      </svg>
      <span
        style={{
          fontSize: "24px",
          fontWeight: "900",
          fontStyle: "italic",
          letterSpacing: "-0.5px",
          color: darkText ? "#0f172a" : "#f8fafc",
          textShadow: darkText ? "none" : "0 2px 10px rgba(0,0,0,0.45)",
          fontFamily: "'Manrope', sans-serif",
        }}
      >
        Mind
      </span>
    </div>
  );
}

/* Ornate floral corner for Savodxonlik certificate (Page 1) */
function FloralCorner({ style, transform }) {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 120 120"
      fill="none"
      style={{ position: "absolute", pointerEvents: "none", ...style, transform }}
      aria-hidden="true"
    >
      <g stroke="#2c2c2c" strokeWidth="1.6" fill="#2c2c2c" strokeLinecap="round">
        <path d="M12 12 C28 12, 42 18, 56 10 C45 22, 34 26, 22 24 C32 34, 34 46, 24 58 C24 44, 18 30, 12 12 Z" fillOpacity="0.9" />
        <path d="M12 12 C12 34, 10 62, 14 96" fill="none" strokeWidth="2" />
        <path d="M12 12 C34 12, 62 10, 96 14" fill="none" strokeWidth="2" />
        <path d="M15 48 C25 46, 33 50, 37 58 C28 57, 21 54, 15 48 Z" fillOpacity="0.85" />
        <path d="M48 15 C46 25, 50 33, 58 37 C57 28, 54 21, 48 15 Z" fillOpacity="0.85" />
        <path d="M14 72 C22 70, 28 74, 30 81 C22 80, 17 77, 14 72 Z" fillOpacity="0.75" />
        <path d="M72 14 C70 22, 74 28, 81 30 C80 22, 77 17, 72 14 Z" fillOpacity="0.75" />
        <path d="M28 28 C44 28, 54 38, 48 48 C43 55, 34 52, 36 44" fill="none" strokeWidth="1.5" />
        <circle cx="42" cy="40" r="2.2" />
        <circle cx="52" cy="52" r="1.8" />
        <circle cx="62" cy="24" r="1.5" />
        <circle cx="24" cy="62" r="1.5" />
      </g>
    </svg>
  );
}

/* Circular Blue Stamp for Savodxonlik (Page 1) & Frontend (Page 3) */
function BlueSeal({ subLabel = "IT TA'LIM", variant = "classic" }) {
  return (
    <svg width="96" height="96" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id={`topArc-${variant}`} d="M 22,60 A 38,38 0 1,1 98,60" />
        <path id={`botArc-${variant}`} d="M 98,63 A 38,38 0 1,1 22,63" />
      </defs>
      <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="49" fill="none" stroke="#93c5fd" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx="60" cy="60" r="30" fill="none" stroke="#1d4ed8" strokeWidth="1.3" />
      <text fontSize="8.5" fontWeight="800" fill="#1e3a8a" letterSpacing="1.2">
        <textPath href={`#topArc-${variant}`} startOffset="50%" textAnchor="middle">
          THMIND ONLINE
        </textPath>
      </text>
      <text fontSize="8.2" fontWeight="800" fill="#1e3a8a" letterSpacing="1.1">
        <textPath href={`#botArc-${variant}`} startOffset="50%" textAnchor="middle">
          O‘QUV MARKAZI
        </textPath>
      </text>
      <circle cx="19" cy="61" r="2.2" fill="#ef4444" />
      <circle cx="101" cy="61" r="2.2" fill="#ef4444" />
      {/* Cap */}
      <path d="M46 47L60 40L74 47L60 54L46 47Z" fill="#1d4ed8" />
      <path d="M51 50V55C51 55 55.5 58 60 58C64.5 58 69 55 69 55V50" fill="#2563eb" />
      <text x="60" y="70" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
        {variant === "code" ? "THmind" : "THMIND"}
      </text>
      <text x="60" y="81" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#1d4ed8" fontFamily={variant === "code" ? "monospace" : "inherit"}>
        {subLabel}
      </text>
    </svg>
  );
}

/* Gold Scalloped Medal Seal with Red/Blue Ribbons for Backend (Page 2) */
function GoldMedalSeal() {
  const teeth = Array.from({ length: 28 }).map((_, i) => {
    const angle = (i * 360) / 28;
    return <rect key={i} x="57" y="4" width="6" height="10" rx="2" fill="#eab308" transform={`rotate(${angle} 60 60)`} />;
  });

  return (
    <svg width="108" height="122" viewBox="0 0 120 136" aria-hidden="true">
      <defs>
        <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <path id="goldTopArc" d="M 24,60 A 36,36 0 1,1 96,60" />
        <path id="goldBotArc" d="M 96,63 A 36,36 0 1,1 24,63" />
      </defs>
      {/* Hanging ribbons */}
      <path d="M40 96 L32 132 L46 123 L56 132 L56 96 Z" fill="#ef4444" />
      <path d="M64 96 L64 132 L74 123 L88 132 L80 96 Z" fill="#2563eb" />
      {/* Scalloped border */}
      {teeth}
      <circle cx="60" cy="60" r="48" fill="url(#gold-grad)" stroke="#854d0e" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="42" fill="#0a1947" stroke="#fde047" strokeWidth="1.4" />
      <circle cx="60" cy="60" r="29" fill="none" stroke="#eab308" strokeWidth="1.2" />
      <text fontSize="7.8" fontWeight="800" fill="#fef08a" letterSpacing="1.2">
        <textPath href="#goldTopArc" startOffset="50%" textAnchor="middle">
          THMIND ONLINE
        </textPath>
      </text>
      <text fontSize="7.6" fontWeight="800" fill="#fef08a" letterSpacing="1.1">
        <textPath href="#goldBotArc" startOffset="50%" textAnchor="middle">
          O‘QUV MARKAZI
        </textPath>
      </text>
      {/* Cap */}
      <path d="M47 47L60 40L73 47L60 54L47 47Z" fill="#fde047" />
      <path d="M52 50V55C52 55 56 57.5 60 57.5C64 57.5 68 55 68 55V50" fill="#eab308" />
      <text x="60" y="70" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fef08a">
        THMIND
      </text>
      <text x="60" y="80" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fde68a">
        IT TA‘LIM
      </text>
    </svg>
  );
}

/* Template 1: Kompyuter savodxonligi (PDF Page 1) */
function SavodxonlikCertificate({ cert }) {
  const dateStr = new Date(cert.created_at).toLocaleDateString("uz-UZ");
  return (
    <div className="certificate-container cert-theme-savodxonlik">
      <FloralCorner style={{ top: 8, left: 8 }} />
      <FloralCorner style={{ top: 8, right: 8 }} transform="scaleX(-1)" />
      <FloralCorner style={{ bottom: 8, left: 8 }} transform="scaleY(-1)" />
      <FloralCorner style={{ bottom: 8, right: 8 }} transform="scale(-1, -1)" />

      <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "10px 28px" }}>
        <div style={{ marginBottom: "8px" }}>
          <ThMindLogo darkText={true} />
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "42px",
            fontWeight: "600",
            letterSpacing: "6px",
            color: "#222222",
            lineHeight: 1.1,
            marginBottom: "6px",
          }}
        >
          SERTIFIKAT
        </div>

        <div
          style={{
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "3px",
            color: "#4b5563",
            marginBottom: "22px",
          }}
        >
          THMIND ONLINE O‘QUV MARKAZI
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: "italic",
            fontSize: "15px",
            color: "#374151",
            marginBottom: "8px",
          }}
        >
          Faxr bilan topshiriladi
        </div>

        <div
          style={{
            fontFamily: "'Great Vibes', 'Brush Script MT', cursive",
            fontSize: "48px",
            color: "#1f2937",
            lineHeight: 1.15,
            padding: "4px 20px",
            borderBottom: "1px solid #9ca3af",
            display: "inline-block",
            minWidth: "62%",
            marginBottom: "14px",
          }}
        >
          {cert.user_name}
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: "italic",
            fontSize: "15px",
            color: "#1f2937",
            marginBottom: "6px",
          }}
        >
          <strong style={{ fontStyle: "normal", color: "#111827", borderBottom: "1px solid #cbd5e1", padding: "0 8px" }}>
            {cert.track_title || "Kompyuter savodxonligi"}
          </strong>{" "}
          kursini muvaffaqiyatli bitirgani uchun
        </div>

        <div style={{ fontSize: "12px", fontStyle: "italic", color: "#6b7280", marginBottom: "22px" }}>
          THmind tomonidan berildi ({cert.grade || "A'lo (100%)"})
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: "20px",
            marginTop: "10px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "#1f2937", marginBottom: "4px" }}>{dateStr}</div>
            <div style={{ height: "1px", background: "#6b7280", margin: "0 auto 6px", width: "85%" }} />
            <div style={{ fontSize: "10.5px", fontWeight: "700", letterSpacing: "1.5px", color: "#374151" }}>
              BERILGAN SANA
            </div>
            <div style={{ fontSize: "10px", color: "#6b7280", marginTop: "3px", fontFamily: "monospace" }}>
              ID: {cert.id}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <BlueSeal subLabel="IT TA‘LIM" variant="classic" />
          </div>

          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Great Vibes', cursive", fontSize: "20px", color: "#1e3a8a", marginBottom: "1px" }}>
              H. Halimjonova
            </div>
            <div style={{ height: "1px", background: "#6b7280", margin: "0 auto 6px", width: "85%" }} />
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "1px", color: "#1f2937" }}>
              HALIMJONOVA HADICHA
            </div>
            <div style={{ fontSize: "11px", color: "#4b5563" }}>Rahbar</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Template 2: Backend dasturlash (PDF Page 2) */
function BackendCertificate({ cert }) {
  const dateStr = new Date(cert.created_at).toLocaleDateString("uz-UZ");
  return (
    <div className="certificate-container cert-theme-backend">
      {/* Curved corner ribbons (Top-left & Bottom-right) */}
      <svg
        viewBox="0 0 800 540"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
        aria-hidden="true"
      >
        {/* Top-left red & blue arc */}
        <path d="M0 0 L260 0 C175 45, 70 110, 0 185 Z" fill="#ef4444" />
        <path d="M0 40 L215 0 L258 0 C172 48, 70 112, 0 186 Z" fill="#0ea5e9" opacity="0.92" />
        <path d="M262 0 C175 50, 72 114, 0 188" stroke="#eab308" strokeWidth="2.5" fill="none" />

        {/* Bottom-right red & blue arc */}
        <path d="M800 540 L540 540 C625 495, 730 430, 800 355 Z" fill="#0ea5e9" />
        <path d="M800 500 L585 540 L542 540 C628 492, 730 428, 800 354 Z" fill="#ef4444" opacity="0.92" />
        <path d="M538 540 C625 490, 728 426, 800 352" stroke="#eab308" strokeWidth="2.5" fill="none" />

        {/* Gold stars */}
        <path d="M675 55 L680 70 L695 75 L680 80 L675 95 L670 80 L655 75 L670 70 Z" fill="#eab308" />
        <path d="M712 88 L715 96 L723 99 L715 102 L712 110 L709 102 L701 99 L709 96 Z" fill="#eab308" />
        <path d="M125 430 L130 445 L145 450 L130 455 L125 470 L120 455 L105 450 L120 445 Z" fill="#eab308" />
        <path d="M92 405 L95 413 L103 416 L95 419 L92 427 L89 419 L81 416 L89 413 Z" fill="#eab308" />
      </svg>

      {/* Gold inner border */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          border: "1.5px solid #d4af37",
          padding: "24px 36px 20px",
          textAlign: "center",
        }}
      >
        <div style={{ marginBottom: "6px" }}>
          <ThMindLogo darkText={false} />
        </div>

        <div style={{ margin: "0 auto 6px", maxWidth: "420px" }}>
          <svg viewBox="0 0 420 56" style={{ width: "100%", height: "54px", display: "block" }} aria-label="SERTIFIKAT">
            <defs>
              <linearGradient id="gold-title-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
            <text
              x="210"
              y="44"
              textAnchor="middle"
              fontFamily="'Playfair Display', Georgia, serif"
              fontSize="44"
              fontWeight="800"
              letterSpacing="5"
              fill="url(#gold-title-grad)"
            >
              SERTIFIKAT
            </text>
          </svg>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", marginBottom: "10px" }}>
          <span style={{ width: "60px", height: "1.5px", background: "#eab308" }} />
          <span style={{ color: "#eab308", fontSize: "12px" }}>◆</span>
          <span style={{ width: "60px", height: "1.5px", background: "#eab308" }} />
        </div>

        <div
          style={{
            fontSize: "11px",
            fontWeight: "700",
            letterSpacing: "2.8px",
            color: "#e2e8f0",
            marginBottom: "12px",
          }}
        >
          USHBU SERTIFIKAT FAXR BILAN TOPSHIRILADI
        </div>

        <div
          style={{
            fontFamily: "'Great Vibes', 'Brush Script MT', cursive",
            fontSize: "48px",
            color: "#ffffff",
            textShadow: "0 0 18px rgba(147, 197, 253, 0.55)",
            lineHeight: 1.15,
            marginBottom: "8px",
          }}
        >
          {cert.user_name}
        </div>

        <div
          style={{
            height: "2px",
            width: "68%",
            margin: "0 auto 14px",
            background: "linear-gradient(90deg, transparent, #eab308, transparent)",
          }}
        />

        <div style={{ fontSize: "14px", color: "#f8fafc", marginBottom: "6px" }}>
          <strong style={{ color: "#fde047", borderBottom: "1px solid #eab308", padding: "0 10px 2px" }}>
            {cert.track_title || "Backend dasturlash"}
          </strong>{" "}
          kursini muvaffaqiyatli bitirgani uchun
        </div>

        <div style={{ fontSize: "12px", color: "#cbd5e1", marginBottom: "14px" }}>
          THmind online o‘quv markazi tomonidan berildi • {cert.score}/{cert.total_score} ball
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "12.5px", fontWeight: "700", color: "#f8fafc", marginBottom: "4px" }}>{dateStr}</div>
            <div style={{ height: "1px", background: "#eab308", margin: "0 auto 6px", width: "85%" }} />
            <div style={{ fontSize: "10.5px", fontWeight: "700", letterSpacing: "1.5px", color: "#e2e8f0" }}>
              BERILGAN SANA
            </div>
            <div style={{ fontSize: "10px", color: "#93c5fd", marginTop: "3px", fontFamily: "monospace" }}>
              ID: {cert.id}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <GoldMedalSeal />
          </div>

          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Great Vibes', cursive", fontSize: "20px", color: "#fde047", marginBottom: "1px" }}>
              H. Halimjonova
            </div>
            <div style={{ height: "1px", background: "#eab308", margin: "0 auto 6px", width: "85%" }} />
            <div style={{ fontSize: "11px", fontWeight: "800", letterSpacing: "1px", color: "#ffffff" }}>
              HALIMJONOVA HADICHA
            </div>
            <div style={{ fontSize: "11px", color: "#cbd5e1" }}>THmind rahbari</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Template 3: Frontend dasturlash (PDF Page 3) */
function FrontendCertificate({ cert }) {
  const dateStr = new Date(cert.created_at).toLocaleDateString("uz-UZ");
  return (
    <div className="certificate-container cert-theme-frontend">
      {/* Left edge blue accent */}
      <div style={{ position: "absolute", left: 0, top: "40%", bottom: 0, width: "8px", background: "#2563eb", zIndex: 2 }} />

      {/* Right dark navy polygon + diagonal red/blue stripes (SVG so html2canvas & print match 100%) */}
      <svg
        viewBox="0 0 800 540"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1 }}
        aria-hidden="true"
      >
        <polygon points="585,0 800,0 800,540 535,540" fill="#0a132c" />
        <polygon points="562,0 574,0 524,540 512,540" fill="#ef4444" />
        <polygon points="574,0 587,0 537,540 524,540" fill="#2563eb" />
      </svg>

      {/* Right panel decorative overlay content */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: "28%",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-end",
          padding: "28px 24px",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "monospace",
            fontSize: "60px",
            fontWeight: "900",
            color: "rgba(148, 163, 184, 0.18)",
            letterSpacing: "-4px",
            userSelect: "none",
          }}
        >
          &lt;/&gt;
        </div>

        <div style={{ textAlign: "right", color: "#94a3b8", fontSize: "11px", fontFamily: "monospace" }}>
          <div style={{ color: "#38bdf8", fontWeight: "700", marginBottom: "4px" }}>
            {cert.grade || "A'lo (100%)"}
          </div>
          <div>{cert.score}/{cert.total_score} ball</div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 6px)",
            gap: "8px",
            opacity: 0.3,
          }}
        >
          {Array.from({ length: 9 }).map((_, idx) => (
            <span key={idx} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#94a3b8" }} />
          ))}
        </div>
      </div>

      {/* Main White Content (Left 68%) */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "68%",
          textAlign: "left",
          padding: "10px 18px 8px 16px",
        }}
      >
        <div style={{ marginBottom: "18px" }}>
          <ThMindLogo darkText={true} />
        </div>

        <div
          style={{
            fontSize: "38px",
            fontWeight: "900",
            letterSpacing: "1px",
            color: "#0f172a",
            lineHeight: 1.05,
            marginBottom: "8px",
          }}
        >
          SERTIFIKAT
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
          <span style={{ width: "36px", height: "4px", background: "#ef4444", borderRadius: "2px" }} />
          <span style={{ fontSize: "11.5px", fontWeight: "800", letterSpacing: "2px", color: "#1d4ed8" }}>
            KURSNI TAMOMLAGANLIK UCHUN
          </span>
        </div>

        <div style={{ fontSize: "13px", color: "#475569", marginBottom: "4px" }}>Ushbu sertifikat egasi</div>

        <div
          style={{
            fontSize: "28px",
            fontWeight: "800",
            color: "#1d4ed8",
            paddingBottom: "8px",
            borderBottom: "2px solid #0f172a",
            marginBottom: "16px",
          }}
        >
          {cert.user_name}
        </div>

        <div style={{ fontSize: "10.5px", fontWeight: "800", letterSpacing: "2px", color: "#64748b", marginBottom: "4px" }}>
          KURS
        </div>
        <div
          style={{
            fontSize: "16px",
            fontWeight: "800",
            color: "#0f172a",
            paddingBottom: "6px",
            borderBottom: "1px solid #cbd5e1",
            marginBottom: "12px",
          }}
        >
          {cert.track_title || "Frontend dasturlash"}
        </div>

        <div style={{ fontSize: "12.5px", color: "#334155", lineHeight: 1.55, marginBottom: "18px" }}>
          THmind online o‘quv markazining ushbu kursini muvaffaqiyatli bitirdi va sertifikatga sazovor bo‘ldi.
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "12px", fontWeight: "700", color: "#0f172a", marginBottom: "4px" }}>{dateStr}</div>
            <div style={{ height: "1px", background: "#64748b", marginBottom: "5px" }} />
            <div style={{ fontSize: "10.5px", color: "#475569", fontWeight: "600" }}>Berilgan sana</div>
            <div style={{ fontSize: "9.5px", color: "#64748b", fontFamily: "monospace", marginTop: "2px" }}>
              {cert.id}
            </div>
          </div>

          <div>
            <BlueSeal subLabel="</>" variant="code" />
          </div>

          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Great Vibes', cursive", fontSize: "19px", color: "#1d4ed8", marginBottom: "1px" }}>
              H. Halimjonova
            </div>
            <div style={{ height: "1px", background: "#64748b", marginBottom: "5px" }} />
            <div style={{ fontSize: "11px", fontWeight: "800", color: "#0f172a" }}>Halimjonova Hadicha</div>
            <div style={{ fontSize: "10.5px", color: "#475569" }}>THmind rahbari</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificateModal({
  certificate,
  allCertificates = [],
  trackSlug,
  trackTitle,
  userName,
  onClose,
  onClaim,
}) {
  const [nameInput, setNameInput] = useState(userName || "");
  const [isClaiming, setIsClaiming] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [currentCert, setCurrentCert] = useState(certificate);
  const certWrapperRef = useRef(null);

  useEffect(() => {
    setCurrentCert(certificate);
  }, [certificate]);

  useEffect(() => {
    if (userName && !nameInput) setNameInput(userName);
  }, [userName]);

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#ef4444", "#3b82f6", "#f59e0b", "#10b981"],
    });
  }, []);

  const handleClaim = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      alert("Iltimos, sertifikatda chiqishi uchun to'liq ism-familiyangizni kiriting!");
      return;
    }
    setIsClaiming(true);
    try {
      const res = await onClaim(nameInput.trim(), trackSlug);
      if (res?.certificate) {
        setCurrentCert(res.certificate);
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.5 },
        });
      }
    } catch (err) {
      alert("Sertifikat olishda xatolik: " + err.message);
    } finally {
      setIsClaiming(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    const target = certWrapperRef.current?.querySelector(".certificate-container") || certWrapperRef.current;
    if (!target || !currentCert || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const canvas = await html2canvas(target, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
      const drawW = canvas.width * ratio;
      const drawH = canvas.height * ratio;
      const offsetX = (pageW - drawW) / 2;
      const offsetY = (pageH - drawH) / 2;

      pdf.addImage(imgData, "PNG", offsetX, offsetY, drawW, drawH, undefined, "FAST");
      const safeName = String(currentCert.user_name || "oquvchi")
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, "_");
      pdf.save(`THMind-Sertifikat-${currentCert.track_slug || "kurs"}-${safeName}.pdf`);
    } catch (err) {
      alert("PDF yuklab olishda xatolik: " + err.message);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleCopyId = () => {
    if (currentCert?.id) {
      navigator.clipboard.writeText(currentCert.id);
      alert(`Sertifikat ID (${currentCert.id}) nusxalandi!`);
    }
  };

  const renderCertificateByTrack = (cert) => {
    if (cert.track_slug === "savodxonlik") return <SavodxonlikCertificate cert={cert} />;
    if (cert.track_slug === "backend") return <BackendCertificate cert={cert} />;
    return <FrontendCertificate cert={cert} />;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: "900px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header no-print">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "20px" }}>🎓</span>
            <h3 style={{ fontSize: "16px", fontWeight: "800" }}>
              {currentCert ? "Rasmiy Bitiruv Sertifikati" : "Sertifikatni Rasmiylashtirish"}
            </h3>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: "18px" }}>
            ✕
          </button>
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
          {currentCert && allCertificates.length > 1 && (
            <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
              {allCertificates.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={c.id === currentCert.id ? "btn btn-primary" : "btn btn-secondary"}
                  onClick={() => setCurrentCert(c)}
                  style={{ fontSize: "12px", padding: "5px 12px" }}
                >
                  🎓 {c.track_title}
                </button>
              ))}
            </div>
          )}

          {!currentCert ? (
            <div style={{ width: "100%", maxWidth: "480px", textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🎉</div>
              <h2 style={{ fontSize: "22px", fontWeight: "800", marginBottom: "8px" }}>
                Tabriklaymiz! Kursni to'liq tugatdingiz!
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "24px" }}>
                Siz <strong>{trackTitle}</strong> yo'nalishidagi barcha topshiriqlarni 100% to'g'ri bajardingiz.
                Sertifikatga yozilishi uchun ism-familiyangizni tasdiqlang:
              </p>

              <form onSubmit={handleClaim} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Masalan: Sardor Rahimov"
                  required
                  style={{
                    padding: "12px 16px",
                    borderRadius: "10px",
                    background: "var(--bg-card-secondary)",
                    border: "2px solid var(--blue-500)",
                    color: "var(--text-primary)",
                    fontSize: "15px",
                    fontWeight: "600",
                    outline: "none",
                    textAlign: "center",
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-primary glow-red-blue"
                  disabled={isClaiming}
                  style={{ padding: "12px 24px", fontSize: "15px" }}
                >
                  {isClaiming ? "Tayyorlanmoqda..." : "🎓 Sertifikatni Yaratish va Olish"}
                </button>
              </form>
            </div>
          ) : (
            <div ref={certWrapperRef} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
              {renderCertificateByTrack(currentCert)}
            </div>
          )}
        </div>

        {currentCert && (
          <div className="modal-footer no-print" style={{ flexWrap: "wrap", gap: "8px" }}>
            <button className="btn btn-secondary" onClick={handleCopyId}>
              📋 ID Nusxalash
            </button>
            <button className="btn btn-secondary" onClick={handlePrint}>
              🖨️ Chop etish
            </button>
            <button
              className="btn btn-primary glow-red-blue"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
            >
              {isDownloadingPdf ? "⏳ PDF tayyorlanmoqda..." : "📥 PDF yuklab olish"}
            </button>
            <button className="btn btn-ghost" onClick={onClose}>
              Yopish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
