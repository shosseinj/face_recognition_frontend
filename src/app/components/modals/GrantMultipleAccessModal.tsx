// src/app/components/modals/GrantMultipleAccessModal.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import ComboBox from "../ui/ComboBox";

interface Personnel {
  id: number;
  fname: string;
  lname: string;
  national_code: string;
  staff: boolean;
  department: string | null;
}

interface Room {
  id: number;
  room_number: string;
  room_name: string;
  room_type: string;
  is_active: boolean;
}

interface GrantMultipleAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseUrl: string;
  onAccessChange?: () => void;
}

const GrantMultipleAccessModal: React.FC<GrantMultipleAccessModalProps> = ({ isOpen, onClose, baseUrl, onAccessChange }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
  const [roomsList, setRoomsList] = useState<Room[]>([]);
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<number | null>(null);
  const [personnelRooms, setPersonnelRooms] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [processingRoomId, setProcessingRoomId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch personnel and rooms when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  // Fetch personnel's rooms when personnel is selected
  useEffect(() => {
    if (selectedPersonnelId && isOpen) {
      fetchPersonnelRooms();
    } else {
      setPersonnelRooms(new Set());
    }
  }, [selectedPersonnelId, isOpen]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch all personnel
      const personnelRes = await fetch(`${baseUrl}/api/v1/personnel`);
      if (!personnelRes.ok) throw new Error("خطا در دریافت لیست پرسنل");
      const personnelData = await personnelRes.json();
      setPersonnelList(personnelData);

      // Fetch all active rooms
      const roomsRes = await fetch(`${baseUrl}/api/v1/rooms/?active_only=true`);
      if (!roomsRes.ok) throw new Error("خطا در دریافت لیست اماکن‌");
      const roomsData = await roomsRes.json();
      setRoomsList(roomsData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در بارگذاری اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const fetchPersonnelRooms = async () => {
    if (!selectedPersonnelId) return;

    setLoading(true);
    try {
      // Use the endpoint to get all rooms a personnel has access to
      const response = await fetch(`${baseUrl}/api/v1/rooms/personnel/${selectedPersonnelId}/rooms`);
      if (!response.ok) throw new Error("خطا در دریافت لیست دسترسی‌ها");
      const roomsData = await response.json();

      // Create a Set of room IDs the personnel has access to
      const roomsSet = new Set<number>();
      if (Array.isArray(roomsData)) {
        roomsData.forEach((room: Room) => {
          roomsSet.add(room.id);
        });
      }
      setPersonnelRooms(roomsSet);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در دریافت دسترسی‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handlePersonnelSelect = (personId: number) => {
    setSelectedPersonnelId(personId);
    setError("");
    setSuccessMessage("");
    setSearchTerm("");
  };

  const toggleRoomAccess = async (roomId: number, hasAccess: boolean) => {
    if (!selectedPersonnelId) return;

    setProcessingRoomId(roomId);
    setError("");
    setSuccessMessage("");

    try {
      if (hasAccess) {
        // Revoke access
        const response = await fetch(`${baseUrl}/api/v1/rooms/${roomId}/revoke/${selectedPersonnelId}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در لغو دسترسی");
        }

        // Update local state
        setPersonnelRooms((prev) => {
          const newSet = new Set(prev);
          newSet.delete(roomId);
          return newSet;
        });

        const room = roomsList.find((r) => r.id === roomId);
        setSuccessMessage(`✅ دسترسی از اماکن ${room?.room_number} - ${room?.room_name} لغو شد`);
      } else {
        // Grant access
        const response = await fetch(`${baseUrl}/api/v1/rooms/grant-access`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room_ids: [roomId],
            personnel_ids: [selectedPersonnelId],
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در اعطای دسترسی");
        }

        // Update local state
        setPersonnelRooms((prev) => new Set([...prev, roomId]));

        const room = roomsList.find((r) => r.id === roomId);
        setSuccessMessage(`✅ دسترسی به اماکن ${room?.room_number} - ${room?.room_name} اعطا شد`);
      }

      setTimeout(() => setSuccessMessage(""), 3000);
      onAccessChange?.();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در تغییر دسترسی");
    } finally {
      setProcessingRoomId(null);
    }
  };

  const toggleAllRooms = () => {
    const availableRooms = filteredRooms;
    const allSelected = availableRooms.every((room) => personnelRooms.has(room.id));

    if (allSelected) {
      // Remove all
      availableRooms.forEach((room) => {
        if (personnelRooms.has(room.id)) {
          toggleRoomAccess(room.id, true);
        }
      });
    } else {
      // Add all not selected
      availableRooms.forEach((room) => {
        if (!personnelRooms.has(room.id)) {
          toggleRoomAccess(room.id, false);
        }
      });
    }
  };

  const personnelOptions = personnelList.map((p) => ({
    value: p.id,
    label: `${p.fname} ${p.lname} (${p.national_code})${p.staff ? " - کارمند" : " - مهمان"}`,
  }));

  const filteredRooms = roomsList.filter((room) => {
    const searchLower = searchTerm.toLowerCase();
    return room.room_number.toLowerCase().includes(searchLower) || room.room_name.toLowerCase().includes(searchLower) || room.room_type.toLowerCase().includes(searchLower);
  });

  const selectedPerson = personnelList.find((p) => p.id === selectedPersonnelId);

  // Styles
  const textColors = {
    primary: isDark ? "#ffffff" : "#1e293b",
    secondary: isDark ? "#94a3b8" : "#64748b",
    accent: isDark ? "#10b981" : "#22c55e",
    danger: "#ef4444",
    border: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
  };

  const glassStyle = {
    background: isDark ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" : "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
    borderRadius: "24px",
    padding: "32px",
    width: "90%",
    maxWidth: "750px",
    boxShadow: isDark ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)" : "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.05)",
  };

  const inputStyle = {
    background: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "12px 16px",
    color: isDark ? "#fff" : "#333",
    fontSize: "14px",
    width: "100%",
    outline: "none",
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: isDark ? "rgba(0, 0, 0, 0.9)" : "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        overflowY: "auto",
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div style={glassStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ color: textColors.primary, fontSize: "28px", fontWeight: "bold", marginBottom: "8px", textAlign: "center" }}>🔐 مدیریت دسترسی پرسنل</h2>
        <p style={{ color: textColors.secondary, fontSize: "14px", textAlign: "center", marginBottom: "24px" }}>انتخاب پرسنل و مدیریت دسترسی‌های او به اماکن‌</p>

        {error && (
          <div
            style={{
              marginBottom: "16px",
              padding: "12px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid #ef4444",
              borderRadius: "8px",
              color: "#ef4444",
              textAlign: "center",
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {successMessage && (
          <div
            style={{
              marginBottom: "16px",
              padding: "12px",
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid #10b981",
              borderRadius: "8px",
              color: "#10b981",
              textAlign: "center",
            }}
          >
            {successMessage}
          </div>
        )}

        {/* Personnel Selection */}
        <div style={{ marginBottom: "28px" }}>
          <ComboBox options={personnelOptions} value={selectedPersonnelId || 0} onChange={handlePersonnelSelect} placeholder="انتخاب پرسنل..." label="👤 انتخاب پرسنل *" width="100%" />
        </div>

        {/* Rooms Management */}
        {selectedPersonnelId && (
          <>
            <div
              style={{
                padding: "12px",
                background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                borderRadius: "10px",
                marginBottom: "20px",
                fontSize: "13px",
                color: textColors.secondary,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>
                  📊 وضعیت دسترسی {selectedPerson?.fname} {selectedPerson?.lname}:
                </span>
                <span style={{ color: textColors.accent, fontWeight: "600" }}>
                  {personnelRooms.size} اماکن از {roomsList.length} اماکن
                </span>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <label style={{ color: textColors.secondary, fontSize: "14px", fontWeight: "500" }}>🏢 لیست اماکن‌</label>
                {filteredRooms.length > 0 && (
                  <button
                    onClick={toggleAllRooms}
                    disabled={submitting}
                    style={{
                      background: "none",
                      border: "none",
                      color: textColors.accent,
                      fontSize: "12px",
                      cursor: submitting ? "not-allowed" : "pointer",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      opacity: submitting ? 0.5 : 1,
                    }}
                  >
                    {filteredRooms.every((room) => personnelRooms.has(room.id)) ? "لغو همه" : "انتخاب همه"}
                  </button>
                )}
              </div>

              {/* Search rooms */}
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="جستجو در شماره اماکن، نام اماکن یا نوع..." style={inputStyle} />

              {/* Rooms list */}
              <div
                style={{
                  border: `1px solid ${textColors.border}`,
                  borderRadius: "12px",
                  maxHeight: "450px",
                  overflowY: "auto",
                  padding: "8px",
                  marginTop: "12px",
                }}
              >
                {loading ? (
                  <div style={{ textAlign: "center", padding: "60px", color: textColors.secondary }}>در حال بارگذاری اماکن‌...</div>
                ) : filteredRooms.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px", color: textColors.secondary }}>🔍 هیچ اماکنی یافت نشد</div>
                ) : (
                  filteredRooms.map((room) => {
                    const hasAccess = personnelRooms.has(room.id);
                    const isProcessing = processingRoomId === room.id;

                    return (
                      <div
                        key={room.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "14px",
                          marginBottom: "6px",
                          borderRadius: "10px",
                          background: hasAccess ? (isDark ? "rgba(16, 185, 129, 0.1)" : "rgba(34, 197, 94, 0.05)") : "transparent",
                          border: hasAccess ? `1px solid ${textColors.accent}` : `1px solid transparent`,
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: "600", color: textColors.primary, fontSize: "15px" }}>
                            {room.room_number} - {room.room_name}
                          </div>
                          <div style={{ fontSize: "12px", color: textColors.secondary, marginTop: "4px", display: "flex", gap: "12px" }}>
                            <span>📌 نوع: {room.room_type}</span>
                            <span>🔘 وضعیت: {hasAccess ? "✅ دارای دسترسی" : "❌ بدون دسترسی"}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => toggleRoomAccess(room.id, hasAccess)}
                          disabled={isProcessing}
                          style={{
                            padding: "8px 20px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            fontWeight: "500",
                            border: "none",
                            cursor: isProcessing ? "not-allowed" : "pointer",
                            background: hasAccess ? "#ef4444" : "#10b981",
                            color: "white",
                            opacity: isProcessing ? 0.7 : 1,
                            transition: "all 0.2s",
                          }}
                        >
                          {isProcessing ? "..." : hasAccess ? "لغو دسترسی" : "اعطای دسترسی"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* Close Button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
          <button
            onClick={onClose}
            style={{
              padding: "12px 28px",
              background: isDark ? "rgba(255, 255, 255, 0.1)" : "#f0f0f0",
              color: textColors.primary,
              border: isDark ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid #ddd",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};

export default GrantMultipleAccessModal;
