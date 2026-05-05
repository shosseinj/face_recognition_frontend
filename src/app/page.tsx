// // src/app/page.tsx
// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useMultiVideoSource } from "./components/hooks/useMultiVideoSource";
// import "vazir-font/dist/font-face.css";
// import PersonPanel from "./components/panels/PersonPanel";
// import VideoPlayer from "./components/video/VideoPlayer";
// import Header from "./components/layout/Header";
// import Footer from "./components/layout/Footer";
// import { useRealtimePersons } from "./components/hooks/useRealtimePersons";
// import { useVideoSource } from "./components/hooks/useVideoSource";
// import { useTheme } from "./providers/ThemeProvider";

// export default function Home() {
//   const router = useRouter();
//   const [isPlaying, setIsPlaying] = useState(true);
//   const { theme } = useTheme();

//   const { guests, employees, isLoading: personsLoading, error: personsError, refresh: refreshPersons, isConnected: wsConnected } = useRealtimePersons();

//   const { isConnected, isLoading: wsLoading, error: wsError, fps, frameCount, streamStatus, connectionStatus, startStream, stopStream } = useVideoSource();

//   // NEW: Scale factor - 0.85 gives wider panels (85% of original)
//   // This gives good balance between panel readability and video space
//   const PANEL_SCALE = 0.85; // You can adjust this between 0.75 and 0.9

//   // Calculate panel width based on original 425px * scale
//   const PANEL_WIDTH = 425 * PANEL_SCALE;

//   useEffect(() => {
//     console.log("WebSocket connected for persons:", wsConnected);
//   }, [wsConnected]);

//   useEffect(() => {
//     // Listen for page visibility and route changes
//     const handleVisibilityChange = () => {
//       if (document.visibilityState === "visible" && !isPlaying) {
//         console.log("📱 Page visible, restarting stream...");
//         handleStartStream();
//       }
//     };

//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     // Small delay to ensure component is fully mounted
//     const timer = setTimeout(() => {
//       if (!isPlaying && document.visibilityState === "visible") {
//         console.log("🔄 Initial stream check...");
//         handleStartStream();
//       }
//     }, 1000);

//     return () => {
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//       clearTimeout(timer);
//     };
//   }, [isPlaying]);

//   useEffect(() => {
//     // Function to restart stream
//     const restartStream = () => {
//       if (!isPlaying) {
//         console.log("🔄 Returning to main page, restarting stream...");
//         handleStartStream();
//       }
//     };

//     // Listen for page visibility changes
//     const handleVisibilityChange = () => {
//       if (document.visibilityState === "visible") {
//         console.log("📱 Page became visible");
//         restartStream();
//       }
//     };

//     // Check when component mounts/remounts (coming back from other pages)
//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     // Initial check when component mounts
//     const timer = setTimeout(() => {
//       if (!isPlaying && document.visibilityState === "visible") {
//         console.log("🔄 Initial stream check after navigation...");
//         handleStartStream();
//       }
//     }, 500);

//     return () => {
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//       clearTimeout(timer);
//     };
//   }, [isPlaying]);

//   const handleStartStream = async () => {
//     setIsPlaying(true);
//     await startStream();
//   };

//   const handlePersonClick = (personName: string, logId?: number) => {
//     console.log("handlePersonClick called with:", { personName, logId });

//     const params = new URLSearchParams();
//     if (logId) {
//       params.set("logId", logId.toString());
//     }

//     const queryString = params.toString();
//     const url = `/person/${encodeURIComponent(personName)}${queryString ? `?${queryString}` : ""}`;

//     router.push(url);
//   };

//   const handleRetry = () => {
//     if (wsError) {
//       handleStartStream();
//     }
//     refreshPersons();
//   };

//   // Improved light mode background with subtle pattern
//   const getBackgroundStyle = () => {
//     if (theme === "dark") {
//       return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
//     }
//     return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
//   };

