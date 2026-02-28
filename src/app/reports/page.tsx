// src/app/reports/page.tsx (updated monthly filter section)
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../providers/ThemeProvider";
import Header from "../components/layout/Header";
import AGReportTable, { ReportData } from "../components/reports/AGReportTable";
import PersianDatePicker from "../components/ui/PersianDatePicker";
import ComboBox from "../components/ui/ComboBox";
import { getCurrentJalaliDate, persianMonths, jalaliMonthToGregorian } from "../utils/dateUtils";
import "vazir-font/dist/font-face.css";

// API Response types
type ApiResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    date?: string;
    month?: string;
    start_date?: string;
    end_date?: string;
    results: T[];
  };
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

export default function ReportsPage() {
  const router = useRouter();
  const { theme } = useTheme();

  // Report states
  const [dailyReports, setDailyReports] = useState<ReportData[]>([]);
  const [monthlyReports, setMonthlyReports] = useState<ReportData[]>([]);
  const [dateRangeReports, setDateRangeReports] = useState<ReportData[]>([]);

  // Get current Jalali date
  const currentJalali = getCurrentJalaliDate();

  // Single date for daily report
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);

  // Filter states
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

  const [reportType, setReportType] = useState<"daily" | "monthly" | "date-range">("daily");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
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
      minWidth: "320px",
    },
    reportTypeButton: (isActive: boolean) => ({
      padding: "10px 28px",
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
    },
    filterLabel: {
      color: textColors.secondary,
      fontSize: "0.85rem",
      fontWeight: "600",
      whiteSpace: "nowrap" as const,
      letterSpacing: "0.3px",
    },
    filterInput: {
      padding: "10px 14px",
      background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
      border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
      borderRadius: "10px",
      color: textColors.primary,
      fontSize: "0.85rem",
      transition: "all 0.2s ease",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
    },
    filterSelect: {
      padding: "10px 14px",
      background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
      border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
      borderRadius: "10px",
      color: textColors.primary,
      fontSize: "0.85rem",
      cursor: "pointer",
      outline: "none",
      fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
      width: "100%",
    },
    autoRefresh: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      color: textColors.accent,
      fontSize: "0.85rem",
      whiteSpace: "nowrap" as const,
      marginRight: "auto",
      background: theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)",
      padding: "6px 16px",
      borderRadius: "30px",
      border: `1px solid ${textColors.accent}20`,
    },
    tableContainer: {
      ...glassStyle,
      borderRadius: "16px",
      overflow: "hidden",
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      minHeight: "0",
      height: "calc(100vh - 180px)",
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
    errorIcon: {
      fontSize: "3rem",
      marginBottom: "16px",
      color: "#ef4444",
    },
    datePickerWrapper: {
      flex: 1,
      minWidth: "220px",
      position: "relative" as const,
      zIndex: 10,
    },
    comboBoxWrapper: {
      flex: 1,
      minWidth: "150px",
      position: "relative" as const,
      zIndex: 10,
    },
  };

  // Fetch reports based on selected type
  const fetchReports = async () => {
    setIsLoading(true);
    setError("");

    try {
      const djangoBaseUrl = "http://127.0.0.1:7000/api/detection";

      switch (reportType) {
        case "daily": {
          const [year, month, day] = selectedDate.split("-").map(Number);
          const dailyResponse = await fetch(`${djangoBaseUrl}/daily/?year=${year}&month=${month}&day=${day}`, { cache: "no-store" });

          if (!dailyResponse.ok) {
            const errorData = await dailyResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش روزانه");
          }

          const dailyData = await dailyResponse.json();
          console.log("Daily API response:", dailyData); // Check what you're getting

          // CORRECT: Your API returns { date: "...", results: [...] }
          if (dailyData && dailyData.results && Array.isArray(dailyData.results)) {
            setDailyReports(dailyData.results);
          } else {
            console.error("Unexpected API response structure:", dailyData);
            setDailyReports([]);
          }
          break;
        }

        case "monthly": {
          const monthlyResponse = await fetch(`${djangoBaseUrl}/monthly/?year=${monthlyFilter.gregorianYear}&month=${monthlyFilter.gregorianMonth}`, { cache: "no-store" });

          if (!monthlyResponse.ok) {
            const errorData = await monthlyResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش ماهانه");
          }

          const monthlyData = await monthlyResponse.json();
          console.log("Monthly API response:", monthlyData);

          // CORRECT: Your API returns { date: "...", results: [...] }
          if (monthlyData && monthlyData.results && Array.isArray(monthlyData.results)) {
            setMonthlyReports(monthlyData.results);
          } else {
            console.error("Unexpected API response structure:", monthlyData);
            setMonthlyReports([]);
          }
          break;
        }

        case "date-range": {
          const dateRangeResponse = await fetch(`${djangoBaseUrl}/range/?start_date=${dateRange.from}&end_date=${dateRange.to}`, { cache: "no-store" });

          if (!dateRangeResponse.ok) {
            const errorData = await dateRangeResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش بازه زمانی");
          }

          const dateRangeData = await dateRangeResponse.json();
          console.log("Date Range API response:", dateRangeData);

          // CORRECT: Your API returns { date: "...", results: [...] }
          if (dateRangeData && dateRangeData.results && Array.isArray(dateRangeData.results)) {
            setDateRangeReports(dateRangeData.results);
          } else {
            console.error("Unexpected API response structure:", dateRangeData);
            setDateRangeReports([]);
          }
          break;
        }
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.");
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch for selected report type
  useEffect(() => {
    fetchReports();
  }, [reportType]);

  // Auto-fetch for daily when date changes
  useEffect(() => {
    if (reportType === "daily") {
      fetchReports();
    }
  }, [selectedDate]);

  // Auto-fetch for monthly when filters change
  useEffect(() => {
    if (reportType === "monthly") {
      fetchReports();
    }
  }, [monthlyFilter.gregorianYear, monthlyFilter.gregorianMonth]);

  // Auto-fetch for date-range when filters change
  useEffect(() => {
    if (reportType === "date-range") {
      fetchReports();
    }
  }, [dateRange]);

  const getReportTitle = () => {
    switch (reportType) {
      case "daily":
        return "گزارش روزانه حضور";
      case "monthly":
        return "گزارش ماهانه حضور";
      case "date-range":
        return "گزارش بازه زمانی حضور";
    }
  };

  const getReportData = () => {
    switch (reportType) {
      case "daily":
        return dailyReports;
      case "monthly":
        return monthlyReports;
      case "date-range":
        return dateRangeReports;
    }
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

      <Header title="📊 سیستم گزارش‌گیری پیشرفته" subtitle="گزارش‌های دقیق از حضور و تشخیص چهره" showReportsButton={false} showAttendanceButton={true} showThemeToggle={true} showBackButton={true} />

      <div style={styles.mainContent}>
        {/* Top Bar */}
        <div style={styles.topBar} className="hover-effect">
          {/* Category Buttons */}
          <div style={styles.reportTypeSelector}>
            <button onClick={() => setReportType("daily")} style={styles.reportTypeButton(reportType === "daily")} className="hover-effect">
              📅 روزانه
            </button>
            <button onClick={() => setReportType("monthly")} style={styles.reportTypeButton(reportType === "monthly")} className="hover-effect">
              📊 ماهانه
            </button>
            <button onClick={() => setReportType("date-range")} style={styles.reportTypeButton(reportType === "date-range")} className="hover-effect">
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

            {reportType === "date-range" && (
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

            {/* Auto-refresh indicator */}
            <div style={styles.autoRefresh}>
              <span>🔄</span>
              <span>به‌روزرسانی خودکار</span>
            </div>

            {error && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "#ef4444",
                  fontSize: "0.85rem",
                  background: "rgba(239, 68, 68, 0.1)",
                  padding: "6px 16px",
                  borderRadius: "30px",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                }}
              >
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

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
            ) : getReportData().length === 0 ? (
              <div style={styles.errorMessage}>
                <div style={{ ...styles.errorIcon, color: textColors.secondary }}>📭</div>
                <p style={{ color: textColors.secondary, fontSize: "0.95rem" }}>هیچ داده‌ای برای {getReportTitle()} یافت نشد.</p>
              </div>
            ) : (
              <AGReportTable data={getReportData()} loading={isLoading} title={getReportTitle()} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
