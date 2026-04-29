// "use client";

// import React, { useMemo, useState, useEffect } from "react";
// import AGGridTable from "../ui/AGGridTable";
// import { useTheme } from "../../providers/ThemeProvider";
// import TimelineModal from "./TimelineModal"; // We'll create this next

// export type AttendanceData = {
//   national_code: string;
//   full_name: string;
//   date: string;
//   jalali_date: string;
//   first_log_time: string;
//   last_log_time: string;
//   first_log_detection_id: number;
//   last_log_detection_id: number;
//   total_detections: number;
//   camera_ids: number[];
//   face_image_url: string | null;
//   video_url: string | null;
//   department: string | null;
//   staff: boolean | null;
// };

// interface AttendanceReportTableProps {
//   data: AttendanceData[];
//   loading?: boolean;
//   title?: string;
//   dateRange?: string;
// }

// // Image Modal Component
// const ImageModal = ({ imageUrl, onClose }: { imageUrl: string | null; onClose: () => void }) => {
//   if (!imageUrl) return null;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: "rgba(0, 0, 0, 0.9)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         zIndex: 9999,
//         direction: "ltr",
//         cursor: "pointer",
//       }}
//       onClick={onClose}
//     >
//       <div
//         style={{
//           position: "relative",
//           maxWidth: "90vw",
//           maxHeight: "90vh",
//           backgroundColor: "#fff",
//           borderRadius: "12px",
//           overflow: "hidden",
//           boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         <img
//           src={imageUrl}
//           alt="face"
//           style={{
//             maxWidth: "100%",
//             maxHeight: "90vh",
//             display: "block",
//             objectFit: "contain",
//           }}
//         />
//       </div>
//     </div>
//   );
// };

// // Video Modal Component
// const VideoModal = ({ videoUrl, onClose }: { videoUrl: string | null; onClose: () => void }) => {
//   if (!videoUrl) return null;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: "rgba(0, 0, 0, 0.9)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         zIndex: 9999,
//         direction: "ltr",
//       }}
//       onClick={onClose}
//     >
//       <div
//         style={{
//           position: "relative",
//           width: "80%",
//           maxWidth: "800px",
//           backgroundColor: "#000",
//           borderRadius: "12px",
//           overflow: "hidden",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         <button
//           onClick={onClose}
//           style={{
//             position: "absolute",
//             top: "10px",
//             right: "10px",
//             background: "rgba(0, 0, 0, 0.5)",
//             border: "none",
//             borderRadius: "50%",
//             width: "36px",
//             height: "36px",
//             fontSize: "20px",
//             cursor: "pointer",
//             color: "#fff",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1,
//             transition: "background 0.2s ease",
//           }}
//           onMouseEnter={(e) => {
//             e.currentTarget.style.background = "rgba(0, 0, 0, 0.8)";
//           }}
//           onMouseLeave={(e) => {
//             e.currentTarget.style.background = "rgba(0, 0, 0, 0.5)";
//           }}
//         >
//           ✕
//         </button>
//         <video
//           src={videoUrl}
//           controls
//           autoPlay
//           style={{
//             width: "100%",
//             height: "auto",
//             display: "block",
//           }}
//         />
//       </div>
//     </div>
//   );
// };

// const AttendanceReportTable: React.FC<AttendanceReportTableProps> = ({ data, loading = false, title = "گزارش ورود و خروج", dateRange }) => {
//   const { theme } = useTheme();
//   const [selectedImage, setSelectedImage] = useState<string | null>(null);
//   const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
//   const [selectedTimeline, setSelectedTimeline] = useState<AttendanceData | null>(null);

//   // Prepare row data
//   const rowData = useMemo(() => data, [data]);

//   // Format time function
//   const formatTime = (datetime: string) => {
//     if (!datetime) return "-";
//     const date = new Date(datetime);
//     return date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
//   };

