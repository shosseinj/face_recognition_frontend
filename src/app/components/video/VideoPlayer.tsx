// src/app/components/video/VideoPlayer.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import LoadingSpinner from "../ui/LoadingSpinner";
import { useTheme } from "../../providers/ThemeProvider";
import ContextMenu from "../ui/ContextMenu";

type VideoPlayerProps = {
  isPlaying: boolean;
  connectionStatus: string;
  fps: number;
  frameCount: number;
  streamStatus: string;
  error?: string;
  onRetry?: () => void;
  onStartStream?: () => void;
  onStopStream?: () => void;
  isLoading?: boolean;
};

const VideoPlayer: React.FC<VideoPlayerProps> = ({ isPlaying, connectionStatus, fps, frameCount, streamStatus, error, onRetry, onStartStream, onStopStream, isLoading = false }) => {
  const videoRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoAreaRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const statusBoxRef = useRef<HTMLDivElement>(null);

  const [currentImage, setCurrentImage] = useState<string>("");
  const [imageError, setImageError] = useState<boolean>(false);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [showControls, setShowControls] = useState<boolean>(true);

  // Zoom and pan states
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panPosition, setPanPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Draggable status box states
  const [statusPosition, setStatusPosition] = useState<{ x: number; y: number }>({ x: 15, y: 15 });
  const [isDraggingStatus, setIsDraggingStatus] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [dragStartMouse, setDragStartMouse] = useState({ x: 0, y: 0 });

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { theme } = useTheme();

  // Load saved position from localStorage
  useEffect(() => {
    const savedPosition = localStorage.getItem("statusBoxPosition");
    if (savedPosition) {
      try {
        const pos = JSON.parse(savedPosition);
        setStatusPosition(pos);
      } catch (e) {
        console.error("Failed to load saved position", e);
      }
    }
  }, []);

  // Zoom functions
  const handleZoomIn = () => {
    setZoomLevel((prev) => {
      const newZoom = Math.min(prev + 0.25, 3);
      return newZoom;
    });
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const newZoom = Math.max(prev - 0.25, 1);
      if (newZoom === 1) {
        setPanPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  // Handle mouse wheel for zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!videoAreaRef.current?.contains(e.target as Node)) return;

      if (e.ctrlKey) {
        e.preventDefault();
        if (e.deltaY < 0) {
          handleZoomIn();
        } else {
          handleZoomOut();
        }
      }
    };

    const videoArea = videoAreaRef.current;
    if (videoArea) {
      videoArea.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      if (videoArea) {
        videoArea.removeEventListener("wheel", handleWheel);
      }
    };
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!videoAreaRef.current?.contains(document.activeElement)) return;

      if (e.ctrlKey) {
        switch (e.key) {
          case "=":
          case "+":
            e.preventDefault();
            handleZoomIn();
            break;
          case "-":
            e.preventDefault();
            handleZoomOut();
            break;
          case "0":
            e.preventDefault();
            handleResetZoom();
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Drag to pan functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - panPosition.x,
        y: e.clientY - panPosition.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPanPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
  };

  // Status box dragging handlers
  const handleStatusMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!statusBoxRef.current) return;

    setIsDraggingStatus(true);
    setDragStartPos({ ...statusPosition });
    setDragStartMouse({ x: e.clientX, y: e.clientY });
  };

  const handleStatusMouseMove = (e: MouseEvent) => {
    if (!isDraggingStatus) return;

    e.preventDefault();

    const deltaX = e.clientX - dragStartMouse.x;
    const deltaY = e.clientY - dragStartMouse.y;

    let newX = dragStartPos.x + deltaX;
    let newY = dragStartPos.y + deltaY;

    const videoArea = videoAreaRef.current;
    if (videoArea && statusBoxRef.current) {
      const videoRect = videoArea.getBoundingClientRect();
      const statusRect = statusBoxRef.current.getBoundingClientRect();

      const maxX = videoRect.width - statusRect.width - 15;
      const maxY = videoRect.height - statusRect.height - 15;

      newX = Math.max(15, Math.min(newX, maxX));
      newY = Math.max(15, Math.min(newY, maxY));
    }

    setStatusPosition({ x: newX, y: newY });
  };

  const handleStatusMouseUp = () => {
    setIsDraggingStatus(false);
    localStorage.setItem("statusBoxPosition", JSON.stringify(statusPosition));
  };

  useEffect(() => {
    if (isDraggingStatus) {
      window.addEventListener("mousemove", handleStatusMouseMove);
      window.addEventListener("mouseup", handleStatusMouseUp);
    } else {
      window.removeEventListener("mousemove", handleStatusMouseMove);
      window.removeEventListener("mouseup", handleStatusMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleStatusMouseMove);
      window.removeEventListener("mouseup", handleStatusMouseUp);
    };
  }, [isDraggingStatus, dragStartPos, dragStartMouse]);

  const handleDoubleClick = () => {
    toggleFullscreen();
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.error("Error attempting to enable fullscreen:", err);
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch (err) {
        console.error("Error attempting to exit fullscreen:", err);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const resetControlsTimeout = () => {
    setShowControls(true);

    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    controlsTimeoutRef.current = setTimeout(() => {
      if (!isDragging && !isDraggingStatus) {
        setShowControls(false);
      }
    }, 3000);
  };

  const handleMouseMoveControl = () => {
    resetControlsTimeout();
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  useEffect(() => {
    const handleClickOutside = () => {
      if (contextMenu) {
        closeContextMenu();
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [contextMenu]);

  // Video frame handling
  useEffect(() => {
    const handleNewFrame = (event: CustomEvent) => {
      if (videoRef.current && imageContainerRef.current) {
        const url = event.detail.url;

        if (currentImage) {
          URL.revokeObjectURL(currentImage);
        }

        setCurrentImage(url);
        setImageError(false);

        const img = new Image();
        img.onload = () => {
          if (videoRef.current) {
            videoRef.current.src = url;
            videoRef.current.style.opacity = "1";
          }
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
        img.onerror = () => {
          console.warn("Failed to load video frame");
          setImageError(true);
          if (retryCount < 3 && onRetry) {
            setTimeout(() => {
              setRetryCount((prev) => prev + 1);
              onRetry();
            }, 1000);
          }
        };
        img.src = url;
      }
    };

    window.addEventListener("newVideoFrame", handleNewFrame as EventListener);

    return () => {
      window.removeEventListener("newVideoFrame", handleNewFrame as EventListener);
      if (currentImage) {
        URL.revokeObjectURL(currentImage);
      }
    };
  }, [currentImage, retryCount, onRetry]);

  useEffect(() => {
    if (connectionStatus.includes("متصل")) {
      setRetryCount(0);
      setImageError(false);
    }
  }, [connectionStatus]);

  const glassStyle = {
    background: theme === "dark" ? "#000" : "#fff",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
  };

  const getStatusColor = () => {
    if (connectionStatus.includes("متصل")) return "#00ff88";
    if (connectionStatus.includes("در حال اتصال")) return "#ffaa00";
    if (connectionStatus.includes("آماده‌سازی")) return "#00d4ff";
    return "#ff4444";
  };

  const getStatusText = () => {
    if (streamStatus && streamStatus !== connectionStatus) {
      return `${connectionStatus} - ${streamStatus}`;
    }
    return connectionStatus;
  };

  const placeholderImage =
    theme === "dark"
      ? "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAyNCIgaGVpZ2h0PSI1NzYiIHZpZXdCb3g9IjAgMCAxMDI0IDU3NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMjQiIGhlaWdodD0iNTc2IiBmaWxsPSIjMTExODI3Ii8+CjxwYXRoIGQ9Ik01MTIgMjg4QzQwMSAyODggMzEyIDM3NyAzMTIgNDg4UzQwMSA2ODggNTEyIDY4OFM3MTIgNTk5IDcxMiA0ODhTNjIzIDI4OCA1MTIgMjg4Wk01MTIgNTQ0QzQzMiA1NDQgMzY4IDQ4MCAzNjggNDAwUzQzMiAyNTYgNTEyIDI1NlM2NTYgMzIwIDY1NiA0MDBTNTkyIDU0NCA1MTIgNTQ0WiIgZmlsbD0iIzI4M2I1ZiIvPgo8cmVjdCB4PSIyNTYiIHk9IjE5MiIgd2lkdGg9IjUxMiIgaGVpZ2h0PSI2NCIgZmlsbD0iIzI4M2I1ZiIvPgo8L3N2Zz4K"
      : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAyNCIgaGVpZ2h0PSI1NzYiIHZpZXdCb3g9IjAgMCAxMDI0IDU3NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMjQiIGhlaWdodD0iNTc2IiBmaWxsPSIjZjFmNWY5Ii8+CjxwYXRoIGQ9Ik01MTIgMjg4QzQwMSAyODggMzEyIDM3NyAzMTIgNDg4UzQwMSA2ODggNTEyIDY4OFM3MTIgNTk5IDcxMiA0ODhTNjIzIDI4OCA1MTIgMjg4Wk01MTIgNTQ0QzQzMiA1NDQgMzY4IDQ4MCAzNjggNDAwUzQzMiAyNTYgNTEyIDI1NlM2NTYgMzIwIDY1NiA0MDBTNTkyIDU0NCA1MTIgNTQ0WiIgZmlsbD0iI2UyZTdmMCIvPgo8cmVjdCB4PSIyNTYiIHk9IjE5MiIgd2lkdGg9IjUxMiIgaGVpZ2h0PSI2NCIgZmlsbD0iI2UyZTdmMCIvPgo8L3N2Zz4K";

  return (
    <div
      ref={containerRef}
      style={{
        ...glassStyle,
        borderRadius: "20px",
        overflow: "hidden",
        position: "relative",
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#000",
      }}
      onMouseMove={handleMouseMoveControl}
      onMouseLeave={handleMouseLeave}
    >
      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={[
            {
              icon: isFullscreen ? "⤓" : "⤢",
              label: isFullscreen ? "خروج از تمام صفحه" : "تمام صفحه",
              onClick: toggleFullscreen,
            },
            {
              icon: "🔍➕",
              label: "بزرگنمایی",
              shortcut: "Ctrl+",
              onClick: handleZoomIn,
            },
            {
              icon: "🔍➖",
              label: "کوچکنمایی",
              shortcut: "Ctrl-",
              onClick: handleZoomOut,
            },
            {
              icon: "🔄",
              label: "بازنشانی اندازه",
              shortcut: "Ctrl+0",
              onClick: handleResetZoom,
            },
          ]}
          onClose={closeContextMenu}
        />
      )}

      {/* Video Content - Main Area */}
      <div
        ref={videoAreaRef}
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          minHeight: 0,
          background: "linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)",
          overflow: "hidden",
          cursor: zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "default",
        }}
        onContextMenu={handleContextMenu}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        {/* Animated background grid */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `linear-gradient(rgba(0, 212, 255, 0.05) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 212, 255, 0.05) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
            pointerEvents: "none",
            zIndex: 1,
            animation: "gridMove 20s linear infinite",
          }}
        />

        {/* Image Container - FIXED: Shows full video without cropping */}
        <div
          ref={imageContainerRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            zIndex: 2,
          }}
        >
          {/* Video Image - FIXED: Using contain to show full video without cropping corners */}
          <img
            ref={videoRef}
            alt="Face Recognition AI Stream"
            src={currentImage || placeholderImage}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              opacity: imageError ? 0.5 : 1,
              transition: isDragging ? "none" : "transform 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1)",
              transform: `scale(${zoomLevel}) translate(${panPosition.x}px, ${panPosition.y}px)`,
              transformOrigin: "center center",
              cursor: zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            }}
            onError={(e) => {
              console.warn("Error loading video image");
              setImageError(true);
              e.currentTarget.src = placeholderImage;
            }}
            draggable={false}
          />
        </div>

        {/* YOUR ORIGINAL LOADING STATE */}
        {isLoading && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              background: "rgba(0, 0, 0, 0.8)",
              backdropFilter: "blur(8px)",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <LoadingSpinner size="large" />
              <p style={{ color: "#00d4ff", marginTop: "20px", fontSize: "1.1rem" }}>در حال اتصال به سرور تشخیص چهره...</p>
            </div>
          </div>
        )}

        {/* ERROR STATE */}
        {!isLoading && error && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              background: "rgba(0, 0, 0, 0.9)",
              backdropFilter: "blur(16px)",
            }}
          >
            <div
              style={{
                background: "linear-gradient(145deg, rgba(239, 68, 68, 0.15), rgba(0, 0, 0, 0.8))",
                backdropFilter: "blur(20px)",
                borderRadius: "32px",
                padding: "40px 60px",
                textAlign: "center",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                boxShadow: "0 0 40px rgba(239, 68, 68, 0.2)",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  margin: "0 auto 20px",
                  background: "linear-gradient(135deg, #ef4444, #dc2626)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "3rem",
                }}
              >
                ⚠️
              </div>
              <h3 style={{ color: "#ef4444", fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px" }}>خطا در اتصال</h3>
              <p style={{ color: "#94a3b8", fontSize: "0.95rem", marginBottom: "25px" }}>{error || "مشکل در ارتباط با سرور تشخیص چهره"}</p>
              <button
                onClick={() => {
                  if (onRetry) onRetry();
                  setImageError(false);
                }}
                style={{
                  background: "linear-gradient(135deg, #ef4444, #dc2626)",
                  border: "none",
                  borderRadius: "40px",
                  padding: "12px 32px",
                  color: "white",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <span>⟳</span>
                تلاش مجدد
              </button>
            </div>
          </div>
        )}

        {/* Connection Status Overlay - Draggable */}
        {connectionStatus && !error && (
          <div
            ref={statusBoxRef}
            style={{
              position: "absolute",
              left: `${statusPosition.x}px`,
              top: `${statusPosition.y}px`,
              background: "rgba(0, 0, 0, 0.75)",
              backdropFilter: "blur(12px)",
              color: "white",
              padding: "10px 18px",
              borderRadius: "16px",
              fontSize: "0.85rem",
              border: isDraggingStatus ? "2px solid #00d4ff" : "1px solid rgba(255, 255, 255, 0.15)",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "12px",
              cursor: isDraggingStatus ? "grabbing" : "grab",
              userSelect: "none",
              boxShadow: isDraggingStatus ? "0 0 25px rgba(0, 212, 255, 0.4)" : "0 4px 15px rgba(0, 0, 0, 0.3)",
            }}
            onMouseDown={handleStatusMouseDown}
            title="برای جابجایی کلیک و نگه دارید"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "2px", opacity: 0.5 }}>
              <div style={{ width: "12px", height: "2px", background: "white", borderRadius: "1px" }} />
              <div style={{ width: "12px", height: "2px", background: "white", borderRadius: "1px" }} />
              <div style={{ width: "12px", height: "2px", background: "white", borderRadius: "1px" }} />
            </div>

            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: getStatusColor(),
                animation: connectionStatus.includes("در حال اتصال") ? "pulse 1s infinite" : "none",
              }}
            />
            <div>
              <div style={{ fontWeight: "600", color: getStatusColor() }}>{getStatusText()}</div>
              {fps > 0 && (
                <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "2px" }}>
                  {fps} FPS • {frameCount.toLocaleString()} فریم
                </div>
              )}
            </div>
          </div>
        )}

        {/* Zoom Indicator */}
        {zoomLevel > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: "80px",
              right: "15px",
              background: "rgba(0, 0, 0, 0.7)",
              backdropFilter: "blur(8px)",
              color: "white",
              padding: "6px 14px",
              borderRadius: "20px",
              fontSize: "0.8rem",
              border: "1px solid rgba(0, 212, 255, 0.3)",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span style={{ color: "#00d4ff" }}>🔍</span>
            <span>{Math.round(zoomLevel * 100)}%</span>
            {isDragging && <span style={{ color: "#94a3b8", fontSize: "0.7rem" }}>(در حال حرکت)</span>}
          </div>
        )}

        {/* Fullscreen indicator */}
        {isFullscreen && (
          <div
            style={{
              position: "absolute",
              top: "15px",
              right: "15px",
              background: "rgba(139, 92, 246, 0.8)",
              backdropFilter: "blur(8px)",
              color: "white",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "0.75rem",
              zIndex: 3,
            }}
          >
            ⤢ تمام صفحه
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div
        style={{
          background: "linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 100%)",
          backdropFilter: "blur(12px)",
          padding: "10px 20px",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: "56px",
          transition: "opacity 0.3s ease",
          opacity: showControls ? 1 : 0.3,
        }}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => resetControlsTimeout()}
      >
        {/* Left side - Stats */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: isPlaying && !error ? "#ef4444" : "#6b7280",
                animation: isPlaying && !error ? "pulse 1s infinite" : "none",
                boxShadow: isPlaying && !error ? "0 0 10px #ef4444" : "none",
              }}
            />
            <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: "600" }}>{error ? "خطا" : isPlaying ? "Live" : "Paused"}</span>
          </div>

          {fps > 0 && !error && <span style={{ color: "#00d4ff", fontSize: "0.85rem", fontWeight: "600", fontFamily: "monospace" }}>{fps} FPS</span>}

          {frameCount > 0 && !error && <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{frameCount.toLocaleString()} فریم</span>}
        </div>

        {/* Center - Play/Pause */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ color: getStatusColor(), fontSize: "0.85rem", fontWeight: "500" }}>{error ? "قطع اتصال" : getStatusText()}</span>
        </div>

        {/* Right side buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Reset button - FAR RIGHT */}
          {zoomLevel > 1 && (
            <button
              onClick={handleResetZoom}
              style={{
                background: "rgba(0, 212, 255, 0.2)",
                border: "1px solid rgba(0, 212, 255, 0.3)",
                borderRadius: "8px",
                padding: "8px 12px",
                cursor: "pointer",
                color: "#00d4ff",
                fontSize: "0.8rem",
                transition: "all 0.2s ease",
              }}
              title="بازنشانی (Ctrl+0)"
            >
              🔄 {Math.round(zoomLevel * 100)}%
            </button>
          )}
          <button
            onClick={handleZoomOut}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              borderRadius: "8px",
              padding: "8px 12px",
              cursor: "pointer",
              color: "#fff",
              fontSize: "0.9rem",
              transition: "all 0.2s ease",
            }}
            title="کوچک نمایی (Ctrl+-)"
          >
            🔍−
          </button>

          <button
            onClick={handleZoomIn}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              borderRadius: "8px",
              padding: "8px 12px",
              cursor: "pointer",
              color: "#fff",
              fontSize: "0.9rem",
              transition: "all 0.2s ease",
            }}
            title="بزرگ نمایی (Ctrl++)"
          >
            🔍+
          </button>

          <button
            onClick={toggleFullscreen}
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              border: "none",
              borderRadius: "8px",
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              color: "#fff",
              fontSize: "0.9rem",
              transition: "all 0.2s ease",
            }}
            title={isFullscreen ? "خروج از تمام صفحه" : "تمام صفحه"}
          >
            <span>{isFullscreen ? "⤓" : "⤢"}</span>
            <span>{isFullscreen ? "خروج" : "تمام صفحه"}</span>
          </button>
        </div>
      </div>

      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.95); }
          }

          @keyframes gridMove {
            0% { background-position: 0 0; }
            100% { background-position: 50px 50px; }
          }
        `}
      </style>
    </div>
  );
};

export default VideoPlayer;
