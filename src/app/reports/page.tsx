// // src/app/reports/page.tsx
// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useTheme } from "../providers/ThemeProvider";
// import Header from "../components/layout/Header";
// import AGReportTable, { ReportData } from "../components/reports/AGReportTable";
// import PersianDatePicker from "../components/ui/PersianDatePicker";
// import ComboBox from "../components/ui/ComboBox";
// import { getCurrentJalaliDate, persianMonths, jalaliMonthToGregorian } from "../utils/dateUtils";
// import "vazir-font/dist/font-face.css";

// // API Response types
// type ApiResponse<T> = {
//   count: number;
//   next: string | null;
//   previous: string | null;
//   results: {
//     date?: string;
//     month?: string;
//     start_date?: string;
//     end_date?: string;
//     results: T[];
//   };
// };

// // Filter types
// type DateRange = {
//   from: string;
//   to: string;
// };

// type MonthlyFilter = {
//   jalaliYear: number;
//   jalaliMonth: number;
//   gregorianYear: number; // For API
//   gregorianMonth: number; // For API
// };

// // Add these functions for fetching media
// const fetchFaceImage = async (detectionId: number): Promise<string | null> => {
//   try {
//     const response = await fetch(`http://192.168.10.1:5678/api/v1/detections/${detectionId}/face`, {
//       method: "GET",
//       headers: {
//         Accept: "image/jpeg, image/png, image/*",
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`Failed to fetch face image: ${response.status}`);
//     }

//     const blob = await response.blob();

//     if (!blob.type.startsWith("image/")) {
//       console.error("Response is not an image:", blob.type);
//       return null;
//     }

//     return URL.createObjectURL(blob);
//   } catch (error) {
//     console.error("Error fetching face image:", error);
//     return null;
//   }
// };

// const fetchVideo = async (detectionId: number): Promise<string | null> => {
//   try {
//     const response = await fetch(`http://192.168.10.1:5678/api/v1/detections/${detectionId}/video`, {
//       method: "GET",
//       headers: {
//         Accept: "video/mp4, video/*",
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`Failed to fetch video: ${response.status}`);
//     }

//     const blob = await response.blob();

//     if (!blob.type.startsWith("video/")) {
//       console.error("Response is not a video:", blob.type);
//       return null;
//     }

//     return URL.createObjectURL(blob);
//   } catch (error) {
//     console.error("Error fetching video:", error);
//     return null;
//   }
// };

// // Image Modal Component
// const ImageModal = ({ detectionId, onClose, theme }: { detectionId: number | null; onClose: () => void; theme: string }) => {
//   const [imageUrl, setImageUrl] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (detectionId) {
//       setIsLoading(true);
//       setError(null);
//       fetchFaceImage(detectionId)
//         .then((url) => {
//           setImageUrl(url);
//         })
//         .catch((err) => {
//           setError(err.message);
//         })
//         .finally(() => {
//           setIsLoading(false);
//         });
//     }

//     return () => {
//       if (imageUrl && imageUrl.startsWith("blob:")) {
//         URL.revokeObjectURL(imageUrl);
//       }
//     };
//   }, [detectionId]);

//   if (!detectionId) return null;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: "rgba(0, 0, 0, 0.9)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         zIndex: 9999,
//         cursor: "pointer",
//       }}
//       onClick={onClose}
//     >
//       <div
//         style={{
//           position: "relative",
//           maxWidth: "90vw",
//           maxHeight: "90vh",
//           backgroundColor: "#fff",
//           borderRadius: "12px",
//           overflow: "hidden",
//           boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         {isLoading && (
//           <div style={{ padding: "40px", textAlign: "center" }}>
//             <div
//               style={{
//                 width: "30px",
//                 height: "30px",
//                 border: `2px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)"}`,
//                 borderTop: `2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
//                 borderRadius: "50%",
//                 animation: "spin 1s linear infinite",
//                 margin: "0 auto 12px auto",
//               }}
//             />
//             <p>در حال بارگذاری تصویر...</p>
//           </div>
//         )}
//         {error && (
//           <div style={{ padding: "40px", textAlign: "center", color: "red" }}>
//             <p>خطا در بارگذاری تصویر: {error}</p>
//           </div>
//         )}
//         {imageUrl && !isLoading && (
//           <img
//             src={imageUrl}
//             alt="face"
//             style={{
//               maxWidth: "100%",
//               maxHeight: "90vh",
//               display: "block",
//               objectFit: "contain",
//             }}
//             onError={() => {
//               console.error("Image failed to load");
//               setError("تصویر بارگذاری نشد");
//             }}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// // Video Modal Component
// const VideoModal = ({ detectionId, onClose, theme }: { detectionId: number | null; onClose: () => void; theme: string }) => {
//   const [videoUrl, setVideoUrl] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (detectionId) {
//       setIsLoading(true);
//       setError(null);
//       fetchVideo(detectionId)
//         .then((url) => {
//           setVideoUrl(url);
//         })
//         .catch((err) => {
//           setError(err.message);
//         })
//         .finally(() => {
//           setIsLoading(false);
//         });
//     }

