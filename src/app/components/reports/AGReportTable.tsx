"use client";

import React, { useMemo, useState, useEffect } from "react";
import AGGridTable from "../ui/AGGridTable";
import { useTheme } from "../../providers/ThemeProvider";

export type ReportData = {
  id: number;
  person: string;
  full_name: string | null;
  confidence: number | null;
  face_image_url: string | null;
  video_url: string | null;
  detection_time: string; // ISO datetime string
};

interface AGReportTableProps {
  data: ReportData[];
  loading?: boolean;
  title?: string;
}

// Helper to format detection time for display
const formatDetectionDate = (detectionTime: string) => {
  const date = new Date(detectionTime);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
    second: date.getSeconds(),
    formatted: date.toLocaleDateString("fa-IR"),
  };
};

// Image Modal Component
const ImageModal = ({ imageUrl, onClose, theme }: { imageUrl: string | null; onClose: () => void; theme: string }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (imageUrl) {
      setIsLoading(true);
      setError(null);
      // Preload image
      const img = new Image();
      img.onload = () => setIsLoading(false);
      img.onerror = () => {
        setIsLoading(false);
        setError("تصویر بارگذاری نشد");
      };
      img.src = imageUrl;
    }
  }, [imageUrl]);

  if (!imageUrl) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        direction: "ltr",
        cursor: "pointer",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "90vw",
          maxHeight: "90vh",
          backgroundColor: "#fff",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading && (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <div
              style={{
                width: "30px",
                height: "30px",
                border: `2px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)"}`,
                borderTop: `2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}`,
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 12px auto",
              }}
            />
            <p>در حال بارگذاری تصویر...</p>
          </div>
        )}
        {error && (
          <div style={{ padding: "40px", textAlign: "center", color: "red" }}>
            <p>خطا در بارگذاری تصویر: {error}</p>
          </div>
        )}
        {!isLoading && !error && (
          <img
            src={imageUrl}
            alt="face"
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              display: "block",
              objectFit: "contain",
            }}
          />
        )}
      </div>
    </div>
  );
};

// Video Modal Component
const VideoModal = ({ videoUrl, onClose, theme }: { videoUrl: string | null; onClose: () => void; theme: string }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (videoUrl) {
      setIsLoading(true);
      setError(null);
      // Preload video metadata
      const video = document.createElement("video");
      video.onloadedmetadata = () => setIsLoading(false);
      video.onerror = () => {
        setIsLoading(false);
        setError("ویدئو بارگذاری نشد");
      };
      video.src = videoUrl;
    }
  }, [videoUrl]);

  if (!videoUrl) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        direction: "ltr",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative",
          width: "80%",
          maxWidth: "800px",
          backgroundColor: "#000",
          borderRadius: "12px",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "rgba(0, 0, 0, 0.5)",
            border: "none",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            fontSize: "20px",
            cursor: "pointer",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
            transition: "background 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0, 0, 0, 0.8)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(0, 0, 0, 0.5)";
          }}
        >
          ✕
        </button>
        {isLoading && (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <div
              style={{
                width: "30px",
                height: "30px",
                border: "2px solid rgba(255, 255, 255, 0.2)",
                borderTop: "2px solid #fff",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 12px auto",
              }}
            />
            <p style={{ color: "white" }}>در حال بارگذاری ویدئو...</p>
          </div>
        )}
        {error && (
          <div style={{ padding: "40px", textAlign: "center", color: "red" }}>
            <p>خطا در بارگذاری ویدئو: {error}</p>
          </div>
        )}
        {!isLoading && !error && (
          <video
            src={videoUrl}
            controls
            autoPlay
            style={{
              width: "100%",
              height: "auto",
              display: "block",
            }}
          />
        )}
      </div>
    </div>
  );
};

