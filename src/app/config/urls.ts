// src/app/config/urls.ts

export const URLs = {
  // Django URLs
  django: {
    base: "http://127.0.0.1:8000",
    api: "http://127.0.0.1:8000/api",
    admin: "http://127.0.0.1:8000/admin",
  },

  // FastAPI URLs
  fastapi: {
    base: "http://127.0.0.1:9000",
    api: "http://127.0.0.1:9000/api/v1",
    detections: "http://127.0.0.1:9000/api/v1/detections",
    persons: "http://127.0.0.1:9000/api/v1/persons",
    reports: "http://127.0.0.1:9000/api/v1/reports",
    rooms: "http://127.0.0.1:9000/api/v1/rooms",
    logs: "http://127.0.0.1:9000/api/v1/logs",
  },

  // WebSocket URLs
  websocket: {
    base: "ws://127.0.0.1:9000",
    camera: (cameraId: string | number) => `ws://127.0.0.1:9000/ws/${cameraId}`,
    detections: "ws://127.0.0.1:9000/ws/detections",
    persons: "ws://127.0.0.1:9000/ws/persons",
  },
};

// Helper function to build URLs with params
export const buildUrl = (base: string, params?: Record<string, any>) => {
  if (!params) return base;
  const query = new URLSearchParams(params).toString();
  return query ? `${base}?${query}` : base;
};