//     return () => {
//       if (videoUrl && videoUrl.startsWith("blob:")) {
//         URL.revokeObjectURL(videoUrl);
//       }
//     };
//   }, [detectionId]);

//   if (!detectionId) return null;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: "rgba(0, 0, 0, 0.9)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         zIndex: 9999,
//       }}
//       onClick={onClose}
//     >
//       <div
//         style={{
//           position: "relative",
//           width: "80%",
//           maxWidth: "800px",
//           backgroundColor: "#000",
//           borderRadius: "12px",
//           overflow: "hidden",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         <button
//           onClick={onClose}
//           style={{
//             position: "absolute",
//             top: "10px",
//             right: "10px",
//             background: "rgba(0, 0, 0, 0.5)",
//             border: "none",
//             borderRadius: "50%",
//             width: "36px",
//             height: "36px",
//             fontSize: "20px",
//             cursor: "pointer",
//             color: "#fff",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1,
//           }}
//         >
//           ✕
//         </button>
//         {isLoading && (
//           <div style={{ padding: "40px", textAlign: "center" }}>
//             <div
//               style={{
//                 width: "30px",
//                 height: "30px",
//                 border: "2px solid rgba(255, 255, 255, 0.2)",
//                 borderTop: "2px solid #fff",
//                 borderRadius: "50%",
//                 animation: "spin 1s linear infinite",
//                 margin: "0 auto 12px auto",
//               }}
//             />
//             <p style={{ color: "white" }}>در حال بارگذاری ویدئو...</p>
//           </div>
//         )}
//         {error && (
//           <div style={{ padding: "40px", textAlign: "center", color: "red" }}>
//             <p>خطا در بارگذاری ویدئو: {error}</p>
//           </div>
//         )}
//         {videoUrl && !isLoading && (
//           <video
//             src={videoUrl}
//             controls
//             autoPlay
//             style={{
//               width: "100%",
//               height: "auto",
//               display: "block",
//             }}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default function ReportsPage() {
//   const router = useRouter();
//   const { theme } = useTheme();

//   // Report states
//   const [dailyReports, setDailyReports] = useState<ReportData[]>([]);
//   const [monthlyReports, setMonthlyReports] = useState<ReportData[]>([]);
//   const [dateRangeReports, setDateRangeReports] = useState<ReportData[]>([]);

//   // Modal states
//   const [selectedImageDetectionId, setSelectedImageDetectionId] = useState<number | null>(null);
//   const [selectedVideoDetectionId, setSelectedVideoDetectionId] = useState<number | null>(null);

//   // Get current Jalali date
//   const currentJalali = getCurrentJalaliDate();

//   // Single date for daily report
//   const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);

//   // Filter states
//   const [dateRange, setDateRange] = useState<DateRange>(() => {
//     const to = new Date();
//     const from = new Date();
//     from.setDate(from.getDate() - 30);
//     return {
//       from: from.toISOString().split("T")[0],
//       to: to.toISOString().split("T")[0],
//     };
//   });

//   // Monthly filter with both Jalali and Gregorian values
//   const [monthlyFilter, setMonthlyFilter] = useState<MonthlyFilter>(() => {
//     const { year, month } = currentJalali;
//     const { year: gYear, month: gMonth } = jalaliMonthToGregorian(year, month);
//     return {
//       jalaliYear: year,
//       jalaliMonth: month,
//       gregorianYear: gYear,
//       gregorianMonth: gMonth,
//     };
//   });

