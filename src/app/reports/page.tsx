// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useTheme } from "../providers/ThemeProvider";
// import Header from "../components/layout/Header";
// import AGReportTable, { ReportData } from "../components/reports/AGReportTable";
// import "vazir-font/dist/font-face.css";

// // API Response types - matching your actual Django API structure
// type ApiResponse<T> = {
//   count: number;
//   next: string | null;
//   previous: string | null;
//   results: {
//     date?: string;
//     month?: string;
//     start_date?: string;
//     end_date?: string;
//     results: T[]; // The actual data array is here
//   };
// };

// // Filter types
// type DateRange = {
//   from: string;
//   to: string;
// };

// type MonthlyFilter = {
//   year: number;
//   month: number;
// };

// export default function ReportsPage() {
//   const router = useRouter();
//   const { theme } = useTheme();

//   // Report states - all using the same ReportData type
//   const [dailyReports, setDailyReports] = useState<ReportData[]>([]);
//   const [monthlyReports, setMonthlyReports] = useState<ReportData[]>([]);
//   const [dateRangeReports, setDateRangeReports] = useState<ReportData[]>([]);

//   // Single date for daily report
//   const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);

//   // Filter states
//   const [dateRange, setDateRange] = useState<DateRange>({
//     from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split("T")[0],
//     to: new Date().toISOString().split("T")[0],
//   });

//   const [monthlyFilter, setMonthlyFilter] = useState<MonthlyFilter>({
//     year: new Date().getFullYear(),
//     month: new Date().getMonth() + 1,
//   });

//   const [reportType, setReportType] = useState<"daily" | "monthly" | "date-range">("daily");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [isAGGridLoaded, setIsAGGridLoaded] = useState(false);

//   // Check if AG Grid is loaded globally
//   useEffect(() => {
//     const checkAGGrid = () => {
//       if (typeof window !== "undefined" && (window as any).agGrid) {
//         setIsAGGridLoaded(true);

//         if ((window as any).agGrid.LicenseManager) {
//           (window as any).agGrid.LicenseManager.setLicenseKey("DownloadDevTools_COM_NDEwMjM0NTgwMDAwMA==59158b5225400879a12a96634544f5b6");
//         }
//       }
//     };

//     checkAGGrid();
//     const interval = setInterval(checkAGGrid, 500);
//     return () => clearInterval(interval);
//   }, []);

//   // Theme-aware styles
//   const glassStyle = {
//     background: theme === "dark" ? "rgba(16, 18, 27, 0.7)" : "rgba(255, 255, 255, 0.7)",
//     backdropFilter: "blur(12px)",
//     border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
//     boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
//   };

//   const textColors = {
//     primary: theme === "dark" ? "#ffffff" : "#1e293b",
//     secondary: theme === "dark" ? "#94a3b8" : "#64748b",
//     accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
//   };

