// src/app/components/hooks/useWebSocket.ts
import { useState, useCallback, useRef, useEffect } from "react";

const AI_WS_URL = "ws://192.168.10.9:9000/ws/video";

// Define types for detection data with all fields
type DetectionLog = {
  id: number;
  person: string;
  full_name?: string; // Add this
  confidence: number;
  detection_time: string;
  face_image_base64?: string;
  face_image_url?: string;
  video_url?: string; // This already exists
};

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [fps, setFps] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [streamStatus, setStreamStatus] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("در حال اتصال...");

  // New state for detections
  const [latestDetections, setLatestDetections] = useState<DetectionLog[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(Date.now());

  const connect = useCallback(() => {
    console.log("🔄 Connecting to Real AI WebSocket...");
    setIsLoading(true);
    setError("");
    setConnectionStatus("در حال اتصال...");

    const ws = new WebSocket(AI_WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("✅ Connected to AI WebSocket");
      setIsConnected(true);
      setIsLoading(false);
      setConnectionStatus("متصل");
      setStreamStatus("متصل - در حال آماده‌سازی تشخیص چهره...");
    };

    ws.onmessage = (event) => {
      if (event.data instanceof Blob) {
        // Handle video frame (binary data)
        frameCountRef.current++;

        const now = Date.now();
        if (now - lastFpsTimeRef.current >= 1000) {
          const currentFps = frameCountRef.current;
          setFps(currentFps);
          frameCountRef.current = 0;
          lastFpsTimeRef.current = now;
          setFrameCount((prev) => prev + currentFps);
        }

        const url = URL.createObjectURL(event.data);
        const eventDetail = { url };
        window.dispatchEvent(new CustomEvent("newVideoFrame", { detail: eventDetail }));

        setStreamStatus("");
      } else if (typeof event.data === "string") {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket message:", data);

          // Handle different message types
          if (data.type === "new_detection") {
            // Process the detection data
            const detections = Array.isArray(data.detection) ? data.detection : [data.detection];

            // Ensure each detection has full_name and video_url
            const processedDetections = detections.map((det: any) => ({
              ...det,
              full_name: det.full_name || (det.person && !isNaN(Number(det.person)) ? det.person : undefined),
              video_url: det.video_url || (det.id ? `/api/v1/detections/${det.id}/video` : undefined),
            }));

            console.log("Processed detections:", processedDetections);
            setLatestDetections(processedDetections);

            // Dispatch custom event for detection updates
            window.dispatchEvent(
              new CustomEvent("newDetections", {
                detail: { detections: processedDetections },
              }),
            );
          }

          // Handle status messages
          if (data.status) {
            setStreamStatus(data.status);
            setConnectionStatus(data.status);
          }

          if (data.message) {
            setStreamStatus(data.message);
            setConnectionStatus(data.message);
          }

          if (data.error) {
            setError(`خطای سرور: ${data.error}`);
            setConnectionStatus("خطا");
          }
        } catch (e) {
          console.log("Non-JSON message:", event.data);
        }
      }
    };

    ws.onclose = (event) => {
      console.log("🔴 Disconnected from AI WebSocket", event.code, event.reason);
      setIsConnected(false);
      setConnectionStatus("قطع اتصال");
      setStreamStatus("قطع اتصال");

      setTimeout(() => {
        if (wsRef.current === null) {
          console.log("🔄 Attempting to reconnect...");
          connect();
        }
      }, 3000);
    };

    ws.onerror = (err) => {
      console.error("❌ WebSocket error:", err);
      setError("خطا در اتصال به سرور AI");
      setConnectionStatus("خطای اتصال");
      setIsLoading(false);
      setStreamStatus("خطای اتصال");
    };

    return ws;
  }, []);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsConnected(false);
      setConnectionStatus("متوقف شده");
      setStreamStatus("متوقف شده");
    }
  }, []);

  const startStream = useCallback(async () => {
    try {
      setConnectionStatus("در حال شروع استریم...");
      const response = await fetch("http://192.168.10.9:9000/api/v1/stream/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to start stream: ${response.status}`);
      }

      const data = await response.json();
      console.log("Stream started:", data);
      setConnectionStatus("استریم فعال");

      if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
        connect();
      }
    } catch (err) {
      console.error("Error starting stream:", err);
      setError(`خطا در شروع استریم: ${err}`);
      setConnectionStatus("خطا در شروع");
    }
  }, [connect]);

  const stopStream = useCallback(async () => {
    try {
      setConnectionStatus("در حال توقف...");
      const response = await fetch("http://192.168.10.9:9000/api/v1/stream/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        console.log("Failed to stop stream via API");
      }

      disconnect();
      setConnectionStatus("متوقف شده");
    } catch (err) {
      console.error("Error stopping stream:", err);
    }
  }, [disconnect]);

  const getStreamStatus = useCallback(async () => {
    try {
      const response = await fetch("http://192.168.10.9:9000/api/v1/stream/status");

      if (!response.ok) {
        throw new Error(`Failed to get status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Stream status:", data);
      return data;
    } catch (err) {
      console.error("Error getting stream status:", err);
      return null;
    }
  }, []);

  useEffect(() => {
    const ws = connect();

    getStreamStatus().then((status) => {
      if (status) {
        console.log("Initial stream status:", status);
      }
    });

    return () => {
      disconnect();
    };
  }, [connect, disconnect, getStreamStatus]);

  return {
    isConnected,
    isLoading,
    error,
    fps,
    frameCount,
    streamStatus,
    connectionStatus,
    latestDetections,
    connect,
    disconnect,
    startStream,
    stopStream,
    getStreamStatus,
  };
};
