"use client";

import React, { useMemo, useState, useEffect } from "react";
import AGGridTable from "../ui/AGGridTable";
import { useTheme } from "../../providers/ThemeProvider";

export type ReportData = {
  id: number;
  person: string;
  full_name: string | null;
  confidence: number;
  face_image_url: string;
  video_url: string;
  jalali_detection_year: number;
  jalali_detection_month: number;
  jalali_detection_day: number;
};

interface AGReportTableProps {
  data: ReportData[];
  loading?: boolean;
  title?: string;
}

// Image Modal Component
const ImageModal = ({ imageUrl, onClose }: { imageUrl: string | null; onClose: () => void }) => {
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
      </div>
    </div>
  );
};

// Video Modal Component
const VideoModal = ({ videoUrl, onClose }: { videoUrl: string | null; onClose: () => void }) => {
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
      </div>
    </div>
  );
};

const AGReportTable: React.FC<AGReportTableProps> = ({ data, loading = false, title = "گزارش" }) => {
  const { theme } = useTheme();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  // Prepare row data
  const rowData = useMemo(() => data, [data]);

  // Custom cell renderers
  const imageCellRenderer = (params: any) => {
    const imageUrl = params.value;

    if (!imageUrl) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <img 
          src="${imageUrl}" 
          alt="face" 
          style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}; cursor: pointer; transition: transform 0.2s ease;"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        />
      </div>
    `;
  };

  const videoCellRenderer = (params: any) => {
    const videoUrl = params.value;

    if (!videoUrl) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          style="position: relative; width: 40px; height: 40px; cursor: pointer; border-radius: 8px; overflow: hidden; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"}; transition: transform 0.2s ease;"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        >
          <video 
            src="${videoUrl}" 
            style="width: 100%; height: 100%; object-fit: cover; background: ${theme === "dark" ? "#1e293b" : "#f1f5f9"};"
            muted
            preload="metadata"
          />
          <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 20px; height: 20px; background-color: rgba(0, 0, 0, 0.7); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; pointer-events: none;">
            <div style="width: 0; height: 0; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-left: 10px solid white; margin-left: 2px;"></div>
          </div>
        </div>
      </div>
    `;
  };

  // Set up click handlers after grid is rendered
  useEffect(() => {
    if (!rowData.length) return;

    const handleImageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "IMG" && target.closest(".ag-cell")) {
        const imgSrc = (target as HTMLImageElement).src;
        setSelectedImage(imgSrc);
      }
    };

    const handleVideoClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const videoContainer = target.closest('[style*="position: relative; width: 40px; height: 40px;"]');
      if (videoContainer) {
        const video = videoContainer.querySelector("video");
        if (video) {
          setSelectedVideo(video.src);
        }
      }
    };

    document.addEventListener("click", handleImageClick);
    document.addEventListener("click", handleVideoClick);

    return () => {
      document.removeEventListener("click", handleImageClick);
      document.removeEventListener("click", handleVideoClick);
    };
  }, [rowData]);

  // Column definitions with separate Jalali date fields
  const columnDefs = useMemo(
    () => [
      {
        field: "person",
        headerName: "کد ملی",
        width: 120,
        filter: true,
        sortable: true,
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
          if (params.value == null) return "";
          return `${(Number(params.value) * 100).toFixed(1)}%`;
        },
        cellStyle: (params: any) => {
          const confidence = params.value;
          let color = "#ef4444";
          if (confidence > 0.7) color = "#22c55e";
          else if (confidence > 0.4) color = "#eab308";
          return { color, fontWeight: "700" };
        },
      },
      {
        field: "jalali_detection_year",
        headerName: "سال",
        width: 100,
        filter: true,
        sortable: true,
      },
      {
        field: "jalali_detection_month",
        headerName: "ماه",
        width: 100,
        filter: true,
        sortable: true,
      },
      {
        field: "jalali_detection_day",
        headerName: "روز",
        width: 100,
        filter: true,
        sortable: true,
      },
      {
        field: "face_image_url",
        headerName: "تصویر",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: imageCellRenderer,
      },
      {
        field: "video_url",
        headerName: "ویدئو",
        width: 100,
        filter: false,
        sortable: false,
        cellRenderer: videoCellRenderer,
      },
    ],
    [theme],
  );

  return (
    <>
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

      <ImageModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />
      <VideoModal videoUrl={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </>
  );
};

export default AGReportTable;
