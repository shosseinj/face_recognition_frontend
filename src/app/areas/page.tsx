// src/app/areas/page.tsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "../providers/ThemeProvider";
import Header from "../components/layout/Header";

interface Point {
  x: number;
  y: number;
}

interface Area {
  id: number;
  points: Point[];
  name: string;
}

export default function AreaManagementPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const [areas, setAreas] = useState<Area[]>([]);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [currentAreaName, setCurrentAreaName] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const latestFrameRef = useRef<HTMLImageElement | null>(null);

  // Colors for different areas
  const colors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"];

  // Connect to WebSocket and draw frames directly to canvas
  useEffect(() => {
    console.log("🔄 Connecting to WebSocket for area selection...");

    // Connect to camera 0 (same as main page)
    const ws = new WebSocket("ws://127.0.0.1:9000/ws/0");
    ws.binaryType = "blob";

    ws.onopen = () => {
      console.log("✅ WebSocket connected successfully to camera 0");
      setIsConnected(true);
      setIsLoading(false);
    };

    ws.onmessage = (event) => {
      if (event.data instanceof Blob) {
        const url = URL.createObjectURL(event.data);
        const img = new Image();

        img.onload = () => {
          latestFrameRef.current = img;
          URL.revokeObjectURL(url);
        };

        img.src = url;
      }
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      setIsConnected(false);
      setIsLoading(false);
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
      setIsConnected(false);
      // Try to reconnect
      setTimeout(() => {
        if (ws.readyState === WebSocket.CLOSED) {
          console.log("Reconnecting...");
          const newWs = new WebSocket("ws://127.0.0.1:9000/ws/0");
          newWs.binaryType = "blob";
          wsRef.current = newWs;
        }
      }, 3000);
    };

    wsRef.current = ws;

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Draw on canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size (use a default size if no frame yet)
    if (canvas.width === 0) {
      canvas.width = 800;
      canvas.height = 600;
    }

    // Draw the latest video frame
    if (latestFrameRef.current) {
      const img = latestFrameRef.current;
      // Update canvas size to match the image if needed
      if (canvas.width !== img.width || canvas.height !== img.height) {
        canvas.width = img.width;
        canvas.height = img.height;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } else {
      // Draw placeholder
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#64748b";
      ctx.font = "16px Vazir";
      ctx.textAlign = "center";
      ctx.fillText(isLoading ? "در حال اتصال به دوربین..." : "در انتظار دریافت تصویر...", canvas.width / 2, canvas.height / 2);
    }

    // Draw all completed areas
    areas.forEach((area, idx) => {
      if (area.points.length >= 3) {
        ctx.beginPath();
        ctx.moveTo(area.points[0].x, area.points[0].y);
        for (let i = 1; i < area.points.length; i++) {
          ctx.lineTo(area.points[i].x, area.points[i].y);
        }
        ctx.closePath();

        // Fill with semi-transparent color
        ctx.fillStyle = colors[idx % colors.length] + "33";
        ctx.fill();

        // Stroke
        ctx.strokeStyle = colors[idx % colors.length];
        ctx.lineWidth = 3;
        ctx.stroke();

        // Label
        ctx.fillStyle = colors[idx % colors.length];
        ctx.font = "bold 16px Vazir";
        ctx.shadowBlur = 0;
        ctx.fillText(area.name || `ناحیه ${area.id + 1}`, area.points[0].x, area.points[0].y - 10);

        // Draw points
        area.points.forEach((point, i) => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
          ctx.fillStyle = colors[idx % colors.length];
          ctx.fill();
          ctx.fillStyle = "white";
          ctx.font = "bold 12px Vazir";
          ctx.fillText((i + 1).toString(), point.x - 4, point.y + 4);
        });
      }
    });

    // Draw current polygon being drawn
    if (currentPoints.length > 0) {
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
      }

      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw points
      currentPoints.forEach((point, i) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = "#fbbf24";
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "bold 14px Vazir";
        ctx.fillText((i + 1).toString(), point.x - 4, point.y + 5);
      });
    }

    // Draw instructions on canvas
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(10, 10, 280, 160);
    ctx.fillStyle = "#10b981";
    ctx.font = "12px Vazir";
    ctx.textAlign = "left";
    const instructions = ["🖱️ کلیک چپ: اضافه کردن نقطه", `📍 نقاط فعلی: ${currentPoints.length} | نواحی: ${areas.length}`, "⏎ ENTER: ذخیره ناحیه (حداقل ۳ نقطه)", "🗑️ D: حذف آخرین نقطه", "❌ C: پاک کردن همه نقاط", "🔚 ESC: اتمام و ذخیره"];
    instructions.forEach((text, i) => {
      ctx.fillText(text, 20, 35 + i * 18);
    });

    animationRef.current = requestAnimationFrame(draw);
  }, [areas, currentPoints, isLoading]);

  // Start drawing loop
  useEffect(() => {
    draw();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [draw]);

  // Handle canvas click - add point
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!latestFrameRef.current) {
      setMessage({ type: "error", text: "لطفاً صبر کنید تا تصویر دوربین بارگذاری شود" });
      setTimeout(() => setMessage(null), 2000);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Clamp to canvas bounds
    const clampedX = Math.max(0, Math.min(x, canvas.width));
    const clampedY = Math.max(0, Math.min(y, canvas.height));

    setCurrentPoints([...currentPoints, { x: clampedX, y: clampedY }]);
    setMessage({ type: "success", text: `نقطه ${currentPoints.length + 1} اضافه شد (${Math.round(clampedX)}, ${Math.round(clampedY)})` });
    setTimeout(() => setMessage(null), 2000);
  };

  // Save current area
  const saveCurrentArea = () => {
    if (currentPoints.length < 3) {
      setMessage({ type: "error", text: "هر ناحیه حداقل به ۳ نقطه نیاز دارد!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const areaName = currentAreaName.trim() || `ناحیه ${areas.length + 1}`;

    setAreas([
      ...areas,
      {
        id: areas.length,
        points: [...currentPoints],
        name: areaName,
      },
    ]);

    setCurrentPoints([]);
    setCurrentAreaName("");
    setMessage({ type: "success", text: `✅ ناحیه "${areaName}" با ${currentPoints.length} نقطه ذخیره شد` });
    setTimeout(() => setMessage(null), 3000);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveCurrentArea();
      } else if (e.key === "d" || e.key === "D") {
        if (currentPoints.length > 0) {
          setCurrentPoints(currentPoints.slice(0, -1));
          setMessage({ type: "success", text: "آخرین نقطه حذف شد" });
          setTimeout(() => setMessage(null), 1000);
        }
      } else if (e.key === "c" || e.key === "C") {
        setCurrentPoints([]);
        setMessage({ type: "success", text: "همه نقاط پاک شدند" });
        setTimeout(() => setMessage(null), 1000);
      } else if (e.key === "Escape") {
        if (confirm("آیا از اتمام کار و ذخیره نواحی مطمئن هستید؟")) {
          finishAndSave();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPoints, currentAreaName, areas]);

  // Finish and save
  const finishAndSave = async () => {
    if (currentPoints.length >= 3) {
      saveCurrentArea();
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    const finalAreas =
      areas.length > 0
        ? areas
        : currentPoints.length >= 3
          ? [
              ...areas,
              {
                id: areas.length,
                points: [...currentPoints],
                name: currentAreaName.trim() || `ناحیه ${areas.length + 1}`,
              },
            ]
          : areas;

    if (finalAreas.length === 0) {
      setMessage({ type: "error", text: "هیچ ناحیه‌ای تعریف نشده است!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Prepare data in the format your backend expects (list of polygons)
    const polygonsData = finalAreas.map((area) => area.points.map((p) => [Math.round(p.x), Math.round(p.y)]));

    console.log("Saving polygons:", polygonsData);

    // Save as JSON file
    const dataStr = JSON.stringify(polygonsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `polygon_points.json`;
    link.click();
    URL.revokeObjectURL(url);

    setMessage({ type: "success", text: "نواحی با موفقیت ذخیره شدند! فایل polygon_points.json دانلود شد." });
    setTimeout(() => {
      router.push("/");
    }, 2000);
  };

  const getBackgroundStyle = () => {
    if (theme === "dark") {
      return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
    }
    return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: getBackgroundStyle(),
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Header title="🗺️ مدیریت نواحی نظارتی" subtitle="روی تصویر کلیک کنید تا نقاط ناحیه را مشخص کنید" showBackButton={true} />

      <div style={{ padding: "20px", flex: 1 }}>
        {/* Message Toast */}
        {message && (
          <div
            style={{
              position: "fixed",
              top: "80px",
              right: "20px",
              background: message.type === "success" ? "#10b981" : "#ef4444",
              color: "white",
              padding: "12px 20px",
              borderRadius: "8px",
              zIndex: 1000,
              animation: "slideIn 0.3s ease",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
          >
            {message.text}
          </div>
        )}

        <div
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {/* Canvas for drawing */}
          <div
            style={{
              position: "relative",
              borderRadius: "12px",
              overflow: "auto",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              background: "#000",
              flex: 1,
              minWidth: "640px",
            }}
          >
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              style={{
                display: "block",
                cursor: "crosshair",
                width: "100%",
                height: "auto",
                maxHeight: "70vh",
              }}
            />

            {/* Connection status badge */}
            <div
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: isConnected ? "rgba(16, 185, 129, 0.9)" : "rgba(239, 68, 68, 0.9)",
                color: "white",
                padding: "4px 8px",
                borderRadius: "6px",
                fontSize: "11px",
                zIndex: 10,
              }}
            >
              {isConnected ? "✅ متصل" : isLoading ? "🔄 در حال اتصال" : "❌ قطع"}
            </div>
          </div>

          {/* Sidebar with controls */}
          <div
            style={{
              background: theme === "dark" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.9)",
              borderRadius: "12px",
              padding: "20px",
              width: "320px",
              backdropFilter: "blur(10px)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            <h3 style={{ margin: "0 0 15px 0", color: theme === "dark" ? "#fff" : "#333" }}>🎯 نواحی تعریف شده</h3>

            {/* Current drawing info */}
            <div
              style={{
                background: "#fbbf24",
                color: "#000",
                padding: "10px",
                borderRadius: "8px",
                marginBottom: "15px",
              }}
            >
              <strong>نقاط فعلی: {currentPoints.length}</strong>
              {currentPoints.length >= 3 && <div style={{ fontSize: "12px", marginTop: "5px" }}>✅ آماده ذخیره (Enter)</div>}
            </div>

            {/* Area name input */}
            {currentPoints.length >= 3 && (
              <input
                type="text"
                placeholder="نام ناحیه (اختیاری)"
                value={currentAreaName}
                onChange={(e) => setCurrentAreaName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  marginBottom: "10px",
                  borderRadius: "8px",
                  border: "1px solid #3b82f6",
                  background: theme === "dark" ? "#1f2937" : "#fff",
                  color: theme === "dark" ? "#fff" : "#333",
                  fontSize: "14px",
                  fontFamily: "Vazir",
                }}
              />
            )}

            {/* Action buttons */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
              <button
                onClick={saveCurrentArea}
                disabled={currentPoints.length < 3}
                style={{
                  flex: 1,
                  padding: "10px",
                  background: currentPoints.length >= 3 ? "#10b981" : "#64748b",
                  border: "none",
                  borderRadius: "8px",
                  color: "white",
                  cursor: currentPoints.length >= 3 ? "pointer" : "not-allowed",
                  fontFamily: "Vazir",
                }}
              >
                💾 ذخیره ناحیه (Enter)
              </button>
              <button
                onClick={() => setCurrentPoints([])}
                style={{
                  padding: "10px 15px",
                  background: "#ef4444",
                  border: "none",
                  borderRadius: "8px",
                  color: "white",
                  cursor: "pointer",
                  fontFamily: "Vazir",
                }}
              >
                🗑️ پاک کردن
              </button>
            </div>

            {/* List of areas */}
            <div
              style={{
                maxHeight: "400px",
                overflowY: "auto",
              }}
            >
              {areas.length === 0 ? (
                <div style={{ color: "#64748b", textAlign: "center", padding: "20px" }}>هنوز ناحیه‌ای تعریف نشده است</div>
              ) : (
                areas.map((area, idx) => (
                  <div
                    key={area.id}
                    style={{
                      background: colors[idx % colors.length] + "20",
                      border: `2px solid ${colors[idx % colors.length]}`,
                      borderRadius: "8px",
                      padding: "10px",
                      marginBottom: "10px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ color: colors[idx % colors.length] }}>{area.name || `ناحیه ${idx + 1}`}</strong>
                      <button
                        onClick={() => {
                          if (confirm(`حذف ${area.name || `ناحیه ${idx + 1}`}؟`)) {
                            setAreas(areas.filter((a) => a.id !== area.id));
                          }
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ef4444",
                          cursor: "pointer",
                          fontSize: "18px",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "5px" }}>{area.points.length} نقطه</div>
                  </div>
                ))
              )}
            </div>

            {/* Note about saving */}
            <div
              style={{
                marginTop: "15px",
                padding: "10px",
                background: "rgba(59, 130, 246, 0.1)",
                borderRadius: "8px",
                fontSize: "11px",
                color: "#64748b",
                textAlign: "center",
              }}
            >
              💾 پس از اتمام، فایل polygon_points.json دانلود می‌شود
            </div>

            {/* Finish button */}
            <button
              onClick={finishAndSave}
              style={{
                width: "100%",
                marginTop: "15px",
                padding: "12px",
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
                fontFamily: "Vazir",
              }}
            >
              ✅ اتمام و ذخیره نواحی (ESC)
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