//   const styles = {
//     container: {
//       minHeight: "100vh",
//       background: theme === "dark" ? "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)" : "linear-gradient(135deg, #f6f6fcff 0%, #c8f1f7ff 50%, #f6ffffff 100%)",
//       color: textColors.primary,
//       fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//       padding: "8px",
//       direction: "rtl" as const,
//       display: "flex",
//       flexDirection: "column" as const,
//     },
//     mainContent: {
//       maxWidth: "1800px",
//       margin: "0 auto",
//       width: "100%",
//       flex: 1,
//       display: "flex",
//       flexDirection: "column" as const,
//       gap: "6px",
//     },
//     topBar: {
//       ...glassStyle,
//       padding: "8px 12px",
//       borderRadius: "8px",
//       marginBottom: "6px",
//       display: "flex",
//       alignItems: "center",
//       gap: "20px", // Increased gap between sections
//       flexWrap: "wrap" as const,
//     },
//     reportTypeSelector: {
//       display: "flex",
//       gap: "8px", // Increased gap between buttons
//       minWidth: "300px", // Give it a minimum width
//     },
//     reportTypeButton: (isActive: boolean) => ({
//       padding: "8px 24px", // Increased horizontal padding for wider buttons
//       borderRadius: "8px", // Slightly more rounded
//       background: isActive ? (theme === "dark" ? "linear-gradient(135deg, #00d4ff, #0088ff)" : "linear-gradient(135deg, #3b82f6, #2563eb)") : theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
//       color: isActive ? "white" : textColors.secondary,
//       border: "none",
//       cursor: "pointer",
//       fontWeight: "600",
//       fontSize: "0.9rem", // Slightly larger font
//       transition: "all 0.2s ease",
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       gap: "6px",
//       whiteSpace: "nowrap" as const,
//       minWidth: "300px", // Minimum width for each button
//     }),
//     filterSection: {
//       display: "flex",
//       alignItems: "center",
//       gap: "12px",
//       flex: 1,
//       flexWrap: "wrap" as const,
//     },
//     filterGroup: {
//       display: "flex",
//       alignItems: "center",
//       gap: "6px",
//     },
//     filterLabel: {
//       color: textColors.secondary,
//       fontSize: "0.8rem", // Slightly larger
//       fontWeight: "600",
//       whiteSpace: "nowrap" as const,
//     },
//     filterInput: {
//       padding: "6px 10px", // Increased padding
//       background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
//       border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
//       borderRadius: "6px",
//       color: textColors.primary,
//       fontSize: "0.8rem",
//       transition: "all 0.2s ease",
//       outline: "none",
//       fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//       minWidth: "150px",
//     },
//     filterSelect: {
//       padding: "6px 10px",
//       background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
//       border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
//       borderRadius: "6px",
//       color: textColors.primary,
//       fontSize: "0.8rem",
//       cursor: "pointer",
//       outline: "none",
//       fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//       minWidth: "150px",
//     },
//     autoRefresh: {
//       display: "flex",
//       alignItems: "center",
//       gap: "6px",
//       color: textColors.accent,
//       fontSize: "0.8rem",
//       whiteSpace: "nowrap" as const,
//       marginRight: "auto",
//     },
//     tableContainer: {
//       ...glassStyle,
//       borderRadius: "8px",
//       overflow: "hidden",
//       flex: 1,
//       display: "flex",
//       flexDirection: "column" as const,
//       minHeight: "0",
//       height: "calc(100vh - 180px)", // Slightly adjusted for new button heights
//     },
//     loadingOverlay: {
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       padding: "20px",
//       textAlign: "center" as const,
//       flex: 1,
//     },
//     spinner: {
//       width: "20px",
//       height: "20px",
//       border: `2px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
//       borderTop: `2px solid ${textColors.accent}`,
//       borderRadius: "50%",
//       animation: "spin 1s linear infinite",
//     },
//     errorMessage: {
//       textAlign: "center" as const,
//       padding: "20px",
//       ...glassStyle,
//       borderRadius: "8px",
//       margin: "8px",
//     },
//     errorIcon: {
//       fontSize: "1.5rem",
//       marginBottom: "8px",
//       color: "#ef4444",
//     },
//   };

//   // Fetch reports based on selected type
//   const fetchReports = async () => {
//     setIsLoading(true);
//     setError("");

//     try {
//       const djangoBaseUrl = "http://127.0.0.1:7000/api/detection";

//       switch (reportType) {
//         case "daily": {
//           const [year, month, day] = selectedDate.split("-").map(Number);
//           const dailyResponse = await fetch(`${djangoBaseUrl}/daily/?year=${year}&month=${month}&day=${day}`, { cache: "no-store" });

//           if (!dailyResponse.ok) {
//             const errorData = await dailyResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش روزانه");
//           }

//           const dailyData = await dailyResponse.json();
//           console.log("Daily API Response:", dailyData);

//           // Extract the nested results array
//           if (dailyData.results && dailyData.results.results) {
//             setDailyReports(dailyData.results.results);
//           } else {
//             setDailyReports([]);
//           }
//           break;
//         }

