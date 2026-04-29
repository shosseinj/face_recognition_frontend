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

// Fetch functions for media
const fetchFaceImage = async (detectionId: number): Promise<string | null> => {
  try {
    const response = await fetch(`http://192.168.10.13:9000/api/v1/detections/${detectionId}/face`, {
      method: "GET",
      headers: {
        Accept: "image/jpeg, image/png, image/*",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch face image: ${response.status}`);
    }

    const blob = await response.blob();

    if (!blob.type.startsWith("image/")) {
      console.error("Response is not an image:", blob.type);
      return null;
    }

    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error fetching face image:", error);
    return null;
  }
};

const fetchVideo = async (detectionId: number): Promise<string | null> => {
  try {
    const response = await fetch(`http://192.168.10.13:9000/api/v1/detections/${detectionId}/video`, {
      method: "GET",
      headers: {
        Accept: "video/mp4, video/*",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch video: ${response.status}`);
    }

    const blob = await response.blob();

    if (!blob.type.startsWith("video/")) {
      console.error("Response is not a video:", blob.type);
      return null;
    }

    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error fetching video:", error);
    return null;
  }
};

// Image Modal Component with fetch on demand
const ImageModal = ({ detectionId, onClose, theme }: { detectionId: number | null; onClose: () => void; theme: string }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (detectionId) {
      setIsLoading(true);
      setError(null);
      fetchFaceImage(detectionId)
        .then((url) => {
          setImageUrl(url);
        })
        .catch((err) => {
          setError(err.message);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }

    return () => {
      if (imageUrl && imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [detectionId]);

  if (!detectionId) return null;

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
        {imageUrl && !isLoading && (
          <img
            src={imageUrl}
            alt="face"
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              display: "block",
              objectFit: "contain",
            }}
            onError={() => {
              console.error("Image failed to load");
              setError("تصویر بارگذاری نشد");
            }}
          />
        )}
      </div>
    </div>
  );
};

// Video Modal Component with fetch on demand
const VideoModal = ({ detectionId, onClose, theme }: { detectionId: number | null; onClose: () => void; theme: string }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (detectionId) {
      setIsLoading(true);
      setError(null);
      fetchVideo(detectionId)
        .then((url) => {
          setVideoUrl(url);
        })
        .catch((err) => {
          setError(err.message);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }

    return () => {
      if (videoUrl && videoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [detectionId]);

  if (!detectionId) return null;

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
        {videoUrl && !isLoading && (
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
  const [selectedImageDetectionId, setSelectedImageDetectionId] = useState<number | null>(null);
  const [selectedVideoDetectionId, setSelectedVideoDetectionId] = useState<number | null>(null);

  // Prepare row data
  const rowData = useMemo(() => data, [data]);

  // Custom cell renderers that pass detection ID
  const imageCellRenderer = (params: any) => {
    const detectionId = params.data?.id;
    const hasImage = params.data?.face_image_url; // Just to check if image exists

    if (!detectionId || !hasImage) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    // Use a data attribute to store the detection ID for click handling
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
    const detectionId = params.data?.id;
    const hasVideo = params.data?.video_url; // Just to check if video exists

    if (!detectionId || !hasVideo) {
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
          setSelectedImageDetectionId(parseInt(detectionId));
        }
      } else if (videoThumbnail) {
        const detectionId = videoThumbnail.getAttribute("data-id");
        if (detectionId) {
          setSelectedVideoDetectionId(parseInt(detectionId));
        }
      }
    };

    document.addEventListener("click", handleThumbnailClick);

    return () => {
      document.removeEventListener("click", handleThumbnailClick);
    };
  }, [rowData]);

  // Column definitions
  const columnDefs = useMemo(
    () => [
      {
        field: "person",
        headerName: "کد ملی",
        width: 120,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => {
          return params.value === "Unknown" ? "مهمان/ناشناس" : params.value || "---";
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
    [theme],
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

      <ImageModal detectionId={selectedImageDetectionId} onClose={() => setSelectedImageDetectionId(null)} theme={theme} />
      <VideoModal detectionId={selectedVideoDetectionId} onClose={() => setSelectedVideoDetectionId(null)} theme={theme} />
    </>
  );
};

export default AGReportTable;
