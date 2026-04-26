// // src/app/components/hooks/useVideoSource.ts
// import { useState, useEffect, useCallback } from "react";
// import { TEST_MODE } from "../../config/testMode";
// import { mockDataService } from "../../services/mockDataService";
// import { useWebSocket } from "./useWebSocket";

// // Define a consistent interface for both real and mock modes
// interface VideoSourceReturn {
//   isConnected: boolean;
//   isLoading: boolean;
//   error: string;
//   fps: number;
//   frameCount: number;
//   streamStatus: string;
//   connectionStatus: string; // Make sure this is always present
//   connect: () => void;
//   disconnect: () => void;
//   startStream: () => Promise<void>;
//   stopStream: () => Promise<void>;
//   getStreamStatus: () => Promise<any>;
// }

// export const useVideoSource = (): VideoSourceReturn => {
//   const realWebSocket = useWebSocket();
//   const [mockState, setMockState] = useState({
//     isConnected: true,
//     isLoading: false,
//     error: "",
//     fps: 24,
//     frameCount: 15420,
//     streamStatus: "در حال پردازش فریم‌ها",
//     connectionStatus: "متصل - پایدار (تست)", // Always include connectionStatus
//   });

//   // Mock event listeners
//   useEffect(() => {
//     if (!TEST_MODE) return;

//     const handleStatusChange = (data: any) => {
//       setMockState((prev) => ({
//         ...prev,
//         connectionStatus: data.connectionStatus,
//         streamStatus: data.streamStatus,
//         error: data.error,
//         isConnected: !data.error,
//       }));
//     };

//     const handleStatsUpdate = (data: any) => {
//       setMockState((prev) => ({
//         ...prev,
//         fps: data.fps,
//         frameCount: data.frameCount,
//       }));
//     };

//     const handleNewFrame = (data: any) => {
//       // Dispatch the frame event for VideoPlayer to catch
//       window.dispatchEvent(new CustomEvent("newVideoFrame", { detail: data }));
//     };

//     mockDataService.on("statusChange", handleStatusChange);
//     mockDataService.on("statsUpdate", handleStatsUpdate);
//     mockDataService.on("newFrame", handleNewFrame);

//     return () => {
//       mockDataService.off("statusChange", handleStatusChange);
//       mockDataService.off("statsUpdate", handleStatsUpdate);
//       mockDataService.off("newFrame", handleNewFrame);
//     };
//   }, []);

//   const startStream = useCallback(async () => {
//     if (TEST_MODE) {
//       mockDataService.startStream();
//       setMockState((prev) => ({
//         ...prev,
//         isLoading: false,
//         error: "",
//         connectionStatus: "متصل - در حال استریم (تست)",
//       }));
//     } else {
//       await realWebSocket.startStream();
//     }
//   }, [realWebSocket]);

//   const stopStream = useCallback(async () => {
//     if (TEST_MODE) {
//       mockDataService.stopStream();
//       setMockState((prev) => ({
//         ...prev,
//         connectionStatus: "متوقف شده (تست)",
//       }));
//     } else {
//       await realWebSocket.stopStream();
//     }
//   }, [realWebSocket]);

//   const getStreamStatus = useCallback(async () => {
//     if (TEST_MODE) {
//       return mockDataService.getStatus();
//     } else {
//       return await realWebSocket.getStreamStatus();
//     }
//   }, [realWebSocket]);

//   const connect = useCallback(() => {
//     if (TEST_MODE) {
//       setMockState((prev) => ({
//         ...prev,
//         isConnected: true,
//         connectionStatus: "متصل (تست)",
//       }));
//     } else {
//       realWebSocket.connect();
//     }
//   }, [realWebSocket]);

//   const disconnect = useCallback(() => {
//     if (TEST_MODE) {
//       setMockState((prev) => ({
//         ...prev,
//         isConnected: false,
//         connectionStatus: "قطع اتصال (تست)",
//       }));
//     } else {
//       realWebSocket.disconnect();
//     }
//   }, [realWebSocket]);

//   // Return appropriate state based on test mode with consistent interface
//   if (TEST_MODE) {
//     return {
//       isConnected: mockState.isConnected,
//       isLoading: mockState.isLoading,
//       error: mockState.error,
//       fps: mockState.fps,
//       frameCount: mockState.frameCount,
//       streamStatus: mockState.streamStatus,
//       connectionStatus: mockState.connectionStatus, // Now always present
//       connect,
//       disconnect,
//       startStream,
//       stopStream,
//       getStreamStatus,
//     };
//   }

