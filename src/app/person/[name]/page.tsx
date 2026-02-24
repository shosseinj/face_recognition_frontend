"use client";

import { useEffect, useState, Suspense, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import "vazir-font/dist/font-face.css";
import { useTheme } from "../../providers/ThemeProvider";
import Header from "../../components/layout/Header";
import AGGridTable from "../../components/ui/AGGridTable";

// Updated to match backend DetectionLogsSerializer
type DetectionLog = {
  id: number;
  person: string; // کد ملی (this is the national code)
  full_name: string;
  confidence: number;
  detection_time: string;
  face_image_path: string;
  video_path: string;
  camera_id: number | null;
  created_at: string;
  // Add these fields from your API response
  face_image_url?: string;
  video_url?: string;
  jalali_detection_year: number; // 1404
  jalali_detection_month: string; // "140412"
  jalali_detection_day: string; // "14041202"
};

type PersonnelInfo = {
  id: number;
  fullname: string;
  national_code: string;
  department: string | null;
  staff: boolean | null;
  created_at: string;
};

type ApiResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    personnel_info: PersonnelInfo;
    search_params: {
      personnel_id: string | null;
      national_code: string | null;
    };
    logs: DetectionLog[]; // This will now include the jalali fields
  };
};
type SavePersonRequest = {
  id: number; // The log ID to update
  name_front: string; // New name for the person
  national_code_1?: string; // First national code
  national_code_2?: string; // Second national code
  person_type?: "employee" | "guest"; // Person type
};

// Image Modal Component
const ImageModal = ({ imageUrl, onClose }: { imageUrl: string | null; onClose: () => void }) => {
  if (!imageUrl) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        direction: "ltr",
        cursor: "pointer",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "90vw",
          maxHeight: "90vh",
          backgroundColor: "#fff",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt="face"
          style={{
            maxWidth: "100%",
            maxHeight: "90vh",
            display: "block",
            objectFit: "contain",
          }}
        />
      </div>
    </div>
  );
};

// Video Modal Component
const VideoModal = ({ videoUrl, onClose }: { videoUrl: string | null; onClose: () => void }) => {
  if (!videoUrl) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        direction: "ltr",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative",
          width: "80%",
          maxWidth: "800px",
          backgroundColor: "#000",
          borderRadius: "12px",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "rgba(0, 0, 0, 0.5)",
            border: "none",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            fontSize: "20px",
            cursor: "pointer",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
            transition: "background 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0, 0, 0, 0.8)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(0, 0, 0, 0.5)";
          }}
        >
          ✕
        </button>
        <video
          src={videoUrl}
          controls
          autoPlay
          style={{
            width: "100%",
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </div>
  );
};

export default function PersonDetailsPage() {
  return (
    <Suspense fallback={<div style={{ padding: "50px", textAlign: "center" }}>در حال بارگذاری...</div>}>
      <PersonDetailsContent />
    </Suspense>
  );
}

function PersonDetailsContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  // The URL parameter is 'name' which contains the national code
  const personNationalCode = decodeURIComponent(params.name as string);
  const { theme } = useTheme();

  console.log("Person national code from URL:", personNationalCode); // Debug log

  // دریافت logId از query parameters
  const logIdFromQuery = searchParams.get("logId");
  const [selectedLogId, setSelectedLogId] = useState<number | null>(logIdFromQuery ? parseInt(logIdFromQuery) : null);

  const [logs, setLogs] = useState<DetectionLog[]>([]);
  const [personnelInfo, setPersonnelInfo] = useState<PersonnelInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  // Form state
  const [newName, setNewName] = useState("");
  const [nationalCode1, setNationalCode1] = useState("");
  const [nationalCode2, setNationalCode2] = useState("");
  const [personType, setPersonType] = useState<"employee" | "guest">("employee");

  const [stats, setStats] = useState({
    total: 0,
    averageConfidence: 0,
    firstDetection: "",
    lastDetection: "",
  });

  // Theme-aware styles (keep your existing styles)
  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.7)" : "rgba(255, 255, 255, 0.7)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
    success: theme === "dark" ? "#22c55e" : "#16a34a",
    warning: theme === "dark" ? "#f59e0b" : "#d97706",
    danger: theme === "dark" ? "#ef4444" : "#dc2626",
  };

  const styles = {
    container: {
      minHeight: "100vh",
      background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f6f6fcff 0%, #c8f1f7ff 50%, #f6ffffff 100%)",
      color: textColors.primary,
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      padding: "12px",
      direction: "rtl" as const,
      display: "flex",
      flexDirection: "column" as const,
    },
    mainContent: {
      maxWidth: "1400px",
      margin: "0 auto",
      width: "100%",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
    },
    // Header card with person info and save form
    personHeader: {
      ...glassStyle,
      padding: "16px",
      borderRadius: "12px",
      marginBottom: "12px",
    },
    personInfoRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "16px",
    },
    personInfo: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    personAvatar: {
      width: "60px",
      height: "60px",
      borderRadius: "12px",
      background: theme === "dark" ? "linear-gradient(135deg, #00d4ff, #0088ff)" : "linear-gradient(135deg, #3b82f6, #2563eb)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "1.5rem",
      color: "white",
    },
    personDetails: {
      display: "flex",
      flexDirection: "column" as const,
    },
    personName: {
      fontSize: "1.4rem",
      fontWeight: "700",
      color: textColors.accent,
      marginBottom: "4px",
    },
    personStatus: {
      fontSize: "0.85rem",
      color: textColors.secondary,
    },
    // Save Person Form
    saveForm: {
      ...glassStyle,
      padding: "16px",
      borderRadius: "8px",
      marginTop: "16px",
      border: `1px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
    },
    formTitle: {
      fontSize: "0.9rem",
      fontWeight: "600",
      color: textColors.accent,
      marginBottom: "12px",
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "10px",
      marginTop: "12px",
    },
    formRow: {
      display: "flex",
      alignItems: "flex-end",
      gap: "10px",
      marginTop: "12px",
    },
    formGroup: {
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      gap: "6px",
    },
    formLabel: {
      fontSize: "0.75rem",
      color: textColors.secondary,
      fontWeight: "600",
    },
    formInput: {
      padding: "8px 12px",
      background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.9)",
      border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
      borderRadius: "6px",
      color: textColors.primary,
      fontSize: "0.85rem",
      transition: "all 0.3s ease",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
    },
    selectInput: {
      padding: "8px 12px",
      background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.9)",
      border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
      borderRadius: "6px",
      color: textColors.primary,
      fontSize: "0.85rem",
      transition: "all 0.3s ease",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
      cursor: "pointer",
    },
    saveButton: {
      padding: "8px 20px",
      borderRadius: "6px",
      background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
      color: "white",
      border: "none",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.85rem",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      height: "38px",
      whiteSpace: "nowrap" as const,
    },
    // Stats Grid
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "10px",
      marginBottom: "12px",
    },
    statCard: {
      ...glassStyle,
      padding: "16px",
      borderRadius: "10px",
      textAlign: "center" as const,
      transition: "all 0.3s ease",
      border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
      minHeight: "90px",
      display: "flex",
      flexDirection: "column" as const,
      justifyContent: "center",
    },
    statValue: {
      fontSize: "1.3rem",
      fontWeight: "800",
      marginBottom: "6px",
    },
    statLabel: {
      fontSize: "0.8rem",
      color: textColors.secondary,
      textTransform: "uppercase" as const,
      letterSpacing: "0.3px",
    },
    // AG Grid Table Container
    tableContainer: {
      ...glassStyle,
      borderRadius: "12px",
      overflow: "hidden",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
    },
    // Loading, Error states
    loadingOverlay: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px",
      textAlign: "center" as const,
      flex: 1,
    },
    spinner: {
      width: "30px",
      height: "30px",
      border: `2px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
      borderTop: `2px solid ${textColors.accent}`,
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    },
    errorMessage: {
      textAlign: "center" as const,
      padding: "25px",
      ...glassStyle,
      borderRadius: "12px",
      margin: "12px 0",
    },
    errorIcon: {
      fontSize: "2rem",
      marginBottom: "12px",
      color: textColors.danger,
    },
    // Success message
    successMessage: {
      textAlign: "center" as const,
      padding: "12px",
      background: "rgba(34, 197, 94, 0.1)",
      border: "1px solid rgba(34, 197, 94, 0.3)",
      borderRadius: "8px",
      color: textColors.success,
      fontSize: "0.85rem",
      marginTop: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
    },
  };

  useEffect(() => {
    if (personNationalCode) {
      fetchPersonLogs();
    } else {
      setError("کد ملی معتبر نیست");
      setIsLoading(false);
    }
  }, [personNationalCode]);

  // Auto-fill newName if person is not "Unknown"
  useEffect(() => {
    if (personnelInfo?.fullname) {
      setNewName(personnelInfo.fullname);
    }
  }, [personnelInfo]);

  const fetchPersonLogs = async () => {
    try {
      setIsLoading(true);
      setError("");
      setSaveError("");
      setSaveSuccess("");

      console.log("Fetching logs for national code:", personNationalCode);

      if (!personNationalCode || personNationalCode === "undefined") {
        throw new Error("کد ملی معتبر نیست");
      }

      // Use the new endpoint: /api/detection/by-personnel/?national_code=XXX
      const response = await fetch(`http://127.0.0.1:7000/api/detection/by-personnel/?national_code=${encodeURIComponent(personNationalCode)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `خطا در دریافت اطلاعات! وضعیت: ${response.status}`);
      }

      const data = await response.json();

      console.log("API Response:", data);

      // Extract data from the nested structure
      // The response has: { count, next, previous, results: { personnel_info, search_params, logs } }

      // Set personnel info - it's inside results.personnel_info
      setPersonnelInfo(data.results?.personnel_info || null);

      // SAFE CHECK: Make sure logs exists and is an array before sorting
      // logs are inside results.logs
      const logsArray: DetectionLog[] = Array.isArray(data.results?.logs) ? data.results.logs : [];

      console.log("Logs array:", logsArray);

      // Sort logs if there are any
      const sortedLogs: DetectionLog[] = logsArray.length > 0 ? logsArray.sort((a: DetectionLog, b: DetectionLog) => new Date(b.detection_time).getTime() - new Date(a.detection_time).getTime()) : [];

      setLogs(sortedLogs);

      // Calculate statistics
      if (sortedLogs.length > 0) {
        const totalConfidence = sortedLogs.reduce((sum: number, log: DetectionLog) => sum + log.confidence, 0);
        const averageConfidence = totalConfidence / sortedLogs.length;

        const detectionTimes = sortedLogs.map((log: DetectionLog) => new Date(log.detection_time));
        const firstDetection = new Date(Math.min(...detectionTimes.map((d: Date) => d.getTime())));
        const lastDetection = new Date(Math.max(...detectionTimes.map((d: Date) => d.getTime())));

        setStats({
          total: sortedLogs.length,
          averageConfidence,
          firstDetection: firstDetection.toLocaleDateString("fa-IR"),
          lastDetection: lastDetection.toLocaleDateString("fa-IR"),
        });
      } else {
        // Reset stats if no logs
        setStats({
          total: 0,
          averageConfidence: 0,
          firstDetection: "",
          lastDetection: "",
        });
      }
    } catch (error) {
      console.error("Error fetching person logs:", error);
      setError(error instanceof Error ? error.message : "خطا در دریافت اطلاعات شخص. لطفا دوباره تلاش کنید.");
      // Reset logs on error
      setLogs([]);
      setStats({
        total: 0,
        averageConfidence: 0,
        firstDetection: "",
        lastDetection: "",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // تابع جدید: انتخاب بهترین لاگ براساس اطمینان
  const getBestLogId = (): number | null => {
    if (logs.length === 0) return null;

    // اگر logId از query parameters موجود بود، از آن استفاده کن
    if (selectedLogId && logs.some((log) => log.id === selectedLogId)) {
      return selectedLogId;
    }

    // در غیر این صورت لاگ با بالاترین confidence را پیدا کن
    let bestLog = logs[0];
    let highestConfidence = logs[0].confidence;

    for (const log of logs) {
      if (log.confidence > highestConfidence) {
        highestConfidence = log.confidence;
        bestLog = log;
      }
    }

    return bestLog.id;
  };

  // Handle save person
  const handleSavePerson = async () => {
    if (!newName.trim()) {
      setSaveError("لطفاً نام جدید را وارد کنید");
      return;
    }

    // Validate national codes if provided
    if (nationalCode1 && !/^\d{10}$/.test(nationalCode1)) {
      setSaveError("کد ملی اول باید 10 رقم باشد");
      return;
    }

    if (nationalCode2 && !/^\d{10}$/.test(nationalCode2)) {
      setSaveError("کد ملی دوم باید 10 رقم باشد");
      return;
    }

    // خودکار بهترین لاگ را انتخاب کن
    const bestLogId = getBestLogId();

    if (!bestLogId) {
      setSaveError("لاگی برای ذخیره‌سازی یافت نشد");
      return;
    }

    try {
      setIsSaving(true);
      setSaveError("");
      setSaveSuccess("");

      const saveRequest: SavePersonRequest = {
        id: bestLogId, // استفاده از شناسه لاگ
        name_front: newName.trim(),
        national_code_1: nationalCode1.trim() || undefined,
        national_code_2: nationalCode2.trim() || undefined,
        person_type: personType,
      };

      console.log("Saving person with data:", saveRequest);
      console.log("Selected log ID:", bestLogId);

      const response = await fetch("http://192.168.10.9:9000/ws-save/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saveRequest),
      });

      if (!response.ok) {
        throw new Error(`Save failed with status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Save response:", result);

      setSaveSuccess(`شخص "${newName}" با موفقیت ذخیره شد! (با استفاده از لاگ ${bestLogId})`);

      // Refresh the logs to get updated data
      setTimeout(() => {
        fetchPersonLogs();
      }, 1000);
    } catch (error) {
      console.error("Error saving person:", error);
      setSaveError("خطا در ذخیره شخص. لطفا دوباره تلاش کنید.");
    } finally {
      setIsSaving(false);
    }
  };

  // Format confidence for display
  const formatConfidence = (confidence: number) => {
    return `${(confidence * 100).toFixed(1)}%`;
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleString("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Get confidence level color
  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.7) return textColors.success;
    if (confidence > 0.4) return textColors.warning;
    return textColors.danger;
  };

  // Get confidence level text
  const getConfidenceLevel = (confidence: number) => {
    if (confidence > 0.7) return "عالی";
    if (confidence > 0.4) return "متوسط";
    return "ضعیف";
  };

  // Custom cell renderers for image and video
  const imageCellRenderer = (params: any) => {
    const imageUrl = params.value;

    if (!imageUrl) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <img 
          src="http://127.0.0.1:7000${imageUrl}" 
          alt="face" 
          style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}; cursor: pointer; transition: transform 0.2s ease;"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        />
      </div>
    `;
  };

  const videoCellRenderer = (params: any) => {
    const videoUrl = params.value;

    if (!videoUrl) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          style="position: relative; width: 40px; height: 40px; cursor: pointer; border-radius: 8px; overflow: hidden; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"}; transition: transform 0.2s ease;"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        >
          <video 
            src="http://127.0.0.1:7000${videoUrl}" 
            style="width: 100%; height: 100%; object-fit: cover; background: ${theme === "dark" ? "#1e293b" : "#f1f5f9"};"
            muted
            preload="metadata"
          />
          <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 20px; height: 20px; background-color: rgba(0, 0, 0, 0.7); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; pointer-events: none;">
            <div style="width: 0; height: 0; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-left: 10px solid white; margin-left: 2px;"></div>
          </div>
        </div>
      </div>
    `;
  };

  // Set up click handlers for image and video
  useEffect(() => {
    if (!logs.length) return;

    const handleImageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "IMG" && target.closest(".ag-cell")) {
        const imgSrc = (target as HTMLImageElement).src;
        setSelectedImage(imgSrc);
      }
    };

    const handleVideoClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const videoContainer = target.closest('[style*="position: relative; width: 40px; height: 40px;"]');
      if (videoContainer) {
        const video = videoContainer.querySelector("video");
        if (video) {
          setSelectedVideo(video.src);
        }
      }
    };

    document.addEventListener("click", handleImageClick);
    document.addEventListener("click", handleVideoClick);

    return () => {
      document.removeEventListener("click", handleImageClick);
      document.removeEventListener("click", handleVideoClick);
    };
  }, [logs]);

  // Prepare row data for AG Grid - with all fields matching DetectionLogs
  const rowData = useMemo(() => {
    return logs.map((log) => ({
      ...log,
      formattedConfidence: formatConfidence(log.confidence),
      confidenceLevel: getConfidenceLevel(log.confidence),
      confidenceColor: getConfidenceColor(log.confidence),
      // Add full image/video URLs
      face_image_full_url: log.face_image_url || (log.face_image_path ? `http://127.0.0.1:7000${log.face_image_path}` : null),
      video_full_url: log.video_url || (log.video_path ? `http://127.0.0.1:7000${log.video_path}` : null),
      // Use the jalali fields directly
      jalali_detection_year: log.jalali_detection_year,
      jalali_detection_month: log.jalali_detection_month,
      jalali_detection_day: log.jalali_detection_day,
    }));
  }, [logs]);

  // Column definitions for AG Grid - matching DetectionLogs
  const columnDefs = useMemo(
    () => [
      {
        field: "person",
        headerName: "کد ملی",
        width: 120,
        filter: true,
        sortable: true,
      },
      {
        field: "full_name",
        headerName: "نام و نام خانوادگی",
        width: 180,
        filter: true,
        sortable: true,
      },
      {
        field: "confidence",
        headerName: "سطح اعتماد",
        width: 130,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          if (params.value == null) return "";
          return `${(Number(params.value) * 100).toFixed(1)}%`;
        },
        cellStyle: (params: any) => {
          const confidence = params.value;
          let color = "#ef4444";
          if (confidence > 0.7) color = "#22c55e";
          else if (confidence > 0.4) color = "#eab308";
          return { color, fontWeight: "700" };
        },
      },
      {
        field: "jalali_detection_year",
        headerName: "سال",
        width: 80,
        filter: true,
        sortable: true,
      },
      {
        field: "jalali_detection_month",
        headerName: "ماه",
        width: 80,
        filter: true,
        sortable: true,
      },
      {
        field: "jalali_detection_day",
        headerName: "روز",
        width: 80,
        filter: true,
        sortable: true,
      },
      {
        field: "detection_time",
        headerName: "ساعت تشخیص",
        width: 150,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          if (!params.value) return "";
          const date = new Date(params.value);
          return date.toLocaleTimeString("fa-IR", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
        },
        cellStyle: {
          color: theme === "dark" ? "#00d4ff" : "#3b82f6",
          fontFamily: "'JetBrains Mono', monospace",
        },
      },
      {
        field: "camera_id",
        headerName: "دوربین",
        width: 80,
        filter: true,
        sortable: true,
      },
      {
        field: "face_image_path",
        headerName: "تصویر",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: imageCellRenderer,
      },
      {
        field: "video_path",
        headerName: "ویدئو",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: videoCellRenderer,
      },
    ],
    [theme],
  );

  // Check if person is "Unknown" or "ناشناس"
  const isUnknownPerson = !personnelInfo || personNationalCode === "Unknown" || personNationalCode === "ناشناس" || personNationalCode === "مهمان ناشناس";

  // Display name - use personnelInfo.fullname if available, otherwise show the national code or "مهمان ناشناس"
  const displayName = personnelInfo?.fullname || (isUnknownPerson ? "مهمان ناشناس" : personNationalCode);

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .hover-effect:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          }
          
          ::-webkit-scrollbar {
            width: 6px;
          }
          ::-webkit-scrollbar-track {
            background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"};
            border-radius: 4px;
          }
          ::-webkit-scrollbar-thumb {
            background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
            border-radius: 4px;
          }
        `}
      </style>

      <Header title="👤 گزارش تخصصی تشخیص چهره" subtitle="تحلیل دقیق تاریخچه تشخیص‌های فردی" showReportsButton={true} showThemeToggle={true} showBackButton={true} />

      <div style={styles.mainContent}>
        {/* Person Header Card with Save Form */}
        <div style={styles.personHeader} className="hover-effect">
          {/* Person Info Row */}
          <div style={styles.personInfoRow}>
            <div style={styles.personInfo}>
              <div style={styles.personAvatar}>{displayName.charAt(0).toUpperCase()}</div>
              <div style={styles.personDetails}>
                <h1 style={styles.personName}>
                  {displayName}
                  {isUnknownPerson && <span style={{ fontSize: "0.9rem", color: textColors.warning, marginRight: "8px" }}>⚠️</span>}
                </h1>
                <p style={styles.personStatus}>
                  {isLoading ? "در حال دریافت اطلاعات..." : `تعداد تشخیص‌ها: ${stats.total} | میانگین اطمینان: ${formatConfidence(stats.averageConfidence)}`}
                  {selectedLogId && ` | شناسه لاگ انتخابی: ${selectedLogId}`}
                </p>
                {personnelInfo && (
                  <p style={{ fontSize: "0.75rem", color: textColors.secondary, marginTop: "4px" }}>
                    {personnelInfo.department && `دپارتمان: ${personnelInfo.department} | `}
                    {personnelInfo.staff !== null && (personnelInfo.staff ? "کارکنان" : "مهمان")}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Save Person Form - Only show for unknown persons */}
          {isUnknownPerson && logs.length > 0 && (
            <div style={styles.saveForm}>
              <div style={styles.formTitle}>💾 ذخیره شخص به عنوان فرد شناخته شده</div>

              {/* Updated form with multiple fields */}
              <div style={styles.formGrid}>
                {/* Row 1: Name and Person Type */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>نام و نام خانوادگی:</label>
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="مثال: محمد احمدی" style={styles.formInput} required />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>نوع شخص:</label>
                  <select value={personType} onChange={(e) => setPersonType(e.target.value as "employee" | "guest")} style={styles.selectInput}>
                    <option value="employee">👨‍💼 کارکنان</option>
                    <option value="guest">👥 مهمان</option>
                  </select>
                </div>

                {/* Row 2: National Code 1 and 2 */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>کد ملی اول (اختیاری):</label>
                  <input
                    type="text"
                    value={nationalCode1}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setNationalCode1(value);
                    }}
                    placeholder="1234567890"
                    style={styles.formInput}
                    pattern="\d{10}"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>کد ملی دوم (اختیاری):</label>
                  <input
                    type="text"
                    value={nationalCode2}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setNationalCode2(value);
                    }}
                    placeholder="0987654321"
                    style={styles.formInput}
                    pattern="\d{10}"
                  />
                </div>
              </div>

              {/* Save Button */}
              <div style={styles.formRow}>
                <div style={{ flex: 1 }}></div>
                <button
                  onClick={handleSavePerson}
                  style={styles.saveButton}
                  className="hover-effect"
                  disabled={isSaving || !newName.trim()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSavePerson();
                    }
                  }}
                >
                  {isSaving ? (
                    <>
                      <div style={{ width: "12px", height: "12px", border: "2px solid white", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                      در حال ذخیره...
                    </>
                  ) : (
                    "💾 ذخیره شخص"
                  )}
                </button>
              </div>

              {/* توضیح */}
              <div
                style={{
                  marginTop: "12px",
                  fontSize: "0.75rem",
                  color: textColors.secondary,
                  opacity: 0.8,
                  lineHeight: "1.5",
                }}
              >
                <div style={{ marginBottom: "4px" }}>
                  💡 <strong>کاربر عزیز:</strong> نام و نوع شخص را وارد کنید. کدهای ملی اختیاری هستند.
                </div>
                <div>✅ سیستم به صورت خودکار بهترین تشخیص (با بالاترین اطمینان) را برای ذخیره‌سازی انتخاب خواهد کرد.</div>
              </div>

              {/* نمایش اطلاعات لاگ انتخابی */}
              {logs.length > 0 && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "8px",
                    background: theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)",
                    borderRadius: "6px",
                    border: `1px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
                    fontSize: "0.75rem",
                  }}
                >
                  <div style={{ color: textColors.accent, fontWeight: "600", marginBottom: "4px" }}>⚙️ اطلاعات لاگ انتخابی (به صورت خودکار):</div>
                  <div style={{ color: textColors.secondary }}>
                    شناسه لاگ: <strong>{getBestLogId()}</strong> | اطمینان: <strong>{formatConfidence(logs.find((l) => l.id === getBestLogId())?.confidence || 0)}</strong> | زمان:{" "}
                    <strong>{logs.find((l) => l.id === getBestLogId())?.detection_time ? formatTime(logs.find((l) => l.id === getBestLogId())!.detection_time) : ""}</strong>
                  </div>
                  {selectedLogId && <div style={{ marginTop: "4px", fontSize: "0.7rem", color: textColors.success }}>✓ شناسه لاگ از صفحه اصلی دریافت شده است</div>}
                </div>
              )}

              {/* Error/Success Messages */}
              {saveError && (
                <div
                  style={{
                    marginTop: "12px",
                    padding: "8px",
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    borderRadius: "6px",
                    color: textColors.danger,
                    fontSize: "0.8rem",
                  }}
                >
                  ⚠️ {saveError}
                </div>
              )}

              {saveSuccess && <div style={styles.successMessage}>✅ {saveSuccess}</div>}
            </div>
          )}

          {/* Info for known persons */}
          {!isUnknownPerson && personnelInfo && (
            <div
              style={{
                marginTop: "12px",
                padding: "12px",
                background: theme === "dark" ? "rgba(34, 197, 94, 0.1)" : "rgba(34, 197, 94, 0.1)",
                borderRadius: "8px",
                border: theme === "dark" ? "1px solid rgba(34, 197, 94, 0.3)" : "1px solid rgba(34, 197, 94, 0.3)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: textColors.success, fontSize: "0.85rem" }}>
                <span>✅</span>
                <span>این شخص قبلاً در سیستم ذخیره شده است.</span>
              </div>
            </div>
          )}
        </div>

        {/* Statistics Grid */}
        <div style={styles.statsGrid}>
          <div className="hover-effect" style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.accent }}>{stats.total}</div>
            <div style={styles.statLabel}>تعداد کل تشخیص‌ها</div>
          </div>
          <div className="hover-effect" style={styles.statCard}>
            <div style={{ ...styles.statValue, color: getConfidenceColor(stats.averageConfidence) }}>{formatConfidence(stats.averageConfidence)}</div>
            <div style={styles.statLabel}>میانگین سطح اطمینان</div>
          </div>
          <div className="hover-effect" style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.success }}>{stats.firstDetection}</div>
            <div style={styles.statLabel}>اولین تشخیص</div>
          </div>
          <div className="hover-effect" style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.warning }}>{stats.lastDetection}</div>
            <div style={styles.statLabel}>آخرین تشخیص</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <button
            onClick={fetchPersonLogs}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            className="hover-effect"
            disabled={isLoading}
          >
            {isLoading ? "⏳ در حال بارگذاری..." : "🔄 به‌روزرسانی اطلاعات"}
          </button>

          {error && (
            <div
              style={{
                flex: 1,
                padding: "12px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "8px",
                color: textColors.danger,
                fontSize: "0.85rem",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* AG Grid Table Container */}
        <div style={styles.tableContainer}>
          {isLoading ? (
            <div style={styles.loadingOverlay}>
              <div>
                <div style={styles.spinner} />
                <p style={{ color: textColors.accent, marginTop: "12px", fontSize: "0.9rem" }}>در حال دریافت اطلاعات...</p>
              </div>
            </div>
          ) : error && logs.length === 0 ? (
            <div style={styles.errorMessage}>
              <div style={styles.errorIcon}>⚠️</div>
              <h3 style={{ color: textColors.danger, marginBottom: "8px", fontSize: "1rem" }}>خطا در دریافت اطلاعات</h3>
              <p style={{ color: textColors.secondary, marginBottom: "12px", fontSize: "0.85rem" }}>{error}</p>
              <button
                onClick={fetchPersonLogs}
                style={{
                  padding: "10px 18px",
                  borderRadius: "10px",
                  background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.85rem",
                  fontFamily: "vaz",
                }}
              >
                🔄 تلاش مجدد
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div style={styles.errorMessage}>
              <div style={{ ...styles.errorIcon, color: textColors.secondary }}>📭</div>
              <h3 style={{ color: textColors.secondary, marginBottom: "8px", fontSize: "1rem" }}>اطلاعاتی یافت نشد</h3>
              <p style={{ color: textColors.secondary, fontSize: "0.85rem" }}>هیچ رکوردی برای {displayName} یافت نشد.</p>
            </div>
          ) : (
            <AGGridTable
              rowData={rowData}
              columnDefs={columnDefs}
              title={`تاریخچه تشخیص‌های ${displayName}`}
              loading={isLoading}
              rowCount={logs.length}
              height="500px"
              enableFilter={true}
              enableSorting={true}
              enablePagination={true}
              paginationPageSize={20}
            />
          )}
        </div>
      </div>

      {/* Image Modal */}
      <ImageModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />

      {/* Video Modal */}
      <VideoModal videoUrl={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </div>
  );
}
