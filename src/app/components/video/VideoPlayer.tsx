// src/app/components/video/VideoPlayer.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import LoadingSpinner from "../ui/LoadingSpinner";
import { useTheme } from "../../providers/ThemeProvider";
import ContextMenu from "../ui/ContextMenu";

type VideoPlayerProps = {
  isPlaying: boolean;
  onTogglePlay: () => void;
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

const VideoPlayer: React.FC<VideoPlayerProps> = ({ isPlaying, onTogglePlay, connectionStatus, fps, frameCount, streamStatus, error, onRetry, onStartStream, onStopStream, isLoading = false }) => {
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
    console.log("Zoom In - Current zoom:", zoomLevel);
    setZoomLevel((prev) => {
      const newZoom = Math.min(prev + 0.25, 3);
      console.log("New zoom level:", newZoom);
      return newZoom;
    });
  };

  const handleZoomOut = () => {
    console.log("Zoom Out - Current zoom:", zoomLevel);
    setZoomLevel((prev) => {
      const newZoom = Math.max(prev - 0.25, 1);
      console.log("New zoom level:", newZoom);
      return newZoom;
    });
  };

  const handleResetZoom = () => {
    console.log("Reset Zoom");
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  // Handle play/pause from context menu
  const handlePlayPause = () => {
    console.log("Play/Pause clicked, isPlaying:", isPlaying);
    if (onStartStream && onStopStream) {
      if (isPlaying) {
        console.log("Calling onStopStream");
        onStopStream();
      } else {
        console.log("Calling onStartStream");
        onStartStream();
      }
    }
    onTogglePlay();
  };

  // Handle mouse wheel for zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!videoAreaRef.current?.contains(e.target as Node)) return;

      e.preventDefault();

      if (e.ctrlKey) {
        // Zoom with Ctrl + Wheel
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
          case "r":
          case "R":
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

    // Get current position and mouse position
    setDragStartPos({ ...statusPosition });
    setDragStartMouse({ x: e.clientX, y: e.clientY });
  };

  const handleStatusMouseMove = (e: MouseEvent) => {
    if (!isDraggingStatus) return;

    e.preventDefault();

    // Calculate new position
    const deltaX = e.clientX - dragStartMouse.x;
    const deltaY = e.clientY - dragStartMouse.y;

    let newX = dragStartPos.x + deltaX;
    let newY = dragStartPos.y + deltaY;

    // Boundary checking to keep it within video area
    const videoArea = videoAreaRef.current;
    if (videoArea && statusBoxRef.current) {
      const videoRect = videoArea.getBoundingClientRect();
      const statusRect = statusBoxRef.current.getBoundingClientRect();

      // Convert to relative positions within video area
      const maxX = videoRect.width - statusRect.width - 15;
      const maxY = videoRect.height - statusRect.height - 15;

      newX = Math.max(15, Math.min(newX, maxX));
      newY = Math.max(15, Math.min(newY, maxY));
    }

    setStatusPosition({ x: newX, y: newY });
  };

  const handleStatusMouseUp = () => {
    setIsDraggingStatus(false);
    // Save position to localStorage
    localStorage.setItem("statusBoxPosition", JSON.stringify(statusPosition));
  };

  // Add useEffect for mouse event listeners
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

  // Double-click for fullscreen
  const handleDoubleClick = () => {
    toggleFullscreen();
  };

  // Fullscreen handling
  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current
        .requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch((err) => {
          console.error("Error attempting to enable fullscreen:", err);
        });
    } else {
      document
        .exitFullscreen()
        .then(() => {
          setIsFullscreen(false);
        })
        .catch((err) => {
          console.error("Error attempting to exit fullscreen:", err);
        });
    }
  };

  // Listen for fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Auto-hide controls when mouse is idle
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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      window.removeEventListener("mousemove", handleStatusMouseMove);
      window.removeEventListener("mouseup", handleStatusMouseUp);
    };
  }, []);

  // Right-click handler - FIXED for fullscreen
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Get the click coordinates (works in fullscreen too)
    const clickX = e.clientX;
    const clickY = e.clientY;

    console.log("Right click in video at:", clickX, clickY);

    // Always set the context menu
    setContextMenu({
      x: clickX,
      y: clickY,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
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

  // Calculate transform style for zoom and pan
  const imageTransform = `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoomLevel})`;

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
        maxWidth: "1280px",
        margin: "0 auto",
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
              icon: isPlaying ? "⏸️" : "▶️",
              label: isPlaying ? "توقف استریم" : "شروع استریم",
              onClick: () => {
                console.log("Play/Pause button clicked");
                handlePlayPause();
              },
            },
            {
              icon: isFullscreen ? "⤓" : "⤢",
              label: isFullscreen ? "خروج از تمام صفحه" : "تمام صفحه",
              onClick: () => {
                console.log("Fullscreen button clicked");
                toggleFullscreen();
              },
            },
            {
              icon: "🔍➕",
              label: "بزرگنمایی",
              shortcut: "Ctrl+",
              onClick: () => {
                console.log("Zoom In button clicked");
                handleZoomIn();
              },
            },
            {
              icon: "🔍➖",
              label: "کوچکنمایی",
              shortcut: "Ctrl-",
              onClick: () => {
                console.log("Zoom Out button clicked");
                handleZoomOut();
              },
            },
            {
              icon: "🔄",
              label: "بازنشانی اندازه",
              shortcut: "Ctrl+R",
              onClick: () => {
                console.log("Reset Zoom button clicked");
                handleResetZoom();
              },
            },
          ]}
          onClose={closeContextMenu}
        />
      )}

      {/* Video Content - Main Area with 16:9 Aspect Ratio */}
      <div
        ref={videoAreaRef}
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "56.25%",
          background: "linear-gradient(45deg, #000000, #111827)",
          overflow: "hidden",
          cursor: zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "context-menu",
        }}
        onContextMenu={handleContextMenu}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        {/* Grid Overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `linear-gradient(rgba(0, 100, 255, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 100, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
            pointerEvents: "none" as const,
            zIndex: 1,
          }}
        />

        {/* Image Container for Zoom/Pan */}
        <div
          ref={imageContainerRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: imageTransform,
            transition: isDragging ? "none" : "transform 0.1s ease",
            zIndex: 2,
            transformOrigin: "center center",
          }}
        >
          {/* Loading */}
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

          {/* Video Image */}
          {!isLoading && (
            <img
              ref={videoRef}
              alt="Face Recognition AI Stream"
              src={currentImage || placeholderImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                opacity: imageError ? 0.3 : 1,
                transition: "opacity 0.3s ease",
                transform: `scale(${zoomLevel})`,
                transformOrigin: "center center",
              }}
              onError={(e) => {
                console.warn("Error loading video image");
                setImageError(true);
                e.currentTarget.src = placeholderImage;
              }}
              draggable={false}
            />
          )}
        </div>

        {/* Connection Status Overlay - Draggable */}
        {connectionStatus && (
          <div
            ref={statusBoxRef}
            style={{
              position: "absolute",
              left: `${statusPosition.x}px`,
              top: `${statusPosition.y}px`,
              background: "rgba(0, 0, 0, 0.7)",
              color: "white",
              padding: "8px 16px",
              borderRadius: "12px",
              fontSize: "0.9rem",
              backdropFilter: "blur(4px)",
              border: isDraggingStatus ? "2px solid #00d4ff" : "1px solid rgba(255, 255, 255, 0.1)",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "10px",
              cursor: isDraggingStatus ? "grabbing" : "grab",
              userSelect: "none",
              boxShadow: isDraggingStatus ? "0 0 20px rgba(0, 212, 255, 0.5)" : "none",
              transition: isDraggingStatus ? "none" : "box-shadow 0.2s ease",
            }}
            onMouseDown={handleStatusMouseDown}
            title="برای جابجایی drag کنید"
          >
            {/* Drag handle indicator */}
            {!isDraggingStatus && (
              <div
                style={{
                  position: "absolute",
                  top: "2px",
                  right: "2px",
                  fontSize: "0.6rem",
                  color: "rgba(255,255,255,0.3)",
                }}
              >
                ⋮⋮
              </div>
            )}

            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: getStatusColor(),
                animation: "pulse 2s infinite",
              }}
            />
            <div>
              <div style={{ fontWeight: "600", color: getStatusColor() }}>{getStatusText()}</div>
              {fps > 0 && (
                <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "2px" }}>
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
              color: "white",
              padding: "6px 12px",
              borderRadius: "20px",
              fontSize: "0.8rem",
              backdropFilter: "blur(4px)",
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
              background: "rgba(139, 92, 246, 0.7)",
              color: "white",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "0.8rem",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span>⤢</span>
            <span>حالت تمام صفحه</span>
          </div>
        )}

        {/* Auto-retry indicator */}
        {imageError && retryCount > 0 && (
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(255, 170, 0, 0.9)",
              color: "white",
              padding: "8px 16px",
              borderRadius: "8px",
              fontSize: "0.9rem",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{ animation: "pulse 1s infinite" }}>⟳</span>
            <span>تلاش مجدد برای دریافت تصویر... ({retryCount}/3)</span>
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div
        style={{
          background: "linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 100%)",
          backdropFilter: "blur(10px)",
          padding: "8px 16px",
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
        {/* Left side - Status and Stats */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {/* Live indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: isPlaying ? "#ef4444" : "#6b7280",
                animation: isPlaying ? "pulse 1s infinite" : "none",
                boxShadow: isPlaying ? "0 0 10px #ef4444" : "none",
              }}
            />
            <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: "600" }}>{isPlaying ? "Live" : "Paused"}</span>
          </div>

          {/* FPS Counter */}
          {fps > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ color: "#00d4ff", fontSize: "0.85rem", fontWeight: "600" }}>{fps} FPS</span>
            </div>
          )}

          {/* Frame Count */}
          {frameCount > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{frameCount.toLocaleString()} فریم</span>
            </div>
          )}
        </div>

        {/* Center - Play/Pause Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={onTogglePlay}
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              border: "none",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#fff",
              fontSize: "1.2rem",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)";
              e.currentTarget.style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
              e.currentTarget.style.transform = "scale(1)";
            }}
            title={isPlaying ? "توقف" : "شروع"}
          >
            {isPlaying ? "⏸️" : "▶️"}
          </button>

          {/* Connection Status Text */}
          <span style={{ color: getStatusColor(), fontSize: "0.85rem", fontWeight: "500" }}>{getStatusText()}</span>
        </div>

        {/* Right side - Fullscreen Button */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
            title={isFullscreen ? "خروج از تمام صفحه" : "تمام صفحه"}
          >
            <span style={{ fontSize: "1.1rem" }}>{isFullscreen ? "⤓" : "⤢"}</span>
            <span>{isFullscreen ? "خروج" : "تمام صفحه"}</span>
          </button>
        </div>
      </div>

      {/* Add animations */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.7;
              transform: scale(0.95);
            }
          }
          
          /* Optional: Add a subtle drag indicator on hover */
          [title="برای جابجایی drag کنید"]:hover {
            border-color: #00d4ff !important;
          }
        `}
      </style>
    </div>
  );
};

export default VideoPlayer;
