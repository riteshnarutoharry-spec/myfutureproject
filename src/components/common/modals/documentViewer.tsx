"use client";

import { Assets } from "@app/components/assets";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";

type DocumentViewerProps = {
  open: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName?: string | null;
  sideViewContent?: boolean;
  forceClose?: boolean;
};

export default function DocumentViewer({
  open,
  onClose,
  fileUrl,
  fileName,
  sideViewContent = true,
  forceClose = false,
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [isOpen, setIsOpen] = useState(open);
  const contentRef = useRef<HTMLDivElement>(null);
  const [sheetData, setSheetData] = useState<string[][]>([]);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [xlsxLoading, setXlsxLoading] = useState(false);
  const [xlsxError, setXlsxError] = useState<string | null>(null);
  const workbookRef = useRef<XLSX.WorkBook | null>(null);

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => {
    setZoom((z) => {
      const next = Math.max(z - 0.25, 1);
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    resetZoom();
    setSheetData([]);
    setSheetNames([]);
    setActiveSheet(0);
    setXlsxError(null);
  }, [fileUrl]);

  useEffect(() => {
    const ext = fileName?.split(".").pop()?.toLowerCase();
    if (!open || !fileUrl || !["xlsx", "xls", "csv"].includes(ext || "")) return;

    const fetchAndParse = async () => {
      setXlsxLoading(true);
      setXlsxError(null);
      try {
        const res = await fetch(fileUrl);
        if (!res.ok) throw new Error("Failed to fetch file");
        const arrayBuffer = await res.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        workbookRef.current = workbook;
        setSheetNames(workbook.SheetNames);
        const ws = workbook.Sheets[workbook.SheetNames[0]];
        setSheetData(XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 }) as string[][]);
      } catch (err: any) {
        setXlsxError(err?.message || "Failed to load spreadsheet");
      } finally {
        setXlsxLoading(false);
      }
    };

    fetchAndParse();
  }, [fileUrl, open, fileName]);

  useEffect(() => {
    if (!workbookRef.current || sheetNames.length === 0) return;
    const ws = workbookRef.current.Sheets[sheetNames[activeSheet]];
    setSheetData(XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 }) as string[][]);
  }, [activeSheet]);

  const onMouseDown = (e: React.MouseEvent) => {
    if (zoom === 1) return;
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    setOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const onMouseUp = () => {
    isDragging.current = false;
  };

  const leftSidebarWidth = 0;

  const rightSidebarWidth = useAppSelector((x) => x.auth.sideBarWidth || 0);

  useEffect(() => {
    if (open && !forceClose) {
      setIsOpen(open);
    } else {
      setIsOpen(open);
    }
  }, [open]);

  const handleClose = () => {
    setIsOpen(false);
    onClose?.();
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!contentRef.current) return;

      if (!contentRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (!forceClose) {
      document.addEventListener("pointerdown", handlePointerDown);
    }

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, onClose]);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  if (!isOpen) return null;

  const getFileType = (name?: string | null) => name?.split(".").pop()?.toLowerCase();

  const renderContent = () => {
    if (!fileUrl) return <p>No file to preview</p>;

    const ext = getFileType(fileName);
    if (!ext) return <p>Invalid file</p>;

    const isImage = ["jpg", "jpeg", "png"].includes(ext);
    const isExcelFile = ["xlsx", "xls", "csv"].includes(ext);
    const isIframe = ["pdf", "txt", "doc", "docx"].includes(ext);

    const iframeSrc = ["doc", "docx"].includes(ext)
      ? `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`
      : fileUrl;

    if (isExcelFile) {
      return (
        <div className="w-full h-[90%] flex flex-col rounded-2xl bg-white overflow-hidden">
          {sheetNames.length > 1 && (
            <div className="flex gap-1 px-3 pt-2 border-b overflow-x-auto shrink-0">
              {sheetNames.map((name, i) => (
                <button
                  key={name}
                  onClick={() => setActiveSheet(i)}
                  className={`px-3 py-1 text-xs rounded-t font-medium whitespace-nowrap transition-colors ${
                    i === activeSheet
                      ? "bg-[#F7941E] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 overflow-auto">
            {xlsxLoading && (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                Loading spreadsheet...
              </div>
            )}
            {xlsxError && (
              <div className="flex items-center justify-center h-full text-red-500 text-sm">
                {xlsxError}
              </div>
            )}
            {!xlsxLoading && !xlsxError && sheetData.length > 0 && (
              <table className="text-xs border-collapse min-w-full">
                <thead>
                  <tr>
                    {(sheetData[0] || []).map((cell, ci) => (
                      <th
                        key={ci}
                        className="sticky top-0 bg-gray-100 border border-gray-200 px-3 py-1.5 text-left font-semibold text-gray-700 whitespace-nowrap"
                      >
                        {cell ?? ""}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheetData.slice(1).map((row, ri) => (
                    <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      {(sheetData[0] || []).map((_, ci) => (
                        <td
                          key={ci}
                          className="border border-gray-100 px-3 py-1.5 text-gray-600 whitespace-nowrap"
                        >
                          {row[ci] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      );
    }

    if (isImage) {
      return (
        <div className="relative w-full h-[90%] overflow-hidden rounded-2xl bg-white">
          <div className="absolute top-3 right-3 z-10 flex gap-2 bg-white rounded-md shadow p-1">
            <button className="cursor-pointer" onClick={zoomIn}>
              ＋
            </button>
            <button className="cursor-pointer" onClick={zoomOut}>
              －
            </button>
            <button className="cursor-pointer" onClick={resetZoom}>
              ⟳
            </button>
          </div>
          <div
            data-x={offset.x}
            data-y={offset.y}
            data-zoom={zoom}
            className="w-full h-full origin-center cursor-grab active:cursor-grabbing
                transition-transform duration-150 ease-out
                [transform:translate(var(--x),var(--y))_scale(var(--zoom))]
                zoom-container
              "
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
          >
            <img
              src={fileUrl}
              alt={fileName || "document"}
              className="w-full h-full object-contain rounded-2xl select-none"
              draggable={false}
            />
          </div>
        </div>
      );
    }

    if (isIframe) {
      return (
        <div className="relative w-full h-[90%] overflow-hidden rounded-2xl bg-white">
          <iframe
            src={iframeSrc}
            title={fileName || "document"}
            className="w-full h-full border-0 rounded-2xl"
          />
        </div>
      );
    }

    return <p>Unsupported file type</p>;
  };

  return (
    <>
      {/* <div
        className="fixed inset-0 z-40 bg-black/1"
        onClick={handleClose}
      /> */}
      <div
        className="fixed z-50 bg-white shadow-xl flex flex-col
  top-[10px] bottom-[10px] rounded-[20px]
  left-[var(--viewer-left)] right-[var(--viewer-right)]
  "
        data-left={sideViewContent ? leftSidebarWidth + 5 : 25}
        data-right={sideViewContent ? rightSidebarWidth + 5 : 25}
      >
        <div className="flex items-center justify-between px-3 py-2 border-b h-[60px]">
          <h2 className="text-sm font-bold uppercase text-[#F7941E] overflow-hidden">
            {fileName || "Document Viewer"}
          </h2>

          <button
            onClick={handleClose}
            className="bg-white rounded-full shadow p-0 hover:scale-105 transition mr-2"
          >
            <Assets.Cross />
          </button>
        </div>

        <div
          className="flex-1 overflow-hidden px-2 rounded-bl-[20px] rounded-br-[20px]"
          ref={contentRef}
        >
          {renderContent()}
        </div>
      </div>
    </>
  );
}
