// src/app/components/layout/Layout.tsx
"use client";

import React, { ReactNode, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { useTheme } from "../../providers/ThemeProvider";

type LayoutProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  fastApiUrl?: string;
  wsUrl?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  fullWidth?: boolean;
};

const Layout: React.FC<LayoutProps> = ({
  children,
  title = "⚡ سامانه تشخیص چهره - AI Live Stream",
  subtitle = "ویدیو مستقیم از سرور AI - نمایش لحظه‌ای مهمانان و همکاران شناسایی شده",
  fastApiUrl = "http://127.0.0.1:9000",
  wsUrl = "ws://192.168.10.6:8080",
  showHeader = true,
  showFooter = true,
  fullWidth = true,
}) => {
  const { theme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuClick = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div
      style={{
        height: "100vh", // Full viewport height
        display: "flex",
        flexDirection: "column",
        background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 50%, #f8fafc 100%)",
        color: theme === "dark" ? "#ffffff" : "#1e293b",
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        padding: "15px",
        overflow: "hidden", // Prevent body scroll
        direction: "rtl",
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
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            overflow: hidden;
            margin: 0;
            padding: 0;
          }
        `}
      </style>

      {showHeader && <Header title={title} subtitle={subtitle} onMenuClick={handleMenuClick} />}

      <main
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden", // Important for containing children
        }}
      >
        {children}
      </main>

      {showFooter && <Footer fastApiUrl={fastApiUrl} wsUrl={wsUrl} totalPersons={0} />}

      <Sidebar isOpen={isSidebarOpen} onClose={handleCloseSidebar} />
    </div>
  );
};

export default Layout;
