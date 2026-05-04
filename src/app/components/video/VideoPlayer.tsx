// src/app/components/video/VideoPlayer.tsx
"use client";

import { useEffect, useRef, useState } from "react";

interface VideoPlayerProps {
  cameraId: string;
  title: string;
  isPlaying: boolean;
  connectionStatus: string;
  streamStatus: string;
  fps: number;
  frameCount: number;
  error: string | null;
  onRetry: () => void;
  onStartStream: () => void;
  isLoading: boolean;
}

export default function VideoPlayer({ cameraId, title, isPlaying, connectionStatus, streamStatus, fps, error, onRetry, onStartStream, isLoading }: VideoPlayerProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const currentBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const handleVideoFrame = (event: CustomEvent) => {
      if (!imgRef.current) return;

      const blob = event.detail;
      if (!(blob instanceof Blob)) return;

      // Clean up old blob URL
      if (currentBlobUrlRef.current) {
        URL.revokeObjectURL(currentBlobUrlRef.current);
        currentBlobUrlRef.current = null;
      }

      // Create new blob URL
      const newBlobUrl = URL.createObjectURL(blob);
      currentBlobUrlRef.current = newBlobUrl;

      // Set the image source
      imgRef.current.src = newBlobUrl;
    };

    window.addEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);

    return () => {
      window.removeEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);
      // Clean up blob URL on unmount
      if (currentBlobUrlRef.current) {
        URL.revokeObjectURL(currentBlobUrlRef.current);
        currentBlobUrlRef.current = null;
      }
    };
  }, [cameraId]);

  // Reset blob URL when camera changes or stream restarts
  useEffect(() => {
    if (!isPlaying && currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
      if (imgRef.current) {
        imgRef.current.src = "";
      }
    }
  }, [isPlaying]);

  return (
    <div
      style={{
        background: "#1a1a2e",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        marginBottom: "15px",
        width: "100%",
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "12px 16px",
          color: "white",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "16px" }}>{title}</h3>
        <div style={{ fontSize: "12px", opacity: 0.9 }}>
          وضعیت: {connectionStatus} | {streamStatus}
          {fps > 0 && ` | FPS: ${fps}`}
        </div>
      </div>

      <div style={{ position: "relative", background: "#000", minHeight: "300px" }}>
        {!isPlaying || !connectionStatus.includes("متصل") ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "300px",
              background: "#0f0f1a",
            }}
          >
            <div style={{ color: "#fff", marginBottom: "16px" }}>{error ? "❌ خطا در اتصال" : "⏸️ استریم متوقف شده"}</div>
            <button
              onClick={onStartStream}
              disabled={isLoading}
              style={{
                padding: "10px 24px",
                background: "#667eea",
                border: "none",
                borderRadius: "8px",
                color: "white",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              {isLoading ? "در حال اتصال..." : "شروع استریم"}
            </button>
          </div>
        ) : (
          <img
            ref={imgRef}
            alt={`${title} stream`}
            style={{
              width: "100%",
              height: "auto",
              maxHeight: "300px",
              objectFit: "contain",
              background: "#000",
              display: "block",
            }}
            onError={(e) => {
              console.error(`Image load error for camera ${cameraId}:`, e);
              // Don't show broken image icon
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}

        {error && (
          <button
            onClick={onRetry}
            style={{
              position: "absolute",
              bottom: "16px",
              right: "16px",
              padding: "6px 12px",
              background: "#ef4444",
              border: "none",
              borderRadius: "6px",
              color: "white",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            تلاش مجدد
          </button>
        )}
      </div>
    </div>
  );
}
