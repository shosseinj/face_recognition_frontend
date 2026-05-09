//create-person/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "vazir-font/dist/font-face.css";
import { useTheme } from "../providers/ThemeProvider";
import Header from "../components/layout/Header";
import AGGridTable from "../components/ui/AGGridTable";
import PersonModal from "../components/modals/PersonModal";
import ImageModal from "../components/modals/ImageModal";
import ImportModal from "../components/modals/ImportModal";

// Types matching FastAPI backend
type Personnel = {
  id: number;
  fname: string;
  lname: string;
  national_code: string;
  staff: boolean;
  department: string | null;
  created_at: string;
};

type PersonnelImage = {
  id: number;
  image_url: string;
  personnel_id: number;
  uploaded_at: string;
};

type PersonnelWithImages = {
  id: number;
  fname: string;
  lname: string;
  national_code: string;
  staff: boolean;
  department: string | null;
  created_at: string;
  images: PersonnelImage[];
};

export default function CreatePersonPage() {
  const router = useRouter();
  const { theme } = useTheme();

  // State for personnel data
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Modal state
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState<PersonnelWithImages | null>(null);
  const [editingPerson, setEditingPerson] = useState<Personnel | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean;
    personnelId: number | null;
    personnelName: string;
    type: "person" | "image";
    imageId?: number;
  }>({
    show: false,
    personnelId: null,
    personnelName: "",
    type: "person",
  });

  const BASE_URL = "http://127.0.0.1:9000/api/v1";

  // Fetch personnel on mount
  useEffect(() => {
    fetchPersonnel();
  }, []);

  // Fetch all personnel
  const fetchPersonnel = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${BASE_URL}/personnel`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Personnel fetched:", data);
      setPersonnel(data);
    } catch (error) {
      console.error("Error fetching personnel:", error);
      setError("خطا در دریافت لیست افراد");
    } finally {
      setLoading(false);
    }
  };

  // Fetch single personnel with images
  const fetchPersonnelWithImages = async (id: number) => {
    try {
      const response = await fetch(`http://127.0.0.1:9000/api/v1/personnel/${id}/with-images`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSelectedPersonnel(data);
      setIsImageModalOpen(true);
    } catch (error) {
      console.error("Error fetching personnel with images:", error);
      setError("خطا در دریافت تصاویر");
    }
  };

  const handleImportSuccess = () => {
    fetchPersonnel(); // Refresh the list after import
    setSuccessMessage("لیست اشخاص با موفقیت به‌روزرسانی شد!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  // Handle create personnel
  const handleCreatePersonnel = async (formData: FormData) => {
    try {
      setError("");

      const response = await fetch(`${BASE_URL}/personnel/with-images`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Personnel created:", result);

      setSuccessMessage("شخص با موفقیت ایجاد شد!");
      setIsPersonModalOpen(false);
      fetchPersonnel(); // Refresh the list

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error creating personnel:", error);
      setError(error instanceof Error ? error.message : "خطا در ایجاد شخص");
      throw error;
    }
  };

  // Handle update personnel
  const handleUpdatePersonnel = async (formData: FormData) => {
    if (!editingPerson) return;

    try {
      setError("");

      const response = await fetch(`${BASE_URL}/personnel/${editingPerson.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fname: formData.get("fname"),
          lname: formData.get("lname"),
          national_code: formData.get("national_code"),
          staff: formData.get("staff") === "true",
          department: formData.get("department") || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Personnel updated:", result);

      setSuccessMessage("شخص با موفقیت به‌روزرسانی شد!");
      setIsPersonModalOpen(false);
      setEditingPerson(null);
      fetchPersonnel(); // Refresh the list

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error updating personnel:", error);
      setError(error instanceof Error ? error.message : "خطا در به‌روزرسانی شخص");
      throw error;
    }
  };

  // Handle delete personnel
  const handleDeletePersonnel = async () => {
    if (!deleteConfirm.personnelId) return;

    try {
      setError("");

      const response = await fetch(`${BASE_URL}/personnel/${deleteConfirm.personnelId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      setSuccessMessage(`شخص "${deleteConfirm.personnelName}" با موفقیت حذف شد!`);
      setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" });
      fetchPersonnel(); // Refresh the list

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error deleting personnel:", error);
      setError(error instanceof Error ? error.message : "خطا در حذف شخص");
      setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" });
    }
  };

  // Handle delete image
  const handleDeleteImage = async () => {
    if (!deleteConfirm.imageId) return;

    try {
      setError("");

      const response = await fetch(`${BASE_URL}/personnel/images/${deleteConfirm.imageId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      setSuccessMessage(`تصویر با موفقیت حذف شد!`);

      // Refresh personnel with images if modal is open
      if (selectedPersonnel) {
        await fetchPersonnelWithImages(selectedPersonnel.id);
      }

      setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" });

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error deleting image:", error);
      setError(error instanceof Error ? error.message : "خطا در حذف تصویر");
      setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" });
    }
  };

  // Handle add images to existing personnel
  const handleAddImages = async (formData: FormData) => {
    if (!selectedPersonnel) return;

    try {
      setError("");

      const response = await fetch(`${BASE_URL}/personnel/${selectedPersonnel.id}/with-images`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Images added:", result);

      setSuccessMessage("تصاویر با موفقیت اضافه شدند!");

      // Refresh personnel with images
      await fetchPersonnelWithImages(selectedPersonnel.id);

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error adding images:", error);
      setError(error instanceof Error ? error.message : "خطا در افزودن تصاویر");
      throw error;
    }
  };

  // Open create modal
  const openCreateModal = () => {
    setModalMode("create");
    setEditingPerson(null);
    setIsPersonModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (person: Personnel) => {
    setModalMode("edit");
    setEditingPerson(person);
    setIsPersonModalOpen(true);
  };

  // Open images modal
  const openImagesModal = (person: Personnel) => {
    fetchPersonnelWithImages(person.id);
  };

  // Open delete confirmation for personnel
  const openDeletePersonnelConfirm = (person: Personnel) => {
    setDeleteConfirm({
      show: true,
      personnelId: person.id,
      personnelName: `${person.fname} ${person.lname}`.trim(),
      type: "person",
    });
  };

  // Open delete confirmation for image
  const openDeleteImageConfirm = (imageId: number) => {
    setDeleteConfirm({
      show: true,
      personnelId: null,
      personnelName: "",
      type: "image",
      imageId: imageId,
    });
  };

  // Column definitions for AG Grid
  const columnDefs = [
    {
      field: "id",
      headerName: "شناسه",
      width: 80,
      filter: true,
      sortable: true,
    },
    {
      headerName: "نام و نام خانوادگی",
      width: 200,
      filter: true,
      sortable: true,
      valueGetter: (params: any) => {
        return `${params.data.fname || ""} ${params.data.lname || ""}`.trim();
      },
    },
    {
      field: "national_code",
      headerName: "کد ملی",
      width: 120,
      filter: true,
      sortable: true,
    },
    {
      field: "staff",
      headerName: "نوع",
      width: 100,
      filter: true,
      sortable: true,
      cellRenderer: (params: any) => {
        const isStaff = params.value;
        return isStaff ? '<span style="color: #3b82f6;">👨‍💼 کارمند</span>' : '<span style="color: #a855f7;">👥 مهمان</span>';
      },
    },
    {
      field: "department",
      headerName: "محل خدمت",
      width: 150,
      filter: true,
      sortable: true,
    },
    {
      headerName: "تصاویر",
      width: 100,
      filter: false,
      sortable: false,
      cellRenderer: (params: any) => {
        return `
          <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
            <button 
              class="images-btn" 
              data-person-id="${params.data.id}"
              style="background: ${theme === "dark" ? "rgba(168, 85, 247, 0.2)" : "rgba(147, 51, 234, 0.1)"}; border: none; border-radius: 4px; padding: 4px 8px; color: ${theme === "dark" ? "#a855f7" : "#7c3aed"}; cursor: pointer; font-family: 'Vazir', Tahoma, Arial, sans-serif; font-size: 12px;"
            >
              🖼️ تصاویر
            </button>
          </div>
        `;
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
      width: 200,
      filter: false,
      sortable: false,
      cellRenderer: (params: any) => {
        const person = params.data;
        return `
          <div style="display: flex; gap: 8px; align-items: center; justify-content: center; height: 100%;">
            <button 
              class="edit-btn" 
              data-person-id="${person.id}"
              style="background: ${theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)"}; border: none; border-radius: 4px; padding: 4px 8px; color: ${theme === "dark" ? "#00d4ff" : "#3b82f6"}; cursor: pointer; font-family: 'Vazir', Tahoma, Arial, sans-serif; font-size: 12px;"
            >
              ✏️ ویرایش
            </button>
            <button 
              class="delete-btn" 
              data-person-id="${person.id}"
              data-person-name="${person.fname || ""} ${person.lname || ""}"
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
        const personId = target.getAttribute("data-person-id");
        if (personId) {
          const person = personnel.find((p) => p.id === Number(personId));
          if (person) {
            openEditModal(person);
          }
        }
      }

      if (target.classList.contains("delete-btn")) {
        const personId = target.getAttribute("data-person-id");
        const personName = target.getAttribute("data-person-name");
        if (personId && personName) {
          openDeletePersonnelConfirm({
            id: Number(personId),
            fname: personName.split(" ")[0] || "",
            lname: personName.split(" ").slice(1).join(" ") || "",
            national_code: "",
            staff: false,
            department: "",
            created_at: "",
          });
        }
      }

      if (target.classList.contains("images-btn")) {
        const personId = target.getAttribute("data-person-id");
        if (personId) {
          const person = personnel.find((p) => p.id === Number(personId));
          if (person) {
            openImagesModal(person);
          }
        }
      }
    };

    document.addEventListener("click", handleGridClick);
    return () => document.removeEventListener("click", handleGridClick);
  }, [personnel]);

  // Theme-aware styles
  const getBackgroundStyle = () => {
    if (theme === "dark") {
      return "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0f172a 100%)";
    }
    return "linear-gradient(135deg, #f0f9ff 0%, #e6f0fa 50%, #f5f9ff 100%)";
  };

  const textColor = theme === "dark" ? "#ffffff" : "#1e293b";

  const glassStyle = {
    background: theme === "dark" ? "rgba(16, 18, 27, 0.7)" : "rgba(255, 255, 255, 0.7)",
    backdropFilter: "blur(12px)",
    border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
    boxShadow: theme === "dark" ? "0 8px 32px rgba(0, 0, 0, 0.3)" : "0 8px 32px rgba(0, 0, 0, 0.1)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: getBackgroundStyle(),
        color: textColor,
        fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
        padding: "12px",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>
        {`
          body {
            margin: 0;
            padding: 0;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .hover-effect:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          }
          
          ::-webkit-scrollbar {
            width: 6px;
          }
          ::-webkit-scrollbar-track {
            background: ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"};
            border-radius: 4px;
          }
          ::-webkit-scrollbar-thumb {
            background: ${theme === "dark" ? "linear-gradient(180deg, #00d4ff, #a855f7)" : "linear-gradient(180deg, #3b82f6, #7c3aed)"};
            border-radius: 4px;
          }
        `}
      </style>

      <Header title="➕ مدیریت اشخاص" subtitle="ایجاد، ویرایش و حذف اشخاص در سیستم تشخیص چهره" showReportsButton={true} showThemeToggle={true} showBackButton={true} showCreatePersonButton={false} />

      <div style={{ maxWidth: "1400px", margin: "0 auto", width: "100%", flex: 1, padding: "20px 0" }}>
        {/* Main Content Card */}
        <div style={{ ...glassStyle, borderRadius: "16px", padding: "24px" }}>
          {/* Header with Create Button */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: "700", color: theme === "dark" ? "#00d4ff" : "#3b82f6", margin: 0 }}>📋 لیست اشخاص</h2>
              <p style={{ fontSize: "0.85rem", color: theme === "dark" ? "#94a3b8" : "#64748b", marginTop: "4px" }}>مجموعاً {personnel.length} شخص در سیستم ثبت شده است</p>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              {/* New Import Button */}
              <button
                onClick={() => setIsImportModalOpen(true)}
                style={{
                  padding: "12px 24px",
                  background: theme === "dark" ? "linear-gradient(135deg, #8b5cf6, #6d28d9)" : "linear-gradient(135deg, #a855f7, #7c3aed)",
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
                <span>📊</span>
                <span>وارد کردن از اکسل</span>
              </button>

              {/* Existing Create Button */}
              <button
                onClick={openCreateModal}
                style={{
                  padding: "12px 24px",
                  background: theme === "dark" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #22c55e, #16a34a)",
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
                <span>➕</span>
                <span>افزودن شخص جدید</span>
              </button>
            </div>
          </div>

          {/* Error/Success Messages */}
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
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              ✅ {successMessage}
            </div>
          )}

          {/* AG Grid Table */}
          <AGGridTable
            rowData={personnel}
            columnDefs={columnDefs}
            title=""
            loading={loading}
            rowCount={personnel.length}
            height="600px"
            enableFilter={true}
            enableSorting={true}
            enablePagination={true}
            paginationPageSize={20}
            showSearch={true}
            searchPlaceholder="جستجو در نام، کد ملی، محل خدمت..."
          />
        </div>
      </div>

      {/* Person Modal for Create/Edit */}
      <PersonModal
        isOpen={isPersonModalOpen}
        onClose={() => {
          setIsPersonModalOpen(false);
          setEditingPerson(null);
        }}
        onSubmit={modalMode === "create" ? handleCreatePersonnel : handleUpdatePersonnel}
        mode={modalMode}
        initialData={
          editingPerson
            ? {
                id: editingPerson.id,
                fname: editingPerson.fname,
                lname: editingPerson.lname,
                national_code: editingPerson.national_code,
                staff: editingPerson.staff,
                department: editingPerson.department || "",
                created_at: editingPerson.created_at,
              }
            : null
        }
        baseUrl={BASE_URL}
      />

      {/* Image Modal for Viewing/Adding Images */}
      {selectedPersonnel && (
        <ImageModal
          isOpen={isImageModalOpen}
          onClose={() => {
            setIsImageModalOpen(false);
            setSelectedPersonnel(null);
          }}
          personnel={selectedPersonnel}
          onAddImages={handleAddImages}
          onDeleteImage={openDeleteImageConfirm}
          baseUrl={BASE_URL}
        />
      )}
      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} onImportSuccess={handleImportSuccess} baseUrl={BASE_URL} updateExisting={false} skipInvalidRows={true} />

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
          onClick={() => setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" })}
        >
          <div style={{ ...glassStyle, padding: "24px", borderRadius: "16px", maxWidth: "400px", width: "90%" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#ef4444", marginBottom: "16px", textAlign: "center" }}>{deleteConfirm.type === "person" ? "🗑️ تأیید حذف شخص" : "🗑️ تأیید حذف تصویر"}</div>

            <p style={{ textAlign: "center", marginBottom: "24px", color: textColor }}>
              {deleteConfirm.type === "person" ? (
                <>
                  آیا از حذف شخص <strong>"{deleteConfirm.personnelName}"</strong> اطمینان دارید؟
                </>
              ) : (
                <>آیا از حذف این تصویر اطمینان دارید؟</>
              )}
            </p>

            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={deleteConfirm.type === "person" ? handleDeletePersonnel : handleDeleteImage}
                style={{
                  padding: "10px 24px",
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
                }}
              >
                بله، حذف شود
              </button>
              <button
                onClick={() => setDeleteConfirm({ show: false, personnelId: null, personnelName: "", type: "person" })}
                style={{
                  padding: "10px 24px",
                  background: "transparent",
                  color: textColor,
                  border: `1px solid ${theme === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)"}`,
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
                }}
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
