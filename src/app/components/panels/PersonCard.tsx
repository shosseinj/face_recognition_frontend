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
    area?: string;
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
  scale?: number;
};

const PersonCard: React.FC<PersonCardProps> = ({ person, isLatest = false, isHovered = false, onClick, onShowImage, onShowVideo, imageWidth = 80, scale = 1 }) => {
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

  // Scale the card height - slightly taller for full names
  const CARD_HEIGHT = 100 * scale;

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

  const getGlassStyle = () => {
    if (theme === "dark") {
      return {
        background: hovered ? "linear-gradient(145deg, rgba(30, 35, 50, 0.95), rgba(20, 25, 40, 0.9))" : "linear-gradient(145deg, rgba(20, 25, 35, 0.85), rgba(15, 20, 30, 0.8))",
        backdropFilter: "blur(12px)",
        border: hovered ? "1px solid rgba(0, 212, 255, 0.5)" : "1px solid rgba(0, 212, 255, 0.2)",
        boxShadow: hovered ? "0 15px 35px -10px rgba(0, 212, 255, 0.3), 0 0 0 1px rgba(0, 212, 255, 0.2) inset" : "0 10px 25px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05) inset",
      };
    }
    return {
      background: hovered ? "linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(245, 250, 255, 0.95))" : "linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(250, 252, 255, 0.85))",
      backdropFilter: "blur(12px)",
      border: hovered ? "1px solid rgba(59, 130, 246, 0.5)" : "1px solid rgba(59, 130, 246, 0.2)",
      boxShadow: hovered ? "0 15px 35px -10px rgba(59, 130, 246, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.2) inset" : "0 10px 25px -10px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255, 255, 255, 0.5) inset",
    };
  };

  const glassStyle = getGlassStyle();

  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [person.face_image_url]);

  // Display full name without truncation
  const displayName = person.full_name || (person.person === "Unknown" || person.person === "ناشناس" ? "مهمان ناشناس" : person.person);

  console.log("person", person);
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
          height: `${CARD_HEIGHT}px`,
          display: "flex",
          alignItems: "center",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          direction: "rtl",
          borderRadius: `${16 * scale}px`,
          ...glassStyle,
          transform: hovered ? `translateY(-${2 * scale}px)` : "translateY(0)",
        }}
      >
        {/* Right-click indicator - now positioned at bottom right corner */}
        {hovered && (
          <div
            style={{
              position: "absolute",
              bottom: `${4 * scale}px`,
              right: `${8 * scale}px`,
              fontSize: `${0.55 * scale}rem`,
              color: theme === "dark" ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
              background: theme === "dark" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)",
              padding: `${2 * scale}px ${6 * scale}px`,
              borderRadius: `${12 * scale}px`,
              backdropFilter: "blur(4px)",
              zIndex: 5,
              pointerEvents: "none",
            }}
          >
            ⋮ راست کلیک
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
            width: `${imageWidth}px`,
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
                      width: `${24 * scale}px`,
                      height: `${24 * scale}px`,
                      border: `${2 * scale}px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
                      borderTop: `${2 * scale}px solid transparent`,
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
                fontSize: `${2.5 * scale}rem`,
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.2))",
                opacity: hovered ? 1 : 0.8,
                transition: "all 0.3s ease",
                transform: hovered ? `scale(1.1)` : "scale(1)",
                textShadow: theme === "dark" ? "0 0 10px rgba(0,212,255,0.3)" : "0 0 10px rgba(59,130,246,0.3)",
              }}
            >
              {person.type === "guest" ? "👤" : "💼"}
            </div>
          )}
        </div>

        {/* Person Info - Now with flexible layout for full names */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: `${8 * scale}px ${12 * scale}px`,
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
              gap: `${6 * scale}px`,
              width: "100%",
            }}
          >
            {/* Person name - Full name with proper text handling */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: `${8 * scale}px`,
              }}
            >
              <h4
                style={{
                  fontWeight: "700",
                  fontSize: `${0.9 * scale}rem`,
                  color: theme === "dark" ? "#ffffff" : "#1e293b",
                  margin: 0,
                  lineHeight: 1.3,
                  textAlign: "right",
                  flex: 1,
                  textShadow: theme === "dark" ? "0 2px 4px rgba(0,0,0,0.3)" : "0 1px 2px rgba(0,0,0,0.05)",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
              >
                {displayName}
              </h4>

              {/* Click indicator - Now as a badge on the right side without hiding text */}
              {hovered && isClickable && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: `${4 * scale}px`,
                    background: theme === "dark" ? "rgba(0,212,255,0.15)" : "rgba(59,130,246,0.15)",
                    backdropFilter: "blur(4px)",
                    padding: `${3 * scale}px ${10 * scale}px`,
                    borderRadius: `${20 * scale}px`,
                    border: `1px solid ${theme === "dark" ? "rgba(0,212,255,0.3)" : "rgba(59,130,246,0.3)"}`,
                    animation: "pulse 1.5s infinite",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: `${0.7 * scale}rem`,
                      color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                      fontWeight: "600",
                      whiteSpace: "nowrap",
                    }}
                  >
                    کلیک کنید
                  </span>
                </div>
              )}
            </div>

            {/* Bottom info - Time and Confidence */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: `${6 * scale}px`,
              }}
            >
              {/* Time */}
              <span
                style={{
                  fontSize: `${scale}rem`,
                  color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                  fontWeight: "600",
                  direction: "ltr",
                  fontFamily: "'JetBrains Mono', monospace, Tahoma",
                  background: theme === "dark" ? "rgba(208, 226, 187, 0.9)" : "rgba(59,130,246,0.1)",
                  backdropFilter: "blur(4px)",
                  padding: `${3 * scale}px ${10 * scale}px`,
                  borderRadius: `${20 * scale}px`,
                  display: "inline-block",
                  border: theme === "dark" ? "1px solid rgba(21, 207, 245, 0.2)" : "1px solid rgba(67, 204, 140, 0.2)",
                }}
              >
                {person.area}
              </span>
              <span
                style={{
                  fontSize: `${0.65 * scale}rem`,
                  color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                  fontWeight: "600",
                  direction: "ltr",
                  fontFamily: "'JetBrains Mono', monospace, Tahoma",
                  background: theme === "dark" ? "rgba(0,212,255,0.1)" : "rgba(59,130,246,0.1)",
                  backdropFilter: "blur(4px)",
                  padding: `${3 * scale}px ${10 * scale}px`,
                  borderRadius: `${20 * scale}px`,
                  display: "inline-block",
                  border: theme === "dark" ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(59,130,246,0.2)",
                }}
              >
                {formatTime(person.detection_time)}
              </span>

              {/* Confidence with progress bar */}
              {person.confidence > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: `${6 * scale}px` }}>
                  <div
                    style={{
                      width: `${50 * scale}px`,
                      height: `${4 * scale}px`,
                      background: theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
                      borderRadius: `${2 * scale}px`,
                      overflow: "hidden",
                      backdropFilter: "blur(2px)",
                    }}
                  >
                    <div
                      style={{
                        width: `${person.confidence * 100}%`,
                        height: "100%",
                        background: getConfidenceColor(),
                        borderRadius: `${2 * scale}px`,
                        transition: "width 0.3s ease",
                        boxShadow: `0 0 ${8 * scale}px ${getConfidenceColor()}`,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: `${0.65 * scale}rem`,
                      fontWeight: "700",
                      color: getConfidenceColor(),
                      minWidth: `${35 * scale}px`,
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
            top: `${8 * scale}px`,
            right: `${8 * scale}px`,
            width: `${8 * scale}px`,
            height: `${8 * scale}px`,
            borderRadius: "50%",
            background: getConfidenceColor(),
            zIndex: 3,
            boxShadow: `0 0 ${15 * scale}px ${getConfidenceColor()}`,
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
                borderRadius: `${16 * scale}px`,
                border: `${2 * scale}px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
                opacity: 0.3,
                animation: "borderPulse 1.5s infinite",
                pointerEvents: "none",
                zIndex: 4,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${-2 * scale}px`,
                left: `${-2 * scale}px`,
                right: `${-2 * scale}px`,
                bottom: `${-2 * scale}px`,
                borderRadius: `${18 * scale}px`,
                background: theme === "dark" ? "linear-gradient(145deg, rgba(0,212,255,0.2), rgba(139,92,246,0.2))" : "linear-gradient(145deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))",
                filter: `blur(${8 * scale}px)`,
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
                if (onShowImage && person.face_image_url) {
                  onShowImage(person.face_image_url, person.full_name || person.person);
                } else if (!person.face_image_url) {
                  alert("تصویری برای نمایش وجود ندارد");
                }
                setContextMenu({ ...contextMenu, visible: false });
              },
            },
            {
              icon: "🎬",
              label: "نمایش ویدیو",
              onClick: () => {
                console.log("========== VIDEO BUTTON CLICKED ==========");
                if (onShowVideo && person.video_url) {
                  onShowVideo(person.video_url, person.full_name || person.person);
                } else if (!person.video_url) {
                  alert("ویدیویی برای این تشخیص وجود ندارد");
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
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 ${15 * scale}px ${getConfidenceColor()};
          }
          50% {
            opacity: 0.7;
            transform: scale(1.3);
            box-shadow: 0 0 ${25 * scale}px ${getConfidenceColor()};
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
            filter: blur(${8 * scale}px);
          }
          50% {
            opacity: 0.6;
            filter: blur(${12 * scale}px);
          }
        }
      `}</style>
    </>
  );
};

export default PersonCard;
