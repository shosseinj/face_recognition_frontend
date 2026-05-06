"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "../../providers/ThemeProvider";
import "vazir-font/dist/font-face.css";

export default function ForgotPasswordPage() {
  const { theme } = useTheme();
  const [username, setUsername] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      setError("نام کاربری الزامی است");
      return;
    }
    if (username.length < 3) {
      setError("نام کاربری باید حداقل ۳ کاراکتر باشد");
      return;
    }

    setIsLoading(true);
    setError("");

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 1500);
  };

  const textColor = theme === "dark" ? "#ffffff" : "#1e293b";
  const accentColor = theme === "dark" ? "#00d4ff" : "#3b82f6";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #0f172a 100%)" : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        direction: "rtl",
        display: "flex",
        overflow: "hidden",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .scan-line {
          animation: scan 3s linear infinite;
        }
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .float {
          animation: float 6s ease-in-out infinite;
        }
        .spin-slow {
          animation: spin-slow 20s linear infinite;
        }
      `}</style>

      {/* Left side - Forgot Password Form */}
      <div
        style={{
          flex: "0 0 45%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Form Container */}
        <div
          style={{
            width: "100%",
            maxWidth: "440px",
            background: theme === "dark" ? "rgba(16, 18, 27, 0.8)" : "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(20px)",
            border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.2)"}`,
            borderRadius: "32px",
            padding: "48px",
            boxShadow: theme === "dark" ? "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 212, 255, 0.1)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.2)",
          }}
        >
          {/* Logo and Header */}
          <div style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  background: `linear-gradient(135deg, ${accentColor}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`,
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  transform: "rotate(-5deg)",
                }}
              >
                🔑
              </div>
              <div>
                <h1 style={{ fontSize: "1.8rem", fontWeight: "700", margin: 0, color: textColor }}>بازیابی رمز عبور</h1>
                <p style={{ fontSize: "0.9rem", color: theme === "dark" ? "#94a3b8" : "#64748b", margin: "4px 0 0 0" }}>{isSubmitted ? "لینک بازیابی ارسال شد" : "نام کاربری خود را وارد کنید"}</p>
              </div>
            </div>
          </div>

          {!isSubmitted ? (
            <form onSubmit={handleSubmit} style={{ width: "100%" }}>
              <p style={{ fontSize: "0.9rem", color: theme === "dark" ? "#94a3b8" : "#64748b", marginBottom: "24px", lineHeight: "1.6" }}>لینک بازیابی رمز عبور به ایمیل ثبت‌شده شما ارسال خواهد شد. لطفا نام کاربری خود را وارد کنید.</p>

              {/* Username Field */}
              <div style={{ marginBottom: "24px" }}>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600", color: theme === "dark" ? "#e2e8f0" : "#334155" }}>نام کاربری</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    placeholder="username"
                    style={{
                      width: "100%",
                      padding: "16px 20px",
                      textIndent: "0px",
                      background: theme === "dark" ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.9)",
                      border: `2px solid ${error ? "#ef4444" : "transparent"}`,
                      borderRadius: "16px",
                      color: textColor,
                      fontSize: "0.95rem",
                      transition: "all 0.2s ease",
                      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
                      boxShadow: theme === "dark" ? "0 4px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)" : "0 4px 6px -1px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
                    }}
                    onFocus={(e) => {
                      e.target.style.outline = "none";
                      e.target.style.borderColor = accentColor;
                      e.target.style.boxShadow = `0 0 0 4px ${accentColor}20`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "transparent";
                      e.target.style.boxShadow = theme === "dark" ? "0 4px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)" : "0 4px 6px -1px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)";
                    }}
                  />
                </div>
                {error && <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "6px", marginRight: "4px" }}>{error}</p>}
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: "100%",
                  padding: "16px",
                  background: `linear-gradient(135deg, ${accentColor}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`,
                  color: "white",
                  border: "none",
                  borderRadius: "16px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: isLoading ? "not-allowed" : "pointer",
                  opacity: isLoading ? 0.7 : 1,
                  transition: "all 0.3s ease",
                  marginBottom: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: `0 10px 20px -5px ${accentColor}80`,
                }}
              >
                {isLoading ? (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin-slow 1s linear infinite" }}>
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" fill="none" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" fill="none" />
                    </svg>
                    <span>لطفا صبر کنید...</span>
                  </>
                ) : (
                  "ارسال لینک بازیابی"
                )}
              </button>

              {/* Back to login link */}
              <div style={{ textAlign: "center" }}>
                <Link
                  href="/auth/login"
                  style={{
                    fontSize: "0.9rem",
                    color: accentColor,
                    fontWeight: "600",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>←</span>
                  بازگشت به صفحه ورود
                </Link>
              </div>
            </form>
          ) : (
            // Success message
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  background: `linear-gradient(135deg, #10b981, #059669)`,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "40px",
                  margin: "0 auto 24px",
                  boxShadow: "0 10px 30px -5px #10b98180",
                }}
              >
                ✓
              </div>

              <h2 style={{ fontSize: "1.4rem", fontWeight: "700", color: textColor, marginBottom: "16px" }}>لینک بازیابی ارسال شد</h2>

              <p style={{ fontSize: "0.95rem", color: theme === "dark" ? "#94a3b8" : "#64748b", marginBottom: "32px", lineHeight: "1.8" }}>
                لینک بازیابی رمز عبور به ایمیل ثبت‌شده برای کاربر <strong style={{ color: accentColor }}>{username}</strong> ارسال شد. لطفا صندوق ورودی ایمیل خود را بررسی کنید.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <button
                  onClick={() => setIsSubmitted(false)}
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: "transparent",
                    color: accentColor,
                    border: `2px solid ${accentColor}`,
                    borderRadius: "16px",
                    fontSize: "0.95rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${accentColor}10`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  ارسال مجدد
                </button>

                <Link
                  href="/auth/login"
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: `linear-gradient(135deg, ${accentColor}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`,
                    color: "white",
                    border: "none",
                    borderRadius: "16px",
                    fontSize: "0.95rem",
                    fontWeight: "600",
                    textDecoration: "none",
                    textAlign: "center",
                  }}
                >
                  بازگشت به صفحه ورود
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right side - Visualization (same as login) */}
      <div
        style={{
          flex: "1",
          position: "relative",
          overflow: "hidden",
          background: theme === "dark" ? "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)" : "linear-gradient(135deg, #1e293b 0%, #312e81 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Visual elements... (same as login page) */}
      </div>
    </div>
  );
}