//   // Format date function
//   const formatDate = (datetime: string) => {
//     if (!datetime) return "-";
//     const date = new Date(datetime);
//     return date.toLocaleDateString("fa-IR");
//   };

//   // Custom cell renderers
//   const imageCellRenderer = (params: any) => {
//     const imageUrl = params.value;

//     if (!imageUrl) {
//       return '<div style="text-align: center; color: #999;">-</div>';
//     }

//     return `
//       <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
//         <img
//           src="${imageUrl}"
//           alt="face"
//           style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid ${theme === "dark" ? "#00d4ff" : "#3b82f6"}; cursor: pointer; transition: transform 0.2s ease;"
//           onmouseenter="this.style.transform='scale(1.1)'"
//           onmouseleave="this.style.transform='scale(1)'"
//         />
//       </div>
//     `;
//   };

//   const videoCellRenderer = (params: any) => {
//     const videoUrl = params.value;

//     if (!videoUrl) {
//       return '<div style="text-align: center; color: #999;">-</div>';
//     }

//     return `
//       <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
//         <div
//           style="position: relative; width: 40px; height: 40px; cursor: pointer; border-radius: 8px; overflow: hidden; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"}; transition: transform 0.2s ease;"
//           onmouseenter="this.style.transform='scale(1.1)'"
//           onmouseleave="this.style.transform='scale(1)'"
//         >
//           <video
//             src="${videoUrl}"
//             style="width: 100%; height: 100%; object-fit: cover; background: ${theme === "dark" ? "#1e293b" : "#f1f5f9"};"
//             muted
//             preload="metadata"
//           />
//           <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 20px; height: 20px; background-color: rgba(0, 0, 0, 0.7); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; pointer-events: none;">
//             <div style="width: 0; height: 0; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-left: 10px solid white; margin-left: 2px;"></div>
//           </div>
//         </div>
//       </div>
//     `;
//   };

//   // Timeline button renderer
//   const timelineButtonRenderer = (params: any) => {
//     const rowData = params.data;

//     return `
//       <div style="display: flex; align-items: center; justify-content: center; height: 90%; width: 100%;">
//         <button
//           class="timeline-btn"
//           data-national-code="${rowData.national_code}"
//           data-full-name="${rowData.full_name}"
//           data-date="${rowData.date}"
//           data-jalali-date="${rowData.jalali_date}"
//           data-first-log="${rowData.first_log_time}"
//           data-last-log="${rowData.last_log_time}"
//           style="
//             background: linear-gradient(135deg, #8b5cf6, #6d28d9);
//             color: white;
//             border: none;
//             border-radius: 20px;
//             padding: 1px 10px 1px 5px;
//             font-size: 0.8rem;
//             font-weight: 500;
//             cursor: pointer;
//             display: flex;
//             align-items: center;

//             transition: all 0.2s ease;
//             box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
//           "
//           onmouseenter="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(139, 92, 246, 0.4)';"
//           onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(139, 92, 246, 0.3)';"
//         >

//           نمایش محوری
//         </button>
//       </div>
//     `;
//   };

//   // Set up click handlers after grid is rendered
//   useEffect(() => {
//     if (!rowData.length) return;

//     const handleImageClick = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (target.tagName === "IMG" && target.closest(".ag-cell")) {
//         const imgSrc = (target as HTMLImageElement).src;
//         setSelectedImage(imgSrc);
//       }
//     };

//     const handleVideoClick = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       const videoContainer = target.closest('[style*="position: relative; width: 40px; height: 40px;"]');
//       if (videoContainer) {
//         const video = videoContainer.querySelector("video");
//         if (video) {
//           setSelectedVideo(video.src);
//         }
//       }
//     };

//     const handleTimelineClick = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       const timelineBtn = target.closest(".timeline-btn") as HTMLElement;

