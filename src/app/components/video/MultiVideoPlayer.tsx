// // src/app/components/video/MultiVideoPlayer.tsx
// import { useEffect, useRef, useState } from "react";
// import LoadingSpinner from "../ui/LoadingSpinner";
// import { useTheme } from "../../providers/ThemeProvider";
// import VideoContextMenu from "./VideoContextMenu";
// import { CameraStream } from "../hooks/useWebSocket";

// type MultiVideoPlayerProps = {
//   isPlaying: boolean;
//   onTogglePlay: () => void;
//   connectionStatus: string;
//   streamStatus: string;
//   error?: string;
//   onRetry?: () => void;
//   onStartStream?: () => void;
//   onStopStream?: () => void;
//   isLoading?: boolean;
//   cameras: CameraStream[];
//   activeCameraId: string | null;
//   viewMode: "all" | "single";
//   onFocusCamera: (cameraId: string | null) => void;
//   onViewAllCameras: () => void;
// };

// const MultiVideoPlayer: React.FC<MultiVideoPlayerProps> = ({
//   isPlaying,
//   onTogglePlay,
//   connectionStatus,
//   streamStatus,
//   error,
//   onRetry,
//   onStartStream,
//   onStopStream,
//   isLoading = false,
//   cameras,
//   activeCameraId,
//   viewMode,
//   onFocusCamera,
//   onViewAllCameras,
// }) => {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const videoAreaRef = useRef<HTMLDivElement>(null);

//   const [cameraFrames, setCameraFrames] = useState<Map<string, string>>(new Map());
//   const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
//   const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
//   const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
//   const [showControls, setShowControls] = useState<boolean>(true);
//   const [hoveredCamera, setHoveredCamera] = useState<string | null>(null);

//   const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//   const { theme } = useTheme();

//   // Handle video frames
//   useEffect(() => {
//     const handleNewFrame = (event: CustomEvent) => {
//       const { url, cameraId } = event.detail;

//       setCameraFrames((prev) => {
//         const newMap = new Map(prev);
//         // Clean up old URL
//         if (newMap.has(cameraId)) {
//           URL.revokeObjectURL(newMap.get(cameraId)!);
//         }
//         newMap.set(cameraId, url);
//         return newMap;
//       });

//       setImageErrors((prev) => {
//         const newSet = new Set(prev);
//         newSet.delete(cameraId);
//         return newSet;
//       });
//     };

//     window.addEventListener("newVideoFrame", handleNewFrame as EventListener);

//     return () => {
//       window.removeEventListener("newVideoFrame", handleNewFrame as EventListener);
//       // Clean up all URLs
//       cameraFrames.forEach((url) => URL.revokeObjectURL(url));
//     };
//   }, []);

//   // Fullscreen handling
//   const toggleFullscreen = () => {
//     if (!containerRef.current) return;

//     if (!document.fullscreenElement) {
//       containerRef.current
//         .requestFullscreen()
//         .then(() => setIsFullscreen(true))
//         .catch((err) => console.error("Error attempting to enable fullscreen:", err));
//     } else {
//       document
//         .exitFullscreen()
//         .then(() => setIsFullscreen(false))
//         .catch((err) => console.error("Error attempting to exit fullscreen:", err));
//     }
//   };

//   useEffect(() => {
//     const handleFullscreenChange = () => {
//       setIsFullscreen(!!document.fullscreenElement);
//     };

//     document.addEventListener("fullscreenchange", handleFullscreenChange);
//     return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
//   }, []);

//   // Auto-hide controls
//   const resetControlsTimeout = () => {
//     setShowControls(true);
//     if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
//     controlsTimeoutRef.current = setTimeout(() => {
//       setShowControls(false);
//     }, 3000);
//   };

//   const handleMouseMove = () => resetControlsTimeout();
//   const handleMouseLeave = () => setShowControls(true);

//   // Context menu
//   const handleContextMenu = (e: React.MouseEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setContextMenu({ x: e.clientX, y: e.clientY });
//   };