//   const textColor = theme === "dark" ? "#ffffff" : "#1e293b";
//   const camera1 = useMultiVideoSource("0"); // Camera 0 (webcam)
//   const camera2 = useMultiVideoSource("1"); // Camera 1 (video file)
//   const camera3 = useMultiVideoSource("2"); // Camera 1 (video file)
//   const camera4 = useMultiVideoSource("3"); // Camera 1 (video file)
//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         background: getBackgroundStyle(),
//         color: textColor,
//         fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
//         padding: "15px",
//         overflow: "hidden",
//         direction: "rtl",
//         transition: "background 0.3s ease, color 0.3s ease",
//         display: "flex",
//         flexDirection: "column",
//         height: "100vh",
//       }}
//     >
//       <style>
//         {`
//           body {
//             overflow: hidden !important;
//             margin: 0;
//             padding: 0;
//             height: 100vh;
//           }

//           .main-container {
//             height: 100%;
//             display: flex;
//             flex-direction: column;
//             overflow: hidden;
//           }

//           .main-layout {
//             display: flex;
//             gap: 15px;
//             flex: 1;
//             min-height: 0;
//             overflow: hidden;
//             width: 100%;
//             max-width: 100%;
//             align-items: stretch;
//           }

//           .side-column {
//             flex: 0 0 ${PANEL_WIDTH}px;
//             width: ${PANEL_WIDTH}px;
//             display: flex;
//             flex-direction: column;
//             min-height: 0;
//             height: 100%;
//             overflow: hidden;
//             transition: all 0.3s ease;
//           }

//           .video-column {
//             flex: 1;
//             min-width: 0;
//             min-height: 0;
//             display: flex;
//             flex-direction: column;
//             align-items: center;
//             justify-content: center;
//             overflow: hidden;
//           }

//           .video-container {
//             width: 100%;
//             max-width: 1280px;
//             margin: 0 auto;
//             height: 100%;
//             display: flex;
//             align-items: center;
//             overflow: hidden;
//           }

//           .test-mode-badge {
//             position: fixed;
//             bottom: 20px;
//             right: 20px;
//             background: ${theme === "dark" ? "linear-gradient(135deg, #f59e0b, #d97706)" : "linear-gradient(135deg, #f97316, #ea580c)"};
//             color: white;
//             padding: 8px 16px;
//             border-radius: 30px;
//             font-size: 0.9rem;
//             font-weight: 600;
//             box-shadow: ${theme === "dark" ? "0 4px 15px rgba(245, 158, 11, 0.4)" : "0 4px 15px rgba(249, 115, 22, 0.3)"};
//             z-index: 1000;
//             direction: ltr;
//             animation: pulse 2s infinite;
//           }

//           @keyframes pulse {
//             0%, 100% {
//               opacity: 1;
//               transform: scale(1);
//             }
//             50% {
//               opacity: 0.7;
//               transform: scale(0.95);
//             }
//           }

//           @keyframes spin {
//             0% {
//               transform: rotate(0deg);
//             }
//             100% {
//               transform: rotate(360deg);
//             }
//           }

//           /* Improved scrollbar */
//           ::-webkit-scrollbar {
//             width: 6px;
//           }
//           ::-webkit-scrollbar-track {
//             background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.05)"};
//             border-radius: 4px;
//           }
//           ::-webkit-scrollbar-thumb {
//             background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
//             border-radius: 4px;
//           }

//           /* Responsive adjustments */
//           @media (max-width: 1400px) {
//             .side-column {
//               flex: 0 0 ${PANEL_WIDTH * 0.95}px;
//               width: ${PANEL_WIDTH * 0.95}px;
//             }
//             .main-layout {
//               gap: 12px;
//             }
//           }

//           @media (max-width: 1200px) {
//             .side-column {
//               flex: 0 0 ${PANEL_WIDTH * 0.9}px;
//               width: ${PANEL_WIDTH * 0.9}px;
//             }
//             .main-layout {
//               gap: 10px;
//             }
//           }

//           @media (max-width: 1000px) {
//             .main-layout {
//               gap: 8px;
//             }
//             .side-column {
//               flex: 0 0 ${PANEL_WIDTH * 0.85}px;
//               width: ${PANEL_WIDTH * 0.85}px;
//             }
//           }
//         `}
//       </style>

