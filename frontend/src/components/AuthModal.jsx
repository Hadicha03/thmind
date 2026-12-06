import React, { useEffect, useState } from "react";

export default function AuthModal({
  guestUserId,
  initialMode = "login",
  canDismiss = true,
  onSuccess,
  onClose,
}) {
  const [mode, setMode] = useState(initialMode); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { name: name.trim(), email: email.trim(), password, guestUserId }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Kirishda xatolik yuz berdi");
      }
      onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={canDismiss ? onClose : undefined}>
      <div
        className="modal-card"
        style={{ maxWidth: "460px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "22px" }}>🎓</span>
            <div>
              <h3 style={{ fontSize: "16px", fontWeight: "800" }}>
                {mode === "login" ? "O'quvchi Hisobiga Kirish" : "Ro'yxatdan O'tish"}
              </h3>
              <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
                Natijalaringiz va sertifikatlaringiz doimiy saqlanadi
              </div>
            </div>
          </div>
          {canDismiss && (
            <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: "16px" }}>
              ✕
            </button>
          )}
        </div>

        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Mode Switcher */}
          <div
            style={{
              display: "flex",
              background: "var(--bg-card-secondary)",
              padding: "4px",
              borderRadius: "10px",
              border: "1px solid var(--border-color)",
              gap: "4px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: "7px",
                border: "none",
                background: mode === "login" ? "var(--blue-600)" : "transparent",
                color: mode === "login" ? "#fff" : "var(--text-secondary)",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              🔑 Kirish
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: "7px",
                border: "none",
                background: mode === "register" ? "var(--red-600)" : "transparent",
                color: mode === "register" ? "#fff" : "var(--text-secondary)",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              ✨ Yangi hisob ochish
            </button>
          </div>

          <div
            style={{
              background: "var(--badge-blue-bg)",
              border: "1px solid rgba(59, 130, 246, 0.25)",
              borderRadius: "8px",
              padding: "10px 12px",
              fontSize: "12.5px",
              color: "var(--text-primary)",
              lineHeight: 1.5,
            }}
          >
            💡 Bir marta kirsangiz, tizim sizni eslab qoladi — keyingi safar test va darslarni boshidan boshlamaysiz, kelgan joyingizdan davom etasiz!
          </div>

          {error && (
            <div
              style={{
                background: "var(--badge-red-bg)",
                color: "var(--badge-red)",
                padding: "10px 12px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {mode === "register" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "var(--text-secondary)" }}>
                  To'liq Ism va Familiya (Sertifikatda yoziladi)
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masalan: Sardor Rahimov"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "var(--bg-card-secondary)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-primary)",
                    fontSize: "14px",
                    outline: "none",
                  }}
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "12.5px", fontWeight: "700", color: "var(--text-secondary)" }}>
                Email manzil
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: "var(--bg-card-secondary)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-primary)",
                  fontSize: "14px",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "12.5px", fontWeight: "700", color: "var(--text-secondary)" }}>
                Parol
              </label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kamida 4 ta belgi"
                  style={{
                    width: "100%",
                    padding: "10px 42px 10px 14px",
                    borderRadius: "8px",
                    background: "var(--bg-card-secondary)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-primary)",
                    fontSize: "14px",
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? "Parolni yashirish" : "Parolni ko'rish"}
                  style={{
                    position: "absolute",
                    right: "8px",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                    color: "var(--text-muted)",
                    padding: "4px",
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary glow-red-blue"
              disabled={loading}
              style={{ marginTop: "6px", padding: "11px 16px", fontSize: "14px", justifyContent: "center" }}
            >
              {loading
                ? "Tekshirilmoqda..."
                : mode === "login"
                ? "🔓 Tizimga Kirish"
                : "🚀 Ro'yxatdan O'tish va Boshlash"}
            </button>
          </form>

          {canDismiss && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              style={{ fontSize: "12px", color: "var(--text-muted)", justifyContent: "center" }}
            >
              Hozircha mehmon sifatida davom etish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
