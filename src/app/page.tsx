// src/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "vazir-font/dist/font-face.css";
import PersonPanel from "./components/panels/PersonPanel";
import VideoPlayer from "./components/video/VideoPlayer";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { useRealtimePersons } from "./components/hooks/useRealtimePersons";
import { useVideoSource } from "./components/hooks/useVideoSource";
import { useTheme } from "./providers/ThemeProvider";
import { TEST_MODE } from "./config/testMode";

export default function Home() {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(true);
  const { theme } = useTheme();

  const { guests, employees, isLoading: personsLoading, error: personsError, refresh: refreshPersons, isConnected: wsConnected } = useRealtimePersons();

  const { isConnected, isLoading: wsLoading, error: wsError, fps, frameCount, streamStatus, connectionStatus, startStream, stopStream } = useVideoSource();

  useEffect(() => {
    console.log("WebSocket connected for persons:", wsConnected);
  }, [wsConnected]);

  const handleStartStream = async () => {
    setIsPlaying(true);
    await startStream();
  };

  const handleStopStream = async () => {
    setIsPlaying(false);
    await stopStream();
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      handleStopStream();
    } else {
      handleStartStream();
    }
  };

  const handlePersonClick = (personName: string, logId?: number) => {
    console.log("handlePersonClick called with:", { personName, logId });

    const params = new URLSearchParams();
    if (logId) {
      params.set("logId", logId.toString());
    }

    const queryString = params.toString();
    const url = `/person/${encodeURIComponent(personName)}${queryString ? `?${queryString}` : ""}`;

    router.push(url);
  };

  const handleRetry = () => {
    if (wsError) {
      handleStartStream();
    }
    refreshPersons();
  };

  const getConnectionStatus = () => {
    if (TEST_MODE) {
      return connectionStatus || "متصل (تست)";
    }
    if (wsLoading) return "در حال اتصال...";
    if (isConnected) return "متصل";
    if (wsError) return "خطای اتصال";
    if (!isPlaying) return "متوقف شده";
    if (streamStatus) return streamStatus;
    return "قطع اتصال";
  };

  // Improved light mode background with subtle pattern
  const getBackgroundStyle = () => {
    if (theme === "dark") {
      return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
    }
    return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
  };

  const textColor = theme === "dark" ? "#ffffff" : "#1e293b";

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
            flex: 0 0 280px;
            width: 280px;
            display: flex;
            flex-direction: column;
            min-height: 0;
            height: 100%;
            overflow: hidden;
          }

          .video-column {
            flex: 1;
            min-width: 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .video-container {
            width: 100%;
            max-width: 1280px;
            margin: 0 auto;
            height: 100%;
            display: flex;
            align-items: center;
            overflow: hidden;
          }

          .test-mode-badge {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${theme === "dark" ? "linear-gradient(135deg, #f59e0b, #d97706)" : "linear-gradient(135deg, #f97316, #ea580c)"};
            color: white;
            padding: 8px 16px;
            border-radius: 30px;
            font-size: 0.9rem;
            font-weight: 600;
            box-shadow: ${theme === "dark" ? "0 4px 15px rgba(245, 158, 11, 0.4)" : "0 4px 15px rgba(249, 115, 22, 0.3)"};
            z-index: 1000;
            direction: ltr;
            animation: pulse 2s infinite;
          }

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

          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          /* Improved scrollbar for light mode */
          ::-webkit-scrollbar {
            width: 6px;
          }
          ::-webkit-scrollbar-track {
            background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(59, 130, 246, 0.05)"};
            border-radius: 4px;
          }
          ::-webkit-scrollbar-thumb {
            background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
            border-radius: 4px;
          }

          /* Light mode specific improvements */
          ${
            theme === "light"
              ? `
            .glass-effect {
              background: rgba(255, 255, 255, 0.8);
              backdrop-filter: blur(12px);
              border: 1px solid rgba(59, 130, 246, 0.2);
              box-shadow: 0 8px 32px rgba(59, 130, 246, 0.1);
            }

            .hover-effect:hover {
              transform: translateY(-2px);
              box-shadow: 0 12px 40px rgba(59, 130, 246, 0.2);
            }
          `
              : `
            .glass-effect {
              background: rgba(16, 18, 27, 0.7);
              backdrop-filter: blur(12px);
              border: 1px solid rgba(255, 255, 255, 0.1);
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            }

            .hover-effect:hover {
              transform: translateY(-2px);
              box-shadow: 0 12px 40px rgba(0, 212, 255, 0.2);
            }
          `
          }
        `}
      </style>

      {TEST_MODE && <div className="test-mode-badge">🧪 حالت تست - داده‌های شبیه‌سازی شده</div>}

      <div className="main-container">
        <Header title="⚡ هوش مصنوعی نیکان" subtitle="سیستم تشخیص چهره هوشمند" showReportsButton={true} showThemeToggle={true} showCreatePersonButton={true} />

        <div className="main-layout">
          {/* Right Column - Guests */}
          <div className="side-column">
            <PersonPanel
              title="👥 مهمانان"
              subtitle="افراد ناشناس شناسایی شده"
              persons={guests}
              isLoading={personsLoading && guests.length === 0}
              error={personsError}
              onRefresh={refreshPersons}
              onPersonClick={handlePersonClick}
              emptyMessage="هنوز مهمانی شناسایی نشده"
              maxVisibleCards={4}
              height="100%"
            />
          </div>

          {/* Center Column - Video */}
          <div className="video-column">
            <div className="video-container">
              <VideoPlayer
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                connectionStatus={getConnectionStatus()}
                streamStatus={streamStatus}
                fps={fps}
                frameCount={frameCount}
                error={wsError}
                onRetry={handleRetry}
                onStartStream={handleStartStream}
                onStopStream={handleStopStream}
                isLoading={wsLoading}
              />
            </div>
          </div>

          {/* Left Column - Employees */}
          <div className="side-column">
            <PersonPanel
              title="👨‍💼 کارکنان"
              subtitle="افراد شناخته شده"
              persons={employees}
              isLoading={personsLoading && employees.length === 0}
              error={personsError}
              onRefresh={refreshPersons}
              onPersonClick={handlePersonClick}
              emptyMessage="هنوز همکاری شناسایی نشده"
              maxVisibleCards={4}
              height="100%"
            />
          </div>
        </div>

        <Footer fastApiUrl={TEST_MODE ? "127.0.0.1:8000 (تست)" : "http://192.168.10.9:9000"} wsUrl={TEST_MODE ? "ws://localhost:8000/ws/video (تست)" : "ws://192.168.10.9:9000/ws/video"} totalPersons={guests.length + employees.length} />
      </div>
    </div>
  );
}

// src/app/page.tsx
// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import "vazir-font/dist/font-face.css";
// import PersonPanel from "./components/panels/PersonPanel";
// import MultiVideoPlayer from "./components/video/MultiVideoPlayer";
// import Header from "./components/layout/Header";
// import Footer from "./components/layout/Footer";
// import { useRealtimePersons } from "./components/hooks/useRealtimePersons";
// import { useVideoSource } from "./components/hooks/useVideoSource";
// import { useTheme } from "./providers/ThemeProvider";
// import { TEST_MODE } from "./config/testMode";

// export default function Home() {
//   const router = useRouter();
//   const [isPlaying, setIsPlaying] = useState(true);
//   const { theme } = useTheme();

//   const { guests, employees, isLoading: personsLoading, error: personsError, refresh: refreshPersons, isConnected: wsConnected } = useRealtimePersons();

//   const { isConnected, isLoading: wsLoading, error: wsError, streamStatus, connectionStatus, cameras, activeCameraId, viewMode, setFocusCamera, setViewAllCameras, startStream, stopStream } = useVideoSource();

//   useEffect(() => {
//     console.log("WebSocket connected for persons:", wsConnected);
//     console.log("Cameras available:", cameras.length);
//   }, [wsConnected, cameras]);

//   const handleStartStream = async () => {
//     setIsPlaying(true);
//     await startStream();
//   };

//   const handleStopStream = async () => {
//     setIsPlaying(false);
//     await stopStream();
//   };

//   const handleTogglePlay = () => {
//     if (isPlaying) {
//       handleStopStream();
//     } else {
//       handleStartStream();
//     }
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

//   const getConnectionStatus = () => {
//     if (TEST_MODE) {
//       return connectionStatus || "متصل (تست)";
//     }
//     if (wsLoading) return "در حال اتصال...";
//     if (isConnected) return "متصل";
//     if (wsError) return "خطای اتصال";
//     if (!isPlaying) return "متوقف شده";
//     if (streamStatus) return streamStatus;
//     return "قطع اتصال";
//   };

//   const getBackgroundStyle = () => {
//     if (theme === "dark") {
//       return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
//     }
//     return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
//   };

//   const textColor = theme === "dark" ? "#ffffff" : "#1e293b";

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
//             flex: 0 0 280px;
//             width: 280px;
//             display: flex;
//             flex-direction: column;
//             min-height: 0;
//             height: 100%;
//             overflow: hidden;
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
//         `}
//       </style>

