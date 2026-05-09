// components/modals/ImportModal.tsx
"use client";

import { useState } from "react";
import { useTheme } from "../../providers/ThemeProvider";

type ImportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
  baseUrl: string;
  updateExisting?: boolean;
  skipInvalidRows?: boolean;
};

export default function ImportModal({ isOpen, onClose, onImportSuccess, baseUrl, updateExisting = false, skipInvalidRows = true }: ImportModalProps) {
  const { theme } = useTheme();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showOptions, setShowOptions] = useState(true);

  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.95)" : "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
  };

  const textColor = theme === "dark" ? "#ffffff" : "#1e293b";

  // Download template
  const handleDownloadTemplate = async () => {
    try {
      setError("");
      setIsLoading(true);

      const response = await fetch(`${baseUrl}/personnel/import-template`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the blob from response
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // Extract filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "قالب_ورود_پرسنل.xlsx";
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename\*=utf-8''(.+)/);
        if (filenameMatch) {
          filename = decodeURIComponent(filenameMatch[1]);
        }
      }

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setSuccessMessage("قالب با موفقیت دانلود شد!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error("Error downloading template:", err);
      setError("خطا در دانلود قالب");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check if file is Excel (.xlsx or .xls)
      const validExtensions = [".xlsx", ".xls"];
      const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();

      if (!validExtensions.includes(fileExtension)) {
        setError("لطفاً فایل اکسل معتبر (xlsx یا xls) انتخاب کنید");
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
      setError("");
    }
  };

  // Handle file upload and import
  const handleImport = async () => {
    if (!selectedFile) {
      setError("لطفاً ابتدا فایل اکسل را انتخاب کنید");
      return;
    }

    try {
      setError("");
      setSuccessMessage("");
      setIsLoading(true);
      setUploadProgress(0);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const url = new URL(`${baseUrl}/personnel/import-excel`);
      url.searchParams.append("update_existing", String(updateExisting));
      url.searchParams.append("skip_invalid_rows", String(skipInvalidRows));

      const response = await fetch(url.toString(), {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Import result:", result);

      setSuccessMessage("فایل با موفقیت وارد شد!");
      setSelectedFile(null);

      // Reset file input
      const fileInput = document.getElementById("excel-file-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      // Call success callback to refresh data
      setTimeout(() => {
        onImportSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Error importing file:", err);
      setError(err instanceof Error ? err.message : "خطا در وارد کردن فایل");
      setUploadProgress(0);
    } finally {
      setIsLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          ...glassStyle,
          padding: "32px",
          borderRadius: "20px",
          maxWidth: "500px",
          width: "90%",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <span style={{ fontSize: "3rem" }}>📊</span>
          <h2 style={{ color: textColor, marginTop: "12px", marginBottom: "8px" }}>وارد کردن از اکسل</h2>
          <p style={{ color: theme === "dark" ? "#94a3b8" : "#64748b", fontSize: "0.85rem" }}>با استفاده از فایل اکسل، اشخاص را به صورت گروهی اضافه کنید</p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div
            style={{
              marginBottom: "20px",
              padding: "12px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "8px",
              color: "#ef4444",
              fontSize: "0.85rem",
              textAlign: "center",
            }}
          >
            ❌ {error}
          </div>
        )}

        {successMessage && !isLoading && (
          <div
            style={{
              marginBottom: "20px",
              padding: "12px",
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              borderRadius: "8px",
              color: "#22c55e",
              fontSize: "0.85rem",
              textAlign: "center",
            }}
          >
            ✅ {successMessage}
          </div>
        )}

        {/* Option Buttons */}
        {showOptions && !isLoading && (
          <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
            <button
              onClick={handleDownloadTemplate}
              style={{
                flex: 1,
                padding: "14px",
                background: theme === "dark" ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.1)",
                border: `1px solid ${theme === "dark" ? "rgba(59, 130, 246, 0.3)" : "rgba(59, 130, 246, 0.2)"}`,
                borderRadius: "12px",
                color: theme === "dark" ? "#60a5fa" : "#3b82f6",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.3s ease",
              }}
            >
              📥 دانلود قالب
            </button>
            <label
              htmlFor="excel-file-input"
              style={{
                flex: 1,
                padding: "14px",
                background: theme === "dark" ? "rgba(16, 185, 129, 0.2)" : "rgba(16, 185, 129, 0.1)",
                border: `1px solid ${theme === "dark" ? "rgba(16, 185, 129, 0.3)" : "rgba(16, 185, 129, 0.2)"}`,
                borderRadius: "12px",
                color: theme === "dark" ? "#34d399" : "#10b981",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.3s ease",
              }}
            >
              📂 انتخاب فایل
            </label>
          </div>
        )}

        {/* File Input (hidden) */}
        <input id="excel-file-input" type="file" accept=".xlsx,.xls" onChange={handleFileSelect} style={{ display: "none" }} />

        {/* Selected File Info */}
        {selectedFile && !isLoading && (
          <div
            style={{
              marginBottom: "20px",
              padding: "12px",
              background: theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: "0.9rem", color: textColor }}>📄 {selectedFile.name}</span>
            <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{(selectedFile.size / 1024).toFixed(1)} KB</span>
          </div>
        )}

        {/* Import Options */}
        {selectedFile && !isLoading && (
          <div
            style={{
              marginBottom: "20px",
              padding: "16px",
              background: theme === "dark" ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.02)",
              borderRadius: "12px",
            }}
          >
            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                <input type="checkbox" defaultChecked={updateExisting} onChange={(e) => (updateExisting = e.target.checked)} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                <span style={{ fontSize: "0.85rem", color: textColor }}>به‌روزرسانی پرسنل موجود در صورت وجود کد ملی</span>
              </label>
            </div>
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                <input type="checkbox" defaultChecked={skipInvalidRows} onChange={(e) => (skipInvalidRows = e.target.checked)} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                <span style={{ fontSize: "0.85rem", color: textColor }}>رد شدن از سطرهای نامعتبر و ادامه پردازش</span>
              </label>
            </div>
          </div>
        )}

        {/* Loading Progress Bar */}
        {isLoading && (
          <div style={{ marginBottom: "24px" }}>
            <div
              style={{
                width: "100%",
                height: "8px",
                background: theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
                borderRadius: "4px",
                overflow: "hidden",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  width: `${uploadProgress}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #3b82f6, #a855f7)",
                  transition: "width 0.3s ease",
                  borderRadius: "4px",
                }}
              />
            </div>
            <p style={{ textAlign: "center", fontSize: "0.85rem", color: "#94a3b8" }}>{uploadProgress < 100 ? "در حال بارگذاری و پردازش..." : "پردازش کامل شد!"}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
          {selectedFile && !isLoading && (
            <button
              onClick={handleImport}
              style={{
                flex: 1,
                padding: "12px",
                background: "linear-gradient(135deg, #3b82f6, #a855f7)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "0.9rem",
                transition: "all 0.3s ease",
              }}
            >
              🚀 شروع وارد کردن
            </button>
          )}
          <button
            onClick={onClose}
            disabled={isLoading}
            style={{
              flex: selectedFile && !isLoading ? 0.5 : 1,
              padding: "12px 24px",
              background: "transparent",
              color: textColor,
              border: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"}`,
              borderRadius: "10px",
              cursor: isLoading ? "not-allowed" : "pointer",
              fontWeight: "600",
              fontSize: "0.9rem",
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            {isLoading ? "در حال پردازش..." : "انصراف"}
          </button>
        </div>

        {/* Help Text */}
        <div
          style={{
            marginTop: "20px",
            padding: "12px",
            background: theme === "dark" ? "rgba(168, 85, 247, 0.1)" : "rgba(147, 51, 234, 0.05)",
            borderRadius: "8px",
            fontSize: "0.75rem",
            color: theme === "dark" ? "#a855f7" : "#7c3aed",
            textAlign: "center",
          }}
        >
          💡 راهنما: ابتدا قالب را دانلود کرده، آن را با اطلاعات خود پر کنید و سپس فایل را برای وارد کردن آپلود کنید.
          <br />
          ستون‌های مورد نیاز: نام، نام خانوادگی، کد ملی، کارمند (true/false)، دپارتمان
        </div>
      </div>
    </div>
  );
}
