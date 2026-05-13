// src/app/components/layout/Sidebar.tsx
"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

type NavItem = {
  path: string;
  label: string;
  icon: string;
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  console.log("Sidebar rendered, isOpen:", isOpen);
  const router = useRouter();
  const pathname = usePathname();
  const { theme } = useTheme();
  const { logout } = useAuth();

  // Navigation items
  const navItems: NavItem[] = [
    { path: "/", label: "داشبورد", icon: "🏠" },
    { path: "/create-person", label: "مدیریت اشخاص", icon: "➕" },
    { path: "/areas", label: "مدیریت نواحی", icon: "🗺️" },
    { path: "/rooms", label: "مدیریت اماکن", icon: "🏢" },
    { path: "/reports", label: "گزارشات جزیی", icon: "📈" },
    { path: "/attendance-reports", label: "گزارشات کلی", icon: "📊" },
  ];

  // Close sidebar when pressing Escape key
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscKey);
    return () => document.removeEventListener("keydown", handleEscKey);
  }, [isOpen, onClose]);

  const handleNavigation = (path: string) => {
    router.push(path);
    onClose();
  };

  const handleLogout = () => {
    logout();
    document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    onClose();
  };

  const sidebarStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    right: isOpen ? 0 : "-320px",
    width: "320px",
    height: "100vh",
    backgroundColor: theme === "dark" ? "rgba(17, 24, 39, 0.98)" : "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(20px)",
    boxShadow: theme === "dark" ? "-8px 0 32px rgba(0, 0, 0, 0.5)" : "-8px 0 32px rgba(0, 0, 0, 0.15)",
    transition: "right 0.3s ease-in-out",
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    borderLeft: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
  };

  const overlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(4px)",
    zIndex: 999,
    opacity: isOpen ? 1 : 0,
    visibility: isOpen ? "visible" : "hidden",
    transition: "opacity 0.3s ease-in-out, visibility 0.3s ease-in-out",
  };

  const getNavItemStyle = (path: string) => {
    const isActive = pathname === path;
    return {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "12px 20px",
      borderRadius: "12px",
      cursor: "pointer",
      transition: "all 0.2s ease",
      backgroundColor: isActive ? (theme === "dark" ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.1)") : "transparent",
      color: isActive ? (theme === "dark" ? "#60a5fa" : "#3b82f6") : theme === "dark" ? "#cbd5e1" : "#475569",
      fontWeight: isActive ? "600" : "500",
      borderRight: isActive ? `3px solid ${theme === "dark" ? "#60a5fa" : "#3b82f6"}` : "3px solid transparent",
    };
  };

  return (
    <>
      {/* Overlay */}
      <div style={overlayStyle} onClick={onClose} />

      {/* Sidebar */}
      <div id="sidebar" style={sidebarStyle}>
        {/* Header with close button */}
        <div
          style={{
            padding: "20px",
            borderBottom: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3
            style={{
              color: theme === "dark" ? "#00d4ff" : "#3b82f6",
              margin: 0,
              fontSize: "1.2rem",
            }}
          >
            منوی اصلی
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: theme === "dark" ? "#94a3b8" : "#64748b",
              padding: "4px 8px",
              borderRadius: "8px",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            ✕
          </button>
        </div>

        {/* Navigation Items */}
        <div style={{ flex: 1, padding: "12px" }}>
          {navItems.map((item) => (
            <div
              key={item.path}
              style={getNavItemStyle(item.path)}
              onClick={() => handleNavigation(item.path)}
              onMouseEnter={(e) => {
                if (pathname !== item.path) {
                  e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
                }
              }}
              onMouseLeave={(e) => {
                if (pathname !== item.path) {
                  e.currentTarget.style.backgroundColor = "transparent";
                }
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Footer Section with Logout */}
        <div
          style={{
            padding: "20px",
            borderTop: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
          }}
        >
          <div
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 20px",
              borderRadius: "12px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              backgroundColor: theme === "dark" ? "rgba(239, 68, 68, 0.1)" : "rgba(239, 68, 68, 0.05)",
              color: "#ef4444",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(239, 68, 68, 0.2)" : "rgba(239, 68, 68, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme === "dark" ? "rgba(239, 68, 68, 0.1)" : "rgba(239, 68, 68, 0.05)";
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>🚪</span>
            <span>خروج از حساب</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
