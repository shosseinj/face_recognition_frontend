// src/app/attendance-reports/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Layout from "../components/layout/Layout"; // Changed: Import Layout instead of Header
import AttendanceReportTable, { AttendanceData } from "../components/reports/AttendanceReportTable";
import PersianDatePicker from "../components/ui/PersianDatePicker";
import ComboBox from "../components/ui/ComboBox";
import { getCurrentJalaliDate, persianMonths, getGregorianDateRangeForJalaliMonth } from "../utils/dateUtils";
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
};

// Personnel option for ComboBox
interface PersonnelOption {
  id: number;
  national_code: string;
  full_name: string;
}

export default function AttendanceReportsPage() {
  const router = useRouter();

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

  // Monthly filter with Jalali values only
  const [monthlyFilter, setMonthlyFilter] = useState<MonthlyFilter>({
    jalaliYear: currentJalali.year,
    jalaliMonth: currentJalali.month,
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
        const response = await fetch("http://127.0.0.1:5678/api/detection/personnel/");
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
      let url = "http://127.0.0.1:5678/api/detection/attendance/?";

      if (reportType === "daily") {
        url += `date=${selectedDate}`;
      } else if (reportType === "monthly") {
        // Get Gregorian date range for the selected Jalali month
        const dateRangeForMonth = getGregorianDateRangeForJalaliMonth(monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth);

        console.log(`Jalali: ${monthlyFilter.jalaliYear}/${monthlyFilter.jalaliMonth}`);
        console.log(`Gregorian range: ${dateRangeForMonth.startDate} to ${dateRangeForMonth.endDate}`);

        // Use the range endpoint with start_date and end_date for accurate month filtering
        url += `start_date=${dateRangeForMonth.startDate}&end_date=${dateRangeForMonth.endDate}`;
      } else {
        url += `start_date=${dateRange.from}&end_date=${dateRange.to}`;
      }

      if (selectedPersonnelCode) {
        url += `&personnel=${selectedPersonnelCode}`;
      }

      console.log("Fetching URL:", url);

      const response = await fetch(url, { cache: "no-store" });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "خطا در دریافت گزارش");
      }

      const data: AttendanceApiResponse = await response.json();
      console.log("Attendance API response:", data);

      setAttendanceData(data.results || []);

      // Set a proper title for monthly reports
      if (reportType === "monthly") {
        const monthName = persianMonths[monthlyFilter.jalaliMonth - 1];
        setDateRangeTitle(`${monthName} ${monthlyFilter.jalaliYear}`);
      } else {
        setDateRangeTitle(data.date_range || "");
      }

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
  }, [reportType, selectedDate, monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth, dateRange.from, dateRange.to, selectedPersonnelCode]);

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
      minWidth: "400px",
    },
    reportTypeButton: (isActive: boolean) => ({
      padding: "10px 24px",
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
      flex: 1,
    },
    filterLabel: {
      color: "#94a3b8",
      fontSize: "0.85rem",
      fontWeight: "600" as const,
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
      padding: "12px 20px",
      borderRadius: "12px",
      marginBottom: "8px",
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "24px",
      fontSize: "0.9rem",
      flexWrap: "wrap" as const,
    },
    statItem: {
      display: "flex" as const,
      alignItems: "center" as const,
      gap: "8px",
    },
    statValue: {
      color: "#3b82f6",
      fontWeight: "700" as const,
      fontSize: "1.1rem",
    },
    tableContainer: {
      borderRadius: "16px",
      overflow: "hidden" as const,
      flex: 1,
      display: "flex" as const,
      flexDirection: "column" as const,
      minHeight: "0",
      height: "calc(100vh - 220px)",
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
  };

  return (
    <Layout title="📋 گزارش ورود و خروج" subtitle="مشاهده زمان ورود و خروج پرسنل" showHeader={true} showFooter={true}>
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
              <span style={{ color: "#94a3b8" }}>📊 بازه:</span>
              <span style={{ color: "#3b82f6", fontWeight: "600" }}>{dateRangeTitle}</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ color: "#94a3b8" }}>👥 تعداد پرسنل:</span>
              <span style={styles.statValue}>{stats.totalPersonnel.toLocaleString()}</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ color: "#94a3b8" }}>📸 تعداد تشخیص:</span>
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
                <p style={{ color: "#3b82f6", fontSize: "0.95rem" }}>در حال بارگذاری AG Grid...</p>
              </div>
            ) : isLoading ? (
              <div style={styles.loadingOverlay}>
                <div style={styles.spinner} />
                <p style={{ color: "#3b82f6", fontSize: "0.95rem" }}>در حال دریافت اطلاعات...</p>
              </div>
            ) : error ? (
              <div style={styles.errorMessage}>
                <div style={{ fontSize: "3rem", marginBottom: "16px", color: "#ef4444" }}>⚠️</div>
                <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>{error}</p>
              </div>
            ) : attendanceData.length === 0 ? (
              <div style={styles.errorMessage}>
                <div style={{ fontSize: "3rem", marginBottom: "16px", color: "#94a3b8" }}>📭</div>
                <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>هیچ داده‌ای برای این بازه زمانی یافت نشد.</p>
              </div>
            ) : (
              <AttendanceReportTable data={attendanceData} loading={isLoading} title="گزارش ورود و خروج" dateRange={dateRangeTitle} />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
