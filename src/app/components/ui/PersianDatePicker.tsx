// src/app/components/ui/PersianDatePicker.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../../providers/ThemeProvider";

// Jalali date utilities
const persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

const persianWeekDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

// Convert Gregorian to Jalali
function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const j_days_in_month = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];

  let gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_days_in_month.slice(0, gm - 1).reduce((a, b) => a + b, 0);
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let jm = 0;
  for (let i = 0; i < 11; i++) {
    if (days < j_days_in_month[i]) break;
    days -= j_days_in_month[i];
    jm++;
  }

  return [jy, jm + 1, days + 1];
}

// Convert Jalali to Gregorian
function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  const j_days_in_month = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
  const g_days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  let jy1 = jy + 1595;
  let days = -355668 + 365 * jy1 + Math.floor(jy1 / 33) * 8 + Math.floor(((jy1 % 33) + 3) / 4) + jd + j_days_in_month.slice(0, jm - 1).reduce((a, b) => a + b, 0);

  if (jy1 % 33 === 4 || (jy1 % 33) - 1 === 4) days--;

  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;

  if (days > 36524) {
    days--;
    gy += 100 * Math.floor(days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }

  gy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  let gm = 0;
  for (let i = 0; i < 11; i++) {
    if (days < g_days_in_month[i]) break;
    days -= g_days_in_month[i];
    gm++;
  }

  return [gy, gm + 1, days + 1];
}

// Format Jalali date
function formatJalaliDate(jy: number, jm: number, jd: number, separator = "/"): string {
  return `${jy}${separator}${String(jm).padStart(2, "0")}${separator}${String(jd).padStart(2, "0")}`;
}

// Parse Jalali date string (supports YYYY/MM/DD or YYYY-MM-DD)
function parseJalaliDate(dateStr: string): [number, number, number] | null {
  if (!dateStr) return null;
  const normalized = dateStr.replace(/-/g, "/");
  const parts = normalized.split("/");
  if (parts.length !== 3) return null;
  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]);
  const day = parseInt(parts[2]);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
  return [year, month, day];
}

type ViewMode = "days" | "months" | "years";

interface PersianDatePickerProps {
  value: string; // Persian date string (YYYY/MM/DD or YYYY-MM-DD)
  onChange: (persianDate: string) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  disabled?: boolean;
}