//       <div className="main-container">
//         <Header title="⚡ هوش مصنوعی نیکان" subtitle="سیستم تشخیص چهره هوشمند" showReportsButton={true} showThemeToggle={true} showCreatePersonButton={true} showAttendanceButton={true} />

//         <div className="main-layout">
//           {/* Right Column - Guests */}
//           <div className="side-column">
//             <PersonPanel
//               title="مهمان/ناشناس"
//               subtitle="افراد ناشناس شناسایی شده"
//               persons={guests}
//               isLoading={personsLoading && guests.length === 0}
//               error={personsError}
//               onRefresh={refreshPersons}
//               onPersonClick={handlePersonClick}
//               emptyMessage="هنوز مهمانی شناسایی نشده"
//               maxVisibleCards={4}
//               height="100%"
//               scale={PANEL_SCALE}
//             />
//           </div>

//           {/* Center Column - Video */}
//           <div className="video-column">
//             <div className="video-container" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
//               <VideoPlayer
//                 cameraId="0"
//                 title="📷 دوربین ۱ - ورودی اصلی"
//                 isPlaying={camera1.isConnected}
//                 connectionStatus={camera1.connectionStatus}
//                 streamStatus={camera1.streamStatus}
//                 fps={camera1.fps}
//                 frameCount={camera1.frameCount}
//                 error={camera1.error}
//                 onRetry={camera1.startStream}
//                 onStartStream={camera1.startStream}
//                 isLoading={camera1.isLoading}
//               />

//               <VideoPlayer
//                 cameraId="1"
//                 title="🎥 دوربین ۲ - سالن"
//                 isPlaying={camera2.isConnected}
//                 connectionStatus={camera2.connectionStatus}
//                 streamStatus={camera2.streamStatus}
//                 fps={camera2.fps}
//                 frameCount={camera2.frameCount}
//                 error={camera2.error}
//                 onRetry={camera2.startStream}
//                 onStartStream={camera2.startStream}
//                 isLoading={camera2.isLoading}
//               />
//               <VideoPlayer
//                 cameraId="2"
//                 title="🎥 دوربین ۳ - سالن"
//                 isPlaying={camera3.isConnected} // Assuming you have camera3 defined
//                 connectionStatus={camera3.connectionStatus}
//                 streamStatus={camera3.streamStatus}
//                 fps={camera3.fps}
//                 frameCount={camera3.frameCount}
//                 error={camera3.error}
//                 onRetry={camera3.startStream}
//                 onStartStream={camera3.startStream}
//                 isLoading={camera3.isLoading}
//               />
//               <VideoPlayer
//                 cameraId="3"
//                 title="🎥 دوربین ۴ - سالن"
//                 isPlaying={camera4.isConnected} // Assuming you have camera4 defined
//                 connectionStatus={camera4.connectionStatus}
//                 streamStatus={camera4.streamStatus}
//                 fps={camera4.fps}
//                 frameCount={camera4.frameCount}
//                 error={camera4.error}
//                 onRetry={camera4.startStream}
//                 onStartStream={camera4.startStream}
//                 isLoading={camera4.isLoading}
//               />
//             </div>
//           </div>

//           {/* Left Column - Employees */}
//           <div className="side-column">
//             <PersonPanel
//               title="کارکنان"
//               subtitle="افراد شناخته شده"
//               persons={employees}
//               isLoading={personsLoading && employees.length === 0}
//               error={personsError}
//               onRefresh={refreshPersons}
//               onPersonClick={handlePersonClick}
//               emptyMessage="هنوز همکاری شناسایی نشده"
//               maxVisibleCards={4}
//               height="100%"
//               scale={PANEL_SCALE}
//               imageWidth={180}
//             />
//           </div>
//         </div>