//   const closeContextMenu = () => setContextMenu(null);

//   useEffect(() => {
//     const handleClickOutside = () => closeContextMenu();
//     document.addEventListener("click", handleClickOutside);
//     return () => document.removeEventListener("click", handleClickOutside);
//   }, []);

//   // Calculate grid layout based on number of cameras
//   const getGridLayout = () => {
//     if (viewMode === "single" && activeCameraId) {
//       return {
//         gridTemplateColumns: "1fr",
//         gridTemplateRows: "1fr",
//       };
//     }

//     const count = cameras.length;
//     if (count === 0) return { gridTemplateColumns: "1fr", gridTemplateRows: "1fr" };
//     if (count === 1) return { gridTemplateColumns: "1fr", gridTemplateRows: "1fr" };
//     if (count === 2) return { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr" };
//     if (count <= 4) return { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" };
//     if (count <= 6) return { gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr" };
//     if (count <= 9) return { gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr 1fr" };
//     if (count <= 12) return { gridTemplateColumns: "1fr 1fr 1fr 1fr", gridTemplateRows: "1fr 1fr 1fr" };

//     // For more than 12, calculate dynamically
//     const cols = Math.ceil(Math.sqrt(count));
//     const rows = Math.ceil(count / cols);
//     return {
//       gridTemplateColumns: `repeat(${cols}, 1fr)`,
//       gridTemplateRows: `repeat(${rows}, 1fr)`,
//     };
//   };

//   const glassStyle = {
//     background: theme === "dark" ? "#000" : "#fff",
//     backdropFilter: "blur(12px)",
//     border: "1px solid rgba(255, 255, 255, 0.1)",
//     boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
//   };

//   const getStatusColor = () => {
//     if (connectionStatus.includes("متصل")) return "#00ff88";
//     if (connectionStatus.includes("در حال اتصال")) return "#ffaa00";
//     if (connectionStatus.includes("آماده‌سازی")) return "#00d4ff";
//     return "#ff4444";
//   };

//   const placeholderImage =
//     theme === "dark"
//       ? "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAyNCIgaGVpZ2h0PSI1NzYiIHZpZXdCb3g9IjAgMCAxMDI0IDU3NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMjQiIGhlaWdodD0iNTc2IiBmaWxsPSIjMTExODI3Ii8+CjxwYXRoIGQ9Ik01MTIgMjg4QzQwMSAyODggMzEyIDM3NyAzMTIgNDg4UzQwMSA2ODggNTEyIDY4OFM3MTIgNTk5IDcxMiA0ODhTNjIzIDI4OCA1MTIgMjg4Wk01MTIgNTQ0QzQzMiA1NDQgMzY4IDQ4MCAzNjggNDAwUzQzMiAyNTYgNTEyIDI1NlM2NTYgMzIwIDY1NiA0MDBTNTkyIDU0NCA1MTIgNTQ0WiIgZmlsbD0iIzI4M2I1ZiIvPgo8cmVjdCB4PSIyNTYiIHk9IjE5MiIgd2lkdGg9IjUxMiIgaGVpZ2h0PSI2NCIgZmlsbD0iIzI4M2I1ZiIvPgo8L3N2Zz4K"
//       : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAyNCIgaGVpZ2h0PSI1NzYiIHZpZXdCb3g9IjAgMCAxMDI0IDU3NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMjQiIGhlaWdodD0iNTc2IiBmaWxsPSIjZjFmNWY5Ii8+CjxwYXRoIGQ9Ik01MTIgMjg4QzQwMSAyODggMzEyIDM3NyAzMTIgNDg4UzQwMSA2ODggNTEyIDY4OFM3MTIgNTk5IDcxMiA0ODhTNjIzIDI4OCA1MTIgMjg4Wk01MTIgNTQ0QzQzMiA1NDQgMzY4IDQ4MCAzNjggNDAwUzQzMiAyNTYgNTEyIDI1NlM2NTYgMzIwIDY1NiA0MDBTNTkyIDU0NCA1MTIgNTQ0WiIgZmlsbD0iI2UyZTdmMCIvPgo8cmVjdCB4PSIyNTYiIHk9IjE5MiIgd2lkdGg9IjUxMiIgaGVpZ2h0PSI2NCIgZmlsbD0iI2UyZTdmMCIvPgo8L3N2Zz4K";

