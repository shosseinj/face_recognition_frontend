// src/app/layout.tsx (update)
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./providers/ThemeProvider";
import { AuthProvider } from "./providers/AuthProvider"; // Add this

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Face Recognition System",
  description: "AI Face Recognition System with Light/Dark Mode",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" suppressHydrationWarning>
      <head>
        {/* Load AG Grid CSS from local files */}
        <link rel="stylesheet" href="/styles/ag-grid/ag-grid.css" />
        <link rel="stylesheet" href="/styles/ag-grid/ag-theme-alpine.css" />
        <link rel="stylesheet" href="/styles/ag-grid/ag-theme-alpine-dark.css" />

        {/* Load AG Grid scripts */}
        <script src="/ag-grid/ag-grid-community.min.js" async />
        <script src="/ag-grid/ag-grid-enterprise.min.js" async />
      </head>
      <body className={`${geistSans.variable} antialiased`}>
        <ThemeProvider>
          <AuthProvider>
            {" "}
            {/* Wrap with AuthProvider */}
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