//   const [reportType, setReportType] = useState<"daily" | "monthly" | "date-range">("daily");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [isAGGridLoaded, setIsAGGridLoaded] = useState(false);
//   const [dateRangeError, setDateRangeError] = useState("");

//   // Generate years for dropdown (current year -5 to current year +5)
//   const yearOptions = Array.from({ length: 11 }, (_, i) => {
//     const year = currentJalali.year - 5 + i;
//     return { value: year, label: year.toString() };
//   });

//   // Month options
//   const monthOptions = persianMonths.map((month, index) => ({
//     value: index + 1,
//     label: month,
//   }));

//   // Validation function for date range
//   const validateDateRange = (from: string, to: string): boolean => {
//     const fromDate = new Date(from);
//     const toDate = new Date(to);

//     if (fromDate > toDate) {
//       setDateRangeError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
//       return false;
//     }
//     setDateRangeError("");
//     return true;
//   };

//   // Handle date range changes with validation
//   const handleDateRangeChange = (type: "from" | "to", value: string) => {
//     let newFrom = dateRange.from;
//     let newTo = dateRange.to;

//     if (type === "from") {
//       newFrom = value;
//       if (new Date(value) > new Date(newTo)) {
//         newTo = value;
//       }
//     } else {
//       newTo = value;
//     }

//     const isValid = validateDateRange(newFrom, newTo);
//     setDateRange({ from: newFrom, to: newTo });

//     if (isValid && error === "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد") {
//       setError("");
//     }
//   };

//   // Check if AG Grid is loaded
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

//   // Update Gregorian values when Jalali month changes
//   const handleJalaliYearChange = (year: number) => {
//     const { year: gYear, month: gMonth } = jalaliMonthToGregorian(year, monthlyFilter.jalaliMonth);
//     setMonthlyFilter({
//       ...monthlyFilter,
//       jalaliYear: year,
//       gregorianYear: gYear,
//       gregorianMonth: gMonth,
//     });
//   };

//   const handleJalaliMonthChange = (month: number) => {
//     const { year: gYear, month: gMonth } = jalaliMonthToGregorian(monthlyFilter.jalaliYear, month);