//       if (timelineBtn) {
//         const rowData: AttendanceData = {
//           national_code: timelineBtn.dataset.nationalCode || "",
//           full_name: timelineBtn.dataset.fullName || "",
//           date: timelineBtn.dataset.date || "",
//           jalali_date: timelineBtn.dataset.jalaliDate || "",
//           first_log_time: timelineBtn.dataset.firstLog || "",
//           last_log_time: timelineBtn.dataset.lastLog || "",
//           first_log_detection_id: 0,
//           last_log_detection_id: 0,
//           total_detections: 0,
//           camera_ids: [],
//           face_image_url: null,
//           video_url: null,
//           department: null,
//           staff: null,
//         };
//         setSelectedTimeline(rowData);
//       }
//     };

//     document.addEventListener("click", handleImageClick);
//     document.addEventListener("click", handleVideoClick);
//     document.addEventListener("click", handleTimelineClick);

//     return () => {
//       document.removeEventListener("click", handleImageClick);
//       document.removeEventListener("click", handleVideoClick);
//       document.removeEventListener("click", handleTimelineClick);
//     };
//   }, [rowData]);

//   // Column definitions - SIMPLIFIED with single headers
//   const columnDefs = useMemo(
//     () => [
//       {
//         field: "national_code",
//         headerName: "کد ملی",
//         width: 110,
//         filter: true,
//         sortable: true,
//       },
//       {
//         field: "full_name",
//         headerName: "نام و نام خانوادگی",
//         width: 180,
//         filter: true,
//         sortable: true,
//         cellStyle: { fontWeight: "600" },
//       },
//       {
//         field: "department",
//         headerName: "دپارتمان",
//         width: 140,
//         filter: true,
//         sortable: true,
//         valueFormatter: (params: any) => params.value || "---",
//       },
//       {
//         field: "jalali_date",
//         headerName: "تاریخ",
//         width: 110,
//         filter: true,
//         sortable: true,
//       },
//       {
//         field: "first_log_time",
//         headerName: "ورود",
//         width: 100,
//         filter: true,
//         sortable: true,
//         valueFormatter: (params: any) => formatTime(params.value),
//         cellStyle: { color: "#22c55e", fontWeight: "600" },
//       },
//       {
//         field: "last_log_time",
//         headerName: "خروج",
//         width: 100,
//         filter: true,
//         sortable: true,
//         valueFormatter: (params: any) => formatTime(params.value),
//         cellStyle: { color: "#ef4444", fontWeight: "600" },
//       },
//       {
//         field: "total_detections",
//         headerName: "تعداد تشخیص",
//         width: 100,
//         filter: true,
//         sortable: true,
//         cellStyle: { textAlign: "center" },
//       },
//       {
//         field: "face_image_url",
//         headerName: "تصویر",
//         width: 80,
//         filter: false,
//         sortable: false,
//         cellRenderer: imageCellRenderer,
//       },
//       {
//         field: "video_url",
//         headerName: "ویدئو",
//         width: 80,
//         filter: false,
//         sortable: false,
//         cellRenderer: videoCellRenderer,
//       },
//       {
//         headerName: "عملیات",
//         width: 120,
//         filter: false,
//         sortable: false,
//         cellRenderer: timelineButtonRenderer,
//         pinned: "left", // Pin to the left side for easy access
//       },
//     ],
//     [theme],
//   );

//   return (
//     <>
//       <AGGridTable
//         rowData={rowData}
//         columnDefs={columnDefs}
//         title={dateRange ? `${title} - ${dateRange}` : title}
//         loading={loading}
//         rowCount={data.length}
//         height="600px"
//         enableFilter={true}
//         enableSorting={true}
//         enablePagination={true}
//         paginationPageSize={20}
//         showSearch={true}
//         searchPlaceholder="جستجو در کد ملی، نام..."
//       />

//       <ImageModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />
//       <VideoModal videoUrl={selectedVideo} onClose={() => setSelectedVideo(null)} />

//       {selectedTimeline && <TimelineModal data={selectedTimeline} onClose={() => setSelectedTimeline(null)} />}
//     </>
//   );
// };

// export default AttendanceReportTable;

