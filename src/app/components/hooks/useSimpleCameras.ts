// src/app/components/hooks/useSimpleCameras.ts
import { useState, useCallback, useMemo } from "react";
import { useMultiVideoSource } from "./useMultiVideoSource";

export interface SimpleCamera {
  id: string;
  name: string;
  isActive: boolean;
}

export function useSimpleCameras(cameraIds: string[]) {
  const [activeCameraIds, setActiveCameraIds] = useState<string[]>(cameraIds);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  // Get streams for all cameras
  const streams: Record<string, ReturnType<typeof useMultiVideoSource>> = {};
  cameraIds.forEach((id) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    streams[id] = useMultiVideoSource(id);
  });

  const cameras = useMemo(
    () =>
      activeCameraIds.map((id) => ({
        id,
        name: `دوربین ${parseInt(id) + 1}`,
        isActive: true,
        stream: streams[id],
      })),
    [activeCameraIds, streams],
  );

  const activeCount = activeCameraIds.length;

  const toggleCamera = useCallback((cameraId: string) => {
    setActiveCameraIds((prev) => (prev.includes(cameraId) ? prev.filter((id) => id !== cameraId) : [...prev, cameraId]));
  }, []);

  const setSpotlight = useCallback((cameraId: string | null) => {
    setSpotlightId(cameraId);
  }, []);

  return {
    cameras,
    activeCount,
    spotlightId,
    toggleCamera,
    setSpotlight,
  };
}