//     setMonthlyFilter((prev) => ({
//       ...prev,
//       jalaliMonth: month,
//       gregorianYear: gYear,
//       gregorianMonth: gMonth,
//     }));
//   };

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
//       padding: "16px 20px",
//       borderRadius: "16px",
//       marginBottom: "8px",
//       display: "flex",
//       alignItems: "center",
//       gap: "24px",
//       flexWrap: "wrap" as const,
//       position: "relative" as const,
//       zIndex: 5,
//     },
//     reportTypeSelector: {
//       display: "flex",
//       gap: "12px",
//       minWidth: "320px",
//     },
//     reportTypeButton: (isActive: boolean) => ({
//       padding: "10px 28px",
//       borderRadius: "12px",
//       background: isActive ? (theme === "dark" ? "linear-gradient(135deg, #00d4ff, #0088ff)" : "linear-gradient(135deg, #3b82f6, #2563eb)") : theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)",
//       color: isActive ? "white" : textColors.secondary,
//       border: "none",
//       cursor: "pointer",
//       fontWeight: "600",
//       fontSize: "0.95rem",
//       transition: "all 0.2s ease",
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       gap: "8px",
//       whiteSpace: "nowrap" as const,
//       minWidth: "120px",
//       boxShadow: isActive ? "0 4px 12px rgba(0, 212, 255, 0.3)" : "none",
//     }),
//     filterSection: {
//       display: "flex",
//       alignItems: "center",
//       gap: "20px",
//       flex: 1,
//       flexWrap: "wrap" as const,
//     },
//     filterGroup: {
//       display: "flex",
//       alignItems: "center",
//       gap: "12px",
//       minWidth: "220px",
//     },
//     filterLabel: {
//       color: textColors.secondary,
//       fontSize: "0.85rem",
//       fontWeight: "600",
//       whiteSpace: "nowrap" as const,
//       letterSpacing: "0.3px",
//     },
//     filterInput: {
//       padding: "10px 14px",
//       background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
//       border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
//       borderRadius: "10px",
//       color: textColors.primary,
//       fontSize: "0.85rem",
//       transition: "all 0.2s ease",
//       outline: "none",
//       fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//       width: "100%",
//     },
//     filterSelect: {
//       padding: "10px 14px",
//       background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
//       border: `1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}`,
//       borderRadius: "10px",
//       color: textColors.primary,
//       fontSize: "0.85rem",
//       cursor: "pointer",
//       outline: "none",
//       fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//       width: "100%",
//     },
//     autoRefresh: {
//       display: "flex",
//       alignItems: "center",
//       gap: "8px",
//       color: textColors.accent,
//       fontSize: "0.85rem",
//       whiteSpace: "nowrap" as const,
//       marginRight: "auto",
//       background: theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)",
//       padding: "6px 16px",
//       borderRadius: "30px",
//       border: `1px solid ${textColors.accent}20`,
//     },
//     tableContainer: {
//       ...glassStyle,
//       borderRadius: "16px",
//       overflow: "hidden",
//       flex: 1,
//       display: "flex",
//       flexDirection: "column" as const,
//       minHeight: "0",
//       height: "calc(100vh - 180px)",
//     },
//     loadingOverlay: {
//       display: "flex",
//       flexDirection: "column" as const,
//       alignItems: "center",
//       justifyContent: "center",
//       padding: "40px",
//       textAlign: "center" as const,
//       flex: 1,
//       gap: "16px",
//     },
//     spinner: {
//       width: "44px",
//       height: "44px",
//       border: `3px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)"}`,
//       borderTop: `3px solid ${textColors.accent}`,
//       borderRadius: "50%",
//       animation: "spin 1s linear infinite",
//     },
//     errorMessage: {
//       textAlign: "center" as const,
//       padding: "40px",
//       ...glassStyle,
//       borderRadius: "16px",
//       margin: "16px",
//     },
//     errorIcon: {
//       fontSize: "3rem",
//       marginBottom: "16px",
//       color: "#ef4444",
//     },
//     datePickerWrapper: {
//       flex: 1,
//       minWidth: "220px",
//       position: "relative" as const,
//       zIndex: 10,
//     },
//     comboBoxWrapper: {
//       flex: 1,
//       minWidth: "150px",
//       position: "relative" as const,
//       zIndex: 10,
//     },
//     dateRangeError: {
//       color: "#ef4444",
//       fontSize: "0.75rem",
//       marginTop: "4px",
//       marginRight: "12px",
//     },
//   };

//   // Fetch reports based on selected type
//   const fetchReports = async () => {
//     console.log("DEBUG monthlyFilter:", monthlyFilter);

//     setIsLoading(true);
//     setError("");

//     try {
//       const djangoBaseUrl = "http://192.168.10.1:5678/api/detection";

//       switch (reportType) {
//         case "daily": {
//           const [year, month, day] = selectedDate.split("-").map(Number);
//           const dailyResponse = await fetch(`${djangoBaseUrl}/daily/?year=${year}&month=${month}&day=${day}`, { cache: "no-store" });

//           if (!dailyResponse.ok) {
//             const errorData = await dailyResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش روزانه");
//           }

//           const dailyData = await dailyResponse.json();
//           console.log("Daily API response:", dailyData);

//           if (dailyData && dailyData.results && Array.isArray(dailyData.results)) {
//             setDailyReports(dailyData.results);
//           } else {
//             console.error("Unexpected API response structure:", dailyData);
//             setDailyReports([]);
//           }
//           break;
//         }

//         case "monthly": {
//           const monthlyResponse = await fetch(`${djangoBaseUrl}/monthly/?year=${monthlyFilter.gregorianYear}&month=${monthlyFilter.gregorianMonth + 1}`, { cache: "no-store" });
//           if (!monthlyResponse.ok) {
//             const errorData = await monthlyResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش ماهانه");
//           }

//           const monthlyData = await monthlyResponse.json();
//           console.log("Monthly API response:", monthlyData);

//           if (monthlyData && monthlyData.results && Array.isArray(monthlyData.results)) {
//             setMonthlyReports(monthlyData.results);
//           } else {
//             console.error("Unexpected API response structure:", monthlyData);
//             setMonthlyReports([]);
//           }
//           break;
//         }

//         case "date-range": {
//           if (!validateDateRange(dateRange.from, dateRange.to)) {
//             setError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
//             setIsLoading(false);
//             return;
//           }