const PersianDatePicker: React.FC<PersianDatePickerProps> = ({ value, onChange, placeholder = "انتخاب تاریخ", className = "", label, disabled = false }) => {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("days");
  const [jalaliYear, setJalaliYear] = useState(1403);
  const [jalaliMonth, setJalaliMonth] = useState(1);
  const [selectedJalaliDate, setSelectedJalaliDate] = useState<[number, number, number] | null>(null);
  const [calendarDays, setCalendarDays] = useState<Array<{ day: number; isCurrentMonth: boolean; gregorian: [number, number, number] }>>([]);
  const [transitioning, setTransitioning] = useState(false);

  const pickerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const yearsContainerRef = useRef<HTMLDivElement>(null);

  // Initialize from value prop
  useEffect(() => {
    const parsed = parseJalaliDate(value);
    if (parsed) {
      const [jy, jm, jd] = parsed;
      setJalaliYear(jy);
      setJalaliMonth(jm);
      setSelectedJalaliDate([jy, jm, jd]);
    } else {
      // Default to current Jalali date
      const today = new Date();
      const [jy, jm, jd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setJalaliYear(jy);
      setJalaliMonth(jm);
      // Only set selected date if we have a value, otherwise don't auto-select
      if (value) {
        setSelectedJalaliDate([jy, jm, jd]);
      } else {
        setSelectedJalaliDate(null);
      }
    }
  }, [value]);

  // Scroll to current year when years view opens
  useEffect(() => {
    if (viewMode === "years" && yearsContainerRef.current) {
      const container = yearsContainerRef.current;
      const currentYearButton = container.querySelector(`[data-year="${jalaliYear}"]`) as HTMLElement;

      if (currentYearButton) {
        const containerHeight = container.clientHeight;
        const buttonTop = currentYearButton.offsetTop;
        const scrollPosition = buttonTop - containerHeight / 2 + 20;

        setTimeout(() => {
          container.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }, 50);
      }
    }
  }, [viewMode, jalaliYear]);

  // Generate calendar days
  useEffect(() => {
    // First day of month
    const [gy, gm, gd] = jalaliToGregorian(jalaliYear, jalaliMonth, 1);
    const firstDayOfMonth = new Date(gy, gm - 1, gd).getDay(); // 0 = Sunday, 6 = Saturday
    const persianFirstDay = firstDayOfMonth === 6 ? 0 : firstDayOfMonth + 1; // Convert to Persian week (Saturday = 0)

    // Days in month
    const daysInMonth = jalaliMonth <= 6 ? 31 : jalaliMonth <= 11 ? 30 : 29;

    // Check if it's a leap year (for Esfand)
    const isLeapYear = (jalaliYear * 31 + jalaliMonth) % 33 === 0;
    const actualDaysInMonth = jalaliMonth === 12 && isLeapYear ? 30 : daysInMonth;

    const days: Array<{ day: number; isCurrentMonth: boolean; gregorian: [number, number, number] }> = [];

    // Previous month days
    const prevMonthDays = persianFirstDay;
    const [prevYear, prevMonth] = jalaliMonth === 1 ? [jalaliYear - 1, 12] : [jalaliYear, jalaliMonth - 1];

    const daysInPrevMonth = prevMonth <= 6 ? 31 : prevMonth <= 11 ? 30 : 29;
    const isPrevMonthLeap = prevMonth === 12 && (prevYear * 31 + prevMonth) % 33 === 0;
    const actualPrevMonthDays = prevMonth === 12 && isPrevMonthLeap ? 30 : daysInPrevMonth;

    for (let i = 0; i < prevMonthDays; i++) {
      const day = actualPrevMonthDays - prevMonthDays + i + 1;
      const [gYear, gMonth, gDay] = jalaliToGregorian(prevYear, prevMonth, day);
      days.push({ day, isCurrentMonth: false, gregorian: [gYear, gMonth, gDay] });
    }

    // Current month days
    for (let i = 1; i <= actualDaysInMonth; i++) {
      const [gYear, gMonth, gDay] = jalaliToGregorian(jalaliYear, jalaliMonth, i);
      days.push({ day: i, isCurrentMonth: true, gregorian: [gYear, gMonth, gDay] });
    }

    // Next month days
    const totalDays = days.length;
    const remainingDays = 42 - totalDays; // 6 rows * 7 days = 42

    const [nextYear, nextMonth] = jalaliMonth === 12 ? [jalaliYear + 1, 1] : [jalaliYear, jalaliMonth + 1];

    for (let i = 1; i <= remainingDays; i++) {
      const [gYear, gMonth, gDay] = jalaliToGregorian(nextYear, nextMonth, i);
      days.push({ day: i, isCurrentMonth: false, gregorian: [gYear, gMonth, gDay] });
    }

    setCalendarDays(days);
  }, [jalaliYear, jalaliMonth]);

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setTimeout(() => setViewMode("days"), 200);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Adjust dropdown position
  useEffect(() => {
    if (isOpen && dropdownRef.current && pickerRef.current) {
      const dropdown = dropdownRef.current;
      const rect = dropdown.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      if (rect.bottom > viewportHeight) {
        dropdown.style.top = "auto";
        dropdown.style.bottom = "100%";
        dropdown.style.marginTop = "0";
        dropdown.style.marginBottom = "8px";
      } else {
        dropdown.style.top = "100%";
        dropdown.style.bottom = "auto";
        dropdown.style.marginTop = "8px";
        dropdown.style.marginBottom = "0";
      }
    }
  }, [isOpen, viewMode]);

  const handleDateSelect = (day: number) => {
    const persianDate = formatJalaliDate(jalaliYear, jalaliMonth, day);
    onChange(persianDate);
    setSelectedJalaliDate([jalaliYear, jalaliMonth, day]);
    setIsOpen(false);
    setTimeout(() => setViewMode("days"), 200);
  };

  const handleMonthSelect = (month: number) => {
    setTransitioning(true);
    setJalaliMonth(month);
    setTimeout(() => {
      setViewMode("days");
      setTransitioning(false);
    }, 200);
  };

  const handleYearSelect = (year: number) => {
    setTransitioning(true);
    setJalaliYear(year);
    setTimeout(() => {
      setViewMode("months");
      setTransitioning(false);
    }, 200);
  };

  const goToPreviousMonth = () => {
    if (jalaliMonth === 1) {
      setJalaliYear(jalaliYear - 1);
      setJalaliMonth(12);
    } else {
      setJalaliMonth(jalaliMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (jalaliMonth === 12) {
      setJalaliYear(jalaliYear + 1);
      setJalaliMonth(1);
    } else {
      setJalaliMonth(jalaliMonth + 1);
    }
  };

  const goToToday = () => {
    const today = new Date();
    const [jy, jm, jd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
    setJalaliYear(jy);
    setJalaliMonth(jm);
    const persianDate = formatJalaliDate(jy, jm, jd);
    onChange(persianDate);
    setSelectedJalaliDate([jy, jm, jd]);
    setIsOpen(false);
  };

  // Generate years array (centered around current year)
  const generateYearsRange = () => {
    const years = [];
    const startYear = jalaliYear - 100;
    const endYear = jalaliYear + 100;
    for (let i = startYear; i <= endYear; i++) {
      years.push(i);
    }
    return years;
  };

  // Styles
  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.98)" : "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 212, 255, 0.1)" : "0 20px 60px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1)",
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
  };

  // Format display value
  const displayValue = selectedJalaliDate ? formatJalaliDate(selectedJalaliDate[0], selectedJalaliDate[1], selectedJalaliDate[2], "/") : "";

  return (
    <div
      ref={pickerRef}
      style={{
        position: "relative",
        width: "100%",
        zIndex: isOpen ? 9999 : 1,
      }}
      className={className}
    >
      {/* Label */}
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: "4px",
            fontSize: "0.8rem",
            color: textColors.secondary,
            fontWeight: "600",
          }}
        >
          {label}
        </label>
      )}

      {/* Input */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          padding: "8px 12px",
          background: theme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.8)",
          border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
          borderRadius: "8px",
          color: disabled ? textColors.secondary : textColors.primary,
          fontSize: "0.9rem",
          cursor: disabled ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transition: "all 0.2s ease",
          opacity: disabled ? 0.6 : 1,
          ...(isOpen ? glassStyle : {}),
        }}
      >
        <span style={{ color: displayValue ? textColors.primary : textColors.secondary }}>{displayValue || placeholder}</span>
        <span style={{ color: textColors.accent, fontSize: "1rem" }}>📅</span>
      </div>

      {/* Calendar Dropdown */}
      {isOpen && !disabled && (
        <div
          ref={dropdownRef}
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "8px",
            ...glassStyle,
            borderRadius: "16px",
            padding: "20px",
            zIndex: 10000,
            minWidth: "320px",
            maxWidth: "380px",
            boxSizing: "border-box",
            transition: "all 0.2s ease",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "20px",
            }}
          >
            {viewMode === "days" ? (
              <>
                <button
                  onClick={goToNextMonth}
                  style={{
                    background: "none",
                    border: "none",
                    color: textColors.accent,
                    fontSize: "1.2rem",
                    cursor: "pointer",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                  title="ماه بعد"
                >
                  ◀
                </button>

                <div style={{ display: "flex", gap: "12px" }}>
                  <button
                    onClick={() => setViewMode("months")}
                    style={{
                      background: "none",
                      border: "none",
                      color: textColors.primary,
                      fontWeight: "700",
                      fontSize: "1.1rem",
                      cursor: "pointer",
                      padding: "8px 16px",
                      borderRadius: "10px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "none";
                    }}
                  >
                    {persianMonths[jalaliMonth - 1]}
                  </button>

                  <button
                    onClick={() => setViewMode("years")}
                    style={{
                      background: "none",
                      border: "none",
                      color: textColors.primary,
                      fontWeight: "700",
                      fontSize: "1.1rem",
                      cursor: "pointer",
                      padding: "8px 16px",
                      borderRadius: "10px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "none";
                    }}
                  >
                    {jalaliYear}
                  </button>
                </div>

                <button
                  onClick={goToPreviousMonth}
                  style={{
                    background: "none",
                    border: "none",
                    color: textColors.accent,
                    fontSize: "1.2rem",
                    cursor: "pointer",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                  title="ماه قبل"
                >
                  ▶
                </button>
              </>
            ) : viewMode === "months" ? (
              <>
                <button
                  onClick={() => setViewMode("days")}
                  style={{
                    background: "none",
                    border: "none",
                    color: textColors.accent,
                    fontSize: "1rem",
                    cursor: "pointer",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                >
                  ◀ بازگشت
                </button>
                <span style={{ color: textColors.primary, fontWeight: "700", fontSize: "1.1rem" }}>انتخاب ماه</span>
                <div style={{ width: "70px" }}></div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setViewMode("months")}
                  style={{
                    background: "none",
                    border: "none",
                    color: textColors.accent,
                    fontSize: "1rem",
                    cursor: "pointer",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                >
                  ◀ بازگشت
                </button>
                <span style={{ color: textColors.primary, fontWeight: "700", fontSize: "1.1rem" }}>انتخاب سال</span>
                <div style={{ width: "70px" }}></div>
              </>
            )}
          </div>

          {/* Content with transition */}
          <div
            style={{
              opacity: transitioning ? 0.5 : 1,
              transform: `scale(${transitioning ? 0.98 : 1})`,
              transition: "all 0.2s ease",
              minHeight: viewMode === "days" ? "280px" : "300px",
            }}
          >
            {viewMode === "days" && (
              <>
                {/* Week Days */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "4px",
                    marginBottom: "12px",
                    textAlign: "center",
                  }}
                >
                  {persianWeekDays.map((day, index) => (
                    <div
                      key={index}
                      style={{
                        color: textColors.accent,
                        fontSize: "0.85rem",
                        fontWeight: "700",
                        padding: "8px 4px",
                      }}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Days */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "4px",
                  }}
                >
                  {calendarDays.map((day, index) => {
                    const isSelected = selectedJalaliDate && day.isCurrentMonth && day.day === selectedJalaliDate[2] && jalaliYear === selectedJalaliDate[0] && jalaliMonth === selectedJalaliDate[1];

                    const isToday = (() => {
                      const today = new Date();
                      const [jy, jm, jd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
                      return day.isCurrentMonth && day.day === jd && jalaliYear === jy && jalaliMonth === jm;
                    })();

                    return (
                      <button
                        key={index}
                        onClick={() => handleDateSelect(day.day)}
                        style={{
                          background: isSelected
                            ? `linear-gradient(135deg, ${textColors.accent}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})`
                            : isToday && !isSelected
                              ? theme === "dark"
                                ? "rgba(0, 212, 255, 0.2)"
                                : "rgba(59, 130, 246, 0.2)"
                              : "none",
                          border: isToday && !isSelected ? `1px solid ${textColors.accent}` : "none",
                          color: day.isCurrentMonth ? textColors.primary : textColors.secondary,
                          fontSize: "0.9rem",
                          padding: "10px 4px",
                          borderRadius: "10px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          fontWeight: isSelected ? "700" : "400",
                          opacity: day.isCurrentMonth ? 1 : 0.5,
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.background = isToday && !isSelected ? (theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)") : "none";
                          }
                        }}
                      >
                        {day.day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {viewMode === "months" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "8px",
                  padding: "8px 0",
                }}
              >
                {persianMonths.map((month, index) => (
                  <button
                    key={index}
                    onClick={() => handleMonthSelect(index + 1)}
                    style={{
                      padding: "16px 8px",
                      background: jalaliMonth === index + 1 ? `linear-gradient(135deg, ${textColors.accent}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})` : "none",
                      border: jalaliMonth === index + 1 ? "none" : `1px solid ${textColors.accent}`,
                      borderRadius: "12px",
                      color: jalaliMonth === index + 1 ? "white" : textColors.primary,
                      fontSize: "0.95rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      fontWeight: jalaliMonth === index + 1 ? "700" : "500",
                    }}
                    onMouseEnter={(e) => {
                      if (jalaliMonth !== index + 1) {
                        e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                        e.currentTarget.style.transform = "scale(1.02)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (jalaliMonth !== index + 1) {
                        e.currentTarget.style.background = "none";
                        e.currentTarget.style.transform = "scale(1)";
                      }
                    }}
                  >
                    {month}
                  </button>
                ))}
              </div>
            )}

            {viewMode === "years" && (
              <div
                ref={yearsContainerRef}
                style={{
                  height: "300px",
                  overflowY: "auto",
                  padding: "4px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                  scrollBehavior: "smooth",
                }}
              >
                {generateYearsRange().map((year) => (
                  <button
                    key={year}
                    data-year={year}
                    onClick={() => handleYearSelect(year)}
                    style={{
                      width: "100%",
                      padding: "14px",
                      background: jalaliYear === year ? `linear-gradient(135deg, ${textColors.accent}, ${theme === "dark" ? "#a855f7" : "#7c3aed"})` : "none",
                      border: jalaliYear === year ? "none" : `1px solid ${textColors.accent}`,
                      borderRadius: "10px",
                      color: jalaliYear === year ? "white" : textColors.primary,
                      fontSize: "1rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      fontWeight: jalaliYear === year ? "700" : "400",
                    }}
                    onMouseEnter={(e) => {
                      if (jalaliYear !== year) {
                        e.currentTarget.style.background = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
                        e.currentTarget.style.transform = "translateX(-4px)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (jalaliYear !== year) {
                        e.currentTarget.style.background = "none";
                        e.currentTarget.style.transform = "translateX(0)";
                      }
                    }}
                  >
                    {year}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer - Only show in days view */}
          {viewMode === "days" && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "20px",
              }}
            >
              <button
                onClick={goToToday}
                style={{
                  background: theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)",
                  border: "none",
                  color: textColors.accent,
                  fontSize: "0.9rem",
                  padding: "8px 20px",
                  borderRadius: "30px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  fontWeight: "600",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.2)" : "rgba(59, 130, 246, 0.2)";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                امروز
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PersianDatePicker;
