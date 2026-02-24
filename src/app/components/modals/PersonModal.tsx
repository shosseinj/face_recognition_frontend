// src/app/components/modals/PersonModal.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../providers/ThemeProvider";

type PersonModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<void>;
  mode: "create" | "edit";
  initialData?: {
    id: number;
    fname: string;
    lname: string;
    national_code: string;
    staff: boolean;
    department: string;
    created_at: string;
  } | null;
  baseUrl: string;
};

export default function PersonModal({ isOpen, onClose, onSubmit, mode, initialData, baseUrl }: PersonModalProps) {
  const { theme } = useTheme();

  // Form state
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [staff, setStaff] = useState<boolean>(true); // true = کارمند, false = مهمان
  const [department, setDepartment] = useState("");
  const [nationalCode, setNationalCode] = useState("");

  // Images state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form with initial data when in edit mode
  useEffect(() => {
    if (initialData && mode === "edit") {
      setFname(initialData.fname || "");
      setLname(initialData.lname || "");
      setStaff(initialData.staff);
      setDepartment(initialData.department || "");
      setNationalCode(initialData.national_code || "");
      // Don't show existing images in preview - they're handled separately
    } else {
      // Reset form for create mode
      setFname("");
      setLname("");
      setStaff(true);
      setDepartment("");
      setNationalCode("");
      setSelectedFiles([]);
      setPreviewUrls([]);
    }
  }, [initialData, mode]);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: File[] = [];
    const newPreviewUrls: string[] = [];

    Array.from(files).forEach((file) => {
      if (selectedFiles.length + newFiles.length >= 10) return;

      newFiles.push(file);
      newPreviewUrls.push(URL.createObjectURL(file));
    });

    setSelectedFiles([...selectedFiles, ...newFiles]);
    setPreviewUrls([...previewUrls, ...newPreviewUrls]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove image
  const removeImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      // Revoke blob URL to avoid memory leaks
      if (prev[index]?.startsWith("blob:")) {
        URL.revokeObjectURL(prev[index]);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validation
    if (!fname.trim()) {
      setError("لطفاً نام را وارد کنید");
      return;
    }

    if (!lname.trim()) {
      setError("لطفاً نام خانوادگی را وارد کنید");
      return;
    }

    if (!nationalCode.trim()) {
      setError("لطفاً کد ملی را وارد کنید");
      return;
    }

    if (!/^\d{10}$/.test(nationalCode)) {
      setError("کد ملی باید 10 رقم باشد");
      return;
    }

    // For create mode, require at least one image
    if (mode === "create" && selectedFiles.length === 0) {
      setError("حداقل یک تصویر انتخاب کنید");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const formData = new FormData();
      formData.append("fname", fname);
      formData.append("lname", lname);
      formData.append("national_code", nationalCode);
      formData.append("staff", staff ? "true" : "false");
      if (department) formData.append("department", department);

      // Append images for create mode
      if (mode === "create") {
        selectedFiles.forEach((file) => {
          formData.append("images", file);
        });
      }

      await onSubmit(formData);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  if (!isOpen) return null;

  // Theme-aware styles
  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.95)" : "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
  };

  const styles = {
    modalOverlay: {
      position: "fixed" as const,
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
    },
    modalContent: {
      ...glassStyle,
      padding: "24px",
      borderRadius: "16px",
      maxWidth: "600px",
      width: "90%",
      maxHeight: "90vh",
      overflow: "auto",
    },
    modalHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
    },
    modalTitle: {
      fontSize: "1.2rem",
      fontWeight: "700",
      color: textColors.accent,
    },
    closeButton: {
      background: "transparent",
      border: "none",
      color: textColors.secondary,
      fontSize: "1.5rem",
      cursor: "pointer",
      padding: "0 8px",
    },
    sectionTitle: {
      fontSize: "1rem",
      fontWeight: "700",
      color: textColors.accent,
      marginBottom: "16px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "16px",
      marginBottom: "24px",
    },
    formGroup: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "6px",
    },
    formLabel: {
      fontSize: "0.8rem",
      color: textColors.secondary,
      fontWeight: "600",
    },
    formInput: {
      padding: "10px 14px",
      background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.9)",
      border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
      borderRadius: "8px",
      color: textColors.primary,
      fontSize: "0.9rem",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
    },
    radioGroup: {
      display: "flex",
      gap: "20px",
      alignItems: "center",
      padding: "6px 0",
    },
    radioLabel: {
      display: "flex",
      alignItems: "center",
      gap: "6px",
      cursor: "pointer",
      fontSize: "0.9rem",
      color: textColors.primary,
    },
    radioInput: {
      width: "16px",
      height: "16px",
      cursor: "pointer",
      accentColor: textColors.accent,
    },
    addImageButton: {
      padding: "12px",
      border: `2px dashed ${theme === "dark" ? "rgba(0, 212, 255, 0.3)" : "rgba(59, 130, 246, 0.3)"}`,
      borderRadius: "8px",
      background: "transparent",
      color: textColors.accent,
      fontSize: "0.9rem",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      width: "100%",
      marginBottom: "16px",
    },
    imagesGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
      gap: "8px",
      marginTop: "8px",
    },
    imageCard: {
      position: "relative" as const,
      aspectRatio: "1",
      borderRadius: "8px",
      overflow: "hidden",
      ...glassStyle,
    },
    imagePreview: {
      width: "100%",
      height: "100%",
      objectFit: "cover" as const,
    },
    imageOverlay: {
      position: "absolute" as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 50%)",
      display: "flex",
      flexDirection: "column" as const,
      justifyContent: "space-between",
      padding: "6px",
      opacity: 0,
      transition: "opacity 0.2s ease",
    },
    removeImageButton: {
      alignSelf: "flex-end",
      width: "24px",
      height: "24px",
      borderRadius: "50%",
      background: "rgba(239, 68, 68, 0.9)",
      border: "none",
      color: "white",
      fontSize: "1rem",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "transform 0.2s ease, background 0.2s ease",
      zIndex: 10,
    },
    submitButton: {
      padding: "12px 24px",
      borderRadius: "10px",
      background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
      color: "white",
      border: "none",
      cursor: "pointer",
      fontWeight: "700",
      fontSize: "1rem",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      width: "100%",
      marginTop: "20px",
    },
    cancelButton: {
      padding: "12px 24px",
      borderRadius: "10px",
      background: "transparent",
      border: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"}`,
      color: textColors.primary,
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "1rem",
      width: "100%",
      marginTop: "10px",
    },
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            
            .hover-effect:hover {
              transform: translateY(-2px);
              box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
            }
            
            .image-card:hover .image-overlay {
              opacity: 1 !important;
            }
            
            .remove-btn:hover {
              transform: scale(1.1);
              background: rgba(220, 38, 38, 0.9) !important;
            }
          `}
        </style>

        <div style={styles.modalHeader}>
          <div style={styles.modalTitle}>{mode === "create" ? "➕ افزودن شخص جدید" : "✏️ ویرایش شخص"}</div>
          <button onClick={onClose} style={styles.closeButton}>
            ✕
          </button>
        </div>

        {/* Hidden file input */}
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileSelect} style={{ display: "none" }} />

        {/* Form */}
        <div style={styles.formGrid}>
          {/* First Name */}
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>نام *</label>
            <input type="text" value={fname} onChange={(e) => setFname(e.target.value)} placeholder="مثال: محمد" style={styles.formInput} />
          </div>

          {/* Last Name */}
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>نام خانوادگی *</label>
            <input type="text" value={lname} onChange={(e) => setLname(e.target.value)} placeholder="مثال: احمدی" style={styles.formInput} />
          </div>

          {/* National Code */}
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>کد ملی *</label>
            <input
              type="text"
              value={nationalCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setNationalCode(value);
              }}
              placeholder="1234567890"
              style={styles.formInput}
            />
          </div>

          {/* Department */}
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>محل خدمت</label>
            <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="مثال: ورودی اصلی، ساختمان اداری، ..." style={styles.formInput} />
          </div>
        </div>

        {/* Person Type */}
        <div style={styles.formGroup}>
          <label style={styles.formLabel}>نوع شخص *</label>
          <div style={styles.radioGroup}>
            <label style={styles.radioLabel}>
              <input type="radio" checked={staff === true} onChange={() => setStaff(true)} style={styles.radioInput} />
              <span>👨‍💼 کارمند</span>
            </label>
            <label style={styles.radioLabel}>
              <input type="radio" checked={staff === false} onChange={() => setStaff(false)} style={styles.radioInput} />
              <span>👥 مهمان</span>
            </label>
          </div>
        </div>

        {/* Images Section - Only for create mode */}
        {mode === "create" && (
          <div style={{ marginTop: "20px" }}>
            <div style={styles.sectionTitle}>
              <span>🖼️</span>
              <span>تصاویر شخص (حداکثر ۱۰ تصویر)</span>
            </div>

            {/* Add Image Button */}
            {selectedFiles.length < 10 && (
              <button onClick={() => fileInputRef.current?.click()} style={styles.addImageButton} className="hover-effect">
                <span>➕</span>
                <span>افزودن تصویر</span>
              </button>
            )}

            {/* Images Grid */}
            {previewUrls.length > 0 && (
              <div style={styles.imagesGrid}>
                {previewUrls.map((url, index) => (
                  <div key={index} className="image-card" style={styles.imageCard}>
                    <img src={url} alt="Preview" style={styles.imagePreview} />
                    <div className="image-overlay" style={styles.imageOverlay}>
                      <button onClick={() => removeImage(index)} style={styles.removeImageButton} className="remove-btn" title="حذف تصویر">
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ fontSize: "0.75rem", color: textColors.secondary, marginTop: "8px", textAlign: "center" }}>{selectedFiles.length} از ۱۰ تصویر انتخاب شده</div>
          </div>
        )}

        {/* Edit Mode Note */}
        {mode === "edit" && (
          <div
            style={{
              marginTop: "20px",
              padding: "12px",
              background: theme === "dark" ? "rgba(59, 130, 246, 0.1)" : "rgba(59, 130, 246, 0.05)",
              borderRadius: "8px",
              color: textColors.accent,
              fontSize: "0.9rem",
              textAlign: "center",
            }}
          >
            ℹ️ برای مدیریت تصاویر، از بخش "تصاویر" در جدول استفاده کنید
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            style={{
              marginTop: "16px",
              padding: "10px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "8px",
              color: "#ef4444",
              fontSize: "0.8rem",
              textAlign: "center",
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Submit Button */}
        <button onClick={handleSubmit} style={styles.submitButton} className="hover-effect" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div style={{ width: "16px", height: "16px", border: "2px solid white", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              {mode === "create" ? "در حال ایجاد..." : "در حال به‌روزرسانی..."}
            </>
          ) : mode === "create" ? (
            "✅ ایجاد شخص"
          ) : (
            "✅ به‌روزرسانی شخص"
          )}
        </button>

        <button onClick={onClose} style={styles.cancelButton}>
          انصراف
        </button>
      </div>
    </div>
  );
}
