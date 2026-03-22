"use client";

import React, { useEffect, useRef, useState } from "react";
import { PopupModal } from "@app/components";
import { Button } from "@app/components/ui/button";
import { useGetSignedUrlMutation } from "@app/lib/services/api/order";

type ViewComparisonModalProps = {
  isOpen: boolean;
  onClose: () => void;
  s3Url: string;
  title?: string;
  rightPanelContent?: React.ReactNode;
  showCheckoutButton?: boolean;
  onCheckout?: () => void;
  checkoutDisabled?: boolean;
  buttonText?: string;
};

export default function ViewComparisonModal({
  isOpen,
  onClose,
  s3Url,
  title = "Comparison Preview",
  rightPanelContent,
  showCheckoutButton = false,
  onCheckout,
  checkoutDisabled = false,
  buttonText = "Checkout",
}: ViewComparisonModalProps) {
  // Document viewer states
  const [getSignedUrlApi, getSignedUrlRes] = useGetSignedUrlMutation();
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Fetch signed URL when modal opens
  useEffect(() => {
    if (isOpen && s3Url) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      getSignedUrlApi({ s3FileLink: s3Url });
    }
  }, [isOpen, s3Url]);

  const signedUrl = getSignedUrlRes?.data?.data?.signedUrl;
  const filePath = s3Url;
  const fileName = filePath?.split("/").pop() || "";
  const ext = fileName?.split(".").pop()?.toLowerCase();
  const isImage = ["jpg", "jpeg", "png"].includes(ext || "");
  const isIframe = ["pdf", "txt", "xlsx", "xls", "csv", "doc", "docx"].includes(ext || "");
  const iframeSrc = isIframe
    ? `https://docs.google.com/gview?url=${encodeURIComponent(signedUrl || "")}&embedded=true`
    : signedUrl;

  const zoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const zoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 1));
  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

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

  const handleClose = () => {
    onClose();
    getSignedUrlRes.reset();
  };

  return (
    <PopupModal
      isOpen={isOpen}
      onClose={handleClose}
      title={""}
      description={""}
      showCloseButton={false}
      className="min-w-10/12 max-h-11/12 overflow-hidden pl-4 pr-1"
    >
      <div className="flex flex-col md:flex-row gap-4 h-[80vh] border-0">
        {/* Left Panel - Document Viewer */}
        <div className="w-full md:w-5/12 h-full rounded-lg overflow-hidden bg-[#f5f6f7]">
          {getSignedUrlRes.isLoading || !signedUrl ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : getSignedUrlRes.isError ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <p className="mt-2">Failed to load document</p>
              <button
                className="mt-3 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                onClick={() => getSignedUrlApi({ s3FileLink: s3Url })}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="relative w-full h-full overflow-hidden rounded-lg">
              {isImage && (
                <div className="absolute top-3 right-3 z-10 flex gap-2 bg-none rounded-md shadow p-1 bg-white">
                  <button className="cursor-pointer px-2 font-bold" onClick={zoomIn}>
                    ＋
                  </button>
                  <button className="cursor-pointer px-2 font-bold" onClick={zoomOut}>
                    －
                  </button>
                  <button className="cursor-pointer px-2 font-bold" onClick={resetZoom}>
                    ⟳
                  </button>
                </div>
              )}
              <div
                className={`w-full h-full origin-center cursor-grab active:cursor-grabbing transform 
translate-x-[${offset.x}px] translate-y-[${offset.y}px] scale-[${zoom}] 
${isDragging.current ? "" : "transition-transform duration-150 ease-out"}`}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
              >
                {isImage && signedUrl ? (
                  <img
                    src={signedUrl}
                    alt={fileName || "document"}
                    className="w-full h-full object-contain rounded-lg select-none"
                    draggable={false}
                  />
                ) : isIframe && signedUrl ? (
                  <iframe
                    src={iframeSrc}
                    key={iframeSrc}
                    title={fileName || "document"}
                    className="w-full h-full border-0 rounded-lg"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <p className="mt-2">Preview not available</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Custom Content */}
        <div className="w-full md:w-7/12 h-full flex flex-col">
          <div className="text-xl font-semibold text-start">{title}</div>
          <div className="pr-0 md:pr-4 pt-2 flex-1 overflow-y-auto">{rightPanelContent}</div>

          {/* Checkout Button */}
          {showCheckoutButton && (
            <div className="sticky bottom-0 left-0 right-0 bg-primary-foreground border-t border-border py-4 px-4 shadow-lg">
              <Button
                type="submit"
                variant="gradient"
                className="w-full py-6 text-sm bg-selectedBorder hover:bg-orange-600"
                onClick={onCheckout}
                disabled={checkoutDisabled}
              >
                {buttonText}
              </Button>
            </div>
          )}
        </div>
      </div>
    </PopupModal>
  );
}
