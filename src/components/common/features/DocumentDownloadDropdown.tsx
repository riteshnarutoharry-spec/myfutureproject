"use client";

import React, { useState } from "react";
import { z } from "zod";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@app/components/ui/dropdown-menu";
import { Assets } from "@app/components/assets";
import { Download, Eye } from "lucide-react";
import { Spinner } from "../Loader";

export interface DocumentOption {
  label: string;
  onClick: () => void;
  onView?: () => void;
}

const DocumentDownloadDropdownPropsSchema = z.object({
  // Array of document options with label, onclick, and onview functions
  documents: z.array(z.object({
    label: z.string(),
    onClick: z.function().returns(z.void()),
    onView: z.function().returns(z.void()).optional(),
    icon: z.any().optional(),
  })).optional(),
  onOpen: z.function().returns(z.void()).optional(),
  // Download all function
  onDownloadAll: z.function().returns(z.void()).optional(),
  // Custom className
  className: z.string().optional(),
  isLoading: z.boolean().optional(),
});

type DocumentDownloadDropdownProps = z.infer<typeof DocumentDownloadDropdownPropsSchema>;

export const DocumentDownloadDropdown: React.FC<DocumentDownloadDropdownProps> = ({
  documents = [],
  onDownloadAll,
  onOpen,
  className = "",
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && onOpen) {
      onOpen();
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <DropdownMenu
        open={isOpen}
        onOpenChange={handleOpenChange}
      >
        <DropdownMenuTrigger
          className="px-1 py-2 data-[state=open]:bg-selectedBorder/10 rounded-[8px]"
          asChild
        >
          <button className="flex items-center gap-1 cursor-pointer">
            <Download
              className={`w-5 h-5 ${
                isOpen ? "text-selectedBorder" : "text-muted-foreground"
              }`}
            />
            <Assets.ChevronDown
              className={`w-5 h-5 transform transition-transform duration-200 cursor-pointer ${
                isOpen ? "rotate-180 text-selectedBorder" : "text-muted-foreground"
              }`}
            />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="left"
          align="start"
          className="px-6 py-4 w-65 shadow-2xl rounded-[8px]"
        >
          <div className="text-sm font-semibold text-foreground mb-4">
            {isLoading ? "Loading documents..." : "Click to download documents"}
          </div>

          <div className="mt-2 space-y-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Spinner />
              </div>
            ) : documents.length > 0 ? (
              documents.map((doc, index) => (
                <DropdownMenuItem
                  key={index}
                  className="flex items-center justify-between gap-2 cursor-pointer border border-border rounded-[8px] text-xs h-[36px] px-2"
                  onSelect={(e) => e.preventDefault()}
                >
                  <div 
                    className="flex items-center gap-2 flex-1"
                    onClick={doc.onClick}
                  >
                    {doc.icon}
                    {doc.label}
                  </div>
                  <div className="flex items-center gap-1">
                    {doc.onView && (
                        <button
                          type="button"
                          className="w-6 h-6 flex items-center justify-center cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                            doc.onView?.();
                          }}
                        >
                          <Eye className="w-4 h-4 text-submitButton" />
                        </button>
                    )}
                  </div>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="text-sm text-muted-foreground py-2">No documents available</div>
            )}
            
            {/* Download All Button */}
            {onDownloadAll && documents.length > 1 && (
              <button
                className="flex items-center justify-center gap-1 cursor-pointer col-span-2 py-2 text-submitButton text-sm font-bold hover:opacity-80 transition-opacity w-full mt-4"
                onClick={onDownloadAll}
              >
                <Assets.downloadOrange /> Download All
              </button>
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default DocumentDownloadDropdown;
