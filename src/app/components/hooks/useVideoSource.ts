// src/app/components/hooks/useVideoSource.ts
import { useState, useEffect, useCallback } from "react";
import { useWebSocket } from "./useWebSocket";

// Define a consistent interface
interface VideoSourceReturn {
  isConnected: boolean;
  isLoading: boolean;
  error: string;
  fps: number;
  frameCount: number;
  streamStatus: string;
  connectionStatus: string;
  connect: () => void;
  disconnect: () => void;
  startStream: () => Promise<void>;
  stopStream: () => Promise<void>;
  getStreamStatus: () => Promise<any>;
}

export const useVideoSource = (): VideoSourceReturn => {
  const realWebSocket = useWebSocket();

  const startStream = useCallback(async () => {
    await realWebSocket.startStream();
  }, [realWebSocket]);

  const stopStream = useCallback(async () => {
    await realWebSocket.stopStream();
  }, [realWebSocket]);

  const getStreamStatus = useCallback(async () => {
    return await realWebSocket.getStreamStatus();
  }, [realWebSocket]);

  const connect = useCallback(() => {
    realWebSocket.connect();
  }, [realWebSocket]);

  const disconnect = useCallback(() => {
    realWebSocket.disconnect();
  }, [realWebSocket]);

  return {
    isConnected: realWebSocket.isConnected,
    isLoading: realWebSocket.isLoading,
    error: realWebSocket.error || "",
    fps: realWebSocket.fps,
    frameCount: realWebSocket.frameCount,
    streamStatus: realWebSocket.streamStatus || "",
    connectionStatus: realWebSocket.connectionStatus || realWebSocket.streamStatus || (realWebSocket.isConnected ? "متصل" : realWebSocket.isLoading ? "در حال اتصال..." : "قطع اتصال"),
    connect: realWebSocket.connect,
    disconnect: realWebSocket.disconnect,
    startStream: realWebSocket.startStream,
    stopStream: realWebSocket.stopStream,
    getStreamStatus: realWebSocket.getStreamStatus,
  };
};
