"use client";

import { Assets } from "@app/components/assets";
import { useEffect, useRef, useState } from "react";

type FileType = {
  displayName: string;
  url: string;
  filePath: string;
};

type CompareDocumentViewerProps = {
  open: boolean;
  onClose: () => void;
  documents: FileType[];
};

const DRAG_THRESHOLD = 20;

export default function CompareDocumentViewer({
  open,
  onClose,
  documents = [],
}: CompareDocumentViewerProps) {
  const [zoomMap, setZoomMap] = useState<Record<number, number>>({});
  const [offsetMap, setOffsetMap] = useState<Record<number, { x: number; y: number }>>({});

  const isDraggingImage = useRef(false);
  const activeDragIndex = useRef<number | null>(null);
  const dragStart = useRef({ x: 0, y: 0 });

  const [files, setFiles] = useState<FileType[]>([]);
  const [isOpen, setIsOpen] = useState(open);
  const isDragging = useRef(false);
  const dragHeaderStart = useRef<{ x: number; y: number } | null>(null);
  const dragTriggered = useRef(false);

  const [dragPreview, setDragPreview] = useState<Record<number, { x: number; y: number }>>({});

  useEffect(() => {
    setFiles(documents);
  }, [documents]);

  useEffect(() => {
    setIsOpen(open);
    if (!open) resetAll();
  }, [open]);

  const resetAll = () => {
    setZoomMap({});
    setOffsetMap({});
    setDragPreview({});
    dragTriggered.current = false;
  };

  const handleClose = () => {
    resetAll();
    setIsOpen(false);
    onClose();
  };

  const zoomIn = (idx: number) =>
    setZoomMap((prev) => ({
      ...prev,
      [idx]: Math.min((prev[idx] ?? 1) + 0.25, 3),
    }));

  const zoomOut = (idx: number) =>
    setZoomMap((prev) => {
      const next = Math.max((prev[idx] ?? 1) - 0.25, 1);
      return {
        ...prev,
        [idx]: next,
      };
    });

  const resetZoom = (idx: number) => {
    setZoomMap((prev) => ({ ...prev, [idx]: 1 }));
    setOffsetMap((prev) => ({
      ...prev,
      [idx]: { x: 0, y: 0 },
    }));
  };

  if (!isOpen) return null;

  const onMouseDown = (e: React.MouseEvent, idx: number) => {
    const zoom = zoomMap[idx] ?? 1;
    if (zoom === 1) return;

    isDraggingImage.current = true;
    activeDragIndex.current = idx;

    const offset = offsetMap[idx] ?? { x: 0, y: 0 };

    dragStart.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const onMouseMove = (e: React.MouseEvent, idx: number) => {
    if (!isDraggingImage.current || activeDragIndex.current !== idx) return;

    setOffsetMap((prev) => ({
      ...prev,
      [idx]: {
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y,
      },
    }));
  };

  const onMouseUp = () => {
    isDraggingImage.current = false;
    activeDragIndex.current = null;
  };

  const isImage = (filePath: string) => {
    const ext = filePath.split(".").pop()?.toLowerCase();
    return ["jpg", "jpeg", "png"].includes(ext ?? "");
  };

  const openInNewWindow = (file: FileType) => {
    const url = isImage(file.filePath)
      ? file.url
      : `https://docs.google.com/gview?url=${encodeURIComponent(file.url)}&embedded=true`;

    window.open(url, "_blank", "width=900,height=700");

    setFiles((prev) => prev.filter((f) => f.filePath !== file.filePath));
  };

  const onHeaderMouseDown = (e: React.MouseEvent, idx: number, file: FileType) => {
    e.stopPropagation();

    dragHeaderStart.current = { x: e.clientX, y: e.clientY };
    dragTriggered.current = false;

    const onMove = (ev: MouseEvent) => {
      if (!dragHeaderStart.current) return;

      const dx = ev.clientX - dragHeaderStart.current.x;
      const dy = ev.clientY - dragHeaderStart.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > DRAG_THRESHOLD) {
        dragTriggered.current = true;
        setDragPreview((p) => ({ ...p, [idx]: { x: dx, y: dy } }));
      }

      if (
        dragTriggered.current &&
        (ev.clientX < 0 ||
          ev.clientY < 0 ||
          ev.clientX > window.innerWidth ||
          ev.clientY > window.innerHeight)
      ) {
        cleanup();
        openInNewWindow(file);
      }
    };

    const onUp = () => cleanup();

    const cleanup = () => {
      dragHeaderStart.current = null;
      dragTriggered.current = false;
      setDragPreview((p) => ({ ...p, [idx]: { x: 0, y: 0 } }));

      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const getFileType = (name?: string | null) => name?.split(".").pop()?.toLowerCase();

  const renderContent = (idx: number, fileUrl: string, fileName: string) => {
    if (!fileUrl) return <p>No file to preview</p>;
    const zoom = zoomMap[idx] ?? 1;
    const offset = offsetMap[idx] ?? { x: 0, y: 0 };

    const ext = getFileType(fileName);
    if (!ext) return <p>Invalid file</p>;

    const isImage = ["jpg", "jpeg", "png"].includes(ext);
    const isIframe = ["pdf", "txt", "xlsx", "xls", "csv", "doc", "docx"].includes(ext);

    const iframeSrc = ["xlsx", "xls", "csv", "doc", "docx"].includes(ext)
      ? `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`
      : fileUrl;

    return (
      <div className="relative w-full h-[90%] overflow-hidden rounded-2xl bg-white">
        {/* Zoom controls */}
        {isImage && (
          <div className="absolute top-3 right-3 z-10 flex gap-2 bg-none rounded-md shadow p-1 bg-white">
            <button className="cursor-pointer" onClick={() => zoomIn(idx)}>
              ＋
            </button>
            <button className="cursor-pointer" onClick={() => zoomOut(idx)}>
              －
            </button>
            <button className="cursor-pointer" onClick={() => resetZoom(idx)}>
              ⟳
            </button>
          </div>
        )}

        <div
          className={`w-full h-full origin-center cursor-grab active:cursor-grabbing
transform translate-x-[${offset.x}px] translate-y-[${offset.y}px] scale-[${zoom}]
${isDragging.current ? "" : "transition-transform duration-150 ease-out"}`}
          onMouseDown={(e) => onMouseDown(e, idx)}
          onMouseMove={(e) => onMouseMove(e, idx)}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {isImage && (
            <img
              src={fileUrl}
              alt={fileName || "document"}
              className="w-full h-full object-contain rounded-2xl select-none"
              draggable={false}
            />
          )}

          {isIframe && (
            <iframe
              src={iframeSrc}
              title={fileName || "document"}
              className="w-full h-full border-0 rounded-2xl"
            />
          )}
        </div>
      </div>
    );
  };

  const renderComponent = (idx: number, fl: FileType) => {
    const drag = dragPreview[idx] ?? { x: 0, y: 0 };

    return (
      <div
        className={`w-full px-3 transform translate-x-[${drag.x}px] translate-y-[${drag.y}px] ${
          dragTriggered.current ? "" : "transition-transform duration-200 ease-in-out"
        }`}
      >
        {/* Header (custom drag) */}
        <div
          className="flex items-center justify-between pl-3 py-2 h-[60px] cursor-move select-none"
          onMouseDown={(e) => onHeaderMouseDown(e, idx, fl)}
        >
          <h2 className="text-sm font-bold uppercase text-[#000]">{fl.displayName}</h2>
          <div className="flex gap-4">
            <button onClick={() => openInNewWindow(fl)} className="cursor-pointer">
              <Assets.PopOut />
            </button>
            <button
              onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
              className="cursor-pointer"
            >
              <Assets.CircleCross />
            </button>
          </div>
        </div>

        <div className="flex h-[90%] px-3 mb-2 bg-[#b2b8be]/80 items-center rounded-xl">
          {renderContent(idx, fl.url, fl.filePath)}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50" />

      <div className="fixed z-50 flex flex-col top-[3%] bottom-[3%] left-[5%] right-[5%]">
        <div className="flex items-center justify-end h-[40px] mb-1">
          <button
            onClick={handleClose}
            className="bg-white rounded-full shadow p-0 hover:scale-105 transition w-8 h-8 items-center justify-center"
          >
            <Assets.Cross width={32} />
          </button>
        </div>

        <div className="flex-1 bg-white shadow-xl rounded-xl overflow-hidden px-2">
          <div className="flex justify-between p-5 h-full">
            {files.length ? (
              files.map((fl, idx) => renderComponent(idx, fl))
            ) : (
              <h2 className="m-auto text-xl font-bold">No Preview found</h2>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