//         <Footer fastApiUrl={"http://127.0.0.1:9000"} wsUrl={"ws://127.0.0.1:9000/ws/video"} totalPersons={guests.length + employees.length} />
//       </div>
//     </div>
//   );
// }
// src/app/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "vazir-font/dist/font-face.css";
import PersonPanel from "./components/panels/PersonPanel";
import VideoPlayer from "./components/video/VideoPlayer";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { useRealtimePersons } from "./components/hooks/useRealtimePersons";
import { useTheme } from "./providers/ThemeProvider";

export default function Home() {
  const router = useRouter();
  const { theme } = useTheme();
  const [spotlightCameraId, setSpotlightCameraId] = useState<string | null>(null);

  const { guests, employees, isLoading: personsLoading, error: personsError, refresh: refreshPersons } = useRealtimePersons();

  const PANEL_SCALE = 0.85;
  const PANEL_WIDTH = 425 * PANEL_SCALE;

  const handlePersonClick = (personName: string, logId?: number) => {
    const params = new URLSearchParams();
    if (logId) {
      params.set("logId", logId.toString());
    }
    const queryString = params.toString();
    const url = `/person/${encodeURIComponent(personName)}${queryString ? `?${queryString}` : ""}`;
    router.push(url);
  };

  const getBackgroundStyle = () => {
    if (theme === "dark") {
      return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
    }
    return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
  };

  const textColor = theme === "dark" ? "#ffffff" : "#1e293b";

  // Define your cameras
  const allCameras = [
    { id: "0", name: "دوربین اصلی", location: "ورودی اصلی" },
    // { id: "1", name: "دوربین سالن", location: "سالن شرقی" },
    // { id: "2", name: "دوربین راهرو", location: "راهرو شمالی" },
    // { id: "3", name: "دوربین پشتی", location: "محوطه پشتی" },
  ];

  // Get spotlight camera or use first one
  const spotlightCamera = spotlightCameraId ? allCameras.find((c) => c.id === spotlightCameraId) : null;

  // Other cameras (all except spotlight)
  const otherCameras = spotlightCameraId ? allCameras.filter((c) => c.id !== spotlightCameraId) : [];

  const handleCameraClick = (cameraId: string) => {
    if (spotlightCameraId === cameraId) {
      setSpotlightCameraId(null);
    } else {
      setSpotlightCameraId(cameraId);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: getBackgroundStyle(),
        color: textColor,
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        padding: "15px",
        overflow: "hidden",
        direction: "rtl",
        transition: "background 0.3s ease, color 0.3s ease",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
      }}
    >
      <style>
        {`
          body {
            overflow: hidden !important;
            margin: 0;
            padding: 0;
            height: 100vh;
          }

          .main-container {
            height: 100%;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          .main-layout {
            display: flex;
            gap: 15px;
            flex: 1;
            min-height: 0;
            overflow: hidden;
            width: 100%;
            max-width: 100%;
            align-items: stretch;
          }

          .side-column {
            flex: 0 0 ${PANEL_WIDTH}px;
            width: ${PANEL_WIDTH}px;
            display: flex;
            flex-direction: column;
            min-height: 0;
            height: 100%;
            overflow: hidden;
            transition: all 0.3s ease;
          }

          .video-column {
            flex: 1;
            min-width: 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          .spotlight-layout {
            display: flex;
            gap: 15px;
            height: 100%;
            min-height: 0;
          }

          .spotlight-main {
            flex: 2;
            min-width: 0;
            height: 100%;
            display: flex;
            flex-direction: column;
          }

          .spotlight-sidebar {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 12px;
            overflow-y: auto;
            min-height: 0;
          }
          
          /* This ensures each sidebar video takes appropriate height */
          .spotlight-sidebar > div {
            flex: 0 0 auto;
          }
          
          /* For exactly 3 sidebar cameras, distribute height evenly */
          .spotlight-sidebar.has-3-cameras > div {
            flex: 1;
            min-height: 0;
          }

          .grid-layout {
            display: grid;
            grid-template-columns: ${allCameras.length === 1 ? "1fr" : "repeat(2, 1fr)"};
            gap: 15px;
            height: 100%;
            overflow: auto;
            padding: 2px;
          }

          @media (max-width: 1400px) {
            .side-column {
              flex: 0 0 ${PANEL_WIDTH * 0.95}px;
              width: ${PANEL_WIDTH * 0.95}px;
            }
          }

          @media (max-width: 768px) {
            .main-layout {
              flex-direction: column;
            }
            .side-column {
              flex: 0 0 auto;
              width: 100%;
              max-height: 35vh;
            }
            .spotlight-layout {
              flex-direction: column;
            }
            .spotlight-sidebar {
              flex-direction: row;
              overflow-x: auto;
            }
            .grid-layout {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="main-container">
        <Header title="⚡ هوش مصنوعی نیکان" subtitle="سیستم تشخیص چهره هوشمند" showReportsButton={true} showThemeToggle={true} showCreatePersonButton={true} showAttendanceButton={true} showAreasButton={true} />

        <div className="main-layout">
          {/* Right Column - Guests */}
          <div className="side-column">
            <PersonPanel
              title="مهمان/ناشناس"
              subtitle="افراد ناشناس شناسایی شده"
              persons={guests}
              isLoading={personsLoading && guests.length === 0}
              error={personsError}
              onRefresh={refreshPersons}
              onPersonClick={handlePersonClick}
              emptyMessage="هنوز مهمانی شناسایی نشده"
              maxVisibleCards={4}
              height="100%"
              scale={PANEL_SCALE}
            />
          </div>

          {/* Center Column - Video with Spotlight Feature */}
          <div className="video-column">
            {spotlightCamera && otherCameras.length > 0 ? (
              // SPOTLIGHT MODE: Big main camera + smaller side cameras
              <div className="spotlight-layout">
                <div className="spotlight-main">
                  <VideoPlayer cameraId={spotlightCamera.id} title={`${spotlightCamera.name} - ${spotlightCamera.location}`} isSpotlight={true} onClick={() => handleCameraClick(spotlightCamera.id)} />
                </div>
                <div className={`spotlight-sidebar ${otherCameras.length === 3 ? "has-3-cameras" : ""}`}>
                  {otherCameras.map((camera) => (
                    <VideoPlayer key={camera.id} cameraId={camera.id} title={`${camera.name}`} compact={true} onClick={() => handleCameraClick(camera.id)} />
                  ))}
                </div>
              </div>
            ) : (
              // GRID MODE: All cameras in grid
              <div className="grid-layout">
                {allCameras.map((camera) => (
                  <VideoPlayer key={camera.id} cameraId={camera.id} title={`${camera.name} - ${camera.location}`} compact={allCameras.length > 2} isSpotlight={spotlightCameraId === camera.id} onClick={() => handleCameraClick(camera.id)} />
                ))}
              </div>
            )}
          </div>

          {/* Left Column - Employees */}
          <div className="side-column">
            <PersonPanel
              title="کارکنان"
              subtitle="افراد شناخته شده"
              persons={employees}
              isLoading={personsLoading && employees.length === 0}
              error={personsError}
              onRefresh={refreshPersons}
              onPersonClick={handlePersonClick}
              emptyMessage="هنوز همکاری شناسایی نشده"
              maxVisibleCards={4}
              height="100%"
              scale={PANEL_SCALE}
              imageWidth={180}
            />
          </div>
        </div>

        <Footer fastApiUrl={"http://127.0.0.1:9000"} wsUrl={"ws://127.0.0.1:9000/ws/video"} totalPersons={guests.length + employees.length} />
      </div>

      {/* Status Bar */}
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: theme === "dark" ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.9)",
          padding: "6px 12px",
          borderRadius: "20px",
          fontSize: "11px",
          zIndex: 1000,
          display: "flex",
          gap: "12px",
        }}
      >
        <span>📹 {allCameras.length} دوربین فعال</span>
        {spotlightCameraId && (
          <span
            style={{
              color: "#3b82f6",
              cursor: "pointer",
            }}
            onClick={() => setSpotlightCameraId(null)}
          >
            ✕ خروج از حالت بزرگنمایی
          </span>
        )}
      </div>
    </div>
  );
}
