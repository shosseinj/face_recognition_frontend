// src/app/reports/page.tsx
"use client";

import { useState, useEffect } from "react";
import Layout from "../components/layout/Layout";
import AGReportTable, { ReportData } from "../components/reports/AGReportTable";
import PersianDatePicker from "../components/ui/PersianDatePicker";
import ComboBox from "../components/ui/ComboBox";
import { getCurrentJalaliDate, persianMonths, formatJalaliDate } from "../utils/dateUtils";
import { URLs, buildUrl } from "../config/urls";
import "vazir-font/dist/font-face.css";

// API Response type from backend
type DetectionLog = {
  id: number;
  person: string;
  confidence: number | null;
  detection_time: string;
  detection_time_persian: string;
  face_image_url: string | null;
  video_url: string | null;
  ref_img_id: number | null;
  fname: string | null;
  lname: string | null;
  full_name: string | null;
  room_id: number | null;
  access_granted: boolean | null;
};

type MonthlyFilter = {
  jalaliYear: number;
  jalaliMonth: number;
};

// Helper function to convert DetectionLog to ReportData
const convertToReportData = (log: DetectionLog): ReportData => {
  return {
    id: log.id,
    person: log.person || "Unknown",
    full_name: log.full_name || null,
    confidence: log.confidence,
    face_image_url: log.face_image_url,
    video_url: log.video_url,
    detection_time: log.detection_time,
  };
};

// Get the last day of a Jalali month
const getLastDayOfJalaliMonth = (year: number, month: number): number => {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  // Esfand (month 12) - check for leap year
  const isLeap = (year * 31 + month) % 33 === 0;
  return isLeap ? 30 : 29;
};