//           const dateRangeResponse = await fetch(`${djangoBaseUrl}/range/?start_date=${dateRange.from}&end_date=${dateRange.to}`, { cache: "no-store" });

//           if (!dateRangeResponse.ok) {
//             const errorData = await dateRangeResponse.json().catch(() => ({}));
//             throw new Error(errorData.error || "خطا در دریافت گزارش بازه زمانی");
//           }

//           const dateRangeData = await dateRangeResponse.json();
//           console.log("Date Range API response:", dateRangeData);

//           if (dateRangeData && dateRangeData.results && Array.isArray(dateRangeData.results)) {
//             setDateRangeReports(dateRangeData.results);
//           } else {
//             console.error("Unexpected API response structure:", dateRangeData);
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
//   }, [monthlyFilter.gregorianYear, monthlyFilter.gregorianMonth]);

//   // Auto-fetch for date-range when filters change
//   useEffect(() => {
//     if (reportType === "date-range") {
//       if (validateDateRange(dateRange.from, dateRange.to)) {
//         fetchReports();
//       }
//     }
//   }, [dateRange]);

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
//             box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
//           }

//           ::-webkit-scrollbar {
//             width: 8px;
//             height: 8px;
//           }
//           ::-webkit-scrollbar-track {
//             background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"};
//             border-radius: 4px;
//           }
//           ::-webkit-scrollbar-thumb {
//             background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
//             border-radius: 4px;
//           }
//         `}
//       </style>

//       <Header title="📊 سیستم گزارش‌گیری پیشرفته" subtitle="گزارش‌های دقیق از حضور و تشخیص چهره" showReportsButton={false} showAttendanceButton={true} showThemeToggle={true} showBackButton={true} />

//       <div style={styles.mainContent}>
//         {/* Top Bar */}
//         <div style={styles.topBar} className="hover-effect">
//           {/* Category Buttons */}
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
//                 <div style={styles.datePickerWrapper}>
//                   <PersianDatePicker value={selectedDate} onChange={setSelectedDate} placeholder="انتخاب تاریخ" />
//                 </div>
//               </div>
//             )}

//             {reportType === "date-range" && (
//               <>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>از:</label>
//                   <div style={styles.datePickerWrapper}>
//                     <PersianDatePicker value={dateRange.from} onChange={(value) => handleDateRangeChange("from", value)} placeholder="از تاریخ" />
//                   </div>
//                 </div>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>تا:</label>
//                   <div style={styles.datePickerWrapper}>
//                     <PersianDatePicker value={dateRange.to} onChange={(value) => handleDateRangeChange("to", value)} placeholder="تا تاریخ" />
//                   </div>
//                 </div>
//                 {dateRangeError && <div style={styles.dateRangeError}>{dateRangeError}</div>}
//               </>
//             )}

//             {reportType === "monthly" && (
//               <>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>سال:</label>
//                   <div style={styles.comboBoxWrapper}>
//                     <ComboBox options={yearOptions} value={monthlyFilter.jalaliYear} onChange={handleJalaliYearChange} placeholder="انتخاب سال" icon="📅" />
//                   </div>
//                 </div>
//                 <div style={styles.filterGroup}>
//                   <label style={styles.filterLabel}>ماه:</label>
//                   <div style={styles.comboBoxWrapper}>
//                     <ComboBox options={monthOptions} value={monthlyFilter.jalaliMonth} onChange={handleJalaliMonthChange} placeholder="انتخاب ماه" icon="🗓️" />
//                   </div>
//                 </div>
//               </>
//             )}

//             {/* Auto-refresh indicator */}
//             <div style={styles.autoRefresh}>
//               <span>🔄</span>
//               <span>به‌روزرسانی خودکار</span>
//             </div>

