// src/app/components/layout/Header.tsx
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "../ui/ThemeToggle";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";

type HeaderProps = {
  title: string;
  subtitle: string;
  className?: string;
  showThemeToggle?: boolean;
  showBackButton?: boolean;
  children?: React.ReactNode;
  onMenuClick?: () => void;
};

const Header: React.FC<HeaderProps> = ({ title, subtitle, className, showThemeToggle = true, showBackButton = false, children, onMenuClick }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const glassStyle: React.CSSProperties = {
    background: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "linear-gradient(135deg, #ffffff 0%, #f8faff 100%)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(59, 130, 246, 0.2)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(59, 130, 246, 0.15)",
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setShowUserMenu(false);
  };

  const menuItems = [
    { label: "پروفایل", icon: "👤", action: () => console.log("Profile - Coming soon") },
    { label: "تنظیمات", icon: "⚙️", action: () => console.log("Settings - Coming soon") },
    { label: "راهنما", icon: "❓", action: () => console.log("Help") },
    { divider: true },
    { label: "خروج", icon: "🚪", action: handleLogout, danger: true },
  ];

  const getButtonStyle = () => {
    const baseStyle = {
      padding: "5px 12px 5px 8px",
      borderRadius: "50px",
      border: "none",
      cursor: "pointer",
      fontWeight: "500",
      fontSize: "0.8rem",
      display: "flex",
      alignItems: "center",
      gap: "5px",
      transition: "all 0.3s ease",
      backdropFilter: "blur(8px)",
      height: "30px",
    };

    if (theme === "dark") {
      return {
        ...baseStyle,
        background: "rgba(255, 255, 255, 0.05)",
        color: "#cbd5e1",
      };
    }

    return {
      ...baseStyle,
      background: "rgba(59, 130, 246, 0.1)",
      color: "#3b82f6",
      border: "1px solid rgba(59, 130, 246, 0.3)",
    };
  };

  return (
    <header
      className={className}
      style={{
        textAlign: "center",
        marginBottom: "12px",
        padding: "12px 16px",
        ...glassStyle,
        borderRadius: "16px",
        animation: "fadeIn 0.8s ease-out",
        position: "relative",
        minHeight: "60px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        zIndex: 100,
      }}
    >
      {/* LEFT side - Back button (Return to main page) */}
      <div
        style={{
          position: "absolute",
          left: "16px",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        {showBackButton && (
          <button
            onClick={() => router.push("/")}
            style={getButtonStyle()}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              } else {
                e.currentTarget.style.background = "rgba(59, 130, 246, 0.15)";
              }
              e.currentTarget.style.gap = "7px";
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              } else {
                e.currentTarget.style.background = "rgba(59, 130, 246, 0.1)";
              }
              e.currentTarget.style.gap = "5px";
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>←</span>
            صفحه اصلی
          </button>
        )}
      </div>

      {/* RIGHT side - Theme toggle, Profile button, and Menu button (in this order from right to left) */}
      <div
        style={{
          position: "absolute",
          right: "16px",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          direction: "ltr", // This ensures buttons are in correct order from right to left
        }}
      >
        {/* Theme Toggle - Rightmost */}
        {showThemeToggle && <ThemeToggle />}

        {/* User Profile Button with Dropdown - Next to Theme Toggle */}
        {user && (
          <div ref={userMenuRef} style={{ position: "relative", zIndex: 2000 }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 12px 4px 8px",
                background: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.05)",
                borderRadius: "50px",
                border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.2)"}`,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.05)";
              }}
            >
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${theme === "dark" ? "#00d4ff" : "#3b82f6"}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                }}
              >
                {user.username?.charAt(0) || "👤"}
              </div>
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: "500",
                  color: theme === "dark" ? "#e2e8f0" : "#1e293b",
                  maxWidth: "120px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user.username || "کاربر"}
              </span>
              <span style={{ fontSize: "0.7rem", color: theme === "dark" ? "#94a3b8" : "#64748b" }}>▼</span>
            </button>

            {/* Dropdown Menu - appears above the button */}
            {showUserMenu && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)", // ← Changed from "bottom" to "top"
                  right: 0,
                  minWidth: "200px",
                  backgroundColor: theme === "dark" ? "rgba(17, 24, 39, 0.98)" : "rgba(255, 255, 255, 0.98)",
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
                  borderRadius: "12px",
                  boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.15)",
                  zIndex: 10000,
                  overflow: "hidden",
                }}
              >
                {menuItems.map((item, index) => {
                  if ("divider" in item && item.divider) {
                    return (
                      <div
                        key={`divider-${index}`}
                        style={{
                          height: "1px",
                          backgroundColor: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
                          margin: "4px 0",
                        }}
                      />
                    );
                  }

                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        if (item.action) {
                          item.action();
                        }
                        setShowUserMenu(false);
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        color: item.danger ? "#ef4444" : theme === "dark" ? "#e2e8f0" : "#1e293b",
                        fontSize: "0.9rem",
                        textAlign: "right",
                        fontFamily: "inherit",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <span style={{ fontSize: "1rem" }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Hamburger Menu Button - Leftmost of the right section (closest to the center) */}
        <button
          id="menu-button"
          onClick={onMenuClick}
          style={{
            background: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.1)",
            border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.2)"}`,
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.15)";
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.1)";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <div
            style={{
              width: "18px",
              height: "2px",
              backgroundColor: theme === "dark" ? "#e2e8f0" : "#475569",
              borderRadius: "2px",
              transition: "all 0.3s ease",
            }}
          />
          <div
            style={{
              width: "18px",
              height: "2px",
              backgroundColor: theme === "dark" ? "#e2e8f0" : "#475569",
              borderRadius: "2px",
              transition: "all 0.3s ease",
            }}
          />
          <div
            style={{
              width: "18px",
              height: "2px",
              backgroundColor: theme === "dark" ? "#e2e8f0" : "#475569",
              borderRadius: "2px",
              transition: "all 0.3s ease",
            }}
          />
        </button>
      </div>

      {/* Title and subtitle */}
      <div style={{ padding: "0 180px" }}>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: "700",
            marginBottom: "4px",
            color: theme === "dark" ? "#00d4ff" : "#1e293b",
            letterSpacing: "-0.2px",
            lineHeight: "1.1",
          }}
        >
          {title}
        </h1>
        <p
          style={{
            color: theme === "dark" ? "#94a3b8" : "#64748b",
            fontSize: "0.85rem",
            fontWeight: "300",
            lineHeight: "1.2",
            margin: 0,
          }}
        >
          {subtitle}
        </p>
      </div>

      {children}
    </header>
  );
};

export default Header;