const AGReportTable: React.FC<AGReportTableProps> = ({ data, loading = false, title = "گزارش" }) => {
  const { theme } = useTheme();
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);

  // Prepare row data
  const rowData = useMemo(() => data, [data]);

  // Helper to check if image/video exists
  const hasImage = (url: string | null) => url && url.trim() !== "";
  const hasVideo = (url: string | null) => url && url.trim() !== "";

  // Custom cell renderers
  const imageCellRenderer = (params: any) => {
    const imageUrl = params.data?.face_image_url;
    const detectionId = params.data?.id;

    if (!hasImage(imageUrl)) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          class="image-thumbnail"
          data-id="${detectionId}"
          data-type="image"
          style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s ease; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"};"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        >
          <span style="color: white; font-size: 20px;">🖼️</span>
        </div>
      </div>
    `;
  };

  const videoCellRenderer = (params: any) => {
    const videoUrl = params.data?.video_url;
    const detectionId = params.data?.id;

    if (!hasVideo(videoUrl)) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          class="video-thumbnail"
          data-id="${detectionId}"
          data-type="video"
          style="width: 40px; height: 40px; border-radius: 8px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s ease; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"};"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        >
          <span style="color: white; font-size: 20px;">🎬</span>
        </div>
      </div>
    `;
  };

  // Set up click handlers for thumbnails
  useEffect(() => {
    if (!rowData.length) return;

    const handleThumbnailClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const imageThumbnail = target.closest(".image-thumbnail");
      const videoThumbnail = target.closest(".video-thumbnail");

      if (imageThumbnail) {
        const detectionId = imageThumbnail.getAttribute("data-id");
        if (detectionId) {
          const item = data.find((d) => d.id === parseInt(detectionId));
          if (item?.face_image_url) {
            setSelectedImageUrl(item.face_image_url);
          }
        }
      } else if (videoThumbnail) {
        const detectionId = videoThumbnail.getAttribute("data-id");
        if (detectionId) {
          const item = data.find((d) => d.id === parseInt(detectionId));
          if (item?.video_url) {
            setSelectedVideoUrl(item.video_url);
          }
        }
      }
    };

    document.addEventListener("click", handleThumbnailClick);

    return () => {
      document.removeEventListener("click", handleThumbnailClick);
    };
  }, [rowData, data]);

  // Column definitions
  const columnDefs = useMemo(
    () => [
      {
        field: "person",
        headerName: "کد ملی",
        width: 140,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          if (!params.value) return "---";
          return params.value === "Unknown" || params.value?.startsWith("Unknown") ? "مهمان/ناشناس" : params.value;
        },
      },
      {
        field: "full_name",
        headerName: "نام و نام خانوادگی",
        width: 180,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          return params.value || "---";
        },
      },
      {
        field: "confidence",
        headerName: "سطح اعتماد",
        width: 130,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          if (params.value == null) return "نامشخص";
          return `${(Number(params.value) * 100).toFixed(1)}%`;
        },
        cellStyle: (params: any) => {
          const confidence = params.value;
          if (confidence === null) return { color: "#94a3b8", fontWeight: "500" };
          let color = "#ef4444";
          if (confidence > 0.7) color = "#22c55e";
          else if (confidence > 0.4) color = "#eab308";
          return { color, fontWeight: "700" };
        },
      },
      {
        field: "detection_time",
        headerName: "تاریخ و زمان تشخیص",
        width: 200,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          if (!params.value) return "---";
          const date = new Date(params.value);
          return date.toLocaleDateString("fa-IR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
        },
      },
      {
        field: "id",
        headerName: "تصویر",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: imageCellRenderer,
      },
      {
        field: "id",
        headerName: "ویدئو",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: videoCellRenderer,
      },
    ],
    [theme, data],
  );

  return (
    <>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>

      <AGGridTable
        rowData={rowData}
        columnDefs={columnDefs}
        title={title}
        loading={loading}
        rowCount={data.length}
        height="500px"
        enableFilter={true}
        enableSorting={true}
        enablePagination={true}
        paginationPageSize={20}
        showSearch={true}
        searchPlaceholder="جستجو در کد ملی، نام..."
      />

      <ImageModal imageUrl={selectedImageUrl} onClose={() => setSelectedImageUrl(null)} theme={theme} />
      <VideoModal videoUrl={selectedVideoUrl} onClose={() => setSelectedVideoUrl(null)} theme={theme} />
    </>
  );
};

export default AGReportTable;
