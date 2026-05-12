// src/app/person/[name]/page.tsx
"use client";

import { useEffect, useState, Suspense, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import "vazir-font/dist/font-face.css";
import Layout from "../../components/layout/Layout"; // Changed: Import Layout instead of Header
import AGReportTable from "../../components/reports/AGReportTable";
import PersonModal from "../../components/modals/PersonModal";

type DetectionLog = {
  id: number;
  person: string;
  full_name: string;
  confidence: number;
  detection_time: string;
  face_image_path: string;
  video_path: string;
  camera_id: number | null;
  created_at: string;
  face_image_url?: string;
  video_url?: string;
  jalali_detection_year: number;
  jalali_detection_month: string;
  jalali_detection_day: string;
};

type PersonnelInfo = {
  id: number;
  fullname: string;
  national_code: string;
  department: string | null;
  staff: boolean | null;
  created_at: string;
};

type SavePersonRequest = {
  id: number;
  name_front: string;
  national_code_1?: string;
  national_code_2?: string;
  person_type?: "employee" | "guest";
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
  const personNationalCode = decodeURIComponent(params.name as string);

  const logIdFromQuery = searchParams.get("logId");
  const [selectedLogId, setSelectedLogId] = useState<number | null>(logIdFromQuery ? parseInt(logIdFromQuery) : null);
  const [logs, setLogs] = useState<DetectionLog[]>([]);
  const [personnelInfo, setPersonnelInfo] = useState<PersonnelInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [newName, setNewName] = useState("");
  const [nationalCode1, setNationalCode1] = useState("");
  const [nationalCode2, setNationalCode2] = useState("");
  const [personType, setPersonType] = useState<"employee" | "guest">("employee");
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [isAddImagesModalOpen, setIsAddImagesModalOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    averageConfidence: 0,
    firstDetection: "",
    lastDetection: "",
  });

  const glassStyle = {
    background: "rgba(16, 18, 27, 0.7)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
  };

  const textColors = {
    primary: "#ffffff",
    secondary: "#94a3b8",
    accent: "#00d4ff",
    success: "#22c55e",
    warning: "#f59e0b",
    danger: "#ef4444",
  };

  const styles = {
    mainContent: {
      maxWidth: "1400px",
      margin: "0 auto",
      width: "100%",
      flex: 1,
      display: "flex" as const,
      flexDirection: "column" as const,
      gap: "12px",
    },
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
      background: "linear-gradient(135deg, #00d4ff, #0088ff)",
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
    saveForm: {
      ...glassStyle,
      padding: "16px",
      borderRadius: "8px",
      marginTop: "16px",
      border: "1px solid rgba(0, 212, 255, 0.2)",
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
      background: "rgba(0, 0, 0, 0.3)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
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
      background: "rgba(0, 0, 0, 0.3)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "6px",
      color: textColors.primary,
      fontSize: "0.85rem",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
      cursor: "pointer",
    },
    saveButton: {
      padding: "8px 20px",
      borderRadius: "6px",
      background: "linear-gradient(135deg, #10b981, #059669)",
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
    addImagesButton: {
      padding: "8px 20px",
      borderRadius: "6px",
      background: "linear-gradient(135deg, #3b82f6, #2563eb)",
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
      border: "1px solid rgba(255, 255, 255, 0.1)",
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
    tableContainer: {
      ...glassStyle,
      borderRadius: "12px",
      overflow: "hidden",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
    },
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
      border: "2px solid rgba(0, 212, 255, 0.2)",
      borderTop: "2px solid textColors.accent",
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

      if (!personNationalCode || personNationalCode === "undefined") {
        throw new Error("کد ملی معتبر نیست");
      }

      const isUnknownCode = personNationalCode === "Unknown" || personNationalCode === "ناشناس" || personNationalCode === "مهمان ناشناس" || personNationalCode.toLowerCase().includes("unknown");

      if (isUnknownCode) {
        setError("این بخش در حال آماده سازی است");
        setIsLoading(false);
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/api/detection/by-personnel/?national_code=${encodeURIComponent(personNationalCode)}`, {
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

      setPersonnelInfo(data.personnel_info || null);

      let logsArray: DetectionLog[] = [];

      if (Array.isArray(data.results)) {
        logsArray = data.results;
      } else if (Array.isArray(data.results?.logs)) {
        logsArray = data.results.logs;
      } else {
        logsArray = [];
      }

      const sortedLogs = logsArray.length > 0 ? logsArray.sort((a, b) => new Date(b.detection_time).getTime() - new Date(a.detection_time).getTime()) : [];

      setLogs(sortedLogs);

      if (sortedLogs.length > 0) {
        const totalConfidence = sortedLogs.reduce((sum, log) => sum + log.confidence, 0);
        const averageConfidence = totalConfidence / sortedLogs.length;
        const detectionTimes = sortedLogs.map((log) => new Date(log.detection_time));
        const firstDetection = new Date(Math.min(...detectionTimes.map((d) => d.getTime())));
        const lastDetection = new Date(Math.max(...detectionTimes.map((d) => d.getTime())));

        setStats({
          total: sortedLogs.length,
          averageConfidence,
          firstDetection: firstDetection.toLocaleDateString("fa-IR"),
          lastDetection: lastDetection.toLocaleDateString("fa-IR"),
        });
      } else {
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

  const handleCreatePersonFromLog = async (formData: FormData) => {
    try {
      const response = await fetch(`http://192.168.10.13:9000/api/v1/personnel/from-log`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("خطا در ثبت شخص از روی لاگ");
      }

      setIsPersonModalOpen(false);
      fetchPersonLogs();
    } catch (error) {
      console.error(error);
      setSaveError("خطا در ثبت شخص");
    }
  };

  const handleAddImagesToExistingPerson = async (formData: FormData) => {
    try {
      const personnelId = personnelInfo?.id;
      if (!personnelId) {
        throw new Error("شناسه پرسنل یافت نشد");
      }

      const url = `http://192.168.10.13:9000/api/v1/personnel/${personnelId}/with-images`;

      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "خطا در افزودن تصاویر به پرسنل");
      }

      const result = await response.json();
      setSaveSuccess(`تصاویر با موفقیت به پرسنل اضافه شد!`);
      setIsAddImagesModalOpen(false);
      await fetchPersonLogs();
    } catch (error) {
      console.error("Error adding images:", error);
      setSaveError(error instanceof Error ? error.message : "خطا در افزودن تصاویر");
    }
  };

  const getBestLogId = (): number | null => {
    if (logs.length === 0) return null;

    if (selectedLogId && logs.some((log) => log.id === selectedLogId)) {
      return selectedLogId;
    }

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

  const handleSavePerson = async () => {
    if (!newName.trim()) {
      setSaveError("لطفاً نام جدید را وارد کنید");
      return;
    }

    if (nationalCode1 && !/^\d{10}$/.test(nationalCode1)) {
      setSaveError("کد ملی اول باید 10 رقم باشد");
      return;
    }

    if (nationalCode2 && !/^\d{10}$/.test(nationalCode2)) {
      setSaveError("کد ملی دوم باید 10 رقم باشد");
      return;
    }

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
        id: bestLogId,
        name_front: newName.trim(),
        national_code_1: nationalCode1.trim() || undefined,
        national_code_2: nationalCode2.trim() || undefined,
        person_type: personType,
      };

      const response = await fetch("http://192.168.10.13:9000/ws-save/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saveRequest),
      });

      if (!response.ok) {
        throw new Error(`Save failed with status: ${response.status}`);
      }

      setSaveSuccess(`شخص "${newName}" با موفقیت ذخیره شد!`);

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

  const formatConfidence = (confidence: number) => {
    return `${(confidence * 100).toFixed(1)}%`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.7) return textColors.success;
    if (confidence > 0.4) return textColors.warning;
    return textColors.danger;
  };

  // Prepare report data for AGReportTable
  const reportData = useMemo(() => {
    return logs.map((log) => ({
      id: log.id,
      person: log.person === "Unknown" ? "مهمان/ناشناس" : log.person,
      full_name: log.full_name || "---",
      confidence: log.confidence,
      face_image_url: log.face_image_url || log.face_image_path || "",
      video_url: log.video_url || log.video_path || "",
      detection_time: log.detection_time,
      jalali_detection_year: log.jalali_detection_year,
      jalali_detection_month: parseInt(log.jalali_detection_month) || 0,
      jalali_detection_day: parseInt(log.jalali_detection_day) || 0,
    }));
  }, [logs]);

  const isUnknownPerson = !personnelInfo || personNationalCode === "Unknown" || personNationalCode === "ناشناس" || personNationalCode === "مهمان ناشناس" || personNationalCode?.toLowerCase().includes("unknown");

  const displayName = personnelInfo?.fullname || (isUnknownPerson ? "مهمان ناشناس" : personNationalCode);

  return (
    <Layout title="👤 گزارش تخصصی تشخیص چهره" subtitle="تحلیل دقیق تاریخچه تشخیص‌های فردی" showHeader={true} showFooter={true}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>

      <PersonModal isOpen={isPersonModalOpen} onClose={() => setIsPersonModalOpen(false)} onSubmit={handleCreatePersonFromLog} mode="create" isLogMode={true} selectedLogId={selectedLogId} />

      <PersonModal
        isOpen={isAddImagesModalOpen}
        onClose={() => setIsAddImagesModalOpen(false)}
        onSubmit={handleAddImagesToExistingPerson}
        mode="create"
        isLogMode={true}
        isAddImagesOnly={true}
        selectedLogId={selectedLogId}
        existingPersonId={personnelInfo?.id}
        existingPersonName={displayName}
      />

      <div style={styles.mainContent}>
        <div style={styles.personHeader}>
          <div style={styles.personInfoRow}>
            <div style={styles.personInfo}>
              <div style={styles.personAvatar}>{displayName.charAt(0).toUpperCase()}</div>
              <div style={styles.personDetails}>
                <h1 style={styles.personName}>
                  {displayName}
                  {isUnknownPerson && <span style={{ fontSize: "0.9rem", color: textColors.warning, marginRight: "8px" }}>⚠️</span>}
                </h1>
                <p style={styles.personStatus}>{isLoading ? "در حال دریافت اطلاعات..." : `تعداد تشخیص‌ها: ${stats.total} | میانگین اطمینان: ${formatConfidence(stats.averageConfidence)}`}</p>
                {personnelInfo && (
                  <p style={{ fontSize: "0.75rem", color: textColors.secondary, marginTop: "4px" }}>
                    {personnelInfo.department && `دپارتمان: ${personnelInfo.department} | `}
                    {personnelInfo.staff !== null && (personnelInfo.staff ? "کارکنان" : "مهمان")}
                  </p>
                )}
                {selectedLogId !== null && isUnknownPerson && (
                  <button
                    onClick={() => setIsPersonModalOpen(true)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      backgroundColor: "#2563eb",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "14px",
                      marginTop: "8px",
                    }}
                  >
                    افزودن شخص به سیستم
                  </button>
                )}
                {/* New button for adding images to existing person */}
                {!isUnknownPerson && personnelInfo && (
                  <button
                    onClick={() => setIsAddImagesModalOpen(true)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "8px",
                      backgroundColor: "#3b82f6",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "14px",
                      marginTop: "8px",
                      marginRight: "8px",
                    }}
                  >
                    📸 افزودن عکس به فرد موجود
                  </button>
                )}
              </div>
            </div>
          </div>

          {isUnknownPerson && logs.length > 0 && (
            <div style={styles.saveForm}>
              <div style={styles.formTitle}>💾 ذخیره شخص به عنوان فرد شناخته شده</div>

              <div style={styles.formGrid}>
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
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={{ flex: 1 }}></div>
                <button onClick={handleSavePerson} style={styles.saveButton} disabled={isSaving || !newName.trim()}>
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

              <div style={{ marginTop: "12px", fontSize: "0.75rem", color: textColors.secondary, opacity: 0.8 }}>💡 نام و نوع شخص را وارد کنید. کدهای ملی اختیاری هستند.</div>

              {saveError && <div style={{ marginTop: "12px", padding: "8px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "6px", color: textColors.danger, fontSize: "0.8rem" }}>⚠️ {saveError}</div>}

              {saveSuccess && <div style={styles.successMessage}>✅ {saveSuccess}</div>}
            </div>
          )}

          {!isUnknownPerson && personnelInfo && (
            <div style={{ marginTop: "12px", padding: "12px", background: "rgba(34, 197, 94, 0.1)", borderRadius: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: textColors.success, fontSize: "0.85rem" }}>
                <span>✅</span>
                <span>این شخص قبلاً در سیستم ذخیره شده است.</span>
              </div>
            </div>
          )}
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.accent }}>{stats.total}</div>
            <div style={styles.statLabel}>تعداد کل تشخیص‌ها</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: getConfidenceColor(stats.averageConfidence) }}>{formatConfidence(stats.averageConfidence)}</div>
            <div style={styles.statLabel}>میانگین سطح اطمینان</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.success }}>{stats.firstDetection}</div>
            <div style={styles.statLabel}>اولین تشخیص</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statValue, color: textColors.warning }}>{stats.lastDetection}</div>
            <div style={styles.statLabel}>آخرین تشخیص</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <button
            onClick={fetchPersonLogs}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            disabled={isLoading}
          >
            {isLoading ? "⏳ در حال بارگذاری..." : "🔄 به‌روزرسانی اطلاعات"}
          </button>
        </div>

        <div style={styles.tableContainer}>
          {isLoading ? (
            <div style={styles.loadingOverlay}>
              <div>
                <div style={styles.spinner} />
                <p style={{ color: textColors.accent, marginTop: "12px", fontSize: "0.9rem" }}>در حال دریافت اطلاعات...</p>
              </div>
            </div>
          ) : error === "این بخش در حال آماده سازی است" ? (
            <div style={styles.errorMessage}>
              <div style={{ ...styles.errorIcon, color: textColors.warning }}>🚧</div>
              <h3 style={{ color: textColors.warning, marginBottom: "8px", fontSize: "1rem" }}>در حال آماده سازی</h3>
              <p style={{ color: textColors.secondary, fontSize: "0.85rem" }}>این بخش در حال آماده سازی است. به زودی اطلاعات کامل نمایش داده خواهد شد.</p>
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
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.85rem",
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
            <AGReportTable data={reportData} loading={isLoading} title={`تاریخچه تشخیص‌های ${displayName}`} />
          )}
        </div>
      </div>
    </Layout>
  );
}