//         case "monthly": {
//           const monthlyResponse = await fetch(`${djangoBaseUrl}/monthly/?year=${monthlyFilter.year}&month=${monthlyFilter.month}`, { cache: "no-store" });

//           if (!monthlyResponse.ok) {
//             const errorData = await monthlyResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش ماهانه");
//           }

//           const monthlyData = await monthlyResponse.json();
//           console.log("Monthly API Response:", monthlyData);

//           // Extract the nested results array
//           if (monthlyData.results && monthlyData.results.results) {
//             setMonthlyReports(monthlyData.results.results);
//           } else {
//             setMonthlyReports([]);
//           }
//           break;
//         }

//         case "date-range": {
//           const dateRangeResponse = await fetch(`${djangoBaseUrl}/range/?start_date=${dateRange.from}&end_date=${dateRange.to}`, { cache: "no-store" });

//           if (!dateRangeResponse.ok) {
//             const errorData = await dateRangeResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش بازه زمانی");
//           }

//           const dateRangeData = await dateRangeResponse.json();
//           console.log("Date Range API Response:", dateRangeData);

//           // Extract the nested results array
//           if (dateRangeData.results && dateRangeData.results.results) {
//             setDateRangeReports(dateRangeData.results.results);
//           } else {
//             setDateRangeReports([]);
//           }
//           break;
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching reports:", err);
//       setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Initial fetch for selected report type
//   useEffect(() => {
//     fetchReports();
//   }, [reportType]);

//   // Auto-fetch for daily when date changes
//   useEffect(() => {
//     if (reportType === "daily") {
//       fetchReports();
//     }
//   }, [selectedDate]);

//   // Auto-fetch for monthly when filters change
//   useEffect(() => {
//     if (reportType === "monthly") {
//       fetchReports();
//     }
//   }, [monthlyFilter]);

//   // Auto-fetch for date-range when filters change
//   useEffect(() => {
//     if (reportType === "date-range") {
//       fetchReports();
//     }
//   }, [dateRange]);

//   const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

//   // Get the appropriate title based on report type
//   const getReportTitle = () => {
//     switch (reportType) {
//       case "daily":
//         return "گزارش روزانه حضور";
//       case "monthly":
//         return "گزارش ماهانه حضور";
//       case "date-range":
//         return "گزارش بازه زمانی حضور";
//     }
//   };

//   // Get the appropriate data based on report type
//   const getReportData = () => {
//     switch (reportType) {
//       case "daily":
//         return dailyReports;
//       case "monthly":
//         return monthlyReports;
//       case "date-range":
//         return dateRangeReports;
//     }
//   };

//   return (
//     <div style={styles.container}>
//       <style>
//         {`
//           @keyframes spin {
//             0% { transform: rotate(0deg); }
//             100% { transform: rotate(360deg); }
//           }

//           .hover-effect:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
//           }

//           ::-webkit-scrollbar {
//             width: 4px;
//           }
//           ::-webkit-scrollbar-track {
//             background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"};
//             border-radius: 2px;
//           }
//           ::-webkit-scrollbar-thumb {
//             background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
//             border-radius: 2px;
//           }
//         `}
//       </style>

//       <Header title="📊 سیستم گزارش‌گیری پیشرفته" subtitle="گزارش‌های دقیق از حضور و تشخیص چهره" showReportsButton={false} showThemeToggle={true} showBackButton={true} />

//       <div style={styles.mainContent}>
//         {/* Top Bar with Category Buttons and Filters */}
//         <div style={styles.topBar} className="hover-effect">
//           {/* Category Buttons - Now wider */}
//           <div style={styles.reportTypeSelector}>
//             <button onClick={() => setReportType("daily")} style={styles.reportTypeButton(reportType === "daily")} className="hover-effect">
//               📅 روزانه
//             </button>
//             <button onClick={() => setReportType("monthly")} style={styles.reportTypeButton(reportType === "monthly")} className="hover-effect">
//               📊 ماهانه
//             </button>
//             <button onClick={() => setReportType("date-range")} style={styles.reportTypeButton(reportType === "date-range")} className="hover-effect">
//               📆 بازه زمانی
//             </button>
//           </div>

