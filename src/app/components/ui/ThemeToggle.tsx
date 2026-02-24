// src/app/components/ui/ThemeToggle.tsx
"use client";

import { useTheme } from "../../providers/ThemeProvider";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleToggle = () => {
    setIsAnimating(true);
    toggleTheme();
    setTimeout(() => setIsAnimating(false), 300);
  };

  // SVG Icons
  const SunIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );

  const MoonIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );

  // Container styles
  const containerStyle = {
    position: "relative" as const,
    width: "70px",
    height: "34px",
    borderRadius: "50px",
    background: theme === "dark" ? "linear-gradient(135deg, #4338ca, #7c3aed, #a855f7)" : "linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: theme === "dark" ? "0 4px 20px rgba(124, 58, 237, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.1)" : "0 4px 20px rgba(245, 158, 11, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.1)",
    overflow: "hidden" as const,
    border: theme === "dark" ? "1px solid rgba(124, 58, 237, 0.3)" : "1px solid rgba(245, 158, 11, 0.3)",
  };

  // Slider styles
  const sliderStyle = {
    position: "absolute" as const,
    top: "3px",
    left: theme === "dark" ? "39px" : "3px",
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    background: theme === "dark" ? "radial-gradient(circle at 30% 30%, #fef3c7, #fbbf24)" : "radial-gradient(circle at 30% 30%, #1e293b, #0f172a)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: theme === "dark" ? "0 2px 10px rgba(0, 0, 0, 0.3), 0 0 12px rgba(251, 191, 36, 0.4)" : "0 2px 10px rgba(255, 255, 255, 0.2), 0 0 12px rgba(30, 41, 59, 0.4)",
    transform: isAnimating ? "scale(0.9)" : "scale(1)",
    color: theme === "dark" ? "#92400e" : "#fbbf24",
  };

  // Background icons (sun/moon) styles
  const backgroundIconStyle = {
    position: "absolute" as const,
    top: "50%",
    transform: "translateY(-50%)",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  if (!isMounted) {
    return (
      <div style={containerStyle}>
        <div style={sliderStyle}></div>
      </div>
    );
  }

  return (
    <div
      onClick={handleToggle}
      style={containerStyle}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.05)";
        e.currentTarget.style.boxShadow = theme === "dark" ? "0 6px 25px rgba(124, 58, 237, 0.6), 0 0 20px rgba(124, 58, 237, 0.3)" : "0 6px 25px rgba(245, 158, 11, 0.6), 0 0 20px rgba(245, 158, 11, 0.3)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = theme === "dark" ? "0 4px 20px rgba(124, 58, 237, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.1)" : "0 4px 20px rgba(245, 158, 11, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.1)";
      }}
    >
      {/* Sun icon on left */}
      <div
        style={{
          ...backgroundIconStyle,
          left: "10px",
          opacity: theme === "dark" ? 0.3 : 0.8,
          color: theme === "dark" ? "#fbbf24" : "#92400e",
        }}
      >
        <SunIcon />
      </div>

      {/* Moon icon on right */}
      <div
        style={{
          ...backgroundIconStyle,
          right: "10px",
          opacity: theme === "dark" ? 0.8 : 0.3,
          color: theme === "dark" ? "#fef3c7" : "#a855f7",
        }}
      >
        <MoonIcon />
      </div>

      {/* Slider with current icon */}
      <div style={sliderStyle}>
        <div
          style={{
            transform: isAnimating ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.3s ease",
          }}
        >
          {theme === "dark" ? <MoonIcon /> : <SunIcon />}
        </div>
      </div>

      {/* Optional: Add glow effect */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: "50px",
          background: theme === "dark" ? "radial-gradient(circle at 70% 50%, rgba(124, 58, 237, 0.2), transparent 70%)" : "radial-gradient(circle at 30% 50%, rgba(245, 158, 11, 0.2), transparent 70%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
