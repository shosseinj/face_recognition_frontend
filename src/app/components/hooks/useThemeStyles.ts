// src/app/hooks/useThemeStyles.ts
import { useTheme } from "../../providers/ThemeProvider";

export const useThemeStyles = () => {
  const { theme } = useTheme();

  const getGlassStyle = () => ({
    background: theme === "dark" ? "rgba(16, 18, 27, 0.7)" : "rgba(255, 255, 255, 0.8)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
  });

  const getTextColors = () => ({
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
  });

  const getGradients = () => ({
    background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 50%, #f8fafc 100%)",
    header: theme === "dark" ? "linear-gradient(90deg, #00d4ff, #0088ff, #a855f7)" : "linear-gradient(90deg, #3b82f6, #1d4ed8, #7c3aed)",
    button: {
      primary: theme === "dark" ? "linear-gradient(135deg, #00d4ff, #0088ff)" : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
      danger: theme === "dark" ? "linear-gradient(135deg, #dc2626, #991b1b)" : "linear-gradient(135deg, #ef4444, #dc2626)",
      success: theme === "dark" ? "linear-gradient(135deg, #16a34a, #15803d)" : "linear-gradient(135deg, #10b981, #059669)",
    },
  });

  return {
    theme,
    getGlassStyle,
    getTextColors,
    getGradients,
  };
};