//             {error && (
//               <div
//                 style={{
//                   display: "flex",
//                   alignItems: "center",
//                   gap: "8px",
//                   color: "#ef4444",
//                   fontSize: "0.85rem",
//                   background: "rgba(239, 68, 68, 0.1)",
//                   padding: "6px 16px",
//                   borderRadius: "30px",
//                   border: "1px solid rgba(239, 68, 68, 0.2)",
//                 }}
//               >
//                 <span>⚠️</span>
//                 <span>{error}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Table Container */}
//         <div style={styles.tableContainer}>
//           <div style={{ flex: 1, padding: "20px", minHeight: "0", height: "100%" }}>
//             {!isAGGridLoaded ? (
//               <div style={styles.loadingOverlay}>
//                 <div style={styles.spinner} />
//                 <p style={{ color: textColors.accent, fontSize: "0.95rem" }}>در حال بارگذاری AG Grid...</p>
//               </div>
//             ) : isLoading ? (
//               <div style={styles.loadingOverlay}>
//                 <div style={styles.spinner} />
//                 <p style={{ color: textColors.accent, fontSize: "0.95rem" }}>در حال دریافت اطلاعات...</p>
//               </div>
//             ) : getReportData().length === 0 ? (
//               <div style={styles.errorMessage}>
//                 <div style={{ ...styles.errorIcon, color: textColors.secondary }}>📭</div>
//                 <p style={{ color: textColors.secondary, fontSize: "0.95rem" }}>هیچ داده‌ای برای {getReportTitle()} یافت نشد.</p>
//               </div>
//             ) : (
//               <AGReportTable
//                 data={getReportData()}
//                 loading={isLoading}
//                 title={getReportTitle()}
//                 // onImageClick={(detectionId: number) => setSelectedImageDetectionId(detectionId)}
//                 // onVideoClick={(detectionId: number) => setSelectedVideoDetectionId(detectionId)}
//               />
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Modals */}
//       <ImageModal detectionId={selectedImageDetectionId} onClose={() => setSelectedImageDetectionId(null)} theme={theme} />
//       <VideoModal detectionId={selectedVideoDetectionId} onClose={() => setSelectedVideoDetectionId(null)} theme={theme} />
//     </div>
//   );
// }
// src/app/reports/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../providers/ThemeProvider";
import Header from "../components/layout/Header";
import AGReportTable, { ReportData } from "../components/reports/AGReportTable";
import PersianDatePicker from "../components/ui/PersianDatePicker";
import ComboBox from "../components/ui/ComboBox";
import { getCurrentJalaliDate, persianMonths, getGregorianDateRangeForJalaliMonth } from "../utils/dateUtils";
import "vazir-font/dist/font-face.css";

// API Response type from backend
type DetectionLog = {
  id: number;
  person: string;
  full_name: string;
  confidence: number;
  detection_time: string;
  jalali_detection_year: number;
  jalali_detection_month: string;
  jalali_detection_day: string;
  face_image_path: string | null;
  face_image_url: string | null;
  video_path: string | null;
  video_url: string | null;
  camera_id: number;
  created_at: string;
};

type MonthlyFilter = {
  jalaliYear: number;
  jalaliMonth: number;
};

