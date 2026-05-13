// src/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "vazir-font/dist/font-face.css";
import PersonPanel from "./components/panels/PersonPanel";
import VideoPlayer from "./components/video/VideoPlayer";
import Layout from "./components/layout/Layout";
import { useRealtimePersons } from "./components/hooks/useRealtimePersons";

export default function Home() {
  const router = useRouter();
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

  const allCameras = [
    { id: "0", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "1", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "2", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "3", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "4", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "5", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "6", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "8", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "9", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "10", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "11", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "12", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "13", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "14", name: "دوربین اصلی", location: "ورودی اصلی" },
    { id: "15", name: "دوربین اصلی", location: "ورودی اصلی" },
  ];

  // Set first camera as default spotlight when multiple cameras exist
  useEffect(() => {
    if (allCameras.length > 1 && !spotlightCameraId) {
      setSpotlightCameraId(allCameras[0].id);
    }
  }, [allCameras.length]);

  const spotlightCamera = spotlightCameraId ? allCameras.find((c) => c.id === spotlightCameraId) : null;
  const otherCameras = spotlightCameraId ? allCameras.filter((c) => c.id !== spotlightCameraId) : [];

  const handleCameraClick = (cameraId: string) => {
    if (spotlightCameraId === cameraId) {
      // Don't close spotlight, just keep it
      return;
    } else {
      setSpotlightCameraId(cameraId);
    }
  };

  // Determine if we should use spotlight layout (always true for multiple cameras)
  const useSpotlightLayout = allCameras.length > 1;

  return (
    <Layout title="⚡ هوش مصنوعی نیکان" subtitle="سیستم تشخیص چهره هوشمند" showHeader={true} showFooter={true}>
      <div
        style={{
          display: "flex",
          gap: "15px",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          width: "100%",
          alignItems: "stretch",
          height: "100%", // Take full height of Layout
        }}
      >
        {/* Right Column - Guests */}
        <div
          style={{
            flex: `0 0 ${PANEL_WIDTH}px`,
            width: `${PANEL_WIDTH}px`,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            height: "100%",
            overflow: "hidden",
          }}
        >
          <PersonPanel
            title="مهمان/ناشناس"
            subtitle="افراد ناشناس شناسایی شده"
            persons={guests}
            isLoading={personsLoading && guests.length === 0}
            error={personsError}
            onRefresh={refreshPersons}
            onPersonClick={handlePersonClick}
            emptyMessage="هنوز مهمانی شناسایی نشده"
            maxVisibleCards={100} // No limit - show all with scroll
            height="100%"
            scale={PANEL_SCALE}
          />
        </div>

        {/* Center Column - Video */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {useSpotlightLayout && spotlightCamera ? (
            <div style={{ display: "flex", gap: "15px", height: "100%", minHeight: 0 }}>
              {/* Main large video */}
              <div style={{ flex: 3, minWidth: 0, height: "100%", display: "flex", flexDirection: "column" }}>
                <VideoPlayer cameraId={spotlightCamera.id} title={`${spotlightCamera.name} - ${spotlightCamera.location}`} isSpotlight={true} onClick={() => handleCameraClick(spotlightCamera.id)} />
              </div>

              {/* Side smaller videos - SCROLLABLE */}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  overflowY: "auto", // THIS IS KEY - only side videos scroll
                  overflowX: "hidden",
                  minHeight: 0,
                  maxHeight: "100%",
                }}
              >
                {otherCameras.map((camera) => (
                  <div key={camera.id} style={{ flexShrink: 0 }}>
                    <VideoPlayer cameraId={camera.id} title={`${camera.name}`} compact={true} onClick={() => handleCameraClick(camera.id)} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Single video - full width between panels
            <div style={{ height: "100%", width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {allCameras.map((camera) => (
                <div key={camera.id} style={{ width: "100%", height: "100%" }}>
                  <VideoPlayer cameraId={camera.id} title={`${camera.name} - ${camera.location}`} isSpotlight={true} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Left Column - Employees */}
        <div
          style={{
            flex: `0 0 ${PANEL_WIDTH}px`,
            width: `${PANEL_WIDTH}px`,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            height: "100%",
            overflow: "hidden",
          }}
        >
          <PersonPanel
            title="کارکنان"
            subtitle="افراد شناخته شده"
            persons={employees}
            isLoading={personsLoading && employees.length === 0}
            error={personsError}
            onRefresh={refreshPersons}
            onPersonClick={handlePersonClick}
            emptyMessage="هنوز همکاری شناسایی نشده"
            maxVisibleCards={100} // No limit - show all with scroll
            height="100%"
            scale={PANEL_SCALE}
            imageWidth={180}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: "rgba(0,0,0,0.7)",
          padding: "6px 12px",
          borderRadius: "20px",
          fontSize: "11px",
          zIndex: 1000,
          display: "flex",
          gap: "12px",
          color: "white",
        }}
      >
        <span>📹 {allCameras.length} دوربین فعال</span>
        {useSpotlightLayout && spotlightCamera && (
          <span
            style={{
              color: "#3b82f6",
              cursor: "pointer",
            }}
            onClick={() => {
              // Cycle through cameras
              const currentIndex = allCameras.findIndex((c) => c.id === spotlightCameraId);
              const nextIndex = (currentIndex + 1) % allCameras.length;
              setSpotlightCameraId(allCameras[nextIndex].id);
            }}
          >
            ↻ تغییر دوربین اصلی
          </span>
        )}
      </div>
    </Layout>
  );
}
