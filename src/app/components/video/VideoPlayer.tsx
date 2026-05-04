// // src/app/components/video/VideoPlayer.tsx
// "use client";

// import { useEffect, useRef, useState } from "react";

// interface VideoPlayerProps {
//   cameraId: string;
//   title: string;
//   isPlaying: boolean;
//   connectionStatus: string;
//   streamStatus: string;
//   fps: number;
//   frameCount: number;
//   error: string | null;
//   onRetry: () => void;
//   onStartStream: () => void;
//   isLoading: boolean;
// }

// export default function VideoPlayer({ cameraId, title, isPlaying, connectionStatus, streamStatus, fps, error, onRetry, onStartStream, isLoading }: VideoPlayerProps) {
//   const imgRef = useRef<HTMLImageElement>(null);
//   const currentBlobUrlRef = useRef<string | null>(null);

//   useEffect(() => {
//     const handleVideoFrame = (event: CustomEvent) => {
//       if (!imgRef.current) return;

//       const blob = event.detail;
//       if (!(blob instanceof Blob)) return;

//       // Clean up old blob URL
//       if (currentBlobUrlRef.current) {
//         URL.revokeObjectURL(currentBlobUrlRef.current);
//         currentBlobUrlRef.current = null;
//       }

//       // Create new blob URL
//       const newBlobUrl = URL.createObjectURL(blob);
//       currentBlobUrlRef.current = newBlobUrl;

//       // Set the image source
//       imgRef.current.src = newBlobUrl;
//     };

//     window.addEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);

//     return () => {
//       window.removeEventListener(`video-frame-${cameraId}`, handleVideoFrame as EventListener);
//       // Clean up blob URL on unmount
//       if (currentBlobUrlRef.current) {
//         URL.revokeObjectURL(currentBlobUrlRef.current);
//         currentBlobUrlRef.current = null;
//       }
//     };
//   }, [cameraId]);

//   // Reset blob URL when camera changes or stream restarts
//   useEffect(() => {
//     if (!isPlaying && currentBlobUrlRef.current) {
//       URL.revokeObjectURL(currentBlobUrlRef.current);
//       currentBlobUrlRef.current = null;
//       if (imgRef.current) {
//         imgRef.current.src = "";
//       }
//     }
//   }, [isPlaying]);

//   return (
//     <div
//       style={{
//         background: "#1a1a2e",
//         borderRadius: "12px",
//         overflow: "hidden",
//         boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
//         marginBottom: "15px",
//         width: "100%",
//       }}
//     >
//       <div
//         style={{
//           background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//           padding: "12px 16px",
//           color: "white",
//         }}
//       >
//         <h3 style={{ margin: 0, fontSize: "16px" }}>{title}</h3>
//         <div style={{ fontSize: "12px", opacity: 0.9 }}>
//           وضعیت: {connectionStatus} | {streamStatus}
//           {fps > 0 && ` | FPS: ${fps}`}
//         </div>
//       </div>

//       <div style={{ position: "relative", background: "#000", minHeight: "300px" }}>
//         {!isPlaying || !connectionStatus.includes("متصل") ? (
//           <div
//             style={{
//               display: "flex",
//               flexDirection: "column",
//               alignItems: "center",
//               justifyContent: "center",
//               height: "300px",
//               background: "#0f0f1a",
//             }}
//           >
//             <div style={{ color: "#fff", marginBottom: "16px" }}>{error ? "❌ خطا در اتصال" : "⏸️ استریم متوقف شده"}</div>
//             <button
//               onClick={onStartStream}
//               disabled={isLoading}
//               style={{
//                 padding: "10px 24px",
//                 background: "#667eea",
//                 border: "none",
//                 borderRadius: "8px",
//                 color: "white",
//                 cursor: "pointer",
//                 fontSize: "14px",
//               }}
//             >
//               {isLoading ? "در حال اتصال..." : "شروع استریم"}
//             </button>
//           </div>
//         ) : (
//           <img
//             ref={imgRef}
//             alt={`${title} stream`}
//             style={{
//               width: "100%",
//               height: "auto",
//               maxHeight: "300px",
//               objectFit: "contain",
//               background: "#000",
//               display: "block",
//             }}
//             onError={(e) => {
//               console.error(`Image load error for camera ${cameraId}:`, e);
//               // Don't show broken image icon
//               (e.target as HTMLImageElement).style.display = "none";
//             }}
//           />
//         )}

//         {error && (
//           <button
//             onClick={onRetry}
//             style={{
//               position: "absolute",
//               bottom: "16px",
//               right: "16px",
//               padding: "6px 12px",
//               background: "#ef4444",
//               border: "none",
//               borderRadius: "6px",
//               color: "white",
//               cursor: "pointer",
//               fontSize: "12px",
//             }}
//           >
//             تلاش مجدد
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }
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

  return (
    <div
      onClick={onClick}
      style={{
        background: "#0f0f1a",
        borderRadius: "10px",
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
          padding: compact ? "6px 10px" : "8px 12px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: compact ? "12px" : "13px",
        }}
      >
        <span style={{ fontWeight: 500, color: "#fff" }}>
          {isSpotlight ? "⭐ " : "📹 "}
          {title}
        </span>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {fps > 0 && <span style={{ fontSize: "10px", color: "#4ade80" }}>{fps} fps</span>}
          <span
            style={{
              fontSize: "10px",
              color: isConnected ? "#4ade80" : error ? "#ef4444" : "#fbbf24",
              background: "rgba(0,0,0,0.4)",
              padding: "2px 6px",
              borderRadius: "12px",
            }}
          >
            {isConnected ? "● آنلاین" : isLoading ? "● در حال اتصال" : "● قطع"}
          </span>
        </div>
      </div>

      {/* Video Area */}
      <div
        style={{
          position: "relative",
          background: "#000",
          aspectRatio: "16/9",
          width: "100%",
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
            <div style={{ fontSize: "32px", opacity: 0.5 }}>📷</div>
            <div style={{ color: "#64748b", fontSize: "12px" }}>{error || "اتصال برقرار نیست"}</div>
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
          </div>
        ) : (
          <img
            ref={imgRef}
            alt={title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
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
                width: "24px",
                height: "24px",
                border: "2px solid rgba(255,255,255,0.2)",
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
