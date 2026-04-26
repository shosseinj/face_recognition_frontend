// src/app/providers/ThemeProvider.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    // Check localStorage or system preference on initial load
    const savedTheme = localStorage.getItem("theme") as Theme;
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme) {
      setTheme(savedTheme);
    } else if (systemPrefersDark) {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  }, []);

  useEffect(() => {
    // Update document class and localStorage when theme changes
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// src/app/providers/ThemeProvider.tsx
// "use client";

// import React, { createContext, useContext, useEffect, useState } from "react";

// type Theme = "light" | "dark";

// interface ThemeColors {
//   background: string;
//   foreground: string;
//   card: string;
//   cardForeground: string;
//   popover: string;
//   popoverForeground: string;
//   primary: string;
//   primaryForeground: string;
//   secondary: string;
//   secondaryForeground: string;
//   muted: string;
//   mutedForeground: string;
//   accent: string;
//   accentForeground: string;
//   destructive: string;
//   destructiveForeground: string;
//   border: string;
//   inputBackground: string;
//   ring: string;
//   disabled: string;
// }

// interface TextColors {
//   primary: string;
//   secondary: string;
//   muted: string;
// }

// interface ThemeContextType {
//   theme: Theme;
//   colors: ThemeColors;
//   textColors: TextColors;
//   toggleTheme: () => void;
//   setTheme: (theme: Theme) => void;
// }

// const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// // Light theme colors
// const lightColors: ThemeColors = {
//   background: "#ffffff",
//   foreground: "#020817",
//   card: "#ffffff",
//   cardForeground: "#020817",
//   popover: "#ffffff",
//   popoverForeground: "#020817",
//   primary: "#2563eb",
//   primaryForeground: "#f8fafc",
//   secondary: "#f1f5f9",
//   secondaryForeground: "#0f172a",
//   muted: "#f1f5f9",
//   mutedForeground: "#64748b",
//   accent: "#f1f5f9",
//   accentForeground: "#0f172a",
//   destructive: "#ef4444",
//   destructiveForeground: "#f8fafc",
//   border: "#e2e8f0",
//   inputBackground: "#ffffff",
//   ring: "#3b82f6",
//   disabled: "#94a3b8",
// };

// const lightTextColors: TextColors = {
//   primary: "#020817",
//   secondary: "#475569",
//   muted: "#64748b",
// };

// // Dark theme colors
// const darkColors: ThemeColors = {
//   background: "#0f172a",
//   foreground: "#f8fafc",
//   card: "#1e293b",
//   cardForeground: "#f8fafc",
//   popover: "#1e293b",
//   popoverForeground: "#f8fafc",
//   primary: "#3b82f6",
//   primaryForeground: "#020817",
//   secondary: "#334155",
//   secondaryForeground: "#f1f5f9",
//   muted: "#1e293b",
//   mutedForeground: "#94a3b8",
//   accent: "#334155",
//   accentForeground: "#f1f5f9",
//   destructive: "#7f1d1d",
//   destructiveForeground: "#fef2f2",
//   border: "#334155",
//   inputBackground: "#1e293b",
//   ring: "#3b82f6",
//   disabled: "#475569",
// };

// const darkTextColors: TextColors = {
//   primary: "#f8fafc",
//   secondary: "#cbd5e1",
//   muted: "#94a3b8",
// };

// export function ThemeProvider({ children }: { children: React.ReactNode }) {
//   const [theme, setTheme] = useState<Theme>("dark");

//   useEffect(() => {
//     // Check localStorage or system preference on initial load
//     const savedTheme = localStorage.getItem("theme") as Theme;
//     const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

//     if (savedTheme) {
//       setTheme(savedTheme);
//     } else if (systemPrefersDark) {
//       setTheme("dark");
//     } else {
//       setTheme("light");
//     }
//   }, []);

//   useEffect(() => {
//     // Update document class and localStorage when theme changes
//     document.documentElement.classList.remove("light", "dark");
//     document.documentElement.classList.add(theme);
//     localStorage.setItem("theme", theme);
//   }, [theme]);

//   const toggleTheme = () => {
//     setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
//   };

//   // Get colors based on current theme
//   const colors = theme === "light" ? lightColors : darkColors;
//   const textColors = theme === "light" ? lightTextColors : darkTextColors;

//   return (
//     <ThemeContext.Provider
//       value={{
//         theme,
//         colors,
//         textColors,
//         toggleTheme,
//         setTheme,
//       }}
//     >
//       {children}
//     </ThemeContext.Provider>
//   );
// }

// export function useTheme() {
//   const context = useContext(ThemeContext);
//   if (context === undefined) {
//     throw new Error("useTheme must be used within a ThemeProvider");
//   }
//   return context;
// }