//   const gridLayout = getGridLayout();
//   const visibleCameras = viewMode === "single" && activeCameraId ? cameras.filter((cam) => cam.cameraId === activeCameraId) : cameras;

//   return (
//     <div
//       ref={containerRef}
//       style={{
//         ...glassStyle,
//         borderRadius: "20px",
//         overflow: "hidden",
//         position: "relative",
//         height: "100%",
//         width: "100%",
//         display: "flex",
//         flexDirection: "column",
//         maxWidth: "1280px",
//         margin: "0 auto",
//       }}
//       onMouseMove={handleMouseMove}
//       onMouseLeave={handleMouseLeave}
//     >
//       {/* Context Menu */}
//       {contextMenu && (
//         <VideoContextMenu
//           x={contextMenu.x}
//           y={contextMenu.y}
//           isPlaying={isPlaying}
//           isFullscreen={isFullscreen}
//           cameras={cameras}
//           activeCameraId={activeCameraId}
//           viewMode={viewMode}
//           onTogglePlay={onTogglePlay}
//           onToggleFullscreen={toggleFullscreen}
//           onStartStream={onStartStream}
//           onStopStream={onStopStream}
//           onFocusCamera={onFocusCamera}
//           onViewAllCameras={onViewAllCameras}
//           onClose={closeContextMenu}
//         />
//       )}

//       {/* Video Grid */}
//       <div
//         ref={videoAreaRef}
//         style={{
//           position: "relative",
//           width: "100%",
//           paddingTop: "56.25%",
//           background: "linear-gradient(45deg, #000000, #111827)",
//           overflow: "hidden",
//         }}
//         onContextMenu={handleContextMenu}
//       >
//         {/* Grid Overlay */}
//         <div
//           style={{
//             position: "absolute",
//             top: 0,
//             left: 0,
//             right: 0,
//             bottom: 0,
//             backgroundImage: `linear-gradient(rgba(0, 100, 255, 0.1) 1px, transparent 1px),
//                            linear-gradient(90deg, rgba(0, 100, 255, 0.1) 1px, transparent 1px)`,
//             backgroundSize: "40px 40px",
//             pointerEvents: "none",
//             zIndex: 1,
//           }}
//         />

//         {/* Loading Overlay */}
//         {isLoading && (
//           <div
//             style={{
//               position: "absolute",
//               top: 0,
//               left: 0,
//               right: 0,
//               bottom: 0,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               zIndex: 10,
//               background: "rgba(0, 0, 0, 0.8)",
//               backdropFilter: "blur(8px)",
//             }}
//           >
//             <div style={{ textAlign: "center" }}>
//               <LoadingSpinner size="large" />
//               <p style={{ color: "#00d4ff", marginTop: "20px", fontSize: "1.1rem" }}>در حال اتصال به سرور تشخیص چهره...</p>
//             </div>
//           </div>
//         )}