//           {/* Filters Section */}
//           <div style={styles.filterSection}>
//             {reportType === "daily" && (
//               <div style={styles.filterGroup}>
//                 <label style={styles.filterLabel}>تاریخ:</label>
//                 <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} style={styles.filterInput} />
//               </div>
//             )}

//             {reportType === "date-range" && (
//               <>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>از:</label>
//                   <input type="date" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} style={styles.filterInput} />
//                 </div>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>تا:</label>
//                   <input type="date" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} style={styles.filterInput} />
//                 </div>
//               </>
//             )}

//             {reportType === "monthly" && (
//               <>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>سال:</label>
//                   <select value={monthlyFilter.year} onChange={(e) => setMonthlyFilter({ ...monthlyFilter, year: parseInt(e.target.value) })} style={styles.filterSelect}>
//                     {[2023, 2024, 2025, 2026].map((year) => (
//                       <option key={year} value={year}>
//                         {year}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>ماه:</label>
//                   <select value={monthlyFilter.month} onChange={(e) => setMonthlyFilter({ ...monthlyFilter, month: parseInt(e.target.value) })} style={styles.filterSelect}>
//                     {months.map((month, index) => (
//                       <option key={index} value={index + 1}>
//                         {month}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </>
//             )}

//             {/* Auto-refresh indicator */}
//             <div style={styles.autoRefresh}>
//               <span>🔄</span>
//               <span>به‌روزرسانی خودکار</span>
//             </div>

//             {error && (
//               <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#ef4444", fontSize: "0.8rem" }}>
//                 <span>⚠️</span>
//                 <span>{error}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Table Container - Now taking more height */}
//         <div style={styles.tableContainer}>
//           <div style={{ flex: 1, padding: "8px", minHeight: "0", height: "100%" }}>
//             {!isAGGridLoaded ? (
//               <div style={styles.loadingOverlay}>
//                 <div style={styles.spinner} />
//                 <p style={{ color: textColors.accent, marginTop: "8px", fontSize: "0.8rem" }}>در حال بارگذاری AG Grid...</p>
//               </div>
//             ) : isLoading ? (
//               <div style={styles.loadingOverlay}>
//                 <div style={styles.spinner} />
//                 <p style={{ color: textColors.accent, marginTop: "8px", fontSize: "0.8rem" }}>در حال دریافت اطلاعات...</p>
//               </div>
//             ) : getReportData().length === 0 ? (
//               <div style={styles.errorMessage}>
//                 <div style={{ ...styles.errorIcon, color: textColors.secondary }}>📭</div>
//                 <p style={{ color: textColors.secondary, fontSize: "0.8rem" }}>هیچ داده‌ای برای {getReportTitle()} یافت نشد.</p>
//               </div>
//             ) : (
//               <AGReportTable data={getReportData()} loading={isLoading} title={getReportTitle()} />
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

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

          if (dailyData.results && dailyData.results.results) {
            setDailyReports(dailyData.results.results);
          } else {
            setDailyReports([]);
          }
          break;
        }

        case "monthly": {
          // Use Gregorian values for API
          const monthlyResponse = await fetch(`${djangoBaseUrl}/monthly/?year=${monthlyFilter.gregorianYear}&month=${monthlyFilter.gregorianMonth}`, { cache: "no-store" });

          if (!monthlyResponse.ok) {
            const errorData = await monthlyResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش ماهانه");
          }

          const monthlyData = await monthlyResponse.json();

          if (monthlyData.results && monthlyData.results.results) {
            setMonthlyReports(monthlyData.results.results);
          } else {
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

          if (dateRangeData.results && dateRangeData.results.results) {
            setDateRangeReports(dateRangeData.results.results);
          } else {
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

      <Header title="📊 سیستم گزارش‌گیری پیشرفته" subtitle="گزارش‌های دقیق از حضور و تشخیص چهره" showReportsButton={false} showThemeToggle={true} showBackButton={true} />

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
