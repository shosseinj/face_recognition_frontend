// src/app/components/layout/Header.tsx
import React from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "../ui/ThemeToggle";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";

type HeaderProps = {
  title: string;
  subtitle: string;
  className?: string;
  showReportsButton?: boolean;
  showAttendanceButton?: boolean;
  showAreasButton?: boolean; // NEW: Areas management button
  showThemeToggle?: boolean;
  showBackButton?: boolean;
  showCreatePersonButton?: boolean;
  showUserMenu?: boolean;
  children?: React.ReactNode;
};

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  className,
  showReportsButton = false,
  showAttendanceButton = false,
  showAreasButton = false, // NEW
  showThemeToggle = true,
  showBackButton = false,
  showCreatePersonButton = false,
  showUserMenu = true,
  children,
}) => {
  const router = useRouter();
  const { theme } = useTheme();
  const { user, logout } = useAuth();

  // Improved light mode gradient
  const glassStyle: React.CSSProperties = {
    background: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "linear-gradient(135deg, #ffffff 0%, #f8faff 100%)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(59, 130, 246, 0.2)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(59, 130, 246, 0.15)",
  };

  // Button styles based on theme
  const getButtonStyle = (type: "default" | "create" | "reports" | "attendance" | "areas" | "logout" = "default") => {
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
      switch (type) {
        case "logout":
          return {
            ...baseStyle,
            background: "rgba(239, 68, 68, 0.2)",
            color: "#ef4444",
            border: "1px solid rgba(239, 68, 68, 0.3)",
          };
        case "attendance":
          return {
            ...baseStyle,
            background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
            color: "white",
            border: "1px solid rgba(139, 92, 246, 0.5)",
          };
        case "areas":
          return {
            ...baseStyle,
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "white",
            border: "1px solid rgba(16, 185, 129, 0.5)",
          };
        default:
          return {
            ...baseStyle,
            background: "rgba(255, 255, 255, 0.05)",
            color: "#cbd5e1",
          };
      }
    }

    // Light mode
    switch (type) {
      case "create":
        return {
          ...baseStyle,
          background: "linear-gradient(135deg, #10b981, #059669)",
          color: "white",
          boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
        };
      case "reports":
        return {
          ...baseStyle,
          background: "linear-gradient(135deg, #3b82f6, #2563eb)",
          color: "white",
          boxShadow: "0 2px 8px rgba(59, 130, 246, 0.3)",
        };
      case "attendance":
        return {
          ...baseStyle,
          background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
          color: "white",
          boxShadow: "0 2px 8px rgba(139, 92, 246, 0.3)",
        };
      case "areas":
        return {
          ...baseStyle,
          background: "linear-gradient(135deg, #10b981, #059669)",
          color: "white",
          boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)",
        };
      case "logout":
        return {
          ...baseStyle,
          background: "rgba(239, 68, 68, 0.1)",
          color: "#ef4444",
          border: "1px solid rgba(239, 68, 68, 0.3)",
        };
      default:
        return {
          ...baseStyle,
          background: "rgba(59, 130, 246, 0.1)",
          color: "#3b82f6",
          border: "1px solid rgba(59, 130, 246, 0.3)",
        };
    }
  };

  const handleLogout = () => {
    logout();
    document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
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
      }}
    >
      {/* Left side controls */}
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
        {/* Areas Management Button - NEW */}
        {showAreasButton && (
          <button
            onClick={() => router.push("/areas")}
            style={getButtonStyle("areas")}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.transform = "translateY(-2px)";
              } else {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.4)";
              }
              e.currentTarget.style.gap = "7px";
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.transform = "translateY(0)";
              } else {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(16, 185, 129, 0.3)";
              }
              e.currentTarget.style.gap = "5px";
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>🗺️</span>
            مدیریت نواحی
          </button>
        )}

        {/* Create Person Button */}
        {showCreatePersonButton && (
          <button
            onClick={() => router.push("/create-person")}
            style={getButtonStyle("create")}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.gap = "7px";
              } else {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.4)";
              }
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.gap = "5px";
              } else {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(16, 185, 129, 0.3)";
              }
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>➕</span>
            مدیریت اشخاص
          </button>
        )}

        {/* Back Button */}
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

        {/* Reports Button */}
        {showReportsButton && (
          <button
            onClick={() => router.push("/reports")}
            style={getButtonStyle("reports")}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              } else {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.4)";
              }
              e.currentTarget.style.gap = "7px";
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              } else {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(59, 130, 246, 0.3)";
              }
              e.currentTarget.style.gap = "5px";
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>📊</span>
            گزارشات جزیی
          </button>
        )}

        {/* Attendance Reports Button */}
        {showAttendanceButton && (
          <button
            onClick={() => router.push("/attendance-reports")}
            style={getButtonStyle("attendance")}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "linear-gradient(135deg, #a78bfa, #7c3aed)";
              } else {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(139, 92, 246, 0.4)";
              }
              e.currentTarget.style.gap = "7px";
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "linear-gradient(135deg, #8b5cf6, #6d28d9)";
              } else {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(139, 92, 246, 0.3)";
              }
              e.currentTarget.style.gap = "5px";
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>📋</span>
            گزارشات کلی
          </button>
        )}

        {showThemeToggle && <ThemeToggle />}
        {children}
      </div>

      {/* Right side - User menu and logout */}
      {showUserMenu && user && (
        <div
          style={{
            position: "absolute",
            right: "16px",
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {/* User info */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "4px 12px 4px 8px",
              background: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.05)",
              borderRadius: "50px",
              border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(59, 130, 246, 0.2)"}`,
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
              {user.name?.charAt(0) || user.email?.charAt(0) || "👤"}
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
              {user.name || user.email?.split("@")[0] || "کاربر"}
            </span>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            style={getButtonStyle("logout")}
            onMouseEnter={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.3)";
              } else {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.15)";
              }
              e.currentTarget.style.gap = "7px";
            }}
            onMouseLeave={(e) => {
              if (theme === "dark") {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)";
              } else {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
              }
              e.currentTarget.style.gap = "5px";
            }}
            title="خروج از حساب کاربری"
          >
            <span style={{ fontSize: "0.9rem" }}>🚪</span>
            خروج
          </button>
        </div>
      )}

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
    </header>
  );
};

export default Header;
