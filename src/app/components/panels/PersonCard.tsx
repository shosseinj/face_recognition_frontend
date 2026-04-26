// src/app/components/panels/PersonCard.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../../providers/ThemeProvider";
import ContextMenu from "../ui/ContextMenu";

type PersonCardProps = {
  person: {
    id: number;
    person: string;
    full_name?: string;
    confidence: number;
    detection_time: string;
    type: "guest" | "employee";
    face_image_url: string;
    video_url?: string;
    logId?: number;
  };
  isLatest?: boolean;
  isHovered?: boolean;
  onClick?: (personName: string, logId?: number) => void;
  onShowImage?: (imageUrl: string, personName: string) => void;
  onShowVideo?: (videoUrl: string, personName: string) => void;
  imageWidth?: number;
};

const PersonCard: React.FC<PersonCardProps> = ({ person, isLatest = false, isHovered = false, onClick, onShowImage, onShowVideo, imageWidth }) => {
  const router = useRouter();
  const { theme } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [localHovered, setLocalHovered] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
  }>({
    visible: false,
    x: 0,
    y: 0,
  });

  const cardRef = useRef<HTMLDivElement>(null);

  const hovered = isHovered || localHovered;

  // Format time
  const formatTime = (timeString: string) => {
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return timeString;
    }
  };

  // Handle right click
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const clickX = e.clientX;
    const clickY = e.clientY;

    setContextMenu({
      visible: true,
      x: clickX,
      y: clickY,
    });
  };

  // Handle click outside to close context menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(".context-menu")) {
        return;
      }
      setContextMenu({ ...contextMenu, visible: false });
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContextMenu({ ...contextMenu, visible: false });
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [contextMenu]);

  // Handle menu actions
  const handleShowImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShowImage && person.face_image_url) {
      console.log("Showing image:", person.face_image_url);
      onShowImage(person.face_image_url, person.full_name || person.person);
    }
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleShowVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShowVideo && person.video_url) {
      console.log("Showing video:", person.video_url);
      onShowVideo(person.video_url, person.full_name || person.person);
    } else {
      alert("ویدیویی برای این تشخیص وجود ندارد");
    }
    setContextMenu({ ...contextMenu, visible: false });
  };

  // Handle normal click
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (contextMenu.visible) return;

    console.log("PersonCard clicked:", person.person, "type:", person.type, "logId:", person.logId);

    if (onClick) {
      console.log("Calling onClick with:", person.person, "logId:", person.logId);
      onClick(person.person, person.logId);
    } else {
      console.log("Navigating to person page:", person.person);
      router.push(`/person/${encodeURIComponent(person.person)}`);
    }
  };

  const isClickable = true;

  // Enhanced glass morphism styles
  const getGlassStyle = () => {
    if (theme === "dark") {
      return {
        background: hovered ? "linear-gradient(145deg, rgba(30, 35, 50, 0.95), rgba(20, 25, 40, 0.9))" : "linear-gradient(145deg, rgba(20, 25, 35, 0.85), rgba(15, 20, 30, 0.8))",
        backdropFilter: "blur(12px)",
        border: hovered ? "1px solid rgba(0, 212, 255, 0.5)" : "1px solid rgba(0, 212, 255, 0.2)",
        boxShadow: hovered ? "0 15px 35px -10px rgba(0, 212, 255, 0.3), 0 0 0 1px rgba(0, 212, 255, 0.2) inset" : "0 10px 25px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05) inset",
      };
    }
    // Light mode glass
    return {
      background: hovered ? "linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(245, 250, 255, 0.95))" : "linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(250, 252, 255, 0.85))",
      backdropFilter: "blur(12px)",
      border: hovered ? "1px solid rgba(59, 130, 246, 0.5)" : "1px solid rgba(59, 130, 246, 0.2)",
      boxShadow: hovered ? "0 15px 35px -10px rgba(59, 130, 246, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.2) inset" : "0 10px 25px -10px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.5) inset",
    };
  };

  const glassStyle = getGlassStyle();

  // Reset image state
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [person.face_image_url]);

  // Display name
  const displayName = person.full_name || (person.person === "Unknown" || person.person === "ناشناس" ? "مهمان ناشناس" : person.person);

  // Get confidence color
  const getConfidenceColor = () => {
    if (person.confidence > 0.7) return "#10b981";
    if (person.confidence > 0.4) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <>
      <div
        ref={cardRef}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setLocalHovered(true)}
        onMouseLeave={() => setLocalHovered(false)}
        style={{
          cursor: isClickable ? "context-menu" : "default",
          position: "relative",
          overflow: "hidden",
          height: "90px",
          display: "flex",
          alignItems: "center",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          direction: "rtl",
          borderRadius: "16px",
          ...glassStyle,
          transform: hovered ? "translateY(-2px)" : "translateY(0)",
        }}
      >
        {/* Right-click indicator (subtle) */}
        {hovered && (
          <div
            style={{
              position: "absolute",
              bottom: "4px",
              left: "8px",
              fontSize: "0.6rem",
              color: theme === "dark" ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)",
              background: theme === "dark" ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)",
              padding: "2px 6px",
              borderRadius: "12px",
              backdropFilter: "blur(4px)",
              zIndex: 5,
            }}
          >
            کلیک راست ⬇️
          </div>
        )}

        {/* Glass reflection overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "40%",
            background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 100%)",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        {/* Image Section */}
        <div
          style={{
            position: "relative",
            width: `${imageWidth || 80}px`,
            height: "100%",
            background: theme === "dark" ? "linear-gradient(145deg, rgba(0,212,255,0.15), rgba(0,0,0,0.3))" : "linear-gradient(145deg, rgba(59,130,246,0.15), rgba(255,255,255,0.3))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
            backdropFilter: "blur(4px)",
            borderRight: theme === "dark" ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(59,130,246,0.2)",
          }}
        >
          {person.face_image_url && !imageError ? (
            <>
              <img
                src={person.face_image_url}
                alt={displayName}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: imageLoaded ? "block" : "none",
                  transition: "transform 0.3s ease, filter 0.3s ease",
                  transform: hovered ? "scale(1.1)" : "scale(1)",
                  filter: hovered ? "brightness(1.1)" : "brightness(1)",
                }}
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(false);
                }}
              />

              {/* Loading overlay */}
              {!imageLoaded && (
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
                    background: theme === "dark" ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)",
                    backdropFilter: "blur(4px)",
                    zIndex: 2,
                  }}
                >
                  <div
                    style={{
                      width: "24px",
                      height: "24px",
                      border: `2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
                      borderTop: "2px solid transparent",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                </div>
              )}
            </>
          ) : (
            <div
              style={{
                fontSize: "2.5rem",
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.2))",
                opacity: hovered ? 1 : 0.8,
                transition: "all 0.3s ease",
                transform: hovered ? "scale(1.1)" : "scale(1)",
                textShadow: theme === "dark" ? "0 0 10px rgba(0,212,255,0.3)" : "0 0 10px rgba(59,130,246,0.3)",
              }}
            >
              {person.type === "guest" ? "👤" : "💼"}
            </div>
          )}
        </div>

        {/* Person Info */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: "12px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            height: "100%",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              width: "100%",
            }}
          >
            {/* Person name */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h4
                style={{
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  color: theme === "dark" ? "#ffffff" : "#1e293b",
                  margin: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  lineHeight: "1.3",
                  textAlign: "right",
                  flex: 1,
                  textShadow: theme === "dark" ? "0 2px 4px rgba(0,0,0,0.3)" : "0 1px 2px rgba(0,0,0,0.05)",
                }}
              >
                {displayName}
              </h4>

              {/* Click indicator on hover */}
              {hovered && isClickable && (
                <span
                  style={{
                    fontSize: "0.65rem",
                    color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                    marginRight: "8px",
                    animation: "pulse 1.5s infinite",
                    fontWeight: "600",
                    background: theme === "dark" ? "rgba(0,212,255,0.1)" : "rgba(59,130,246,0.1)",
                    backdropFilter: "blur(4px)",
                    padding: "2px 8px",
                    borderRadius: "20px",
                    whiteSpace: "nowrap",
                  }}
                >
                  کلیک کنید ←
                </span>
              )}
            </div>

            {/* Bottom info */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "6px",
              }}
            >
              {/* Time with glass effect */}
              <span
                style={{
                  fontSize: "0.7rem",
                  color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                  fontWeight: "600",
                  direction: "ltr",
                  fontFamily: "'JetBrains Mono', monospace, Tahoma",
                  background: theme === "dark" ? "rgba(0,212,255,0.1)" : "rgba(59,130,246,0.1)",
                  backdropFilter: "blur(4px)",
                  padding: "3px 10px",
                  borderRadius: "20px",
                  display: "inline-block",
                  border: theme === "dark" ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(59,130,246,0.2)",
                }}
              >
                {formatTime(person.detection_time)}
              </span>

              {/* Confidence with progress bar */}
              {person.confidence > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div
                    style={{
                      width: "50px",
                      height: "4px",
                      background: theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
                      borderRadius: "2px",
                      overflow: "hidden",
                      backdropFilter: "blur(2px)",
                    }}
                  >
                    <div
                      style={{
                        width: `${person.confidence * 100}%`,
                        height: "100%",
                        background: getConfidenceColor(),
                        borderRadius: "2px",
                        transition: "width 0.3s ease",
                        boxShadow: `0 0 8px ${getConfidenceColor()}`,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: "700",
                      color: getConfidenceColor(),
                      minWidth: "35px",
                      textShadow: theme === "dark" ? "0 2px 4px rgba(0,0,0,0.3)" : "none",
                    }}
                  >
                    {(person.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Confidence indicator dot */}
        <div
          style={{
            position: "absolute",
            top: "8px",
            right: "8px",
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: getConfidenceColor(),
            zIndex: 3,
            boxShadow: `0 0 15px ${getConfidenceColor()}`,
            animation: hovered ? "pulseGlow 1s infinite" : "none",
            border: "1px solid rgba(255,255,255,0.3)",
          }}
        />

        {/* Animated glass border on hover */}
        {hovered && (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: "16px",
                border: `2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
                opacity: 0.3,
                animation: "borderPulse 1.5s infinite",
                pointerEvents: "none",
                zIndex: 4,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: -2,
                left: -2,
                right: -2,
                bottom: -2,
                borderRadius: "18px",
                background: theme === "dark" ? "linear-gradient(145deg, rgba(0,212,255,0.2), rgba(139,92,246,0.2))" : "linear-gradient(145deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))",
                filter: "blur(8px)",
                zIndex: -1,
                opacity: 0.5,
                animation: "glowPulse 2s infinite",
              }}
            />
          </>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu.visible && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={[
            {
              icon: "🖼️",
              label: "نمایش تصویر بزرگ",
              onClick: () => {
                console.log("========== IMAGE BUTTON CLICKED ==========");
                console.log("1. Image button clicked for person:", person.person);
                console.log("2. Person ID:", person.id);
                console.log("3. Face image URL:", person.face_image_url);
                console.log("4. onShowImage exists:", !!onShowImage);

                if (onShowImage && person.face_image_url) {
                  console.log("5. Calling onShowImage with:", {
                    url: person.face_image_url,
                    name: person.full_name || person.person,
                  });
                  onShowImage(person.face_image_url, person.full_name || person.person);
                } else if (!person.face_image_url) {
                  console.log("❌ No image URL available");
                  alert("تصویری برای نمایش وجود ندارد");
                } else {
                  console.log("❌ onShowImage is undefined!");
                }

                setContextMenu({ ...contextMenu, visible: false });
              },
            },
            {
              icon: "🎬",
              label: "نمایش ویدیو",
              onClick: () => {
                console.log("========== VIDEO BUTTON CLICKED ==========");
                console.log("1. Video button clicked for person:", person.person);
                console.log("2. Person ID:", person.id);
                console.log("3. Video URL:", person.video_url);
                console.log("4. onShowVideo exists:", !!onShowVideo);

                if (onShowVideo && person.video_url) {
                  console.log("5. Calling onShowVideo with:", {
                    url: person.video_url,
                    name: person.full_name || person.person,
                  });
                  onShowVideo(person.video_url, person.full_name || person.person);
                } else if (!person.video_url) {
                  console.log("❌ No video URL available");
                  alert("ویدیویی برای این تشخیص وجود ندارد");
                } else {
                  console.log("❌ onShowVideo is undefined!");
                }

                setContextMenu({ ...contextMenu, visible: false });
              },
            },
          ]}
          onClose={() => {
            console.log("Context menu closed");
            setContextMenu({ ...contextMenu, visible: false });
          }}
        />
      )}

      <style>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 15px ${getConfidenceColor()};
          }
          50% {
            opacity: 0.7;
            transform: scale(1.3);
            box-shadow: 0 0 25px ${getConfidenceColor()};
          }
        }

        @keyframes borderPulse {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.02);
          }
        }

        @keyframes glowPulse {
          0%, 100% {
            opacity: 0.3;
            filter: blur(8px);
          }
          50% {
            opacity: 0.6;
            filter: blur(12px);
          }
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
};

export default PersonCard;
