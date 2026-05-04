// src/app/components/hooks/useMultiVideoSource.ts
import { useState, useEffect, useRef } from "react";
import { TEST_MODE } from "@/app/config/testMode";

interface CameraStream {
  cameraId: string;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  fps: number;
  frameCount: number;
  streamStatus: string;
  connectionStatus: string;
}

export function useMultiVideoSource(cameraId: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [streamStatus, setStreamStatus] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("در حال اتصال...");

  const wsRef = useRef<WebSocket | null>(null);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  const startStream = () => {
    if (TEST_MODE) {
      setIsConnected(true);
      setIsLoading(false);
      setConnectionStatus("متصل (تست)");
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setIsLoading(true);
    setError(null);

    const wsUrl = `ws://127.0.0.1:9000/ws/${cameraId}`;
    const ws = new WebSocket(wsUrl);
    ws.binaryType = "blob";

    ws.onopen = () => {
      setIsConnected(true);
      setIsLoading(false);
      setConnectionStatus("متصل");
      setError(null);
      frameCountRef.current = 0;
      lastTimeRef.current = performance.now();
    };

    ws.onmessage = (event) => {
      if (event.data instanceof Blob) {
        frameCountRef.current++;
        setFrameCount(frameCountRef.current);

        const now = performance.now();
        const delta = (now - lastTimeRef.current) / 1000;
        if (delta >= 1) {
          setFps(Math.round(frameCountRef.current / delta));
          frameCountRef.current = 0;
          lastTimeRef.current = now;
        }

        // Dispatch custom event for video frame
        window.dispatchEvent(new CustomEvent(`video-frame-${cameraId}`, { detail: event.data }));
      } else {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "video_metadata") {
            setStreamStatus(`${data.persons?.length || 0} نفر شناسایی شد`);
          }
        } catch (e) {
          console.error("Error parsing message:", e);
        }
      }
    };

    ws.onerror = (err) => {
      console.error(`WebSocket error for camera ${cameraId}:`, err);
      setError("خطا در اتصال به سرور");
      setIsConnected(false);
      setIsLoading(false);
      setConnectionStatus("خطای اتصال");
    };

    ws.onclose = () => {
      setIsConnected(false);
      setConnectionStatus("قطع اتصال");
      if (!TEST_MODE) {
        setTimeout(() => {
          if (wsRef.current?.readyState !== WebSocket.OPEN) {
            startStream();
          }
        }, 3000);
      }
    };

    wsRef.current = ws;
  };

  const stopStream = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsLoading(false);
  };

  useEffect(() => {
    startStream();
    return () => {
      stopStream();
    };
  }, [cameraId]);

  return {
    isConnected,
    isLoading,
    error,
    fps,
    frameCount,
    streamStatus,
    connectionStatus,
    startStream,
    stopStream,
  };
}
