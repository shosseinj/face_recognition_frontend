// src/app/components/video/VideoPlayer.tsx
"use client";

import { useEffect, useRef } from "react";
import { useMultiVideoSource } from "../hooks/useMultiVideoSource";

interface VideoPlayerProps {
  cameraId: string;
  title: string;
  compact?: boolean;
  isSpotlight?: boolean;
  onClick?: () => void;
}

export default function VideoPlayer({ cameraId, title, compact = false, isSpotlight = false, onClick }: VideoPlayerProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const { isConnected, isLoading, error, fps, reconnect } = useMultiVideoSource(cameraId);

  useEffect(() => {
    const handleVideoFrame = (event: CustomEvent) => {
      if (!imgRef.current) return;

      const blob = event.detail;
      if (!(blob instanceof Blob)) return;

      const url = URL.createObjectURL(blob);
      imgRef.current.src = url;

      // Cleanup old URL
      imgRef.current.onload = () => {
        URL.revokeObjectURL(url);
      };
    };

    window.addEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);

    return () => {
      window.removeEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);
    };
  }, [cameraId]);

  // Compact mode styling - smaller videos
  const compactStyles = compact
    ? {
        headerPadding: "4px 8px",
        headerFontSize: "10px",
        titleFontSize: "10px",
        aspectRatio: "16/9" as const,
      }
    : {
        headerPadding: "8px 12px",
        headerFontSize: "13px",
        titleFontSize: "13px",
        aspectRatio: "16/9" as const,
      };

  return (
    <div
      onClick={onClick}
      style={{
        background: "#0f0f1a",
        borderRadius: compact ? "8px" : "10px",
        overflow: "hidden",
        boxShadow: isSpotlight ? "0 8px 32px rgba(0,0,0,0.4), 0 0 0 2px #3b82f6" : "0 2px 6px rgba(0,0,0,0.2)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.3s ease",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: isSpotlight ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" : "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
          padding: compactStyles.headerPadding,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: compactStyles.headerFontSize,
          flexShrink: 0,
        }}
      >
        <span style={{ fontWeight: 500, color: "#fff", fontSize: compactStyles.titleFontSize }}>
          {isSpotlight ? "⭐ " : "📹 "}
          {compact ? title.split("-")[0] : title}
        </span>
        <div style={{ display: "flex", gap: compact ? "4px" : "8px", alignItems: "center" }}>
          {fps > 0 && !compact && <span style={{ fontSize: "10px", color: "#4ade80" }}>{fps} fps</span>}
          <span
            style={{
              fontSize: compact ? "8px" : "10px",
              color: isConnected ? "#4ade80" : error ? "#ef4444" : "#fbbf24",
              background: "rgba(0,0,0,0.4)",
              padding: compact ? "1px 4px" : "2px 6px",
              borderRadius: "12px",
            }}
          >
            {isConnected ? "●" : isLoading ? "●" : "●"}
          </span>
        </div>
      </div>

      {/* Video Area */}
      <div
        style={{
          position: "relative",
          background: "#000",
          aspectRatio: compactStyles.aspectRatio,
          width: "100%",
          flex: 1,
          minHeight: 0,
        }}
      >
        {!isConnected && !isLoading ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              background: "#0a0a0f",
              gap: "8px",
            }}
          >
            <div style={{ fontSize: compact ? "20px" : "32px", opacity: 0.5 }}>📷</div>
            {!compact && <div style={{ color: "#64748b", fontSize: "12px" }}>{error || "اتصال برقرار نیست"}</div>}
            {!compact && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  reconnect();
                }}
                style={{
                  padding: "4px 12px",
                  background: "#3b82f6",
                  border: "none",
                  borderRadius: "6px",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "11px",
                }}
              >
                تلاش مجدد
              </button>
            )}
          </div>
        ) : (
          <img
            ref={imgRef}
            alt={title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain", // This ensures full video is visible without cropping
              background: "#000",
            }}
          />
        )}

        {/* Loading spinner */}
        {isLoading && !isConnected && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: compact ? "16px" : "24px",
                height: compact ? "16px" : "24px",
                border: `2px solid rgba(255,255,255,0.2)`,
                borderTopColor: "#3b82f6",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
