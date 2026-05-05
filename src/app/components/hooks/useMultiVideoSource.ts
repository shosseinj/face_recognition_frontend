// // src/app/components/hooks/useMultiVideoSource.ts
// import { useState, useEffect, useRef, useCallback } from "react";

// export function useMultiVideoSource(cameraId: string) {
//   const [isConnected, setIsConnected] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [fps, setFps] = useState(0);
//   const [frameCount, setFrameCount] = useState(0);

//   const wsRef = useRef<WebSocket | null>(null);
//   const frameCountRef = useRef(0);
//   const lastTimeRef = useRef(performance.now());

//   const connect = useCallback(() => {
//     if (wsRef.current?.readyState === WebSocket.OPEN) {
//       return;
//     }

//     setIsLoading(true);
//     setError(null);

//     // Connect to camera-specific WebSocket
//     const wsUrl = `ws://127.0.0.1:9000/ws/${cameraId}`;
//     const ws = new WebSocket(wsUrl);
//     ws.binaryType = "blob";

//     ws.onopen = () => {
//       console.log(`✅ Connected to camera ${cameraId}`);
//       setIsConnected(true);
//       setIsLoading(false);
//       frameCountRef.current = 0;
//       lastTimeRef.current = performance.now();
//     };

//     ws.onmessage = (event) => {
//       // Handle binary video frames
//       if (event.data instanceof Blob) {
//         frameCountRef.current++;
//         setFrameCount((prev) => prev + 1);

//         // Calculate FPS
//         const now = performance.now();
//         const delta = (now - lastTimeRef.current) / 1000;
//         if (delta >= 1) {
//           setFps(Math.round(frameCountRef.current / delta));
//           frameCountRef.current = 0;
//           lastTimeRef.current = now;
//         }

//         // Dispatch event for video frame
//         window.dispatchEvent(
//           new CustomEvent(`video-frame-${cameraId}`, {
//             detail: event.data,
//           }),
//         );
//       }
//       // Handle JSON metadata
//       else if (typeof event.data === "string") {
//         try {
//           const data = JSON.parse(event.data);
//           console.log(`Camera ${cameraId} metadata:`, data);
//         } catch (e) {
//           // Ignore non-JSON
//         }
//       }
//     };

//     ws.onerror = (err) => {
//       console.error(`WebSocket error for camera ${cameraId}:`, err);
//       setError("خطا در اتصال");
//       setIsConnected(false);
//       setIsLoading(false);
//     };

//     ws.onclose = () => {
//       console.log(`Disconnected from camera ${cameraId}`);
//       setIsConnected(false);
//       // Auto-reconnect after 3 seconds
//       setTimeout(() => {
//         if (wsRef.current === ws) {
//           connect();
//         }
//       }, 3000);
//     };

//     wsRef.current = ws;
//   }, [cameraId]);

//   const disconnect = useCallback(() => {
//     if (wsRef.current) {
//       wsRef.current.close();
//       wsRef.current = null;
//     }
//     setIsConnected(false);
//   }, []);

//   useEffect(() => {
//     connect();
//     return () => disconnect();
//   }, [connect, disconnect]);

//   return {
//     isConnected,
//     isLoading,
//     error,
//     fps,
//     frameCount,
//     reconnect: connect,
//   };
// }
// src/app/components/hooks/useMultiVideoSource.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { URLs } from "../../config/urls";

export function useMultiVideoSource(cameraId: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [frameCount, setFrameCount] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setIsLoading(true);
    setError(null);

    // Use the centralized URL
    const wsUrl = URLs.websocket.camera(cameraId);
    const ws = new WebSocket(wsUrl);
    ws.binaryType = "blob";

    ws.onopen = () => {
      console.log(`✅ Connected to camera ${cameraId}`);
      setIsConnected(true);
      setIsLoading(false);
      frameCountRef.current = 0;
      lastTimeRef.current = performance.now();
    };

    ws.onmessage = (event) => {
      if (event.data instanceof Blob) {
        frameCountRef.current++;
        setFrameCount((prev) => prev + 1);

        const now = performance.now();
        const delta = (now - lastTimeRef.current) / 1000;
        if (delta >= 1) {
          setFps(Math.round(frameCountRef.current / delta));
          frameCountRef.current = 0;
          lastTimeRef.current = now;
        }

        window.dispatchEvent(
          new CustomEvent(`video-frame-${cameraId}`, {
            detail: event.data,
          }),
        );
      } else if (typeof event.data === "string") {
        try {
          const data = JSON.parse(event.data);
          console.log(`Camera ${cameraId} metadata:`, data);
        } catch (e) {
          // Ignore non-JSON
        }
      }
    };

    ws.onerror = (err) => {
      console.error(`WebSocket error for camera ${cameraId}:`, err);
      setError("خطا در اتصال");
      setIsConnected(false);
      setIsLoading(false);
    };

    ws.onclose = () => {
      console.log(`Disconnected from camera ${cameraId}`);
      setIsConnected(false);
      setTimeout(() => {
        if (wsRef.current === ws) {
          connect();
        }
      }, 3000);
    };

    wsRef.current = ws;
  }, [cameraId]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    isConnected,
    isLoading,
    error,
    fps,
    frameCount,
    reconnect: connect,
  };
}
