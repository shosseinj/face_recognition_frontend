// src/app/components/modals/CreateAreaRoomModal.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import ComboBox from "../ui/ComboBox";

export type RoomFormData = {
  room_number: string;
  room_name: string;
  room_type: string;
  description: string;
};

interface CreateAreaRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RoomFormData) => Promise<void>;
  points?: Array<{ x: number; y: number }>;
  areaName?: string;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
  initialData?: {
    room_number: string;
    room_name: string;
    room_type: string;
    description: string | null;
  };
}

// Convert room_type string to number for ComboBox
const getRoomTypeValue = (type: string): number => {
  switch (type) {
    case "illegal":
      return 0;
    case "public":
      return 1;
    case "custom":
      return 2;
    default:
      return 0;
  }
};

// Convert number back to room_type string
const getRoomTypeString = (value: number): string => {
  switch (value) {
    case 0:
      return "illegal";
    case 1:
      return "public";
    case 2:
      return "custom";
    default:
      return "illegal";
  }
};

// Room type options for ComboBox
const roomTypeOptions = [
  { value: 0, label: "⚠️ غیرمجاز" },
  { value: 1, label: "🌍 عمومی" },
  { value: 2, label: "🔒 موارد دیگر" },
];

const CreateAreaRoomModal: React.FC<CreateAreaRoomModalProps> = ({ isOpen, onClose, onSubmit, points = [], areaName = "", isSubmitting = false, mode = "create", initialData }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [formData, setFormData] = useState<RoomFormData>({
    room_number: "",
    room_name: "",
    room_type: "illegal",
    description: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof RoomFormData, string>>>({});

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && initialData) {
        setFormData({
          room_number: initialData.room_number,
          room_name: initialData.room_name,
          room_type: initialData.room_type,
          description: initialData.description || "",
        });
      } else {
        setFormData({
          room_number: "",
          room_name: "",
          room_type: "illegal",
          description: "",
        });
      }
      setErrors({});
    }
  }, [isOpen, mode, initialData]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof RoomFormData, string>> = {};

    if (!formData.room_number.trim()) {
      newErrors.room_number = "شماره اماکن الزامی است";
    }
    if (!formData.room_name.trim()) {
      newErrors.room_name = "نام اماکن الزامی است";
    }
    if (!formData.room_type) {
      newErrors.room_type = "نوع اماکن الزامی است";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(formData);
  };

  const handleChange = (field: keyof RoomFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Format points for display
  const getPointsSummary = () => {
    if (points.length === 0) return "هیچ نقطه‌ای انتخاب نشده است";
    return `${points.length} نقطه : ${points.map((p) => `(${Math.round(p.x)}, ${Math.round(p.y)})`).join(" → ")}`;
  };

  const modalStyles = {
    overlay: {
      position: "fixed" as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: isDark ? "rgba(0, 0, 0, 0.9)" : "rgba(0, 0, 0, 0.6)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: isDark ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" : "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
      borderRadius: "24px",
      padding: "32px",
      width: "90%",
      maxWidth: "600px",
      maxHeight: "85vh",
      overflowY: "auto" as const,
      boxShadow: isDark ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.05)",
    },
    input: (hasError?: boolean) => ({
      background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
      border: hasError ? "1px solid #ef4444" : isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
      borderRadius: "12px",
      padding: "12px 16px",
      color: isDark ? "#fff" : "#333",
      fontSize: "14px",
      width: "100%",
      outline: "none",
      transition: "all 0.2s ease",
    }),
    label: {
      display: "block" as const,
      marginBottom: "8px",
      color: isDark ? "#ccc" : "#666",
      fontSize: "14px",
      fontWeight: "500",
    },
    errorText: {
      color: "#ef4444",
      fontSize: "12px",
      marginTop: "4px",
    },
    button: {
      primary: {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        border: "none",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: isSubmitting ? "not-allowed" : "pointer",
        opacity: isSubmitting ? 0.7 : 1,
      },
      secondary: {
        background: isDark ? "rgba(255, 255, 255, 0.1)" : "#f0f0f0",
        color: isDark ? "#fff" : "#333",
        border: isDark ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid #ddd",
        borderRadius: "12px",
        padding: "12px 28px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
      },
    },
  };

  if (!isOpen) return null;

  return (
    <div style={modalStyles.overlay} onClick={onClose}>
      <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
        <h2
          style={{
            color: isDark ? "#fff" : "#1a1a2e",
            fontSize: "28px",
            fontWeight: "bold",
            marginBottom: "8px",
            textAlign: "center",
          }}
        >
          {mode === "edit" ? "✏️ ویرایش اماکن" : "🏢 ایجاد اماکن جدید"}
        </h2>
        <p
          style={{
            color: isDark ? "#a0a0a0" : "#666",
            fontSize: "14px",
            textAlign: "center",
            marginBottom: "24px",
          }}
        >
          {mode === "edit" ? `ویرایش اطلاعات اماکن "${formData.room_name}"` : `اطلاعات اماکن را برای ناحیه "${areaName}" وارد کنید`}
        </p>

        {/* Points Summary - Only show in create mode */}
        {mode === "create" && points.length > 0 && (
          <div
            style={{
              marginBottom: "20px",
              padding: "12px",
              background: isDark ? "rgba(59, 130, 246, 0.1)" : "rgba(59, 130, 246, 0.05)",
              borderRadius: "12px",
              border: `1px solid ${isDark ? "rgba(59, 130, 246, 0.3)" : "rgba(59, 130, 246, 0.2)"}`,
            }}
          >
            <div
              style={{
                fontSize: "12px",
                color: isDark ? "#94a3b8" : "#64748b",
                marginBottom: "4px",
              }}
            >
              📍 مختصات ناحیه:
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "#3b82f6",
                fontWeight: "500",
                wordBreak: "break-all",
              }}
            >
              {getPointsSummary()}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label style={modalStyles.label}>شماره اماکن *</label>
            <input type="text" value={formData.room_number} onChange={(e) => handleChange("room_number", e.target.value)} style={modalStyles.input(!!errors.room_number)} placeholder="مثال: 101, A202, B12" />
            {errors.room_number && <div style={modalStyles.errorText}>{errors.room_number}</div>}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={modalStyles.label}>نام اماکن *</label>
            <input type="text" value={formData.room_name} onChange={(e) => handleChange("room_name", e.target.value)} style={modalStyles.input(!!errors.room_name)} placeholder="مثال: اماکن مدیر, سالن جلسات" />
            {errors.room_name && <div style={modalStyles.errorText}>{errors.room_name}</div>}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <ComboBox options={roomTypeOptions} value={getRoomTypeValue(formData.room_type)} onChange={(value) => handleChange("room_type", getRoomTypeString(value))} label="نوع اماکن *" placeholder="انتخاب کنید" width="100%" />
            {errors.room_type && <div style={modalStyles.errorText}>{errors.room_type}</div>}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={modalStyles.label}>توضیحات</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              style={{
                ...modalStyles.input(false),
                minHeight: "80px",
                resize: "vertical",
                fontFamily: "inherit",
              }}
              placeholder="توضیحات اضافی درباره اماکن..."
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "24px",
            }}
          >
            <button type="button" onClick={onClose} style={modalStyles.button.secondary}>
              انصراف
            </button>
            <button type="submit" style={modalStyles.button.primary} disabled={isSubmitting}>
              {isSubmitting ? (mode === "edit" ? "در حال ویرایش..." : "در حال ایجاد...") : mode === "edit" ? "✅ ذخیره تغییرات" : "✅ ایجاد اماکن و ناحیه"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAreaRoomModal;
