// src/app/rooms/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import "vazir-font/dist/font-face.css";
import Layout from "../components/layout/Layout"; // Import Layout instead of Header
import AGGridTable from "../components/ui/AGGridTable";
import { URLs } from "../config/urls";
import GrantMultipleAccessModal from "../components/modals/GrantMultipleAccessModal";
import RoomAccessManagerModal from "../components/modals/RoomAccessManagerModal";
import CreateAreaRoomModal, { RoomFormData } from "../components/modals/CreateAreaRoomModal";

type Room = {
  id: number;
  room_number: string;
  room_name: string;
  room_type: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  authorized_personnel_count?: number;
};

export default function RoomsPage() {
  const router = useRouter();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Modal states
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Access Manager Modals
  const [isGrantMultipleModalOpen, setIsGrantMultipleModalOpen] = useState(false);
  const [isRoomAccessModalOpen, setIsRoomAccessModalOpen] = useState(false);

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; roomId: number | null; roomName: string }>({
    show: false,
    roomId: null,
    roomName: "",
  });

  const BASE_URL = URLs.fastapi.base;

  // Fetch rooms
  const fetchRooms = useCallback(async (activeOnly: boolean = true) => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${URLs.fastapi.rooms}/?active_only=${activeOnly}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setRooms(data);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      setError("خطا در دریافت لیست اماکن");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Handle room submit (create or update)
  const handleRoomSubmit = async (formData: RoomFormData) => {
    setIsSubmitting(true);
    setError("");

    try {
      if (modalMode === "create") {
        // Create new room
        const response = await fetch(`${URLs.fastapi.rooms}/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            polygon: ["0,0", "1,0", "1,1", "0,1"], // Dummy polygon for creation
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در ایجاد اماکن");
        }
        setSuccessMessage("✅ اماکن با موفقیت ایجاد شد");
      } else {
        // Update existing room
        const response = await fetch(`${URLs.fastapi.rooms}/${editingRoom?.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || "خطا در ویرایش اماکن");
        }
        setSuccessMessage("✅ اماکن با موفقیت ویرایش شد");
      }

      setIsRoomModalOpen(false);
      fetchRooms();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "خطا در ذخیره اماکن");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete room
  const handleDeleteRoom = async (hardDelete: boolean = false) => {
    if (!deleteConfirm.roomId) return;

    try {
      setError("");
      const response = await fetch(`${URLs.fastapi.rooms}/${deleteConfirm.roomId}?hard_delete=${hardDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      setSuccessMessage(hardDelete ? `✅ اماکن "${deleteConfirm.roomName}" با موفقیت حذف شد!` : `✅ اماکن "${deleteConfirm.roomName}" غیرفعال شد!`);
      setDeleteConfirm({ show: false, roomId: null, roomName: "" });
      fetchRooms();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error("Error deleting room:", err);
      setError(err instanceof Error ? err.message : "خطا در حذف اماکن");
      setDeleteConfirm({ show: false, roomId: null, roomName: "" });
    }
  };

  // Open modals
  const openCreateModal = () => {
    setModalMode("create");
    setEditingRoom(null);
    setIsRoomModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setModalMode("edit");
    setEditingRoom(room);
    setIsRoomModalOpen(true);
  };

  const openDeleteConfirm = (room: Room) => {
    setDeleteConfirm({
      show: true,
      roomId: room.id,
      roomName: `${room.room_number} - ${room.room_name}`,
    });
  };

  // Get room type label
  const getRoomTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      office: "دفتر کار",
      meeting: "اماکن جلسات",
      conference: "سالن کنفرانس",
      classroom: "کلاس درس",
      laboratory: "آزمایشگاه",
      storage: "انبار",
      other: "سایر",
      illegal: "غیرمجاز",
      public: "عمومی",
      custom: "موارد دیگر",
    };
    return types[type] || type;
  };

  // Column definitions for AG Grid
  const columnDefs = [
    { field: "room_number", headerName: "شماره اماکن", width: 120, filter: true, sortable: true },
    { field: "room_name", headerName: "نام اماکن", width: 180, filter: true, sortable: true },
    {
      field: "room_type",
      headerName: "نوع اماکن",
      width: 130,
      filter: true,
      sortable: true,
      valueGetter: (params: any) => getRoomTypeLabel(params.data.room_type),
    },
    {
      field: "is_active",
      headerName: "وضعیت",
      width: 100,
      filter: true,
      sortable: true,
      cellRenderer: (params: any) => {
        const isActive = params.value;
        // We'll handle this with useEffect for theme
        return isActive ? "✅ فعال" : "❌ غیرفعال";
      },
    },
    {
      field: "created_at",
      headerName: "تاریخ ایجاد",
      width: 150,
      filter: true,
      sortable: true,
      valueFormatter: (params: any) => {
        if (!params.value) return "";
        const date = new Date(params.value);
        return date.toLocaleString("fa-IR");
      },
    },
    {
      headerName: "عملیات",
      width: 180,
      filter: false,
      sortable: false,
      cellRenderer: (params: any) => {
        const room = params.data;
        return `
      <div style="display: flex; gap: 8px; align-items: center; justify-content: center; height: 100%;">
        <button 
          class="edit-btn" 
          data-room-id="${room.id}"
          data-room-number="${room.room_number}"
          data-room-name="${room.room_name}"
          data-room-type="${room.room_type}"
          data-description="${room.description || ""}"
          style="background: rgba(59, 130, 246, 0.1); border: none; border-radius: 4px; padding: 4px 8px; color: #3b82f6; cursor: pointer; font-family: 'Vazir', Tahoma, Arial, sans-serif; font-size: 12px;"
        >
          ✏️ ویرایش
        </button>
        <button 
          class="delete-btn" 
          data-room-id="${room.id}"
          data-room-name="${room.room_number} - ${room.room_name}"
          style="background: rgba(239, 68, 68, 0.1); border: none; border-radius: 4px; padding: 4px 8px; color: #ef4444; cursor: pointer; font-family: 'Vazir', Tahoma, Arial, sans-serif; font-size: 12px;"
        >
          🗑️ حذف
        </button>
      </div>
    `;
      },
    },
  ];

  // Handle button clicks in grid
  useEffect(() => {
    const handleGridClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      if (target.classList.contains("edit-btn")) {
        const roomId = target.getAttribute("data-room-id");
        if (roomId) {
          const room = rooms.find((r) => r.id === Number(roomId));
          if (room) openEditModal(room);
        }
      }

      if (target.classList.contains("delete-btn")) {
        const roomId = target.getAttribute("data-room-id");
        const roomName = target.getAttribute("data-room-name");
        if (roomId && roomName) {
          openDeleteConfirm({ id: Number(roomId), room_number: "", room_name: roomName } as Room);
        }
      }
    };

    document.addEventListener("click", handleGridClick);
    return () => document.removeEventListener("click", handleGridClick);
  }, [rooms]);

  return (
    <Layout title="🏢 مدیریت اماکن‌" subtitle="ایجاد، ویرایش و مدیریت اماکن‌ و دسترسی‌ها" showHeader={true} showFooter={true}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", width: "100%", flex: 1, padding: "0 0 20px 0" }}>
        <div style={{ borderRadius: "16px", padding: "24px", background: "rgba(255, 255, 255, 0.05)", backdropFilter: "blur(12px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: "700", margin: 0 }}>📋 لیست اماکن‌</h2>
              <p style={{ fontSize: "0.85rem", opacity: 0.7, marginTop: "4px" }}>مجموعاً {rooms.length} اماکن در سیستم ثبت شده است</p>
            </div>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button
                onClick={() => setIsGrantMultipleModalOpen(true)}
                style={{
                  padding: "12px 24px",
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.3s ease",
                }}
                className="hover-effect"
              >
                <span>🎯</span>
                <span>مدیریت دسترسی کارکنان</span>
              </button>

              <button
                onClick={() => setIsRoomAccessModalOpen(true)}
                style={{
                  padding: "12px 24px",
                  background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.3s ease",
                }}
                className="hover-effect"
              >
                <span>🏢</span>
                <span>مدیریت دسترسی اماکن</span>
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "8px",
                color: "#ef4444",
                fontSize: "0.85rem",
                textAlign: "center",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {successMessage && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px",
                background: "rgba(34, 197, 94, 0.1)",
                border: "1px solid rgba(34, 197, 94, 0.3)",
                borderRadius: "8px",
                color: "#22c55e",
                fontSize: "0.85rem",
                textAlign: "center",
              }}
            >
              {successMessage}
            </div>
          )}

          <AGGridTable
            rowData={rooms}
            columnDefs={columnDefs}
            title=""
            loading={loading}
            rowCount={rooms.length}
            height="600px"
            enableFilter={true}
            enableSorting={true}
            enablePagination={true}
            paginationPageSize={50}
            showSearch={true}
            searchPlaceholder="جستجو در شماره اماکن، نام اماکن، نوع..."
          />
        </div>
      </div>

      {/* Create/Edit Room Modal */}
      <CreateAreaRoomModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        onSubmit={handleRoomSubmit}
        mode={modalMode}
        initialData={
          modalMode === "edit" && editingRoom
            ? {
                room_number: editingRoom.room_number,
                room_name: editingRoom.room_name,
                room_type: editingRoom.room_type,
                description: editingRoom.description,
              }
            : undefined
        }
        points={[]}
        areaName=""
        isSubmitting={isSubmitting}
      />

      {/* Person to Rooms Modal */}
      <GrantMultipleAccessModal isOpen={isGrantMultipleModalOpen} onClose={() => setIsGrantMultipleModalOpen(false)} baseUrl={BASE_URL} onAccessChange={() => fetchRooms()} />

      {/* Room to Persons Modal */}
      <RoomAccessManagerModal isOpen={isRoomAccessModalOpen} onClose={() => setIsRoomAccessModalOpen(false)} baseUrl={BASE_URL} onAccessChange={() => fetchRooms()} />

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setDeleteConfirm({ show: false, roomId: null, roomName: "" })}
        >
          <div
            style={{
              background: "rgba(16, 18, 27, 0.95)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "16px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: "24px", borderRadius: "16px", maxWidth: "450px", width: "90%" }}>
              <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#ef4444", marginBottom: "16px", textAlign: "center" }}>🗑️ تأیید حذف اماکن</div>

              <p style={{ textAlign: "center", marginBottom: "20px" }}>
                آیا از حذف اماکن <strong>"{deleteConfirm.roomName}"</strong> اطمینان دارید؟
              </p>

              <div style={{ marginBottom: "20px", padding: "12px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "8px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                  <input type="checkbox" id="hardDelete" style={{ width: "16px", height: "16px" }} />
                  <span style={{ fontSize: "13px", opacity: 0.7 }}>حذف کامل (غیرقابل بازگشت)</span>
                </label>
                <p style={{ fontSize: "11px", color: "#ef4444", marginTop: "8px" }}>⚠️ در صورت انتخاب این گزینه، اماکن به طور کامل از سیستم حذف خواهد شد</p>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                <button
                  onClick={() => {
                    const hardDeleteCheckbox = document.getElementById("hardDelete") as HTMLInputElement;
                    handleDeleteRoom(hardDeleteCheckbox?.checked || false);
                  }}
                  style={{
                    padding: "10px 24px",
                    background: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  بله، حذف شود
                </button>
                <button
                  onClick={() => setDeleteConfirm({ show: false, roomId: null, roomName: "" })}
                  style={{
                    padding: "10px 24px",
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .hover-effect:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          }
        `}
      </style>
    </Layout>
  );
}
