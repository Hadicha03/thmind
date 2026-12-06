import React from "react";
import { SUPPORTED_LANGUAGES } from "../languages.js";

export default function LanguageSelector({ language, onChange }) {
  return (
    <select
      aria-label="Sayt tili"
      title="Sayt tilini tanlang"
      value={language}
      onChange={(event) => onChange(event.target.value)}
      style={{
        padding: "6px 10px",
        borderRadius: "8px",
        background: "var(--bg-card-secondary)",
        border: "1px solid var(--border-color)",
        color: "var(--text-primary)",
        fontSize: "13px",
      }}
    >
      {SUPPORTED_LANGUAGES.map(({ code, label }) => (
        <option key={code} value={code}>{label}</option>
      ))}
    </select>
  );
}