"use client";

import React, { useMemo, useState, useEffect } from "react";
import AGGridTable from "../ui/AGGridTable";
import { useTheme } from "../../providers/ThemeProvider";
import TimelineModal from "./TimelineModal";

export type AttendanceData = {
  national_code: string;
  full_name: string;
  date: string;
  jalali_date: string;
  first_log_time: string;
  last_log_time: string;
  first_log_detection_id: number;
  last_log_detection_id: number;
  total_detections: number;
  camera_ids: number[];
  face_image_url: string | null;
  video_url: string | null;
  department: string | null;
  staff: boolean | null;
};

interface AttendanceReportTableProps {
  data: AttendanceData[];
  loading?: boolean;
  title?: string;
  dateRange?: string;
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

const AttendanceReportTable: React.FC<AttendanceReportTableProps> = ({ data, loading = false, title = "گزارش ورود و خروج", dateRange }) => {
  const { theme } = useTheme();
  const [selectedImageDetectionId, setSelectedImageDetectionId] = useState<number | null>(null);
  const [selectedVideoDetectionId, setSelectedVideoDetectionId] = useState<number | null>(null);
  const [selectedTimeline, setSelectedTimeline] = useState<AttendanceData | null>(null);

  // Prepare row data
  const rowData = useMemo(() => data, [data]);

  // Format time function
  const formatTime = (datetime: string) => {
    if (!datetime) return "-";
    const date = new Date(datetime);
    return date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  };

  // Custom cell renderers using detection IDs
  const imageCellRenderer = (params: any) => {
    // Use first_log_detection_id for the image
    const detectionId = params.data?.first_log_detection_id;
    const hasImage = params.data?.face_image_url;

    if (!detectionId || !hasImage) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          class="attendance-image-thumbnail"
          data-id="${detectionId}"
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
    // Use first_log_detection_id for the video as well (or you could use last_log_detection_id)
    const detectionId = params.data?.first_log_detection_id;
    const hasVideo = params.data?.video_url;

    if (!detectionId || !hasVideo) {
      return '<div style="text-align: center; color: #999;">-</div>';
    }

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%; padding: 4px;">
        <div 
          class="attendance-video-thumbnail"
          data-id="${detectionId}"
          style="width: 40px; height: 40px; border-radius: 8px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s ease; box-shadow: ${theme === "dark" ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.2)"};"
          onmouseenter="this.style.transform='scale(1.1)'"
          onmouseleave="this.style.transform='scale(1)'"
        >
          <span style="color: white; font-size: 20px;">🎬</span>
        </div>
      </div>
    `;
  };

  // Timeline button renderer
  const timelineButtonRenderer = (params: any) => {
    const rowData = params.data;

    return `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; width: 100%;">
        <button 
          class="timeline-btn"
          data-national-code="${rowData.national_code}"
          data-full-name="${rowData.full_name}"
          data-date="${rowData.date}"
          data-jalali-date="${rowData.jalali_date}"
          data-first-log="${rowData.first_log_time}"
          data-last-log="${rowData.last_log_time}"
          style="
            background: linear-gradient(135deg, #8b5cf6, #6d28d9);
            color: white;
            border: none;
            border-radius: 20px;
            padding: 6px 12px;
            font-size: 0.8rem;
            font-weight: 500;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s ease;
            box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
          "
          onmouseenter="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(139, 92, 246, 0.4)';"
          onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(139, 92, 246, 0.3)';"
        >
          📊 نمایش نموداری
        </button>
      </div>
    `;
  };

  // Set up click handlers after grid is rendered
  useEffect(() => {
    if (!rowData.length) return;

    const handleImageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const imageThumbnail = target.closest(".attendance-image-thumbnail");

      if (imageThumbnail) {
        const detectionId = imageThumbnail.getAttribute("data-id");
        if (detectionId) {
          setSelectedImageDetectionId(parseInt(detectionId));
        }
      }
    };

    const handleVideoClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const videoThumbnail = target.closest(".attendance-video-thumbnail");

      if (videoThumbnail) {
        const detectionId = videoThumbnail.getAttribute("data-id");
        if (detectionId) {
          setSelectedVideoDetectionId(parseInt(detectionId));
        }
      }
    };

    const handleTimelineClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const timelineBtn = target.closest(".timeline-btn") as HTMLElement;

      if (timelineBtn) {
        const rowData: AttendanceData = {
          national_code: timelineBtn.dataset.nationalCode || "",
          full_name: timelineBtn.dataset.fullName || "",
          date: timelineBtn.dataset.date || "",
          jalali_date: timelineBtn.dataset.jalaliDate || "",
          first_log_time: timelineBtn.dataset.firstLog || "",
          last_log_time: timelineBtn.dataset.lastLog || "",
          first_log_detection_id: 0,
          last_log_detection_id: 0,
          total_detections: 0,
          camera_ids: [],
          face_image_url: null,
          video_url: null,
          department: null,
          staff: null,
        };
        setSelectedTimeline(rowData);
      }
    };

    document.addEventListener("click", handleImageClick);
    document.addEventListener("click", handleVideoClick);
    document.addEventListener("click", handleTimelineClick);

    return () => {
      document.removeEventListener("click", handleImageClick);
      document.removeEventListener("click", handleVideoClick);
      document.removeEventListener("click", handleTimelineClick);
    };
  }, [rowData]);

  // Column definitions
  const columnDefs = useMemo(
    () => [
      {
        field: "national_code",
        headerName: "کد ملی",
        width: 110,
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
        cellStyle: { fontWeight: "600" },
      },
      {
        field: "department",
        headerName: "دپارتمان",
        width: 140,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => params.value || "---",
      },
      {
        field: "jalali_date",
        headerName: "تاریخ",
        width: 110,
        filter: true,
        sortable: true,
      },
      {
        field: "first_log_time",
        headerName: "ورود",
        width: 100,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => formatTime(params.value),
        cellStyle: { color: "#22c55e", fontWeight: "600" },
      },
      {
        field: "last_log_time",
        headerName: "خروج",
        width: 100,
        filter: true,
        sortable: true,
        valueFormatter: (params: any) => formatTime(params.value),
        cellStyle: { color: "#ef4444", fontWeight: "600" },
      },
      {
        field: "total_detections",
        headerName: "تعداد تشخیص",
        width: 100,
        filter: true,
        sortable: true,
        cellStyle: { textAlign: "center" },
      },
      // {
      //   field: "first_log_detection_id",
      //   headerName: "تصویر",
      //   width: 80,
      //   filter: false,
      //   sortable: false,
      //   cellRenderer: imageCellRenderer,
      // },
      // {
      //   field: "first_log_detection_id",
      //   headerName: "ویدئو",
      //   width: 80,
      //   filter: false,
      //   sortable: false,
      //   cellRenderer: videoCellRenderer,
      // },
      {
        headerName: "عملیات",
        width: 120,
        filter: false,
        sortable: false,
        cellRenderer: timelineButtonRenderer,
        pinned: "left",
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
        title={dateRange ? `${title} - ${dateRange}` : title}
        loading={loading}
        rowCount={data.length}
        height="600px"
        enableFilter={true}
        enableSorting={true}
        enablePagination={true}
        paginationPageSize={20}
        showSearch={true}
        searchPlaceholder="جستجو در کد ملی، نام..."
      />

      <ImageModal detectionId={selectedImageDetectionId} onClose={() => setSelectedImageDetectionId(null)} theme={theme} />
      <VideoModal detectionId={selectedVideoDetectionId} onClose={() => setSelectedVideoDetectionId(null)} theme={theme} />

      {selectedTimeline && <TimelineModal data={selectedTimeline} onClose={() => setSelectedTimeline(null)} />}
    </>
  );
};

export default AttendanceReportTable;
