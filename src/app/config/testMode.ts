// src/app/config/testMode.ts
export const TEST_MODE = false; // Set to false to use real backend

// Mock data configuration
export const MOCK_CONFIG = {
  // Video settings - more realistic
  fps: 24, // Standard video FPS
  frameCount: 15420,

  // Connection status options
  connectionStatuses: ["متصل - پایدار", "در حال اتصال...", "آماده‌سازی سرور", "در حال دریافت ویدیو"],

  // Stream status options
  streamStatuses: ["در حال پردازش فریم 24fps", "تشخیص چهره فعال", "آنالیز ویژگی‌ها", "ردیابی سوژه‌ها"],

  // Error messages
  errors: ["خطا در اتصال به سرور", "مشکل در دریافت تصویر", "تایم اوت اتصال"],
};