//   // For real mode, we need to ensure all properties exist
//   return {
//     isConnected: realWebSocket.isConnected,
//     isLoading: realWebSocket.isLoading,
//     error: realWebSocket.error || "",
//     fps: realWebSocket.fps,
//     frameCount: realWebSocket.frameCount,
//     streamStatus: realWebSocket.streamStatus || "",
//     connectionStatus: realWebSocket.connectionStatus || realWebSocket.streamStatus || (realWebSocket.isConnected ? "متصل" : realWebSocket.isLoading ? "در حال اتصال..." : "قطع اتصال"),
//     connect: realWebSocket.connect,
//     disconnect: realWebSocket.disconnect,
//     startStream: realWebSocket.startStream,
//     stopStream: realWebSocket.stopStream,
//     getStreamStatus: realWebSocket.getStreamStatus,
//   };
// };
// src/app/components/hooks/useVideoSource.ts
import { useState, useEffect, useCallback } from "react";
import { TEST_MODE } from "../../config/testMode";
import { mockDataService } from "../../services/mockDataService";
import { useWebSocket } from "./useWebSocket";

// Define a consistent interface for both real and mock modes
interface VideoSourceReturn {
  isConnected: boolean;
  isLoading: boolean;
  error: string;
  fps: number;
  frameCount: number;
  streamStatus: string;
  connectionStatus: string;
  connect: () => void;
  disconnect: () => void;
  startStream: () => Promise<void>;
  stopStream: () => Promise<void>;
  getStreamStatus: () => Promise<any>;
}

export const useVideoSource = (): VideoSourceReturn => {
  const realWebSocket = useWebSocket();
  const [mockState, setMockState] = useState({
    isConnected: true,
    isLoading: false,
    error: "",
    fps: 24,
    frameCount: 15420,
    streamStatus: "در حال پردازش فریم‌ها",
    connectionStatus: "متصل - پایدار (تست)",
  });

  // Mock event listeners
  useEffect(() => {
    if (!TEST_MODE) return;

    const handleStatusChange = (data: any) => {
      setMockState((prev) => ({
        ...prev,
        connectionStatus: data.connectionStatus,
        streamStatus: data.streamStatus,
        error: data.error,
        isConnected: !data.error,
      }));
    };

    const handleStatsUpdate = (data: any) => {
      setMockState((prev) => ({
        ...prev,
        fps: data.fps,
        frameCount: data.frameCount,
      }));
    };

    const handleNewFrame = (data: any) => {
      window.dispatchEvent(new CustomEvent("newVideoFrame", { detail: data }));
    };

    mockDataService.on("statusChange", handleStatusChange);
    mockDataService.on("statsUpdate", handleStatsUpdate);
    mockDataService.on("newFrame", handleNewFrame);

    return () => {
      mockDataService.off("statusChange", handleStatusChange);
      mockDataService.off("statsUpdate", handleStatsUpdate);
      mockDataService.off("newFrame", handleNewFrame);
    };
  }, []);

  const startStream = useCallback(async () => {
    if (TEST_MODE) {
      mockDataService.startStream();
      setMockState((prev) => ({
        ...prev,
        isLoading: false,
        error: "",
        connectionStatus: "متصل - در حال استریم (تست)",
      }));
    } else {
      await realWebSocket.startStream();
    }
  }, [realWebSocket]);

  const stopStream = useCallback(async () => {
    if (TEST_MODE) {
      mockDataService.stopStream();
      setMockState((prev) => ({
        ...prev,
        connectionStatus: "متوقف شده (تست)",
      }));
    } else {
      await realWebSocket.stopStream();
    }
  }, [realWebSocket]);

  const getStreamStatus = useCallback(async () => {
    if (TEST_MODE) {
      return mockDataService.getStatus();
    } else {
      return await realWebSocket.getStreamStatus();
    }
  }, [realWebSocket]);

  const connect = useCallback(() => {
    if (TEST_MODE) {
      setMockState((prev) => ({
        ...prev,
        isConnected: true,
        connectionStatus: "متصل (تست)",
      }));
    } else {
      realWebSocket.connect();
    }
  }, [realWebSocket]);

  const disconnect = useCallback(() => {
    if (TEST_MODE) {
      setMockState((prev) => ({
        ...prev,
        isConnected: false,
        connectionStatus: "قطع اتصال (تست)",
      }));
    } else {
      realWebSocket.disconnect();
    }
  }, [realWebSocket]);

  if (TEST_MODE) {
    return {
      isConnected: mockState.isConnected,
      isLoading: mockState.isLoading,
      error: mockState.error,
      fps: mockState.fps,
      frameCount: mockState.frameCount,
      streamStatus: mockState.streamStatus,
      connectionStatus: mockState.connectionStatus,
      connect,
      disconnect,
      startStream,
      stopStream,
      getStreamStatus,
    };
  }

  return {
    isConnected: realWebSocket.isConnected,
    isLoading: realWebSocket.isLoading,
    error: realWebSocket.error || "",
    fps: realWebSocket.fps,
    frameCount: realWebSocket.frameCount,
    streamStatus: realWebSocket.streamStatus || "",
    connectionStatus: realWebSocket.connectionStatus || realWebSocket.streamStatus || (realWebSocket.isConnected ? "متصل" : realWebSocket.isLoading ? "در حال اتصال..." : "قطع اتصال"),
    connect: realWebSocket.connect,
    disconnect: realWebSocket.disconnect,
    startStream: realWebSocket.startStream,
    stopStream: realWebSocket.stopStream,
    getStreamStatus: realWebSocket.getStreamStatus,
  };
};