export default function ReportsPage() {
  // Report states
  const [dailyReports, setDailyReports] = useState<ReportData[]>([]);
  const [monthlyReports, setMonthlyReports] = useState<ReportData[]>([]);
  const [dateRangeReports, setDateRangeReports] = useState<ReportData[]>([]);

  // Get current Jalali date
  const currentJalali = getCurrentJalaliDate();

  // Single date for daily report (store as Jalali date string YYYY/MM/DD)
  const [selectedJalaliDate, setSelectedJalaliDate] = useState<string>(() => {
    return formatJalaliDate(currentJalali.year, currentJalali.month, currentJalali.day);
  });

  // Date range state
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>(() => {
    const toDate = currentJalali;
    let fromYear = toDate.year;
    let fromMonth = toDate.month;
    let fromDay = toDate.day;

    // Subtract 30 days
    fromDay -= 30;
    if (fromDay < 1) {
      fromMonth--;
      if (fromMonth < 1) {
        fromMonth = 12;
        fromYear--;
      }
      const daysInPrevMonth = getLastDayOfJalaliMonth(fromYear, fromMonth);
      fromDay += daysInPrevMonth;
    }

    return {
      from: formatJalaliDate(fromYear, fromMonth, fromDay),
      to: formatJalaliDate(toDate.year, toDate.month, toDate.day),
    };
  });

  // Monthly filter with Jalali values only
  const [monthlyFilter, setMonthlyFilter] = useState<MonthlyFilter>({
    jalaliYear: currentJalali.year,
    jalaliMonth: currentJalali.month,
  });

  const [reportType, setReportType] = useState<"daily" | "monthly" | "date-range">("daily");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAGGridLoaded, setIsAGGridLoaded] = useState(false);
  const [dateRangeError, setDateRangeError] = useState("");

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

  // Get start and end of a Jalali month as Persian date strings
  const getJalaliMonthRange = (year: number, month: number): { from: string; to: string } => {
    return {
      from: formatJalaliDate(year, month, 1),
      to: formatJalaliDate(year, month, getLastDayOfJalaliMonth(year, month)),
    };
  };

  // Validation function for date range
  const validatePersianDateRange = (from: string, to: string): boolean => {
    if (!from || !to) return true;

    const fromNormalized = from.replace(/-/g, "/");
    const toNormalized = to.replace(/-/g, "/");

    if (fromNormalized > toNormalized) {
      setDateRangeError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
      return false;
    }
    setDateRangeError("");
    return true;
  };

  // Fetch logs from the new endpoint
  const fetchLogs = async (params: Record<string, string | number>) => {
    const url = buildUrl(URLs.fastapi.logs, { skip: 0, limit: 1000, ...params });
    console.log("Fetching logs from:", url);

    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      let errorDetail = "خطا در دریافت اطلاعات";
      try {
        const errorData = await response.json();
        errorDetail = errorData.detail || errorDetail;
      } catch {
        if (response.status === 500) {
          errorDetail = "خطای سرور داخلی. لطفاً با پشتیبانی تماس بگیرید.";
        }
      }
      throw new Error(errorDetail);
    }

    const data = await response.json();
    console.log("API response:", data);

    if (data && Array.isArray(data)) {
      return data.map(convertToReportData);
    }

    console.error("Unexpected API response structure:", data);
    return [];
  };

  // Fetch reports based on selected type
  const fetchReports = async () => {
    setIsLoading(true);
    setError("");

    try {
      switch (reportType) {
        case "daily": {
          // selectedJalaliDate is in YYYY/MM/DD format
          const normalizedDate = selectedJalaliDate.replace(/-/g, "/");
          const logs = await fetchLogs({
            persian_date: normalizedDate,
          });
          setDailyReports(logs);
          break;
        }

        case "monthly": {
          const range = getJalaliMonthRange(monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth);
          console.log(`Jalali month range: ${range.from} to ${range.to}`);

          const logs = await fetchLogs({
            persian_date_from: range.from,
            persian_date_to: range.to,
          });
          setMonthlyReports(logs);
          break;
        }

        case "date-range": {
          if (!validatePersianDateRange(dateRange.from, dateRange.to)) {
            setError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
            setIsLoading(false);
            return;
          }

          const logs = await fetchLogs({
            persian_date_from: dateRange.from.replace(/-/g, "/"),
            persian_date_to: dateRange.to.replace(/-/g, "/"),
          });
          setDateRangeReports(logs);
          break;
        }
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.");
      // Clear the respective reports array on error
      switch (reportType) {
        case "daily":
          setDailyReports([]);
          break;
        case "monthly":
          setMonthlyReports([]);
          break;
        case "date-range":
          setDateRangeReports([]);
          break;
      }
    } finally {
      setIsLoading(false);
    }
  };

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

  // Initial fetch for selected report type
  useEffect(() => {
    fetchReports();
  }, [reportType]);

  // Auto-fetch for daily when date changes
  useEffect(() => {
    if (reportType === "daily") {
      fetchReports();
    }
  }, [selectedJalaliDate]);

  // Auto-fetch for monthly when Jalali month changes
  useEffect(() => {
    if (reportType === "monthly") {
      fetchReports();
    }
  }, [monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth]);

  // Auto-fetch for date-range when filters change
  useEffect(() => {
    if (reportType === "date-range") {
      if (validatePersianDateRange(dateRange.from, dateRange.to)) {
        fetchReports();
      }
    }
  }, [dateRange]);

  // Handle date range changes with validation
  const handleDateRangeChange = (type: "from" | "to", value: string) => {
    let newFrom = dateRange.from;
    let newTo = dateRange.to;

    if (type === "from") {
      newFrom = value;
      if (value.replace(/-/g, "/") > newTo.replace(/-/g, "/")) {
        newTo = value;
      }
    } else {
      newTo = value;
    }

    const isValid = validatePersianDateRange(newFrom, newTo);
    setDateRange({ from: newFrom, to: newTo });

    if (isValid && error === "❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد") {
      setError("");
    }
  };

  const getReportTitle = () => {
    switch (reportType) {
      case "daily":
        return "گزارش روزانه حضور";
      case "monthly": {
        const monthName = persianMonths[monthlyFilter.jalaliMonth - 1];
        return `گزارش ماهانه حضور - ${monthName} ${monthlyFilter.jalaliYear}`;
      }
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
      default:
        return [];
    }
  };

  const styles = {
    mainContent: {
      maxWidth: "1800px",
      margin: "0 auto",
      width: "100%",
      flex: 1,
      display: "flex" as const,
      flexDirection: "column" as const,
      gap: "6px",
    },
    topBar: {
      padding: "16px 20px",
      borderRadius: "16px",
      marginBottom: "8px",
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "24px",
      flexWrap: "wrap" as const,
      position: "relative" as const,
      zIndex: 5,
    },
    reportTypeSelector: {
      display: "flex" as const,
      gap: "12px",
      minWidth: "320px",
    },
    reportTypeButton: (isActive: boolean) => ({
      padding: "10px 28px",
      borderRadius: "12px",
      background: isActive ? "linear-gradient(135deg, #3b82f6, #2563eb)" : "rgba(255, 255, 255, 0.05)",
      color: isActive ? "white" : "#94a3b8",
      border: "none",
      cursor: "pointer" as const,
      fontWeight: "600" as const,
      fontSize: "0.95rem",
      transition: "all 0.2s ease",
      display: "flex" as const,
      alignItems: "center" as const,
      justifyContent: "center" as const,
      gap: "8px",
      whiteSpace: "nowrap" as const,
      minWidth: "120px",
      boxShadow: isActive ? "0 4px 12px rgba(59, 130, 246, 0.3)" : "none",
    }),
    filterSection: {
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "20px",
      flex: 1,
      flexWrap: "wrap" as const,
    },
    filterGroup: {
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "12px",
      minWidth: "220px",
    },
    filterLabel: {
      color: "#94a3b8",
      fontSize: "0.85rem",
      fontWeight: "600" as const,
      whiteSpace: "nowrap" as const,
      letterSpacing: "0.3px",
    },
    autoRefresh: {
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "8px",
      color: "#3b82f6",
      fontSize: "0.85rem",
      whiteSpace: "nowrap" as const,
      marginRight: "auto",
      background: "rgba(59, 130, 246, 0.1)",
      padding: "6px 16px",
      borderRadius: "30px",
      border: "1px solid rgba(59, 130, 246, 0.125)",
    },
    tableContainer: {
      borderRadius: "16px",
      overflow: "hidden" as const,
      flex: 1,
      display: "flex" as const,
      flexDirection: "column" as const,
      minHeight: "0",
      height: "calc(100vh - 180px)",
    },
    loadingOverlay: {
      display: "flex" as const,
      flexDirection: "column" as const,
      alignItems: "center" as const,
      justifyContent: "center" as const,
      padding: "40px",
      textAlign: "center" as const,
      flex: 1,
      gap: "16px",
    },
    spinner: {
      width: "44px",
      height: "44px",
      border: "3px solid rgba(59, 130, 246, 0.2)",
      borderTop: "3px solid #3b82f6",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    },
    errorMessage: {
      textAlign: "center" as const,
      padding: "40px",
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
    dateRangeError: {
      color: "#ef4444",
      fontSize: "0.75rem",
      marginTop: "4px",
      marginRight: "12px",
    },
  };

  return (
    <Layout title="📊 سیستم گزارش‌گیری پیشرفته" subtitle="گزارش‌های دقیق از حضور و تشخیص چهره" showHeader={true} showFooter={true}>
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
        `}
      </style>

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
                  <PersianDatePicker value={selectedJalaliDate} onChange={setSelectedJalaliDate} placeholder="انتخاب تاریخ" />
                </div>
              </div>
            )}

            {reportType === "date-range" && (
              <>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>از:</label>
                  <div style={styles.datePickerWrapper}>
                    <PersianDatePicker value={dateRange.from} onChange={(value) => handleDateRangeChange("from", value)} placeholder="از تاریخ" />
                  </div>
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>تا:</label>
                  <div style={styles.datePickerWrapper}>
                    <PersianDatePicker value={dateRange.to} onChange={(value) => handleDateRangeChange("to", value)} placeholder="تا تاریخ" />
                  </div>
                </div>
                {dateRangeError && <div style={styles.dateRangeError}>{dateRangeError}</div>}
              </>
            )}

            {reportType === "monthly" && (
              <>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>سال:</label>
                  <div style={styles.comboBoxWrapper}>
                    <ComboBox options={yearOptions} value={monthlyFilter.jalaliYear} onChange={(value) => setMonthlyFilter((prev) => ({ ...prev, jalaliYear: value }))} placeholder="انتخاب سال" icon="📅" />
                  </div>
                </div>
                <div style={styles.filterGroup}>
                  <label style={styles.filterLabel}>ماه:</label>
                  <div style={styles.comboBoxWrapper}>
                    <ComboBox options={monthOptions} value={monthlyFilter.jalaliMonth} onChange={(value) => setMonthlyFilter((prev) => ({ ...prev, jalaliMonth: value }))} placeholder="انتخاب ماه" icon="🗓️" />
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
                <p style={{ color: "#3b82f6", fontSize: "0.95rem" }}>در حال بارگذاری AG Grid...</p>
              </div>
            ) : isLoading ? (
              <div style={styles.loadingOverlay}>
                <div style={styles.spinner} />
                <p style={{ color: "#3b82f6", fontSize: "0.95rem" }}>در حال دریافت اطلاعات...</p>
              </div>
            ) : getReportData().length === 0 ? (
              <div style={styles.errorMessage}>
                <div style={{ ...styles.errorIcon, color: "#94a3b8" }}>📭</div>
                <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>هیچ داده‌ای برای {getReportTitle()} یافت نشد.</p>
              </div>
            ) : (
              <AGReportTable data={getReportData()} loading={isLoading} title={getReportTitle()} />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
