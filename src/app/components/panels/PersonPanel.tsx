// src/app/components/panels/PersonPanel.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import PersonCard from "./PersonCard";
import LoadingSpinner from "../ui/LoadingSpinner";
import ErrorDisplay from "../ui/ErrorDisplay";
import ImageViewer from "../ui/ImageViewer";
import { useTheme } from "../../providers/ThemeProvider";

type PersonPanelProps = {
  title: string;
  subtitle: string;
  persons: Array<{
    id: number;
    person: string;
    confidence: number;
    detection_time: string;
    type: "guest" | "employee";
    face_image_url: string;
    video_url?: string;
    logId?: number;
  }>;
  isLoading: boolean;
  error: string;
  onRefresh: () => void;
  onPersonClick?: (personName: string, logId?: number) => void;
  emptyMessage?: string;
  maxVisibleCards?: number;
  height?: number | string;
};

const PersonPanel: React.FC<PersonPanelProps> = ({ title, subtitle, persons, isLoading, error, onRefresh, onPersonClick, emptyMessage = "در حال اسکن...", maxVisibleCards = 4, height = "100%" }) => {
  const { theme } = useTheme();
  const [localPersons, setLocalPersons] = useState(persons);
  const [isSilentLoading, setIsSilentLoading] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (persons.length === 0 && localPersons.length === 0) {
      setLocalPersons(persons);
      return;
    }

    if (localPersons.length > 0 && !isLoading) {
      setIsSilentLoading(true);
      setTimeout(() => {
        setLocalPersons(persons);
        setIsSilentLoading(false);

        if (contentRef.current && persons.length > localPersons.length) {
          contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 100);
    } else {
      setLocalPersons(persons);
    }
  }, [persons, isLoading]);

  // Handle showing image
  const handleShowImage = (imageUrl: string, personName: string) => {
    console.log("========== PERSONPANEL: HANDLE SHOW IMAGE ==========");
    console.log("Received in PersonPanel:", { imageUrl, personName });

    if (!imageUrl) {
      console.error("❌ No image URL provided");
      alert("تصویری برای نمایش وجود ندارد");
      return;
    }

    // Create a full URL if it's a relative path
    let fullUrl = imageUrl;
    if (imageUrl.startsWith("/")) {
      fullUrl = `http://192.168.10.9:9000${imageUrl}`;
    } else if (!imageUrl.startsWith("http") && !imageUrl.startsWith("data:")) {
      fullUrl = `http://192.168.10.9:9000/${imageUrl}`;
    }

    console.log("Full image URL:", fullUrl);
    setSelectedImage(fullUrl);
  };

  // Handle showing video
  const handleShowVideo = (videoUrl: string, personName: string) => {
    console.log("========== PERSONPANEL: HANDLE SHOW VIDEO ==========");
    console.log("Received in PersonPanel:", { videoUrl, personName });

    if (!videoUrl) {
      console.error("❌ No video URL provided");
      alert("ویدیویی برای این تشخیص وجود ندارد");
      return;
    }

    // Create a full URL if it's a relative path
    let fullUrl = videoUrl;
    if (videoUrl.startsWith("/")) {
      fullUrl = `http://192.168.10.9:9000${videoUrl}`;
    } else if (!videoUrl.startsWith("http")) {
      fullUrl = `http://192.168.10.9:9000/${videoUrl}`;
    }

    console.log("Full video URL:", fullUrl);
    window.open(fullUrl, "_blank");
  };

  // Close image viewer
  const handleCloseImage = () => {
    setSelectedImage(null);
  };

  const HEADER_HEIGHT = 80;
  const FOOTER_HEIGHT = 45;
  const CARD_HEIGHT = 95;
  const GAP = 8;

  // Enhanced glass morphism styles
  const glassStyle = {
    background: theme === "dark" ? "linear-gradient(145deg, rgba(16, 18, 27, 0.95), rgba(20, 22, 35, 0.9))" : "linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 255, 0.9))",
    backdropFilter: "blur(20px)",
    border: theme === "dark" ? "1px solid rgba(0, 212, 255, 0.15)" : "1px solid rgba(59, 130, 246, 0.2)",
    boxShadow: theme === "dark" ? "0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 212, 255, 0.1) inset" : "0 20px 40px -15px rgba(59, 130, 246, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1) inset",
  };

  const textColors = {
    primary: theme === "dark" ? "#ffffff" : "#1e293b",
    secondary: theme === "dark" ? "#94a3b8" : "#64748b",
    accent: theme === "dark" ? "#00d4ff" : "#3b82f6",
    accentLight: theme === "dark" ? "rgba(0, 212, 255, 0.15)" : "rgba(59, 130, 246, 0.1)",
    success: "#10b981",
    warning: "#f59e0b",
    danger: "#ef4444",
  };

  return (
    <>
      <div
        style={{
          ...glassStyle,
          borderRadius: "24px",
          height: height,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          transition: "all 0.3s ease",
          zIndex: 1,
        }}
      >
        {/* Animated gradient border */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2px",
            background: theme === "dark" ? "linear-gradient(90deg, transparent, #00d4ff, #a855f7, #00d4ff, transparent)" : "linear-gradient(90deg, transparent, #3b82f6, #7c3aed, #3b82f6, transparent)",
            backgroundSize: "200% 100%",
            animation: "borderFlow 3s linear infinite",
            zIndex: 10,
          }}
        />

        {/* Silent loading indicator */}
        {isSilentLoading && (
          <div
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: textColors.accent,
              boxShadow: `0 0 10px ${textColors.accent}`,
              animation: "pulseGlow 1.5s infinite",
              zIndex: 20,
            }}
          />
        )}

        {/* Header */}
        <div
          style={{
            background: theme === "dark" ? "linear-gradient(180deg, rgba(0, 212, 255, 0.1) 0%, transparent 100%)" : "linear-gradient(180deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%)",
            padding: "18px 20px",
            borderBottom: theme === "dark" ? "1px solid rgba(0, 212, 255, 0.15)" : "1px solid rgba(59, 130, 246, 0.15)",
            textAlign: "center" as const,
            height: `${HEADER_HEIGHT}px`,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <h3
            style={{
              fontSize: "1.3rem",
              fontWeight: "700",
              marginBottom: "4px",
              color: textColors.accent,
              lineHeight: "1.2",
              textShadow: theme === "dark" ? "0 0 10px rgba(0, 212, 255, 0.3)" : "0 2px 4px rgba(59, 130, 246, 0.2)",
            }}
          >
            {title}
          </h3>
          <p
            style={{
              fontSize: "0.75rem",
              color: textColors.secondary,
              lineHeight: "1.2",
              letterSpacing: "0.3px",
            }}
          >
            {subtitle}
          </p>

          {/* Live indicator */}
          <div
            style={{
              position: "absolute",
              left: "16px",
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: theme === "dark" ? "rgba(16, 18, 27, 0.6)" : "rgba(255, 255, 255, 0.6)",
              padding: "4px 10px",
              borderRadius: "30px",
              border: theme === "dark" ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(16, 185, 129, 0.3)",
              backdropFilter: "blur(4px)",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: textColors.success,
                animation: "pulseLive 1.5s infinite",
              }}
            />
            <span
              style={{
                fontSize: "0.65rem",
                color: textColors.success,
                fontWeight: "700",
                letterSpacing: "0.5px",
              }}
            >
              LIVE
            </span>
          </div>

          {/* Counter badge */}
          <div
            style={{
              position: "absolute",
              right: "16px",
              top: "50%",
              transform: "translateY(-50%)",
              background: textColors.accentLight,
              padding: "4px 12px",
              borderRadius: "30px",
              border: `1px solid ${textColors.accent}40`,
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: "700",
                color: textColors.accent,
              }}
            >
              {localPersons.length} نفر
            </span>
          </div>
        </div>

        {/* Content Area */}
        <div
          ref={contentRef}
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: `${GAP}px`,
            minHeight: 0,
            opacity: isSilentLoading ? 0.97 : 1,
            transition: "opacity 0.2s ease",
            background: theme === "dark" ? "radial-gradient(circle at 50% 0%, rgba(0,212,255,0.05) 0%, transparent 70%)" : "radial-gradient(circle at 50% 0%, rgba(59,130,246,0.05) 0%, transparent 70%)",
            position: "relative",
            zIndex: 2,
          }}
        >
          {isLoading && localPersons.length === 0 ? (
            // Loading skeletons
            Array.from({ length: Math.min(4, maxVisibleCards) }).map((_, index) => (
              <div
                key={`loading-${index}`}
                style={{
                  background: theme === "dark" ? "linear-gradient(90deg, rgba(255,255,255,0.03), rgba(0,212,255,0.05), rgba(255,255,255,0.03))" : "linear-gradient(90deg, rgba(0,0,0,0.02), rgba(59,130,246,0.05), rgba(0,0,0,0.02))",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s infinite",
                  borderRadius: "16px",
                  padding: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: `${CARD_HEIGHT}px`,
                  border: theme === "dark" ? "1px solid rgba(0,212,255,0.1)" : "1px solid rgba(59,130,246,0.1)",
                }}
              >
                <LoadingSpinner size="small" color={textColors.accent} />
              </div>
            ))
          ) : error ? (
            // Error state
            <div
              style={{
                padding: "30px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                minHeight: "250px",
                background: theme === "dark" ? "rgba(239, 68, 68, 0.05)" : "rgba(239, 68, 68, 0.03)",
                borderRadius: "20px",
                border: `1px solid ${textColors.danger}30`,
              }}
            >
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "30px",
                  background: `${textColors.danger}20`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "15px",
                  fontSize: "2rem",
                  animation: "shake 0.5s ease-in-out",
                }}
              >
                ⚠️
              </div>
              <ErrorDisplay message={error} onRetry={onRefresh} type="error" />
            </div>
          ) : localPersons.length > 0 ? (
            // Person cards with context menu handlers
            localPersons.map((person, index) => (
              <div
                key={person.id}
                onMouseEnter={() => setHoveredCard(person.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  transform: isSilentLoading ? "translateX(2px)" : hoveredCard === person.id ? "scale(1.02) translateY(-2px)" : "translateX(0)",
                  opacity: isSilentLoading ? 0.98 : 1,
                  flexShrink: 0,
                  position: "relative" as const,
                  zIndex: hoveredCard === person.id ? 10 : 1,
                }}
              >
                {/* New item indicator */}
                {index === 0 && !isSilentLoading && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-4px",
                      right: "10px",
                      background: textColors.accent,
                      color: theme === "dark" ? "#000" : "#fff",
                      fontSize: "0.6rem",
                      fontWeight: "700",
                      padding: "2px 8px",
                      borderRadius: "20px",
                      zIndex: 20,
                      boxShadow: `0 2px 8px ${textColors.accent}`,
                      animation: "slideIn 0.3s ease-out",
                    }}
                  >
                    جدید
                  </div>
                )}
                <PersonCard person={person} isLatest={index === 0} onClick={onPersonClick} isHovered={hoveredCard === person.id} onShowImage={handleShowImage} onShowVideo={handleShowVideo} />
              </div>
            ))
          ) : (
            // Empty state
            <div
              style={{
                background: theme === "dark" ? "linear-gradient(145deg, rgba(255,255,255,0.02), rgba(0,212,255,0.02))" : "linear-gradient(145deg, rgba(0,0,0,0.02), rgba(59,130,246,0.02))",
                borderRadius: "20px",
                padding: "30px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                minHeight: "250px",
                border: `2px dashed ${textColors.accent}30`,
                color: textColors.secondary,
                fontSize: "0.9rem",
                textAlign: "center" as const,
                animation: "pulse 3s infinite",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "15px" }}>
                <div
                  style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "35px",
                    background: textColors.accentLight,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    animation: "float 3s ease-in-out infinite",
                    border: `1px solid ${textColors.accent}30`,
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>🔍</span>
                </div>
                <span style={{ fontSize: "1rem", fontWeight: "500", color: textColors.accent }}>{emptyMessage}</span>
                <span style={{ fontSize: "0.75rem", color: textColors.secondary }}>منتظر تشخیص چهره‌های جدید...</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "8px 16px",
            borderTop: theme === "dark" ? "1px solid rgba(0,212,255,0.1)" : "1px solid rgba(59,130,246,0.1)",
            background: theme === "dark" ? "linear-gradient(0deg, rgba(0,212,255,0.05) 0%, transparent 100%)" : "linear-gradient(0deg, rgba(59,130,246,0.05) 0%, transparent 100%)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            height: `${FOOTER_HEIGHT}px`,
            flexShrink: 0,
            position: "relative",
            zIndex: 5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                fontSize: "0.7rem",
                color: textColors.accent,
                fontWeight: "700",
                background: textColors.accentLight,
                padding: "3px 10px",
                borderRadius: "30px",
              }}
            >
              {localPersons.length} {localPersons.length === 1 ? "فرد" : "فرد"}
            </span>

            {/* Confidence indicator */}
            {localPersons.length > 0 && (
              <span
                style={{
                  fontSize: "0.65rem",
                  color: textColors.secondary,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ color: textColors.success }}>●</span>
                میانگین اطمینان: {((localPersons.reduce((acc, p) => acc + p.confidence, 0) / localPersons.length) * 100).toFixed(0)}%
              </span>
            )}
          </div>

          {error && (
            <button
              onClick={onRefresh}
              style={{
                padding: "4px 12px",
                borderRadius: "30px",
                background: `${textColors.danger}15`,
                color: textColors.danger,
                border: `1px solid ${textColors.danger}30`,
                cursor: "pointer",
                fontSize: "0.7rem",
                fontWeight: "600",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${textColors.danger}25`;
                e.currentTarget.style.transform = "scale(1.02)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${textColors.danger}15`;
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <span>↻</span>
              تلاش مجدد
            </button>
          )}
        </div>
      </div>

      {/* Image Viewer Modal */}
      <ImageViewer imageUrl={selectedImage} onClose={handleCloseImage} />

      <style>{`
        @keyframes pulseLive {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 0 0 0 ${textColors.success}80;
          }
          50% {
            opacity: 0.8;
            transform: scale(1.1);
            box-shadow: 0 0 10px ${textColors.success};
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.5);
          }
        }

        @keyframes borderFlow {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes shake {
          0%, 100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 5px;
        }
        ::-webkit-scrollbar-track {
          background: ${theme === "dark" ? "rgba(0, 212, 255, 0.05)" : "rgba(59, 130, 246, 0.05)"};
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
          border-radius: 10px;
          border: 1px solid ${theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.5)"};
        }
        ::-webkit-scrollbar-thumb:hover {
          background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #b96cf7)" : "linear-gradient(180deg, #2563eb, #6d28d9)"};
        }

        /* Firefox scrollbar */
        div {
          scrollbar-width: thin;
          scrollbar-color: ${theme === "dark" ? "#00d4ff #1a1a2e" : "#3b82f6 #f0f4ff"};
        }

        /* Smooth scrolling */
        .smooth-scroll {
          scroll-behavior: smooth;
        }
      `}</style>
    </>
  );
};

export default PersonPanel;
