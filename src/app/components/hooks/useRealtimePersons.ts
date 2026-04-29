// src/app/components/hooks/useRealtimePersons.ts
import { useState, useEffect, useCallback } from "react";
import { TEST_MODE } from "../../config/testMode";
import { generateMockPersons } from "../../services/mockPersonsService";
import { useWebSocket } from "./useWebSocket";

// Update the Person type to include all fields
type Person = {
  id: number;
  person: string;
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

  const BASE_URL = "http://192.168.10.13:9000";

  // Use the WebSocket hook
  const { latestDetections, isConnected, error: wsError } = useWebSocket();

  console.log("🔍 useRealtimePersons - WebSocket state:", {
    isConnected,
    wsError,
    latestDetectionsCount: latestDetections?.length,
    TEST_MODE,
  });

  // Process detections when they arrive via WebSocket
  useEffect(() => {
    console.log("📡 useRealtimePersons useEffect triggered", {
      TEST_MODE,
      latestDetections,
      isConnected,
    });

    if (TEST_MODE) {
      console.log("🧪 TEST MODE - Loading mock data");
      setIsLoading(true);

      // Simulate network delay
      setTimeout(() => {
        try {
          const allPersons = generateMockPersons(20);
          console.log("📊 Mock data generated:", allPersons.length);

          const guestList: Person[] = [];
          const employeeList: Person[] = [];

          allPersons.forEach((item: any) => {
            const isUnknown = item.person === "ناشناس" || item.person.includes("مهمان") || item.person.includes("بازدید");

            const personData: Person = {
              id: item.id,
              person: item.person,
              full_name: item.full_name,
              confidence: item.confidence,
              detection_time: item.detection_time,
              face_image_url: item.face_image_url,
              video_url: item.video_url,
              type: isUnknown ? "guest" : "employee",
              logId: item.id,
            };

            if (isUnknown) {
              guestList.push(personData);
            } else {
              employeeList.push(personData);
            }
          });

          console.log("👥 Mock guests:", guestList.length);
          console.log("👨‍💼 Mock employees:", employeeList.length);

          setGuests(guestList);
          setEmployees(employeeList);
          setIsLoading(false);
          setError("");
        } catch (err) {
          console.error("❌ Error in test mode:", err);
          setError("خطا در بارگذاری داده‌های تست");
          setIsLoading(false);
        }
      }, 500);

      return;
    }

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

        // Construct video URL
        let videoUrl = item.video_url;
        if (!videoUrl && item.id) {
          videoUrl = `${BASE_URL}/api/v1/detections/${item.id}/video`;
        } else if (videoUrl && videoUrl.startsWith("/")) {
          videoUrl = `${BASE_URL}${videoUrl}`;
        }

        const isUnknown = item.person === "ناشناس" || item.person === "Unknown" || item.person.includes("مهمان") || item.person.includes("بازدید");

        const personData: Person = {
          id: item.id,
          person: item.person,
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
  }, [latestDetections, TEST_MODE]);

  // Handle WebSocket connection errors
  useEffect(() => {
    if (wsError && !TEST_MODE) {
      console.error("❌ WebSocket error in useRealtimePersons:", wsError);
      setError("خطا در اتصال به سرور");
    }
  }, [wsError]);

  // Initial loading timeout
  useEffect(() => {
    if (!TEST_MODE && !latestDetections && isLoading) {
      const timer = setTimeout(() => {
        if (guests.length === 0 && employees.length === 0) {
          console.log("⚠️ No data received after timeout");
          setIsLoading(false);
        }
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [TEST_MODE, latestDetections, isLoading, guests.length, employees.length]);

  const refresh = useCallback(() => {
    console.log("🔄 Manual refresh triggered");
    if (TEST_MODE) {
      setIsLoading(true);
      setTimeout(() => {
        const allPersons = generateMockPersons(20);

        const guestList: Person[] = [];
        const employeeList: Person[] = [];

        allPersons.forEach((item: any) => {
          const isUnknown = item.person === "ناشناس" || item.person.includes("مهمان") || item.person.includes("بازدید");

          const personData: Person = {
            id: item.id,
            person: item.person,
            full_name: item.full_name,
            confidence: item.confidence,
            detection_time: item.detection_time,
            face_image_url: item.face_image_url,
            video_url: item.video_url,
            type: isUnknown ? "guest" : "employee",
            logId: item.id,
          };

          if (isUnknown) {
            guestList.push(personData);
          } else {
            employeeList.push(personData);
          }
        });

        setGuests(guestList);
        setEmployees(employeeList);
        setIsLoading(false);
      }, 500);
    }
  }, [TEST_MODE]);

  return {
    guests,
    employees,
    isLoading,
    error,
    isConnected,
    refresh,
  };
};
