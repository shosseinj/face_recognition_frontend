"use client";

import React from "react";
import { useTheme } from "../../providers/ThemeProvider";
import { AttendanceData } from "./AttendanceReportTable";

interface TimelineModalProps {
  data: AttendanceData;
  onClose: () => void;
}

const TimelineModal: React.FC<TimelineModalProps> = ({ data, onClose }) => {
  const { theme } = useTheme();

  // Full 24-hour timeline
  const TIMELINE_START = 0; // 00:00 (midnight)
  const TIMELINE_END = 24 * 60; // 24:00 (next day midnight)

  // Company work hours (for reference/display)
  const WORK_START = "07:00";
  const WORK_END = "15:30";

  // Parse times
  const parseTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return {
      hours: date.getHours(),
      minutes: date.getMinutes(),
      totalMinutes: date.getHours() * 60 + date.getMinutes(),
    };
  };

  const workStartTime = { hours: 7, minutes: 0, totalMinutes: 7 * 60 };
  const workEndTime = { hours: 15, minutes: 30, totalMinutes: 15 * 60 + 30 };

  const firstLog = data.first_log_time ? parseTime(data.first_log_time) : null;
  const lastLog = data.last_log_time ? parseTime(data.last_log_time) : null;

  // Calculate early arrival (before 7:00)
  const hasEarlyArrival = firstLog && firstLog.totalMinutes < workStartTime.totalMinutes;
  const earlyMinutes = hasEarlyArrival ? workStartTime.totalMinutes - firstLog.totalMinutes : 0;

  // Calculate overtime (after 15:30)
  const hasOvertime = lastLog && lastLog.totalMinutes > workEndTime.totalMinutes;
  const overtimeMinutes = hasOvertime ? lastLog.totalMinutes - workEndTime.totalMinutes : 0;

  // Calculate absence (if no logs)
  const hasNoLogs = !firstLog && !lastLog;

  // Calculate positions as percentages (full 24h = 100%)
  const getPositionPercentage = (totalMinutes: number) => {
    return (totalMinutes / TIMELINE_END) * 100;
  };

  // Format time for display
  const formatTimeDisplay = (timeStr: string) => {
    const date = new Date(timeStr);
    return date.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Format minutes to time string
  const minutesToTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
  };

  // Generate time markers for 24-hour timeline
  const timeMarkers = [];
  for (let hour = 0; hour <= 24; hour += 3) {
    timeMarkers.push({
      hour,
      minutes: hour * 60,
      label: `${hour.toString().padStart(2, "0")}:00`,
    });
  }

  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.95)" : "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 20px 60px rgba(0, 0, 0, 0.5)" : "0 20px 60px rgba(0, 0, 0, 0.15)",
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999999,
        direction: "rtl",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "1200px",
          maxWidth: "95%",
          borderRadius: "20px",
          padding: "24px",
          ...glassStyle,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
            paddingBottom: "16px",
            borderBottom: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "1.3rem",
                fontWeight: "700",
                color: textColors.primary,
                margin: "0 0 4px 0",
              }}
            >
              {data.full_name}
            </h2>
            <p
              style={{
                fontSize: "0.9rem",
                color: textColors.secondary,
                margin: 0,
              }}
            >
              کد ملی: {data.national_code} | تاریخ: {data.jalali_date}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: textColors.secondary,
              padding: "0 8px",
            }}
          >
            ×
          </button>
        </div>

        {/* Timeline Container */}
        <div style={{ padding: "20px 0" }}>
          {/* Time labels */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
              color: textColors.secondary,
              fontSize: "0.8rem",
            }}
          >
            <span>نیمه شب (۰۰:۰۰)</span>
            <span>شروع کار (۰۷:۰۰)</span>
            <span>پایان کار (۱۵:۳۰)</span>
            <span>نیمه شب (۲۴:۰۰)</span>
          </div>

          {/* Main Timeline Bar - Full 24 hours */}
          <div
            style={{
              position: "relative",
              height: "60px",
              background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
              borderRadius: "30px",
              overflow: "visible",
              marginBottom: "16px",
            }}
          >
            {/* Base timeline background */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "linear-gradient(90deg, #64748b 0%, #3b82f6 25%, #8b5cf6 50%, #ec4899 75%, #64748b 100%)",
                opacity: 0.15,
                borderRadius: "30px",
              }}
            />

            {/* Early arrival section (before 7:00) */}
            {hasEarlyArrival && firstLog && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: `${getPositionPercentage(firstLog.totalMinutes)}%`,
                  width: `${getPositionPercentage(workStartTime.totalMinutes) - getPositionPercentage(firstLog.totalMinutes)}%`,
                  background: "#f59e0b",
                  opacity: 0.35,
                  borderTopRightRadius: "30px",
                  borderBottomRightRadius: "30px",
                }}
              />
            )}

            {/* Work hours section (7:00 - 15:30) */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: `${getPositionPercentage(workStartTime.totalMinutes)}%`,
                width: `${getPositionPercentage(workEndTime.totalMinutes) - getPositionPercentage(workStartTime.totalMinutes)}%`,
                background: "#3b82f6",
                opacity: 0.25,
              }}
            />

            {/* Overtime section (after 15:30) */}
            {hasOvertime && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: `${getPositionPercentage(workEndTime.totalMinutes)}%`,
                  width: `${getPositionPercentage(lastLog.totalMinutes) - getPositionPercentage(workEndTime.totalMinutes)}%`,
                  background: "#059669",
                  opacity: 0.4,
                  borderTopLeftRadius: lastLog.totalMinutes >= TIMELINE_END ? "30px" : "0",
                  borderBottomLeftRadius: lastLog.totalMinutes >= TIMELINE_END ? "30px" : "0",
                }}
              />
            )}

            {/* Enter point marker */}
            {firstLog && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  right: `${getPositionPercentage(firstLog.totalMinutes)}%`,
                  transform: "translate(50%, -50%)",
                  width: "16px",
                  height: "16px",
                  background: "#22c55e",
                  borderRadius: "50%",
                  boxShadow: "0 0 0 4px rgba(34, 197, 94, 0.3)",
                  zIndex: 2,
                }}
              />
            )}

            {/* Exit point marker */}
            {lastLog && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  right: `${getPositionPercentage(lastLog.totalMinutes)}%`,
                  transform: "translate(50%, -50%)",
                  width: "16px",
                  height: "16px",
                  background: "#ef4444",
                  borderRadius: "50%",
                  boxShadow: "0 0 0 4px rgba(239, 68, 68, 0.3)",
                  zIndex: 2,
                }}
              />
            )}

            {/* Connecting line between enter and exit */}
            {firstLog && lastLog && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  right: `${getPositionPercentage(firstLog.totalMinutes)}%`,
                  width: `${getPositionPercentage(lastLog.totalMinutes) - getPositionPercentage(firstLog.totalMinutes)}%`,
                  height: "4px",
                  background: "linear-gradient(90deg, #22c55e, #ef4444)",
                  transform: "translateY(-50%)",
                  zIndex: 1,
                  borderRadius: "2px",
                }}
              />
            )}

            {/* No logs indicator */}
            {hasNoLogs && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  color: textColors.secondary,
                  fontSize: "0.8rem",
                  background: theme === "dark" ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.7)",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  whiteSpace: "nowrap",
                }}
              >
                بدون ثبت ورود/خروج
              </div>
            )}
          </div>

          {/* Time markers for 24-hour timeline */}
          <div
            style={{
              position: "relative",
              height: "80px",
              marginBottom: "24px",
            }}
          >
            {timeMarkers.map((marker) => (
              <div
                key={marker.hour}
                style={{
                  position: "absolute",
                  right: `${getPositionPercentage(marker.minutes)}%`,
                  transform: "translateX(50%)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: "2px",
                    height: "8px",
                    background: textColors.secondary,
                    margin: "0 auto 4px",
                  }}
                />
                <span style={{ fontSize: "0.7rem", color: textColors.secondary }}>{marker.label}</span>
              </div>
            ))}

            {/* Work start marker */}
            <div
              style={{
                position: "absolute",
                right: `${getPositionPercentage(workStartTime.totalMinutes)}%`,
                transform: "translateX(50%)",
                textAlign: "center",
                top: "20px",
              }}
            >
              <div
                style={{
                  width: "2px",
                  height: "12px",
                  background: "#3b82f6",
                  margin: "0 auto 4px",
                }}
              />
              <span
                style={{
                  fontSize: "0.7rem",
                  color: "#3b82f6",
                  fontWeight: "600",
                }}
              >
                {WORK_START}
              </span>
            </div>

            {/* Work end marker */}
            <div
              style={{
                position: "absolute",
                right: `${getPositionPercentage(workEndTime.totalMinutes)}%`,
                transform: "translateX(50%)",
                textAlign: "center",
                top: "20px",
              }}
            >
              <div
                style={{
                  width: "2px",
                  height: "12px",
                  background: "#3b82f6",
                  margin: "0 auto 4px",
                }}
              />
              <span
                style={{
                  fontSize: "0.7rem",
                  color: "#3b82f6",
                  fontWeight: "600",
                }}
              >
                {WORK_END}
              </span>
            </div>

            {/* Early arrival time label */}
            {hasEarlyArrival && firstLog && (
              <div
                style={{
                  position: "absolute",
                  right: `${getPositionPercentage(firstLog.totalMinutes)}%`,
                  transform: "translateX(50%)",
                  textAlign: "center",
                  top: "45px",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "#f59e0b",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                    background: theme === "dark" ? "rgba(245, 158, 11, 0.1)" : "rgba(245, 158, 11, 0.05)",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    border: "1px solid #f59e0b30",
                  }}
                >
                  ورود زودهنگام {formatTimeDisplay(data.first_log_time)}
                </span>
              </div>
            )}

            {/* Enter time label (if not early) */}
            {firstLog && !hasEarlyArrival && (
              <div
                style={{
                  position: "absolute",
                  right: `${getPositionPercentage(firstLog.totalMinutes)}%`,
                  transform: "translateX(50%)",
                  textAlign: "center",
                  top: "45px",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "#22c55e",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                    background: theme === "dark" ? "rgba(34, 197, 94, 0.1)" : "rgba(34, 197, 94, 0.05)",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    border: "1px solid #22c55e30",
                  }}
                >
                  ورود {formatTimeDisplay(data.first_log_time)}
                </span>
              </div>
            )}

            {/* Exit time label */}
            {lastLog && (
              <div
                style={{
                  position: "absolute",
                  right: `${getPositionPercentage(lastLog.totalMinutes)}%`,
                  transform: "translateX(50%)",
                  textAlign: "center",
                  top: "65px",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "#ef4444",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                    background: theme === "dark" ? "rgba(239, 68, 68, 0.1)" : "rgba(239, 68, 68, 0.05)",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    border: "1px solid #ef444430",
                  }}
                >
                  خروج {formatTimeDisplay(data.last_log_time)}
                </span>
              </div>
            )}
          </div>

          {/* Info Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "16px",
              marginTop: "24px",
            }}
          >
            {/* Work Hours Card */}
            <div
              style={{
                padding: "16px",
                background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                borderRadius: "12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: textColors.secondary, marginBottom: "8px" }}>ساعت کاری شرکت</div>
              <div style={{ fontSize: "1.1rem", fontWeight: "700", color: textColors.accent }}>
                {WORK_START} - {WORK_END}
              </div>
            </div>

            {/* Present Hours Card */}
            <div
              style={{
                padding: "16px",
                background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                borderRadius: "12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: textColors.secondary, marginBottom: "8px" }}>ساعت حضور</div>
              <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#22c55e" }}>
                {firstLog && lastLog ? `${Math.floor((lastLog.totalMinutes - firstLog.totalMinutes) / 60)}:${String((lastLog.totalMinutes - firstLog.totalMinutes) % 60).padStart(2, "0")}` : "---"}
              </div>
            </div>

            {/* Early Arrival Card */}
            <div
              style={{
                padding: "16px",
                background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                borderRadius: "12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: textColors.secondary, marginBottom: "8px" }}>ورود زودهنگام</div>
              <div
                style={{
                  fontSize: "1.1rem",
                  fontWeight: "700",
                  color: hasEarlyArrival ? "#f59e0b" : textColors.secondary,
                }}
              >
                {hasEarlyArrival ? `${Math.floor(earlyMinutes / 60)}:${String(earlyMinutes % 60).padStart(2, "0")}` : "۰:۰۰"}
              </div>
            </div>

            {/* Overtime Card */}
            <div
              style={{
                padding: "16px",
                background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                borderRadius: "12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: textColors.secondary, marginBottom: "8px" }}>اضافه کاری</div>
              <div
                style={{
                  fontSize: "1.1rem",
                  fontWeight: "700",
                  color: hasOvertime ? "#059669" : textColors.secondary,
                }}
              >
                {hasOvertime ? `${Math.floor(overtimeMinutes / 60)}:${String(overtimeMinutes % 60).padStart(2, "0")}` : "۰:۰۰"}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "24px",
              marginTop: "24px",
              paddingTop: "16px",
              borderTop: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "12px", height: "12px", background: "#22c55e", borderRadius: "50%" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>ورود</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "12px", height: "12px", background: "#ef4444", borderRadius: "50%" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>خروج</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "20px", height: "4px", background: "linear-gradient(90deg, #22c55e, #ef4444)", borderRadius: "2px" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>مدت حضور</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "20px", height: "4px", background: "#f59e0b", opacity: 0.7, borderRadius: "2px" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>ورود زودهنگام</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "20px", height: "4px", background: "#059669", opacity: 0.7, borderRadius: "2px" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>اضافه کاری</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "20px", height: "4px", background: "#3b82f6", opacity: 0.5, borderRadius: "2px" }} />
              <span style={{ fontSize: "0.8rem", color: textColors.secondary }}>ساعت کاری رسمی</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineModal;