//       {TEST_MODE && <div className="test-mode-badge">🧪 حالت تست - داده‌های شبیه‌سازی شده</div>}

//       <div className="main-container">
//         <Header title="⚡ هوش مصنوعی نیکان" subtitle="سیستم تشخیص چهره هوشمند" showReportsButton={true} showThemeToggle={true} showCreatePersonButton={true} />

//         <div className="main-layout">
//           {/* Right Column - Guests */}
//           <div className="side-column">
//             <PersonPanel
//               title="👥 مهمانان"
//               subtitle="افراد ناشناس شناسایی شده"
//               persons={guests}
//               isLoading={personsLoading && guests.length === 0}
//               error={personsError}
//               onRefresh={refreshPersons}
//               onPersonClick={handlePersonClick}
//               emptyMessage="هنوز مهمانی شناسایی نشده"
//               maxVisibleCards={4}
//               height="100%"
//             />
//           </div>

//           {/* Center Column - Video */}
//           <div className="video-column">
//             <div className="video-container">
//               <MultiVideoPlayer
//                 isPlaying={isPlaying}
//                 onTogglePlay={handleTogglePlay}
//                 connectionStatus={getConnectionStatus()}
//                 streamStatus={streamStatus}
//                 error={wsError}
//                 onRetry={handleRetry}
//                 onStartStream={handleStartStream}
//                 onStopStream={handleStopStream}
//                 isLoading={wsLoading}
//                 cameras={cameras}
//                 activeCameraId={activeCameraId}
//                 viewMode={viewMode}
//                 onFocusCamera={setFocusCamera}
//                 onViewAllCameras={setViewAllCameras}
//               />
//             </div>
//           </div>

//           {/* Left Column - Employees */}
//           <div className="side-column">
//             <PersonPanel
//               title="👨‍💼 کارکنان"
//               subtitle="افراد شناخته شده"
//               persons={employees}
//               isLoading={personsLoading && employees.length === 0}
//               error={personsError}
//               onRefresh={refreshPersons}
//               onPersonClick={handlePersonClick}
//               emptyMessage="هنوز همکاری شناسایی نشده"
//               maxVisibleCards={4}
//               height="100%"
//             />
//           </div>
//         </div>

//         <Footer fastApiUrl={TEST_MODE ? "127.0.0.1:8000 (تست)" : "http://192.168.10.9:9000"} wsUrl={TEST_MODE ? "ws://localhost:8000/ws/video (تست)" : "ws://192.168.10.9:9000/ws/video"} totalPersons={guests.length + employees.length} />
//       </div>
//     </div>
//   );
// }