//         {/* Camera Grid */}
//         {!isLoading && (
//           <div
//             style={{
//               position: "absolute",
//               top: 0,
//               left: 0,
//               right: 0,
//               bottom: 0,
//               display: "grid",
//               ...gridLayout,
//               gap: viewMode === "all" ? "4px" : "0",
//               padding: viewMode === "all" ? "4px" : "0",
//               zIndex: 2,
//             }}
//           >
//             {visibleCameras.map((camera) => (
//               <div
//                 key={camera.cameraId}
//                 style={{
//                   position: "relative",
//                   background: "#000",
//                   overflow: "hidden",
//                   cursor: "pointer",
//                   border: hoveredCamera === camera.cameraId ? "2px solid #00d4ff" : "none",
//                   transition: "border 0.2s ease",
//                 }}
//                 onMouseEnter={() => setHoveredCamera(camera.cameraId)}
//                 onMouseLeave={() => setHoveredCamera(null)}
//                 onClick={() => {
//                   if (viewMode === "all") {
//                     onFocusCamera(camera.cameraId);
//                   }
//                 }}
//               >
//                 <img
//                   src={cameraFrames.get(camera.cameraId) || placeholderImage}
//                   alt={camera.cameraName}
//                   style={{
//                     width: "100%",
//                     height: "100%",
//                     objectFit: "contain",
//                     opacity: imageErrors.has(camera.cameraId) ? 0.3 : 1,
//                   }}
//                   onError={() => {
//                     setImageErrors((prev) => new Set(prev).add(camera.cameraId));
//                   }}
//                 />

//                 {/* Camera Label */}
//                 <div
//                   style={{
//                     position: "absolute",
//                     bottom: "8px",
//                     left: "8px",
//                     background: "rgba(0, 0, 0, 0.7)",
//                     color: "#00d4ff",
//                     padding: "4px 8px",
//                     borderRadius: "4px",
//                     fontSize: "0.8rem",
//                     backdropFilter: "blur(4px)",
//                     border: "1px solid rgba(0, 212, 255, 0.3)",
//                     zIndex: 3,
//                   }}
//                 >
//                   {camera.cameraName}
//                 </div>

//                 {/* FPS Indicator */}
//                 {camera.fps > 0 && (
//                   <div
//                     style={{
//                       position: "absolute",
//                       bottom: "8px",
//                       right: "8px",
//                       background: "rgba(0, 0, 0, 0.7)",
//                       color: "#94a3b8",
//                       padding: "4px 8px",
//                       borderRadius: "4px",
//                       fontSize: "0.75rem",
//                       backdropFilter: "blur(4px)",
//                       border: "1px solid rgba(255, 255, 255, 0.1)",
//                       zIndex: 3,
//                     }}
//                   >
//                     {camera.fps} FPS
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         )}

//         {/* Connection Status */}
//         {connectionStatus && viewMode === "all" && (
//           <div
//             style={{
//               position: "absolute",
//               top: "15px",
//               left: "15px",
//               background: "rgba(0, 0, 0, 0.7)",
//               color: "white",
//               padding: "8px 16px",
//               borderRadius: "12px",
//               fontSize: "0.9rem",
//               backdropFilter: "blur(4px)",
//               border: "1px solid rgba(255, 255, 255, 0.1)",
//               zIndex: 3,
//               display: "flex",
//               alignItems: "center",
//               gap: "10px",
//             }}
//           >
//             <div
//               style={{
//                 width: "10px",
//                 height: "10px",
//                 borderRadius: "50%",
//                 background: getStatusColor(),
//                 animation: "pulse 2s infinite",
//               }}
//             />
//             <div>
//               <div style={{ fontWeight: "600", color: getStatusColor() }}>{connectionStatus}</div>
//               <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "2px" }}>{cameras.length} دوربین فعال</div>
//             </div>
//           </div>
//         )}

//         {/* Fullscreen indicator */}
//         {isFullscreen && (
//           <div
//             style={{
//               position: "absolute",
//               top: "15px",
//               right: "15px",
//               background: "rgba(139, 92, 246, 0.7)",
//               color: "white",
//               padding: "4px 12px",
//               borderRadius: "20px",
//               fontSize: "0.8rem",
//               backdropFilter: "blur(4px)",
//               border: "1px solid rgba(255, 255, 255, 0.2)",
//               zIndex: 3,
//               display: "flex",
//               alignItems: "center",
//               gap: "6px",
//             }}
//           >
//             <span>⤢</span>
//             <span>حالت تمام صفحه</span>
//           </div>
//         )}

