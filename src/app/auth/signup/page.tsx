"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";
import PasswordStrength from "../../components/auth/PasswordStrength";
import "vazir-font/dist/font-face.css";

export default function SignupPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const { signup, user, isLoading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username) newErrors.username = "نام کاربری الزامی است";
    else if (formData.username.length < 3) newErrors.username = "نام کاربری باید حداقل ۳ کاراکتر باشد";
    else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) newErrors.username = "نام کاربری فقط می‌تواند شامل حروف انگلیسی، اعداد و زیرخط باشد";

    if (!formData.password) newErrors.password = "رمز عبور الزامی است";
    else {
      if (formData.password.length < 8) newErrors.password = "رمز عبور باید حداقل ۸ کاراکتر باشد";
      if (!/[A-Z]/.test(formData.password)) newErrors.password = "رمز عبور باید حداقل یک حرف بزرگ داشته باشد";
      if (!/[a-z]/.test(formData.password)) newErrors.password = "رمز عبور باید حداقل یک حرف کوچک داشته باشد";
      if (!/[0-9]/.test(formData.password)) newErrors.password = "رمز عبور باید حداقل یک عدد داشته باشد";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "رمز عبور مطابقت ندارد";
    }

    if (!agreeTerms) newErrors.terms = "برای ثبت‌نام باید با قوانین موافقت کنید";

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const success = await signup(formData.username, formData.password);
      if (success) {
        document.cookie = "auth-token=demo-token; path=/; max-age=86400";
        router.push("/");
      }
    } catch (error) {
      setErrors({ form: "خطایی رخ داد. لطفا دوباره تلاش کنید." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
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

      {/* Left side - Sign Up Form */}
      <div
        style={{
          flex: "0 0 45%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          position: "relative",
          zIndex: 10,
          overflowY: "auto",
        }}
      >
        {/* Form Container */}
        <div
          style={{
            width: "100%",
            maxWidth: "480px",
            background: theme === "dark" ? "rgba(16, 18, 27, 0.8)" : "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(20px)",
            border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.2)"}`,
            borderRadius: "32px",
            padding: "40px",
            boxShadow: theme === "dark" ? "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 212, 255, 0.1)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.2)",
          }}
        >
          {/* Logo and Welcome */}
          <div style={{ marginBottom: "32px" }}>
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
                📝
              </div>
              <div>
                <h1 style={{ fontSize: "1.8rem", fontWeight: "700", margin: 0, color: textColor }}>ایجاد حساب جدید</h1>
                <p style={{ fontSize: "0.9rem", color: theme === "dark" ? "#94a3b8" : "#64748b", margin: "4px 0 0 0" }}>به جمع کاربران هوشمند بپیوندید</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ width: "100%" }}>
            {/* Username Field */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600", color: theme === "dark" ? "#e2e8f0" : "#334155" }}>نام کاربری</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="username"
                  style={{
                    width: "100%",
                    padding: "14px 20px",
                    textIndent: "0px",
                    background: theme === "dark" ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.9)",
                    border: `2px solid ${errors.username ? "#ef4444" : "transparent"}`,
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
              {errors.username && <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "6px", marginRight: "4px" }}>{errors.username}</p>}
            </div>

            {/* Password Field */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600", color: theme === "dark" ? "#e2e8f0" : "#334155" }}>رمز عبور</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  style={{
                    width: "100%",
                    padding: "14px 20px",
                    textIndent: "0px",
                    background: theme === "dark" ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.9)",
                    border: `2px solid ${errors.password ? "#ef4444" : "transparent"}`,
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
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: "none",
                    color: theme === "dark" ? "#94a3b8" : "#64748b",
                    cursor: "pointer",
                    padding: "8px",
                    borderRadius: "12px",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {showPassword ? (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    ) : (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {errors.password && <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "6px", marginRight: "4px" }}>{errors.password}</p>}
            </div>

            {/* Password Strength Component */}
            <div style={{ marginBottom: "20px" }}>
              <PasswordStrength password={formData.password} />
            </div>

            {/* Confirm Password Field */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600", color: theme === "dark" ? "#e2e8f0" : "#334155" }}>تکرار رمز عبور</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  style={{
                    width: "100%",
                    padding: "14px 20px",
                    textIndent: "0px",
                    background: theme === "dark" ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.9)",
                    border: `2px solid ${errors.confirmPassword ? "#ef4444" : "transparent"}`,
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
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: "none",
                    color: theme === "dark" ? "#94a3b8" : "#64748b",
                    cursor: "pointer",
                    padding: "8px",
                    borderRadius: "12px",
                    transition: "all 0.2s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {showConfirmPassword ? (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    ) : (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {errors.confirmPassword && <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "6px", marginRight: "4px" }}>{errors.confirmPassword}</p>}
            </div>

            {/* Terms and Conditions */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    if (errors.terms) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.terms;
                        return newErrors;
                      });
                    }
                  }}
                  style={{
                    width: "20px",
                    height: "20px",
                    accentColor: accentColor,
                    borderRadius: "6px",
                  }}
                />
                <span style={{ fontSize: "0.9rem", color: theme === "dark" ? "#94a3b8" : "#64748b" }}>
                  <Link href="/terms" style={{ color: accentColor, textDecoration: "none" }}>
                    قوانین و مقررات
                  </Link>{" "}
                  را می‌پذیرم
                </span>
              </label>
              {errors.terms && <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "6px", marginRight: "4px" }}>{errors.terms}</p>}
            </div>

            {/* Error message */}
            {errors.form && (
              <div style={{ marginBottom: "24px", padding: "12px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "12px", color: "#ef4444", fontSize: "0.85rem", textAlign: "center" }}>
                {errors.form}
              </div>
            )}

            {/* Sign up button */}
            <button
              type="submit"
              disabled={isLoading || authLoading}
              style={{
                width: "100%",
                padding: "16px",
                background: `linear-gradient(135deg, ${accentColor}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`,
                color: "white",
                border: "none",
                borderRadius: "16px",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: isLoading || authLoading ? "not-allowed" : "pointer",
                opacity: isLoading || authLoading ? 0.7 : 1,
                transition: "all 0.3s ease",
                marginBottom: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: `0 10px 20px -5px ${accentColor}80`,
              }}
            >
              {isLoading || authLoading ? (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin-slow 1s linear infinite" }}>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" fill="none" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" fill="none" />
                  </svg>
                  <span>لطفا صبر کنید...</span>
                </>
              ) : (
                "ایجاد حساب"
              )}
            </button>

            {/* Login link */}
            <div style={{ textAlign: "center" }}>
              <span style={{ fontSize: "0.9rem", color: theme === "dark" ? "#94a3b8" : "#64748b" }}>قبلاً ثبت‌نام کرده‌اید؟ </span>
              <Link
                href="/auth/login"
                style={{
                  fontSize: "0.9rem",
                  color: accentColor,
                  fontWeight: "600",
                  textDecoration: "none",
                  marginRight: "4px",
                }}
              >
                وارد شوید
              </Link>
            </div>
          </form>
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
