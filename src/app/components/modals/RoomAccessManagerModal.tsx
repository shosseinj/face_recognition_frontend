// src/app/components/modals/RoomAccessManagerModal.tsx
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

interface RoomAccessManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseUrl: string;
  onAccessChange?: () => void;
}

const RoomAccessManagerModal: React.FC<RoomAccessManagerModalProps> = ({ isOpen, onClose, baseUrl, onAccessChange }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [roomsList, setRoomsList] = useState<Room[]>([]);
  const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [roomPersonnel, setRoomPersonnel] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [processingPersonId, setProcessingPersonId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch rooms and personnel when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  // Fetch room's personnel when room is selected
  useEffect(() => {
    if (selectedRoomId && isOpen) {
      fetchRoomPersonnel();
    } else {
      setRoomPersonnel(new Set());
    }
  }, [selectedRoomId, isOpen]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch all active rooms
      const roomsRes = await fetch(`${baseUrl}/api/v1/rooms/?active_only=true`);
      if (!roomsRes.ok) throw new Error("خطا در دریافت لیست اماکن‌");
      const roomsData = await roomsRes.json();
      setRoomsList(roomsData);

      // Fetch all personnel
      const personnelRes = await fetch(`${baseUrl}/api/v1/personnel`);
      if (!personnelRes.ok) throw new Error("خطا در دریافت لیست پرسنل");
      const personnelData = await personnelRes.json();
      setPersonnelList(personnelData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در بارگذاری اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomPersonnel = async () => {
    if (!selectedRoomId) return;

    setLoading(true);
    try {
      // Use the endpoint to get all personnel who have access to the room
      const response = await fetch(`${baseUrl}/api/v1/rooms/${selectedRoomId}/personnel`);
      if (!response.ok) throw new Error("خطا در دریافت لیست دسترسی‌ها");
      const personnelData = await response.json();

      // Create a Set of personnel IDs who have access
      const personnelSet = new Set<number>();
      if (Array.isArray(personnelData)) {
        personnelData.forEach((person: Personnel) => {
          personnelSet.add(person.id);
        });
      }
      setRoomPersonnel(personnelSet);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در دریافت دسترسی‌ها");
    } finally {
      setLoading(false);
    }
  };

  const handleRoomSelect = (roomId: number) => {
    setSelectedRoomId(roomId);
    setError("");
    setSuccessMessage("");
    setSearchTerm("");
  };

  const togglePersonnelAccess = async (personId: number, hasAccess: boolean) => {
    if (!selectedRoomId) return;

    setProcessingPersonId(personId);
    setError("");
    setSuccessMessage("");

    try {
      if (hasAccess) {
        // Revoke access
        const response = await fetch(`${baseUrl}/api/v1/rooms/${selectedRoomId}/revoke/${personId}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در لغو دسترسی");
        }

        // Update local state
        setRoomPersonnel((prev) => {
          const newSet = new Set(prev);
          newSet.delete(personId);
          return newSet;
        });

        const person = personnelList.find((p) => p.id === personId);
        setSuccessMessage(`✅ دسترسی ${person?.fname} ${person?.lname} با موفقیت لغو شد`);
      } else {
        // Grant access
        const response = await fetch(`${baseUrl}/api/v1/rooms/grant-access`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room_ids: [selectedRoomId],
            personnel_ids: [personId],
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در اعطای دسترسی");
        }

        // Update local state
        setRoomPersonnel((prev) => new Set([...prev, personId]));

        const person = personnelList.find((p) => p.id === personId);
        setSuccessMessage(`✅ دسترسی ${person?.fname} ${person?.lname} با موفقیت اعطا شد`);
      }

      setTimeout(() => setSuccessMessage(""), 3000);
      onAccessChange?.();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در تغییر دسترسی");
    } finally {
      setProcessingPersonId(null);
    }
  };

  const toggleAllPersonnel = () => {
    const availablePersonnel = filteredPersonnel;
    const allSelected = availablePersonnel.every((person) => roomPersonnel.has(person.id));

    if (allSelected) {
      // Remove all
      availablePersonnel.forEach((person) => {
        if (roomPersonnel.has(person.id)) {
          togglePersonnelAccess(person.id, true);
        }
      });
    } else {
      // Add all not selected
      availablePersonnel.forEach((person) => {
        if (!roomPersonnel.has(person.id)) {
          togglePersonnelAccess(person.id, false);
        }
      });
    }
  };

  const roomOptions = roomsList.map((room) => ({
    value: room.id,
    label: `${room.room_number} - ${room.room_name} (${room.room_type})`,
  }));

  const filteredPersonnel = personnelList.filter((person) => {
    const searchLower = searchTerm.toLowerCase();
    const fullName = `${person.fname} ${person.lname}`.toLowerCase();
    return fullName.includes(searchLower) || person.national_code.toLowerCase().includes(searchLower) || (person.department && person.department.toLowerCase().includes(searchLower));
  });

  const selectedRoom = roomsList.find((r) => r.id === selectedRoomId);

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
        <h2 style={{ color: textColors.primary, fontSize: "28px", fontWeight: "bold", marginBottom: "8px", textAlign: "center" }}>🔐 مدیریت دسترسی اماکن</h2>
        <p style={{ color: textColors.secondary, fontSize: "14px", textAlign: "center", marginBottom: "24px" }}>انتخاب اماکن و مدیریت دسترسی پرسنل به آن</p>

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

        {/* Room Selection */}
        <div style={{ marginBottom: "28px" }}>
          <ComboBox options={roomOptions} value={selectedRoomId || 0} onChange={handleRoomSelect} placeholder="انتخاب اماکن..." label="🏢 انتخاب اماکن *" width="100%" />
        </div>

        {/* Personnel Management */}
        {selectedRoomId && (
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
                  📊 وضعیت دسترسی اماکن {selectedRoom?.room_number} - {selectedRoom?.room_name}:
                </span>
                <span style={{ color: textColors.accent, fontWeight: "600" }}>
                  {roomPersonnel.size} نفر از {personnelList.length} نفر
                </span>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <label style={{ color: textColors.secondary, fontSize: "14px", fontWeight: "500" }}>👥 لیست پرسنل</label>
                {filteredPersonnel.length > 0 && (
                  <button
                    onClick={toggleAllPersonnel}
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
                    {filteredPersonnel.every((person) => roomPersonnel.has(person.id)) ? "لغو همه" : "انتخاب همه"}
                  </button>
                )}
              </div>

              {/* Search personnel */}
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="جستجو در نام، کد ملی یا دپارتمان..." style={inputStyle} />

              {/* Personnel list */}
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
                  <div style={{ textAlign: "center", padding: "60px", color: textColors.secondary }}>در حال بارگذاری پرسنل...</div>
                ) : filteredPersonnel.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px", color: textColors.secondary }}>🔍 هیچ پرسنلی یافت نشد</div>
                ) : (
                  filteredPersonnel.map((person) => {
                    const hasAccess = roomPersonnel.has(person.id);
                    const isProcessing = processingPersonId === person.id;

                    return (
                      <div
                        key={person.id}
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
                            {person.fname} {person.lname}
                          </div>
                          <div style={{ fontSize: "12px", color: textColors.secondary, marginTop: "4px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                            <span>🆔 کد ملی: {person.national_code}</span>
                            <span>📌 {person.staff ? "👔 کارمند" : "🎫 مهمان"}</span>
                            {person.department && <span>🏢 {person.department}</span>}
                            <span>🔘 {hasAccess ? "✅ دارای دسترسی" : "❌ بدون دسترسی"}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => togglePersonnelAccess(person.id, hasAccess)}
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
                            whiteSpace: "nowrap",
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

export default RoomAccessManagerModal;