//         {/* View mode indicator */}
//         {viewMode === "single" && activeCameraId && (
//           <div
//             style={{
//               position: "absolute",
//               top: "15px",
//               right: "15px",
//               background: "rgba(0, 212, 255, 0.7)",
//               color: "white",
//               padding: "4px 12px",
//               borderRadius: "20px",
//               fontSize: "0.8rem",
//               backdropFilter: "blur(4px)",
//               border: "1px solid rgba(255, 255, 255, 0.2)",
//               zIndex: 3,
//               display: "flex",
//               alignItems: "center",
//               gap: "6px",
//               cursor: "pointer",
//             }}
//             onClick={onViewAllCameras}
//             title="نمایش همه دوربین‌ها"
//           >
//             <span>🔍</span>
//             <span>حالت تکی - کلیک برای نمایش همه</span>
//           </div>
//         )}
//       </div>

//       {/* Bottom Controls Bar */}
//       <div
//         style={{
//           background: "linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 100%)",
//           backdropFilter: "blur(10px)",
//           padding: "8px 16px",
//           borderTop: "1px solid rgba(255, 255, 255, 0.1)",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           minHeight: "56px",
//           transition: "opacity 0.3s ease",
//           opacity: showControls ? 1 : 0.3,
//         }}
//         onMouseEnter={() => setShowControls(true)}
//         onMouseLeave={resetControlsTimeout}
//       >
//         {/* Left side - Status */}
//         <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
//           <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//             <div
//               style={{
//                 width: "10px",
//                 height: "10px",
//                 borderRadius: "50%",
//                 background: isPlaying ? "#ef4444" : "#6b7280",
//                 animation: isPlaying ? "pulse 1s infinite" : "none",
//                 boxShadow: isPlaying ? "0 0 10px #ef4444" : "none",
//               }}
//             />
//             <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: "600" }}>{isPlaying ? "Live" : "Paused"}</span>
//           </div>

//           {/* Camera count */}
//           <div style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{cameras.length} دوربین فعال</div>
//         </div>

//         {/* Center - Play/Pause */}
//         <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
//           <button
//             onClick={onTogglePlay}
//             style={{
//               background: "rgba(255, 255, 255, 0.15)",
//               border: "none",
//               borderRadius: "50%",
//               width: "40px",
//               height: "40px",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               cursor: "pointer",
//               color: "#fff",
//               fontSize: "1.2rem",
//               transition: "all 0.2s ease",
//               boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
//             }}
//             onMouseEnter={(e) => {
//               e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)";
//               e.currentTarget.style.transform = "scale(1.1)";
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
//               e.currentTarget.style.transform = "scale(1)";
//             }}
//             title={isPlaying ? "توقف" : "شروع"}
//           >
//             {isPlaying ? "⏸️" : "▶️"}
//           </button>

//           <span style={{ color: getStatusColor(), fontSize: "0.85rem", fontWeight: "500" }}>{connectionStatus}</span>
//         </div>

//         {/* Right side - Fullscreen */}
//         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//           <button
//             onClick={toggleFullscreen}
//             style={{
//               background: "rgba(255, 255, 255, 0.15)",
//               border: "none",
//               borderRadius: "8px",
//               padding: "8px 16px",
//               display: "flex",
//               alignItems: "center",
//               gap: "8px",
//               cursor: "pointer",
//               color: "#fff",
//               fontSize: "0.9rem",
//               transition: "all 0.2s ease",
//               boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
//             }}
//             onMouseEnter={(e) => {
//               e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)";
//               e.currentTarget.style.transform = "translateY(-1px)";
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
//               e.currentTarget.style.transform = "translateY(0)";
//             }}
//             title={isFullscreen ? "خروج از تمام صفحه" : "تمام صفحه"}
//           >
//             <span style={{ fontSize: "1.1rem" }}>{isFullscreen ? "⤓" : "⤢"}</span>
//             <span>{isFullscreen ? "خروج" : "تمام صفحه"}</span>
//           </button>
//         </div>
//       </div>

//       <style>
//         {`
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
//         `}
//       </style>
//     </div>
//   );
// };

// export default MultiVideoPlayer;
