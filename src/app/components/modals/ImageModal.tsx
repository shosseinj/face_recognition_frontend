// src/app/components/modals/ImageModal.tsx
"use client";

import { useState, useRef } from "react";
import { useTheme } from "../../providers/ThemeProvider";

type PersonnelImage = {
  id: number;
  image_url: string;
  personnel_id: number;
  uploaded_at: string;
};

type PersonnelWithImages = {
  id: number;
  fname: string;
  lname: string;
  national_code: string;
  staff: boolean;
  department: string | null;
  created_at: string;
  images: PersonnelImage[];
};

type ImageModalProps = {
  isOpen: boolean;
  onClose: () => void;
  personnel: PersonnelWithImages;
  onAddImages: (formData: FormData) => Promise<void>;
  onDeleteImage: (imageId: number) => void;
  baseUrl: string;
};

export default function ImageModal({ isOpen, onClose, personnel, onAddImages, onDeleteImage, baseUrl }: ImageModalProps) {
  const { theme } = useTheme();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Remove image from selection
  const removeImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      if (prev[index]?.startsWith("blob:")) {
        URL.revokeObjectURL(prev[index]);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  // Handle add images
  const handleAddImages = async () => {
    if (selectedFiles.length === 0) {
      setError("حداقل یک تصویر انتخاب کنید");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      await onAddImages(formData);

      // Clear selection
      setSelectedFiles([]);
      setPreviewUrls([]);
      setSuccessMessage("تصاویر با موفقیت اضافه شدند!");

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error adding images:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get full image URL
  const getImageUrl = (imageId: number) => {
    return `${baseUrl}/personnel/${personnel.id}/images/${imageId}/file`;
  };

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
      maxWidth: "900px",
      width: "95%",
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
    personInfo: {
      padding: "16px",
      ...glassStyle,
      borderRadius: "8px",
      marginBottom: "24px",
    },
    infoRow: {
      display: "flex",
      gap: "20px",
      flexWrap: "wrap" as const,
    },
    infoItem: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "4px",
    },
    infoLabel: {
      fontSize: "0.7rem",
      color: textColors.secondary,
    },
    infoValue: {
      fontSize: "0.9rem",
      fontWeight: "600",
      color: textColors.primary,
    },
    addImageSection: {
      marginBottom: "24px",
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
    previewGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
      gap: "8px",
      marginBottom: "16px",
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
    removeButton: {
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
    existingImagesGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
      gap: "12px",
      marginTop: "16px",
      maxHeight: "400px",
      overflow: "auto",
      padding: "4px",
    },
    existingImageCard: {
      position: "relative" as const,
      aspectRatio: "1",
      borderRadius: "8px",
      overflow: "hidden",
      ...glassStyle,
    },
    deleteImageButton: {
      position: "absolute" as const,
      top: "6px",
      right: "6px",
      width: "28px",
      height: "28px",
      borderRadius: "50%",
      background: "rgba(239, 68, 68, 0.9)",
      border: "none",
      color: "white",
      fontSize: "1rem",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 10,
      transition: "transform 0.2s ease",
    },
    uploadButton: {
      padding: "10px 20px",
      borderRadius: "8px",
      background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
      color: "white",
      border: "none",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.9rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      width: "100%",
      marginTop: "8px",
    },
    closeBottomButton: {
      padding: "10px 20px",
      borderRadius: "8px",
      background: "transparent",
      border: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"}`,
      color: textColors.primary,
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.9rem",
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
            
            .delete-btn:hover {
              transform: scale(1.1);
              background: rgba(220, 38, 38, 0.9) !important;
            }
          `}
        </style>

        <div style={styles.modalHeader}>
          <div style={styles.modalTitle}>🖼️ مدیریت تصاویر</div>
          <button onClick={onClose} style={styles.closeButton}>
            ✕
          </button>
        </div>

        {/* Person Info */}
        <div style={styles.personInfo}>
          <div style={styles.infoRow}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>نام و نام خانوادگی</span>
              <span style={styles.infoValue}>
                {personnel.fname} {personnel.lname}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>کد ملی</span>
              <span style={styles.infoValue}>{personnel.national_code}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>نوع</span>
              <span style={styles.infoValue}>{personnel.staff ? "👨‍💼 کارمند" : "👥 مهمان"}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>محل خدمت</span>
              <span style={styles.infoValue}>{personnel.department || "-"}</span>
            </div>
          </div>
        </div>

        {/* Hidden file input */}
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileSelect} style={{ display: "none" }} />

        {/* Add Images Section */}
        <div style={styles.addImageSection}>
          <div style={styles.sectionTitle}>
            <span>➕</span>
            <span>افزودن تصاویر جدید</span>
          </div>

          {/* Add Image Button */}
          <button onClick={() => fileInputRef.current?.click()} style={styles.addImageButton} className="hover-effect">
            <span>📁</span>
            <span>انتخاب تصاویر</span>
          </button>

          {/* Preview Grid for new images */}
          {previewUrls.length > 0 && (
            <>
              <div style={styles.previewGrid}>
                {previewUrls.map((url, index) => (
                  <div key={index} className="image-card" style={styles.imageCard}>
                    <img src={url} alt="Preview" style={styles.imagePreview} />
                    <div className="image-overlay" style={styles.imageOverlay}>
                      <button onClick={() => removeImage(index)} style={styles.removeButton} className="delete-btn">
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={handleAddImages} style={styles.uploadButton} className="hover-effect" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div style={{ width: "16px", height: "16px", border: "2px solid white", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                    در حال آپلود...
                  </>
                ) : (
                  "📤 آپلود تصاویر"
                )}
              </button>
            </>
          )}
        </div>

        {/* Existing Images */}
        <div>
          <div style={styles.sectionTitle}>
            <span>📸</span>
            <span>تصاویر موجود ({personnel.images.length})</span>
          </div>

          {personnel.images.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "40px",
                color: textColors.secondary,
                ...glassStyle,
                borderRadius: "8px",
              }}
            >
              🖼️ هیچ تصویری یافت نشد
            </div>
          ) : (
            <div style={styles.existingImagesGrid}>
              {personnel.images.map((image) => (
                <div key={image.id} className="image-card" style={styles.existingImageCard}>
                  <img
                    src={getImageUrl(image.id)}
                    alt={`${personnel.fname} ${personnel.lname}`}
                    style={styles.imagePreview}
                    onError={(e) => {
                      e.currentTarget.src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333'/%3E%3Ctext x='50' y='50' font-size='40' text-anchor='middle' dy='.3em' fill='%23666'%3E❌%3C/text%3E%3C/svg%3E";
                    }}
                  />
                  <button onClick={() => onDeleteImage(image.id)} style={styles.deleteImageButton} className="delete-btn" title="حذف تصویر">
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error/Success Messages */}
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

        {successMessage && (
          <div
            style={{
              marginTop: "16px",
              padding: "10px",
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              borderRadius: "8px",
              color: "#22c55e",
              fontSize: "0.8rem",
              textAlign: "center",
            }}
          >
            ✅ {successMessage}
          </div>
        )}

        <button onClick={onClose} style={styles.closeBottomButton}>
          بستن
        </button>
      </div>
    </div>
  );
}
