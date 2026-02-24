// src/app/components/ui/AGGridTable.tsx - WITH SEARCH
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import TableSearch from "./TableSearch";

type AGGridTableProps = {
  rowData: any[];
  columnDefs: any[];
  title?: string;
  height?: string;
  loading?: boolean;
  rowCount?: number;
  enableFilter?: boolean;
  enableSorting?: boolean;
  enablePagination?: boolean;
  enableRowSelection?: boolean;
  enablePivot?: boolean;
  enableRowGroup?: boolean;
  pivotMode?: boolean;
  pivotPanelShow?: "always" | "onlyWhenPivoting" | "never";
  rowGroupPanelShow?: "always" | "onlyWhenGrouping" | "never";
  paginationPageSize?: number;
  onExportExcel?: () => void;
  className?: string;
  context?: any;
  showSearch?: boolean;
  searchPlaceholder?: string;
};

const AGGridTable: React.FC<AGGridTableProps> = ({
  rowData,
  columnDefs,
  title = "جدول داده",
  height = "500px",
  loading = false,
  rowCount = 0,
  enableFilter = true,
  enableSorting = true,
  enablePagination = false,
  enableRowSelection = false,
  enablePivot = true,
  enableRowGroup = true,
  pivotMode = false,
  pivotPanelShow = "onlyWhenPivoting",
  rowGroupPanelShow = "onlyWhenGrouping",
  paginationPageSize = 10,
  onExportExcel,
  className = "",
  context,
  showSearch = true,
  searchPlaceholder,
}) => {
  const { theme } = useTheme();
  const gridRef = useRef<HTMLDivElement>(null);
  const gridApiRef = useRef<any>(null);
  const [isAGGridLoaded, setIsAGGridLoaded] = useState(false);
  const [gridInitialized, setGridInitialized] = useState(false);

  // Check if AG Grid is loaded
  useEffect(() => {
    const checkAGGrid = () => {
      if (typeof window !== "undefined" && (window as any).agGrid) {
        setIsAGGridLoaded(true);

        if ((window as any).agGrid.LicenseManager) {
          (window as any).agGrid.LicenseManager.setLicenseKey("DownloadDevTools_COM_NDEwMjM0NTgwMDAwMA==59158b5225400879a12a96634544f5b6");
        }
      }
    };

    checkAGGrid();
    const interval = setInterval(checkAGGrid, 500);
    return () => clearInterval(interval);
  }, []);

  // Initialize grid
  useEffect(() => {
    if (isAGGridLoaded && gridRef.current && !gridInitialized && (window as any).agGrid) {
      try {
        console.log("Initializing AG Grid with data:", rowData?.length || 0, "rows");

        // Ensure columnDefs is an array
        const safeColumnDefs = Array.isArray(columnDefs) ? columnDefs : [];

        // Ensure rowData is an array
        const safeRowData = Array.isArray(rowData) ? rowData : [];

        // Default column definitions
        const defaultColDef = {
          flex: 1,
          minWidth: 100,
          resizable: true,
          filter: enableFilter ? true : false,
          sortable: enableSorting,
          floatingFilter: false,
          suppressMovable: false,
          suppressMenu: false,
          enableRowGroup: enableRowGroup,
          enablePivot: enablePivot,
          enableValue: true,
          allowedAggFuncs: ["sum", "avg", "min", "max", "count"],
        };

        // Grid options
        const gridOptions = {
          columnDefs: safeColumnDefs,
          rowData: safeRowData,
          defaultColDef: defaultColDef,
          pagination: enablePagination,
          paginationPageSize: paginationPageSize,
          rowSelection: enableRowSelection ? "multiple" : undefined,
          suppressRowClickSelection: !enableRowSelection,
          suppressCellFocus: true,
          suppressMenuHide: false,
          enableCellTextSelection: true,
          ensureDomOrder: true,
          animateRows: true,
          rowGroupPanelShow: enableRowGroup ? (rowGroupPanelShow === "onlyWhenGrouping" ? "onlyWhenGrouping" : "always") : "never",
          pivotPanelShow: enablePivot ? pivotPanelShow : "never",
          pivotMode: pivotMode,
          suppressAggFuncInHeader: false,
          context: context,
          overlayLoadingTemplate: '<span class="ag-overlay-loading-center">در حال بارگذاری...</span>',
          onGridReady: (params: any) => {
            gridApiRef.current = params.api;
            setGridInitialized(true);

            if (loading) {
              params.api.showLoadingOverlay();
            }

            setTimeout(() => {
              if (params.api) {
                params.api.sizeColumnsToFit();
              }
            }, 100);
          },
        };

        // Different AG Grid versions have different initialization methods
        const agGrid = (window as any).agGrid;

        // Check which API version is available
        if (typeof agGrid.createGrid === "function") {
          // AG Grid v30+ (Enterprise)
          agGrid.createGrid(gridRef.current, gridOptions);
        } else if (typeof agGrid.Grid === "function") {
          // AG Grid v28-29 (Community)
          new agGrid.Grid(gridRef.current, gridOptions);
        } else {
          console.error("AG Grid API not recognized");
        }
      } catch (error) {
        console.error("Error initializing AG Grid:", error);
      }
    }
  }, [isAGGridLoaded, gridInitialized, columnDefs, rowData]);

  // Update row data
  useEffect(() => {
    if (gridApiRef.current && Array.isArray(rowData)) {
      try {
        gridApiRef.current.setGridOption("rowData", rowData);
      } catch (error) {
        console.error("Error updating rowData:", error);
      }
    }
  }, [rowData]);

  // Handle loading state
  useEffect(() => {
    if (gridApiRef.current) {
      try {
        if (loading) {
          gridApiRef.current.showLoadingOverlay();
        } else {
          gridApiRef.current.hideOverlay();
        }
      } catch (error) {
        console.error("Error updating loading state:", error);
      }
    }
  }, [loading]);

  // Update column definitions
  useEffect(() => {
    if (gridApiRef.current && Array.isArray(columnDefs)) {
      try {
        gridApiRef.current.setGridOption("columnDefs", columnDefs);
      } catch (error) {
        console.error("Error updating columnDefs:", error);
      }
    }
  }, [columnDefs]);

  // Handle global search
  const handleSearch = (searchValue: string) => {
    if (gridApiRef.current) {
      try {
        gridApiRef.current.setGridOption("quickFilterText", searchValue);
      } catch (error) {
        console.error("Error setting quick filter:", error);
      }
    }
  };

  // Theme-aware grid class
  const gridClass = theme === "dark" ? `ag-theme-alpine-dark ${className}` : `ag-theme-alpine ${className}`;

  // Grid style
  const gridStyle: React.CSSProperties = {
    width: "100%",
    height: height,
    fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
    direction: "rtl",
  };

  // Fixed CSS for RTL Persian layout with proper header alignment
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "ag-grid-custom-styles";

    style.textContent = `
      .ag-root-wrapper {
        font-family: 'Vazir', Tahoma, Arial, sans-serif !important;
        background: ${theme === "dark" ? "rgba(16, 18, 27, 0.95)" : "rgba(255, 255, 255, 0.95)"} !important;
        border-radius: 8px !important;
        border: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"} !important;
        direction: rtl !important;
        height: 100% !important;
      }
      
      .ag-row-group-panel {
        background: ${theme === "dark" ? "rgba(0, 0, 0, 0.2)" : "rgba(0, 0, 0, 0.03)"} !important;
        border-bottom: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"} !important;
        min-height: 40px !important;
        padding: 6px 8px !important;
        direction: rtl !important;
      }
      
      .ag-column-drop-cell {
        background: ${theme === "dark" ? "rgba(0, 212, 255, 0.1)" : "rgba(59, 130, 246, 0.1)"} !important;
        border: 1px solid ${theme === "dark" ? "rgba(0, 212, 255, 0.3)" : "rgba(59, 130, 246, 0.3)"} !important;
        border-radius: 4px !important;
        padding: 4px 8px !important;
        margin: 2px !important;
        direction: rtl !important;
        text-align: right !important;
      }
      
      .ag-column-drop-cell-text {
        color: ${theme === "dark" ? "#00d4ff" : "#3b82f6"} !important;
        font-size: 0.8rem !important;
      }
      
      .ag-header {
        background: ${theme === "dark" ? "rgba(30, 41, 59, 0.95)" : "rgba(241, 245, 249, 0.95)"} !important;
        border-bottom: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"} !important;
        min-height: 48px !important;
      }
      
      .ag-header-row {
        min-height: 48px !important;
      }
      
      .ag-header-cell {
        text-align: right !important;
        padding: 0 12px !important;
        border-left: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"} !important;
        border-right: none !important;
        display: flex !important;
        align-items: center !important;
      }
      
      .ag-header-cell-label {
        justify-content: flex-end !important;
        align-items: center !important;
        height: 100% !important;
        padding: 0 !important;
      }
      
      .ag-header-cell-text {
        text-align: right !important;
        font-weight: 600 !important;
        color: ${theme === "dark" ? "#e2e8f0" : "#1e293b"} !important;
        line-height: normal !important;
        display: flex !important;
        align-items: center !important;
        white-space: nowrap !important;
      }
      
      /* Fix for grouped headers like "تاریخ شمسی" */
      .ag-header-group-cell {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      
      .ag-header-group-cell-label {
        align-items: center !important;
        justify-content: center !important;
        height: 100% !important;
      }
      
      .ag-header-group-text {
        font-weight: 700 !important;
        color: ${theme === "dark" ? "#00d4ff" : "#3b82f6"} !important;
        text-align: center !important;
      }
      
      .ag-floating-filter {
        display: none !important;
      }
      
      .ag-header-row.ag-header-row-column-filter {
        display: none !important;
      }
      
      .ag-header-container {
        flex-direction: row-reverse !important;
        justify-content: flex-start !important;
      }
      
      .ag-center-cols-container {
        flex-direction: row-reverse !important;
      }
      
      .ag-row {
        border-bottom: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)"} !important;
      }
      
      .ag-cell {
        text-align: right !important;
        justify-content: flex-end !important;
        border-left: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.03)"} !important;
        border-right: none !important;
        padding: 8px 12px !important;
        display: flex !important;
        align-items: center !important;
      }
      
      .ag-tool-panel-wrapper {
        border-left: 1px solid ${theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"} !important;
        border-right: none !important;
        text-align: right !important;
      }
      
      .ag-paging-panel {
        text-align: right !important;
        justify-content: flex-start !important;
        direction: rtl !important;
      }
      
      .ag-status-bar {
        text-align: right !important;
        direction: rtl !important;
      }
      
      .ag-header-cell-resize::after {
        right: auto !important;
        left: -1px !important;
      }
      
      .ag-header-cell-menu-button {
        margin-left: 4px !important;
        margin-right: 0 !important;
      }
      
      .ag-selection-checkbox {
        margin-left: 8px !important;
        margin-right: 0 !important;
      }

      /* Highlight matching text */
      .ag-cell .ag-highlight {
        background-color: ${theme === "dark" ? "rgba(0, 212, 255, 0.3)" : "rgba(59, 130, 246, 0.2)"};
        font-weight: bold;
        border-radius: 2px;
      }
    `;

    document.head.appendChild(style);

    return () => {
      const existingStyle = document.getElementById("ag-grid-custom-styles");
      if (existingStyle) {
        document.head.removeChild(existingStyle);
      }
    };
  }, [theme]);

  if (!isAGGridLoaded) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height,
          background: theme === "dark" ? "rgba(16, 18, 27, 0.5)" : "rgba(255, 255, 255, 0.5)",
          borderRadius: "8px",
          border: theme === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.1)",
          padding: "20px",
        }}
      >
        <div
          style={{
            color: theme === "dark" ? "#00d4ff" : "#3b82f6",
            marginBottom: "16px",
            fontSize: "0.9rem",
          }}
        >
          🔄 در حال بارگذاری AG Grid...
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Search Bar */}
      {showSearch && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
            padding: "0 4px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: theme === "dark" ? "#94a3b8" : "#64748b",
              fontSize: "0.85rem",
            }}
          >
            <span>📊 {title}</span>
            {rowCount > 0 && (
              <span
                style={{
                  background: theme === "dark" ? "rgba(0,212,255,0.1)" : "rgba(59,130,246,0.1)",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  color: theme === "dark" ? "#00d4ff" : "#3b82f6",
                }}
              >
                {rowCount.toLocaleString()} مورد
              </span>
            )}
          </div>
          <TableSearch onSearch={handleSearch} placeholder={searchPlaceholder || "جستجو در تمام ستون‌ها..."} />
        </div>
      )}

      {/* Grid */}
      <div ref={gridRef} className={gridClass} style={gridStyle} dir="rtl" />
    </div>
  );
};

export default AGGridTable;
