// export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
//   const g_days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
//   const j_days_in_month = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];

//   let gy2 = gm > 2 ? gy + 1 : gy;
//   let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_days_in_month.slice(0, gm - 1).reduce((a, b) => a + b, 0);
//   let jy = -1595 + 33 * Math.floor(days / 12053);
//   days %= 12053;
//   jy += 4 * Math.floor(days / 1461);
//   days %= 1461;

//   if (days > 365) {
//     jy += Math.floor((days - 1) / 365);
//     days = (days - 1) % 365;
//   }

//   let jm = 0;
//   for (let i = 0; i < 11; i++) {
//     if (days < j_days_in_month[i]) break;
//     days -= j_days_in_month[i];
//     jm++;
//   }

//   return [jy, jm + 1, days + 1];
// }

// // Convert Jalali to Gregorian
// export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
//   const j_days_in_month = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
//   const g_days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

//   let jy1 = jy + 1595;
//   let days = -355668 + 365 * jy1 + Math.floor(jy1 / 33) * 8 + Math.floor(((jy1 % 33) + 3) / 4) + jd + j_days_in_month.slice(0, jm - 1).reduce((a, b) => a + b, 0);

//   if (jy1 % 33 === 4 || (jy1 % 33) - 1 === 4) days--;

//   let gy = 400 * Math.floor(days / 146097);
//   days %= 146097;

//   if (days > 36524) {
//     days--;
//     gy += 100 * Math.floor(days / 36524);
//     days %= 36524;
//     if (days >= 365) days++;
//   }

//   gy += 4 * Math.floor(days / 1461);
//   days %= 1461;

//   if (days > 365) {
//     gy += Math.floor((days - 1) / 365);
//     days = (days - 1) % 365;
//   }

//   let gm = 0;
//   for (let i = 0; i < 11; i++) {
//     if (days < g_days_in_month[i]) break;
//     days -= g_days_in_month[i];
//     gm++;
//   }

//   return [gy, gm + 1, days + 1];
// }

// // Get current Jalali date
// export function getCurrentJalaliDate(): { year: number; month: number; day: number } {
//   const today = new Date();
//   const [jy, jm, jd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
//   return { year: jy, month: jm, day: jd };
// }

// // Convert Jalali year/month to Gregorian year/month for API
// export function jalaliMonthToGregorian(jalaliYear: number, jalaliMonth: number): { year: number; month: number } {
//   // Get the first day of the Jalali month
//   const [gy, gm] = jalaliToGregorian(jalaliYear, jalaliMonth, 1);
//   return { year: gy, month: gm };
// }

// // Persian months array
// export const persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

// src/app/utils/dateUtils.ts

// Convert Gregorian to Jalali (Shamsi)
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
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
export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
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

// Get current Jalali date
export function getCurrentJalaliDate(): { year: number; month: number; day: number } {
  const today = new Date();
  const [jy, jm, jd] = gregorianToJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());
  return { year: jy, month: jm, day: jd };
}

// Get Gregorian date range for a Jalali month
export function getGregorianDateRangeForJalaliMonth(
  jalaliYear: number,
  jalaliMonth: number,
): {
  startDate: string;
  endDate: string;
  startYear: number;
  startMonth: number;
  endYear: number;
  endMonth: number;
} {
  // Get first day of Jalali month
  const [startYear, startMonth, startDay] = jalaliToGregorian(jalaliYear, jalaliMonth, 1);

  // Get last day of Jalali month
  let nextYear = jalaliYear;
  let nextMonth = jalaliMonth + 1;
  if (nextMonth > 12) {
    nextYear = jalaliYear + 1;
    nextMonth = 1;
  }

  // Get first day of next Jalali month
  const [endYear, endMonth, endDay] = jalaliToGregorian(nextYear, nextMonth, 1);

  // Last day of current month is one day before first day of next month
  const lastDate = new Date(endYear, endMonth - 1, endDay - 1);

  const startDateStr = `${startYear}-${String(startMonth).padStart(2, "0")}-${String(startDay).padStart(2, "0")}`;
  const endDateStr = `${lastDate.getFullYear()}-${String(lastDate.getMonth() + 1).padStart(2, "0")}-${String(lastDate.getDate()).padStart(2, "0")}`;

  return {
    startDate: startDateStr,
    endDate: endDateStr,
    startYear: startYear,
    startMonth: startMonth,
    endYear: lastDate.getFullYear(),
    endMonth: lastDate.getMonth() + 1,
  };
}

// Persian months array
export const persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

// Format Jalali date for display
export function formatJalaliDate(year: number, month: number, day: number): string {
  return `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
}
