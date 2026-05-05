// // src/app/components/hooks/useRealtimePersons.ts
// import { useState, useEffect, useCallback } from "react";
// import { useWebSocket } from "./useWebSocket";

// // Update the Person type to include all fields
// type Person = {
//   id: number;
//   person: string;
//   area: string;
//   full_name?: string;
//   confidence: number;
//   detection_time: string;
//   type: "guest" | "employee";
//   face_image_url: string;
//   face_image_base64?: string;
//   video_url?: string;
//   logId?: number;
// };

// // Define the type for detection from WebSocket
// type WebSocketDetection = {
//   id: number;
//   person: string;
//   area: string;

//   full_name?: string;
//   confidence: number;
//   detection_time: string;
//   face_image_base64?: string;
//   face_image_url?: string;
//   video_url?: string;
// };

// // Helper to convert base64 to blob URL if needed
// const base64ToImageUrl = (base64: string): string => {
//   try {
//     // Check if it's already a URL
//     if (base64.startsWith("http") || base64.startsWith("data:")) {
//       return base64;
//     }

//     const byteCharacters = atob(base64);
//     const byteNumbers = new Array(byteCharacters.length);
//     for (let i = 0; i < byteCharacters.length; i++) {
//       byteNumbers[i] = byteCharacters.charCodeAt(i);
//     }
//     const byteArray = new Uint8Array(byteNumbers);
//     const blob = new Blob([byteArray], { type: "image/jpeg" });
//     return URL.createObjectURL(blob);
//   } catch (error) {
//     console.error("Error converting base64 to image:", error);
//     return base64;
//   }
// };

// export const useRealtimePersons = () => {
//   const [guests, setGuests] = useState<Person[]>([]);
//   const [employees, setEmployees] = useState<Person[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string>("");

//   const BASE_URL = "http://127.0.0.1:9000";

//   // Use the WebSocket hook
//   const { latestDetections, isConnected, error: wsError } = useWebSocket();

//   console.log("🔍 useRealtimePersons - WebSocket state:", {
//     isConnected,
//     wsError,
//     latestDetectionsCount: latestDetections?.length,
//   });

//   // Process detections when they arrive via WebSocket
//   useEffect(() => {
//     console.log("📡 useRealtimePersons useEffect triggered", {
//       latestDetections,
//       isConnected,
//     });

//     // Real WebSocket mode - process incoming detections
//     if (latestDetections && latestDetections.length > 0) {
//       console.log("✅ Received real-time detections:", latestDetections);

//       const guestList: Person[] = [];
//       const employeeList: Person[] = [];

//       // Cast latestDetections to the correct type
//       (latestDetections as WebSocketDetection[]).forEach((item, index) => {
//         console.log(`Processing detection ${index}:`, item);

//         // Convert base64 to URL if needed
//         let imageUrl = item.face_image_url || "";
//         if (item.face_image_base64 && !imageUrl) {
//           console.log("Converting base64 to image URL");
//           imageUrl = base64ToImageUrl(item.face_image_base64);
//         }

//         // Construct video URL
//         let videoUrl = item.video_url;
//         if (!videoUrl && item.id) {
//           videoUrl = `${BASE_URL}/api/v1/detections/${item.id}/video`;
//         } else if (videoUrl && videoUrl.startsWith("/")) {
//           videoUrl = `${BASE_URL}${videoUrl}`;
//         }

//         const isUnknown = item.person === "ناشناس" || item.person.includes("Unknown") || item.person.includes("مهمان") || item.person.includes("بازدید");

//         const personData: Person = {
//           id: item.id,
//           person: item.person,
//           area: item.area,
//           full_name: item.full_name,
//           confidence: item.confidence,
//           detection_time: item.detection_time,
//           face_image_url: imageUrl,
//           video_url: videoUrl,
//           type: isUnknown ? "guest" : "employee",
//           logId: item.id,
//         };

//         console.log(`Person data created:`, personData);

//         if (isUnknown) {
//           guestList.push(personData);
//         } else {
//           employeeList.push(personData);
//         }
//       });

//       console.log("👥 New guests:", guestList.length);
//       console.log("👨‍💼 New employees:", employeeList.length);
//       console.log(
//         "🎥 Video URLs:",
//         guestList.map((g) => ({ id: g.id, url: g.video_url })),
//       );

//       // Update state with new detections
//       setGuests((prev) => {
//         const existingIds = new Set(prev.map((g) => g.id));
//         const newGuests = guestList.filter((g) => !existingIds.has(g.id));
//         const updated = [...newGuests, ...prev].slice(0, 100);
//         return updated;
//       });

//       setEmployees((prev) => {
//         const existingIds = new Set(prev.map((e) => e.id));
//         const newEmployees = employeeList.filter((e) => !existingIds.has(e.id));
//         const updated = [...newEmployees, ...prev].slice(0, 100);
//         return updated;
//       });

//       setIsLoading(false);
//       setError("");
//     } else {
//       console.log("⏳ Waiting for detections...", {
//         hasDetections: !!latestDetections,
//         length: latestDetections?.length,
//       });
//     }
//   }, [latestDetections]);

//   // Handle WebSocket connection errors
//   useEffect(() => {
//     if (wsError) {
//       console.error("❌ WebSocket error in useRealtimePersons:", wsError);
//       setError("خطا در اتصال به سرور");
//     }
//   }, [wsError]);

//   // Initial loading timeout
//   useEffect(() => {
//     if (!latestDetections && isLoading) {
//       const timer = setTimeout(() => {
//         if (guests.length === 0 && employees.length === 0) {
//           console.log("⚠️ No data received after timeout");
//           setIsLoading(false);
//         }
//       }, 5000);

