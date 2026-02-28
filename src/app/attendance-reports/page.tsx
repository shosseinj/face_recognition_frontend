"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../providers/ThemeProvider";
import Header from "../components/layout/Header";
import AttendanceReportTable, { AttendanceData } from "../components/reports/AttendanceReportTable";
import PersianDatePicker from "../components/ui/PersianDatePicker";
import ComboBox from "../components/ui/ComboBox";
import { getCurrentJalaliDate, persianMonths, jalaliMonthToGregorian } from "../utils/dateUtils";
import "vazir-font/dist/font-face.css";

// API Response type
type AttendanceApiResponse = {
  report_type: "daily" | "monthly" | "range";
  date_range: string;
  total_personnel: number;
  total_detections: number;
  results: AttendanceData[];
};

// Filter types
type DateRange = {
  from: string;
  to: string;
};

type MonthlyFilter = {
  jalaliYear: number;
  jalaliMonth: number;
  gregorianYear: number; // For API
  gregorianMonth: number; // For API
};

// Personnel option for ComboBox
interface PersonnelOption {
  id: number;
  national_code: string;
  full_name: string;
}

export default function AttendanceReportsPage() {
  const router = useRouter();
  const { theme } = useTheme();

  // Get current Jalali date
  const currentJalali = getCurrentJalaliDate();

  // Report type state
  const [reportType, setReportType] = useState<"daily" | "monthly" | "range">("daily");

  // Date states
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);

  // Date range state
  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 30);
    return {
      from: from.toISOString().split("T")[0],
      to: to.toISOString().split("T")[0],
    };
  });

  // Monthly filter with both Jalali and Gregorian values
  const [monthlyFilter, setMonthlyFilter] = useState<MonthlyFilter>(() => {
    const { year, month } = currentJalali;
    const { year: gYear, month: gMonth } = jalaliMonthToGregorian(year, month);
    return {
      jalaliYear: year,
      jalaliMonth: month,
      gregorianYear: gYear,
      gregorianMonth: gMonth,
    };
  });

  // Personnel state
  const [personnelOptions, setPersonnelOptions] = useState<PersonnelOption[]>([]);
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<number>(0); // 0 means "All Personnel"
  const [selectedPersonnelCode, setSelectedPersonnelCode] = useState<string>("");

  // Report data state
  const [attendanceData, setAttendanceData] = useState<AttendanceData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [dateRangeTitle, setDateRangeTitle] = useState("");
  const [stats, setStats] = useState<{ totalPersonnel: number; totalDetections: number } | null>(null);

  // AG Grid loaded state
  const [isAGGridLoaded, setIsAGGridLoaded] = useState(false);

  // Generate years for dropdown (current year -5 to current year +5)
  const yearOptions = Array.from({ length: 11 }, (_, i) => {
    const year = currentJalali.year - 5 + i;
    return { value: year, label: year.toString() };
  });

  // Month options
  const monthOptions = persianMonths.map((month, index) => ({
    value: index + 1,
    label: month,
  }));

  // Check if AG Grid is loaded
  useEffect(() => {
    const checkAGGrid = () => {
      if (typeof window !== "undefined" && (window as any).agGrid) {
        setIsAGGridLoaded(true);
        if ((window as any).agGrid.LicenseManager) {
          (window as any).agGrid.LicenseManager.setLicenseKey("DownloadDevTools_COM_NDEwMjM0NTgwMDAwMA==59158b5225400879a12a96634544f5b6");
        }
      }
    };
    checkAGGrid();
    const interval = setInterval(checkAGGrid, 500);
    return () => clearInterval(interval);
  }, []);

  // Fetch personnel for dropdown
  useEffect(() => {
    const fetchPersonnel = async () => {
      try {
        const response = await fetch("http://127.0.0.1:7000/api/detection/personnel/");
        if (response.ok) {
          const data = await response.json();
          const formattedData = data.map((p: any) => ({
            id: p.id,
            national_code: p.national_code,
            full_name: `${p.fname} ${p.lname}`.trim(),
          }));
          setPersonnelOptions(formattedData);
        }
      } catch (error) {
        console.error("Error fetching personnel:", error);
      }
    };
    fetchPersonnel();
  }, []);

  // Update Gregorian values when Jalali month changes
  const handleJalaliYearChange = (year: number) => {
    const { year: gYear, month: gMonth } = jalaliMonthToGregorian(year, monthlyFilter.jalaliMonth);
    setMonthlyFilter({
      ...monthlyFilter,
      jalaliYear: year,
      gregorianYear: gYear,
      gregorianMonth: gMonth,
    });
  };

  const handleJalaliMonthChange = (month: number) => {
    const { year: gYear, month: gMonth } = jalaliMonthToGregorian(monthlyFilter.jalaliYear, month);
    setMonthlyFilter({
      ...monthlyFilter,
      jalaliMonth: month,
      gregorianYear: gYear,
      gregorianMonth: gMonth,
    });
  };

  // Get personnel code when ID changes
  useEffect(() => {
    if (selectedPersonnelId === 0) {
      setSelectedPersonnelCode("");
    } else {
      const selected = personnelOptions.find((p) => p.id === selectedPersonnelId);
      setSelectedPersonnelCode(selected?.national_code || "");
    }
  }, [selectedPersonnelId, personnelOptions]);

  // Create ComboBox options for personnel
  const personnelComboOptions = [
    { value: 0, label: "همه پرسنل" },
    ...personnelOptions.map((p) => ({
      value: p.id,
      label: `${p.full_name} (${p.national_code})`,
    })),
  ];

  // Fetch attendance report
  const fetchAttendanceReport = async () => {
    setIsLoading(true);
    setError("");

    try {
      let url = "http://127.0.0.1:7000/api/detection/attendance/?";

      if (reportType === "daily") {
        url += `date=${selectedDate}`;
      } else if (reportType === "monthly") {
        // Use Gregorian values from the monthly filter
        url += `month=${monthlyFilter.gregorianYear}-${String(monthlyFilter.gregorianMonth).padStart(2, "0")}`;
      } else {
        url += `start_date=${dateRange.from}&end_date=${dateRange.to}`;
      }

      if (selectedPersonnelCode) {
        url += `&personnel=${selectedPersonnelCode}`;
      }

      console.log("Fetching URL:", url); // For debugging

      const response = await fetch(url, { cache: "no-store" });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "خطا در دریافت گزارش");
      }

      const data: AttendanceApiResponse = await response.json();
      console.log("Attendance API response:", data);

      setAttendanceData(data.results || []);
      setDateRangeTitle(data.date_range || "");
      setStats({
        totalPersonnel: data.total_personnel || 0,
        totalDetections: data.total_detections || 0,
      });
    } catch (err) {
      console.error("Error fetching attendance report:", err);
      setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات");
      setAttendanceData([]);
      setStats(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchAttendanceReport();
  }, []);

  // Auto-fetch when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAttendanceReport();
    }, 500);

    return () => clearTimeout(timer);
  }, [reportType, selectedDate, monthlyFilter.gregorianYear, monthlyFilter.gregorianMonth, dateRange.from, dateRange.to, selectedPersonnelCode]);

  // Theme-aware styles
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
  };

  const styles = {
    container: {
      minHeight: "100vh",
      background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f6f6fcff 0%, #c8f1f7ff 50%, #f6ffffff 100%)",
      color: textColors.primary,
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      padding: "8px",
      direction: "rtl" as const,
      display: "flex",
      flexDirection: "column" as const,
    },
    mainContent: {
      maxWidth: "1800px",
      margin: "0 auto",
      width: "100%",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      gap: "6px",
    },
    topBar: {
      ...glassStyle,
      padding: "16px 20px",
      borderRadius: "16px",
      marginBottom: "8px",
      display: "flex",
      alignItems: "center",
      gap: "24px",
      flexWrap: "wrap" as const,
      position: "relative" as const,
      zIndex: 5,
    },
    reportTypeSelector: {
      display: "flex",
      gap: "12px",
      minWidth: "400px",
    },
    reportTypeButton: (isActive: boolean) => ({
      padding: "10px 24px",
      borderRadius: "12px",
      background: isActive ? (theme === "dark" ? "linear-gradient(135deg, #00d4ff, #0088ff)" : "linear-gradient(135deg, #3b82f6, #2563eb)") : theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
      color: isActive ? "white" : textColors.secondary,
      border: "none",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.95rem",
      transition: "all 0.2s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      whiteSpace: "nowrap" as const,
      minWidth: "120px",
      boxShadow: isActive ? "0 4px 12px rgba(0, 212, 255, 0.3)" : "none",
    }),
    filterSection: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      flex: 1,
      flexWrap: "wrap" as const,
    },
    filterGroup: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      minWidth: "220px",
      flex: 1,
    },
    filterLabel: {
      color: textColors.secondary,
      fontSize: "0.85rem",
      fontWeight: "600",
      whiteSpace: "nowrap" as const,
      letterSpacing: "0.3px",
    },
    datePickerWrapper: {
      flex: 1,
      minWidth: "200px",
      position: "relative" as const,
      zIndex: 10,
    },
    comboBoxWrapper: {
      flex: 1,
      minWidth: "150px",
      position: "relative" as const,
      zIndex: 10,
    },
    personnelWrapper: {
      flex: 2,
      minWidth: "300px",
      position: "relative" as const,
      zIndex: 20,
    },
    statsBar: {
      ...glassStyle,
      padding: "12px 20px",
      borderRadius: "12px",
      marginBottom: "8px",
      display: "flex",
      alignItems: "center",
      gap: "24px",
      fontSize: "0.9rem",
    },
    statItem: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    statValue: {
      color: textColors.accent,
      fontWeight: "700",
      fontSize: "1.1rem",
    },
    tableContainer: {
      ...glassStyle,
      borderRadius: "16px",
      overflow: "hidden",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      minHeight: "0",
      height: "calc(100vh - 220px)",
    },
    loadingOverlay: {
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      justifyContent: "center",
      padding: "40px",
      textAlign: "center" as const,
      flex: 1,
      gap: "16px",
    },
    spinner: {
      width: "44px",
      height: "44px",
      border: `3px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
      borderTop: `3px solid ${textColors.accent}`,
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    },
    errorMessage: {
      textAlign: "center" as const,
      padding: "40px",
      ...glassStyle,
      borderRadius: "16px",
      margin: "16px",
    },
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .hover-effect:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
          }
          
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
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

      <Header title="📋 گزارش ورود و خروج" subtitle="مشاهده زمان ورود و خروج پرسنل" showReportsButton={true} showAttendanceButton={false} showThemeToggle={true} showBackButton={true} showCreatePersonButton={true} />

      <div style={styles.mainContent}>
        {/* Top Bar */}
        <div style={styles.topBar} className="hover-effect">
          {/* Report Type Selector */}
          <div style={styles.reportTypeSelector}>
            <button onClick={() => setReportType("daily")} style={styles.reportTypeButton(reportType === "daily")} className="hover-effect">
              📅 روزانه
            </button>
            <button onClick={() => setReportType("monthly")} style={styles.reportTypeButton(reportType === "monthly")} className="hover-effect">
              📊 ماهانه
            </button>
            <button onClick={() => setReportType("range")} style={styles.reportTypeButton(reportType === "range")} className="hover-effect">
              📆 بازه زمانی
            </button>
          </div>

          {/* Filters Section */}
          <div style={styles.filterSection}>
            {reportType === "daily" && (
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>تاریخ:</label>
                <div style={styles.datePickerWrapper}>
                  <PersianDatePicker value={selectedDate} onChange={setSelectedDate} placeholder="انتخاب تاریخ" />
                </div>
              </div>
            )}

            {reportType === "monthly" && (
              <>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>سال:</label>
                  <div style={styles.comboBoxWrapper}>
                    <ComboBox options={yearOptions} value={monthlyFilter.jalaliYear} onChange={handleJalaliYearChange} placeholder="انتخاب سال" icon="📅" />
                  </div>
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>ماه:</label>
                  <div style={styles.comboBoxWrapper}>
                    <ComboBox options={monthOptions} value={monthlyFilter.jalaliMonth} onChange={handleJalaliMonthChange} placeholder="انتخاب ماه" icon="🗓️" />
                  </div>
                </div>
              </>
            )}

            {reportType === "range" && (
              <>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>از:</label>
                  <div style={styles.datePickerWrapper}>
                    <PersianDatePicker value={dateRange.from} onChange={(value) => setDateRange({ ...dateRange, from: value })} placeholder="از تاریخ" />
                  </div>
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>تا:</label>
                  <div style={styles.datePickerWrapper}>
                    <PersianDatePicker value={dateRange.to} onChange={(value) => setDateRange({ ...dateRange, to: value })} placeholder="تا تاریخ" />
                  </div>
                </div>
              </>
            )}

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>پرسنل:</label>
              <div style={styles.personnelWrapper}>
                <ComboBox options={personnelComboOptions} value={selectedPersonnelId} onChange={setSelectedPersonnelId} placeholder="انتخاب پرسنل" icon="👤" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        {stats && !error && attendanceData.length > 0 && (
          <div style={styles.statsBar}>
            <div style={styles.statItem}>
              <span style={{ color: textColors.secondary }}>📊 بازه:</span>
              <span style={{ color: textColors.accent, fontWeight: "600" }}>{dateRangeTitle}</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ color: textColors.secondary }}>👥 تعداد پرسنل:</span>
              <span style={styles.statValue}>{stats.totalPersonnel.toLocaleString()}</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ color: textColors.secondary }}>📸 تعداد تشخیص:</span>
              <span style={styles.statValue}>{stats.totalDetections.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Table Container */}
        <div style={styles.tableContainer}>
          <div style={{ flex: 1, padding: "20px", minHeight: "0", height: "100%" }}>
            {!isAGGridLoaded ? (
              <div style={styles.loadingOverlay}>
                <div style={styles.spinner} />
                <p style={{ color: textColors.accent, fontSize: "0.95rem" }}>در حال بارگذاری AG Grid...</p>
              </div>
            ) : isLoading ? (
              <div style={styles.loadingOverlay}>
                <div style={styles.spinner} />
                <p style={{ color: textColors.accent, fontSize: "0.95rem" }}>در حال دریافت اطلاعات...</p>
              </div>
            ) : error ? (
              <div style={styles.errorMessage}>
                <div style={{ fontSize: "3rem", marginBottom: "16px", color: "#ef4444" }}>⚠️</div>
                <p style={{ color: textColors.secondary, fontSize: "0.95rem" }}>{error}</p>
              </div>
            ) : attendanceData.length === 0 ? (
              <div style={styles.errorMessage}>
                <div style={{ fontSize: "3rem", marginBottom: "16px", color: textColors.secondary }}>📭</div>
                <p style={{ color: textColors.secondary, fontSize: "0.95rem" }}>هیچ داده‌ای برای این بازه زمانی یافت نشد.</p>
              </div>
            ) : (
              <AttendanceReportTable data={attendanceData} loading={isLoading} title="گزارش ورود و خروج" dateRange={dateRangeTitle} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