// Helper function to convert DetectionLog to ReportData
const convertToReportData = (log: DetectionLog): ReportData => {
  // Extract month number from jalali_detection_month string (format: "202401" for year+month)
  let jalaliMonth = 1;
  let jalaliDay = 1;

  if (log.jalali_detection_month) {
    // Format is "YYYYMM" like "202401"
    const monthStr = log.jalali_detection_month.toString();
    if (monthStr.length >= 6) {
      jalaliMonth = parseInt(monthStr.substring(4, 6));
    }
  }

  if (log.jalali_detection_day) {
    // Format is "YYYYMMDD" like "20240115"
    const dayStr = log.jalali_detection_day.toString();
    if (dayStr.length >= 8) {
      jalaliDay = parseInt(dayStr.substring(6, 8));
    } else if (dayStr.length === 6) {
      // Just month format
      jalaliDay = 1;
    } else {
      jalaliDay = parseInt(dayStr) || 1;
    }
  }

  return {
    id: log.id,
    person: log.person || "Unknown",
    full_name: log.full_name || null,
    confidence: log.confidence || 0,
    face_image_url: log.face_image_url || "",
    video_url: log.video_url || "",
    jalali_detection_year: log.jalali_detection_year || 1400,
    jalali_detection_month: jalaliMonth,
    jalali_detection_day: jalaliDay,
  };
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
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>(() => {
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

  // Validation function for date range
  const validateDateRange = (from: string, to: string): boolean => {
    const fromDate = new Date(from);
    const toDate = new Date(to);

    if (fromDate > toDate) {
      setDateRangeError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
      return false;
    }
    setDateRangeError("");
    return true;
  };

  // Handle date range changes with validation
  const handleDateRangeChange = (type: "from" | "to", value: string) => {
    let newFrom = dateRange.from;
    let newTo = dateRange.to;

    if (type === "from") {
      newFrom = value;
      if (new Date(value) > new Date(newTo)) {
        newTo = value;
      }
    } else {
      newTo = value;
    }

    const isValid = validateDateRange(newFrom, newTo);
    setDateRange({ from: newFrom, to: newTo });

    if (isValid && error === "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد") {
      setError("");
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

  // Fetch reports based on selected type
  const fetchReports = async () => {
    setIsLoading(true);
    setError("");

    try {
      const djangoBaseUrl = "http://192.168.10.1:5678/api/detection";

      switch (reportType) {
        case "daily": {
          const [year, month, day] = selectedDate.split("-").map(Number);
          const dailyResponse = await fetch(`${djangoBaseUrl}/daily/?year=${year}&month=${month}&day=${day}`, { cache: "no-store" });

          if (!dailyResponse.ok) {
            const errorData = await dailyResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش روزانه");
          }

          const dailyData = await dailyResponse.json();
          console.log("Daily API response:", dailyData);

          if (dailyData && dailyData.results && Array.isArray(dailyData.results)) {
            // Convert each DetectionLog to ReportData
            const convertedData = dailyData.results.map(convertToReportData);
            setDailyReports(convertedData);
          } else {
            console.error("Unexpected API response structure:", dailyData);
            setDailyReports([]);
          }
          break;
        }

        case "monthly": {
          // Get Gregorian date range for the selected Jalali month
          const dateRangeForMonth = getGregorianDateRangeForJalaliMonth(monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth);

          console.log(`Jalali: ${monthlyFilter.jalaliYear}/${monthlyFilter.jalaliMonth}`);
          console.log(`Gregorian range: ${dateRangeForMonth.startDate} to ${dateRangeForMonth.endDate}`);

          // Use the range endpoint with start_date and end_date
          const monthlyResponse = await fetch(`${djangoBaseUrl}/range/?start_date=${dateRangeForMonth.startDate}&end_date=${dateRangeForMonth.endDate}`, { cache: "no-store" });

          if (!monthlyResponse.ok) {
            const errorData = await monthlyResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش ماهانه");
          }

          const monthlyData = await monthlyResponse.json();
          console.log("Monthly API response:", monthlyData);

          if (monthlyData && monthlyData.results && Array.isArray(monthlyData.results)) {
            // Convert each DetectionLog to ReportData
            const convertedData = monthlyData.results.map(convertToReportData);
            setMonthlyReports(convertedData);
          } else {
            console.error("Unexpected API response structure:", monthlyData);
            setMonthlyReports([]);
          }
          break;
        }

        case "date-range": {
          if (!validateDateRange(dateRange.from, dateRange.to)) {
            setError("❌ تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد");
            setIsLoading(false);
            return;
          }

          const dateRangeResponse = await fetch(`${djangoBaseUrl}/range/?start_date=${dateRange.from}&end_date=${dateRange.to}`, { cache: "no-store" });

          if (!dateRangeResponse.ok) {
            const errorData = await dateRangeResponse.json().catch(() => ({}));
            throw new Error(errorData.error || "خطا در دریافت گزارش بازه زمانی");
          }

          const dateRangeData = await dateRangeResponse.json();
          console.log("Date Range API response:", dateRangeData);

          if (dateRangeData && dateRangeData.results && Array.isArray(dateRangeData.results)) {
            // Convert each DetectionLog to ReportData
            const convertedData = dateRangeData.results.map(convertToReportData);
            setDateRangeReports(convertedData);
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

  // Auto-fetch for monthly when Jalali month changes
  useEffect(() => {
    if (reportType === "monthly") {
      fetchReports();
    }
  }, [monthlyFilter.jalaliYear, monthlyFilter.jalaliMonth]);

  // Auto-fetch for date-range when filters change
  useEffect(() => {
    if (reportType === "date-range") {
      if (validateDateRange(dateRange.from, dateRange.to)) {
        fetchReports();
      }
    }
  }, [dateRange]);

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
    }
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
    dateRangeError: {
      color: "#ef4444",
      fontSize: "0.75rem",
      marginTop: "4px",
      marginRight: "12px",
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
