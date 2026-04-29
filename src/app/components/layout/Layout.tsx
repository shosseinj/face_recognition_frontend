// src/app/components/layout/Layout.tsx
"use client";

import React, { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useTheme } from "../../providers/ThemeProvider";

type LayoutProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  fastApiUrl?: string;
  wsUrl?: string;
  showHeader?: boolean;
  showFooter?: boolean;
};

const Layout: React.FC<LayoutProps> = ({
  children,
  title = "⚡ سامانه تشخیص چهره - AI Live Stream",
  subtitle = "ویدیو مستقیم از سرور AI - نمایش لحظه‌ای مهمانان و همکاران شناسایی شده",
  fastApiUrl = "http://192.168.10.13:9000",
  wsUrl = "ws://192.168.10.6:8080",
  showHeader = true,
  showFooter = true,
}) => {
  const { theme } = useTheme(); // Move inside component

  return (
    <div
      style={{
        minHeight: "100vh",
        background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 50%, #f8fafc 100%)",
        color: theme === "dark" ? "#ffffff" : "#1e293b",
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        padding: "20px",
        overflowX: "hidden",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>
        {`
          ::-webkit-scrollbar {
            width: 6px;
          }
          ::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 4px;
          }
          ::-webkit-scrollbar-thumb {
            background: linear-gradient(180deg, #00d4ff, #a855f7);
            border-radius: 4px;
          }
          
          /* Prevent body scroll */
          body {
            overflow: hidden;
            margin: 0;
            padding: 0;
          }
        `}
      </style>

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          width: "100%",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {showHeader && <Header title={title} subtitle={subtitle} />}

        <main
          style={{
            flex: 1,
            minHeight: 0, // Critical for flex children
            display: "flex",
            flexDirection: "column",
          }}
        >
          {children}
        </main>

        {showFooter && <Footer fastApiUrl={fastApiUrl} wsUrl={wsUrl} totalPersons={0} />}
      </div>
    </div>
  );
};

export default Layout;
