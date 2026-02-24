// src/app/components/ui/PersianComboBox.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useTheme } from "../../providers/ThemeProvider";

interface Option {
  value: number;
  label: string;
}

interface ComboBoxProps {
  options: Option[];
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  label?: string;
  icon?: string;
  width?: string;
  className?: string;
}

const ComboBox: React.FC<ComboBoxProps> = ({ options, value, onChange, placeholder = "انتخاب کنید", label, icon, width = "100%", className = "" }) => {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const comboBoxRef = useRef<HTMLDivElement>(null);

  // Find selected option label
  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = selectedOption?.label || placeholder;

  // Filter options based on search
  const filteredOptions = options.filter((opt) => opt.label.toLowerCase().includes(searchTerm.toLowerCase()));

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (comboBoxRef.current && !comboBoxRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setSearchTerm("");
    }
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
    border: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
    hover: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
  };

  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.95)" : "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(12px)",
    border: `1px solid ${textColors.border}`,
    boxShadow: theme === "dark" ? "0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 212, 255, 0.1)" : "0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(59, 130, 246, 0.1)",
  };

  return (
    <div
      ref={comboBoxRef}
      style={{
        position: "relative",
        width,
        zIndex: isOpen ? 9999 : 1,
      }}
      className={className}
      onKeyDown={handleKeyDown}
    >
      {/* Label */}
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: "6px",
            fontSize: "0.8rem",
            color: textColors.secondary,
            fontWeight: "600",
            letterSpacing: "0.3px",
          }}
        >
          {label}
        </label>
      )}

      {/* Main button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "100%",
          padding: "10px 14px",
          background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
          border: `1px solid ${textColors.border}`,
          borderRadius: "10px",
          color: textColors.primary,
          fontSize: "0.9rem",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          transition: "all 0.2s ease",
          outline: "none",
          ...(isOpen ? glassStyle : {}),
        }}
        onMouseEnter={(e) => {
          if (!isOpen) {
            e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
          }
        }}
        onMouseLeave={(e) => {
          if (!isOpen) {
            e.currentTarget.style.background = theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)";
          }
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
          {icon && <span style={{ color: textColors.accent, fontSize: "1rem" }}>{icon}</span>}
          <span
            style={{
              color: selectedOption ? textColors.primary : textColors.secondary,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {displayValue}
          </span>
        </div>
        <span
          style={{
            color: textColors.accent,
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 0.2s ease",
            fontSize: "0.8rem",
          }}
        >
          ▼
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "8px",
            ...glassStyle,
            borderRadius: "12px",
            padding: "8px",
            zIndex: 10000,
            maxHeight: "300px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Search input */}
          <div style={{ padding: "4px", marginBottom: "4px" }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو..."
              style={{
                width: "100%",
                padding: "8px 12px",
                background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
                border: `1px solid ${textColors.border}`,
                borderRadius: "8px",
                color: textColors.primary,
                fontSize: "0.85rem",
                outline: "none",
                fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
              }}
              autoFocus
            />
          </div>

          {/* Options list */}
          <div
            style={{
              overflowY: "auto",
              maxHeight: "200px",
              padding: "4px",
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    background: value === option.value ? `linear-gradient(135deg, ${textColors.accent}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})` : "none",
                    border: "none",
                    borderRadius: "8px",
                    color: value === option.value ? "white" : textColors.primary,
                    fontSize: "0.9rem",
                    textAlign: "right",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    marginBottom: "2px",
                  }}
                  onMouseEnter={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.background = textColors.hover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.background = "none";
                    }
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {icon && <span style={{ opacity: 0.7 }}>{icon}</span>}
                    {option.label}
                    {value === option.value && <span style={{ marginRight: "auto" }}>✓</span>}
                  </div>
                </button>
              ))
            ) : (
              <div
                style={{
                  padding: "16px",
                  textAlign: "center",
                  color: textColors.secondary,
                  fontSize: "0.85rem",
                }}
              >
                موردی یافت نشد
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ComboBox;