//       return () => clearTimeout(timer);
//     }
//   }, [latestDetections, isLoading, guests.length, employees.length]);

//   const refresh = useCallback(() => {
//     console.log("🔄 Manual refresh triggered");
//   }, []);

//   return {
//     guests,
//     employees,
//     isLoading,
//     error,
//     isConnected,
//     refresh,
//   };
// };
// src/app/components/hooks/useRealtimePersons.ts
import { useState, useEffect, useCallback } from "react";
import { useWebSocket } from "./useWebSocket";
import { URLs } from "../../config/urls"; // Import the URLs

// Update the Person type to include all fields
type Person = {
  id: number;
  person: string;
  area: string;
  full_name?: string;
  confidence: number;
  detection_time: string;
  type: "guest" | "employee";
  face_image_url: string;
  face_image_base64?: string;
  video_url?: string;
  logId?: number;
};

// Define the type for detection from WebSocket
type WebSocketDetection = {
  id: number;
  person: string;
  area: string;
  full_name?: string;
  confidence: number;
  detection_time: string;
  face_image_base64?: string;
  face_image_url?: string;
  video_url?: string;
};

// Helper to convert base64 to blob URL if needed
const base64ToImageUrl = (base64: string): string => {
  try {
    // Check if it's already a URL
    if (base64.startsWith("http") || base64.startsWith("data:")) {
      return base64;
    }

    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "image/jpeg" });
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error converting base64 to image:", error);
    return base64;
  }
};

export const useRealtimePersons = () => {
  const [guests, setGuests] = useState<Person[]>([]);
  const [employees, setEmployees] = useState<Person[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");

  // Use the centralized URL instead of hardcoded
  const BASE_URL = URLs.fastapi.detections;

  // Use the WebSocket hook
  const { latestDetections, isConnected, error: wsError } = useWebSocket();

  console.log("🔍 useRealtimePersons - WebSocket state:", {
    isConnected,
    wsError,
    latestDetectionsCount: latestDetections?.length,
  });

  // Process detections when they arrive via WebSocket
  useEffect(() => {
    console.log("📡 useRealtimePersons useEffect triggered", {
      latestDetections,
      isConnected,
    });

    // Real WebSocket mode - process incoming detections
    if (latestDetections && latestDetections.length > 0) {
      console.log("✅ Received real-time detections:", latestDetections);

      const guestList: Person[] = [];
      const employeeList: Person[] = [];

      // Cast latestDetections to the correct type
      (latestDetections as WebSocketDetection[]).forEach((item, index) => {
        console.log(`Processing detection ${index}:`, item);

        // Convert base64 to URL if needed
        let imageUrl = item.face_image_url || "";
        if (item.face_image_base64 && !imageUrl) {
          console.log("Converting base64 to image URL");
          imageUrl = base64ToImageUrl(item.face_image_base64);
        }

        // Construct video URL using centralized config
        let videoUrl = item.video_url;
        if (!videoUrl && item.id) {
          videoUrl = `${URLs.fastapi.detections}/${item.id}/video`;
        } else if (videoUrl && videoUrl.startsWith("/")) {
          videoUrl = `${BASE_URL}${videoUrl}`;
        }

        const isUnknown = item.person === "ناشناس" || item.person.includes("Unknown") || item.person.includes("مهمان") || item.person.includes("بازدید");

        const personData: Person = {
          id: item.id,
          person: item.person,
          area: item.area,
          full_name: item.full_name,
          confidence: item.confidence,
          detection_time: item.detection_time,
          face_image_url: imageUrl,
          video_url: videoUrl,
          type: isUnknown ? "guest" : "employee",
          logId: item.id,
        };

        console.log(`Person data created:`, personData);

        if (isUnknown) {
          guestList.push(personData);
        } else {
          employeeList.push(personData);
        }
      });

      console.log("👥 New guests:", guestList.length);
      console.log("👨‍💼 New employees:", employeeList.length);
      console.log(
        "🎥 Video URLs:",
        guestList.map((g) => ({ id: g.id, url: g.video_url })),
      );

      // Update state with new detections
      setGuests((prev) => {
        const existingIds = new Set(prev.map((g) => g.id));
        const newGuests = guestList.filter((g) => !existingIds.has(g.id));
        const updated = [...newGuests, ...prev].slice(0, 100);
        return updated;
      });

      setEmployees((prev) => {
        const existingIds = new Set(prev.map((e) => e.id));
        const newEmployees = employeeList.filter((e) => !existingIds.has(e.id));
        const updated = [...newEmployees, ...prev].slice(0, 100);
        return updated;
      });

      setIsLoading(false);
      setError("");
    } else {
      console.log("⏳ Waiting for detections...", {
        hasDetections: !!latestDetections,
        length: latestDetections?.length,
      });
    }
  }, [latestDetections]);

  // Handle WebSocket connection errors
  useEffect(() => {
    if (wsError) {
      console.error("❌ WebSocket error in useRealtimePersons:", wsError);
      setError("خطا در اتصال به سرور");
    }
  }, [wsError]);

  // Initial loading timeout
  useEffect(() => {
    if (!latestDetections && isLoading) {
      const timer = setTimeout(() => {
        if (guests.length === 0 && employees.length === 0) {
          console.log("⚠️ No data received after timeout");
          setIsLoading(false);
        }
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [latestDetections, isLoading, guests.length, employees.length]);

  const refresh = useCallback(() => {
    console.log("🔄 Manual refresh triggered");
  }, []);

  return {
    guests,
    employees,
    isLoading,
    error,
    isConnected,
    refresh,
  };
};
