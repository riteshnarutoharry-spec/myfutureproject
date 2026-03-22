
import { CircleCheck, CircleX, Download, Eye, Plus } from "lucide-react"
import { AppUploadFile } from "@app/components";
import { useState } from "react";
import { Assets } from "@app/components/assets";



type viewDocuentProps = {
  fileName?: string;
  setFileName?: (val?: string) => void;
};

export const ViewDocument = ({
  fileName,
  setFileName,
}: viewDocuentProps) => {

  return (
    <div className="space-y-6 text-sm text-foreground px-4">
      {/* Original Hospital Order */}
      <div className="border rounded-lg p-4 flex justify-between items-center shadow-sm">
        <div>
          <h4 className="text-sm font-semibold text-foreground">Original Hospital Order</h4>
          <div className="text-muted-foreground font-medium flex items-center gap-2 mt-1">
            Orderhspfilename.csv
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-selectedBorder cursor-pointer" />
              <div className="w-px h-4 bg-border" /> {/* Divider */}
              <Download className="w-4 h-4 text-selectedBorder cursor-pointer" />
            </div>
          </div>
        </div>
      </div>

      {/* Upload Proof Of Delivery */}
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-foreground">
          Claim Document
        </h3>
        <div className="border rounded-lg mt-4 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-sm">
          {/* Left Section (DT Invoice Details) */}
          <div>
            <h4 className="text-sm font-semibold text-foreground">DT Generated Invoice</h4>
            <div className="text-muted-foreground font-medium flex items-center gap-2 mt-1">
              Invoicehspfilena.pdf
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-selectedBorder cursor-pointer" />
                <div className="w-px h-4 bg-border" />
                <Download className="w-4 h-4 text-selectedBorder cursor-pointer" />
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              INVC001 | 05/03/2025
            </div>
          </div>

          {/* Right Section (Upload Proof) */}
          <div>
            <h4 className="text-sm font-semibold text-foreground">Proof Of Delivery<span className="text-selectedBorder ml-0.5">*</span></h4>
            <AppUploadFile
              fileName={fileName}
              setFileName={setFileName}
              enableReplace={true}
              enableSuccessMsg={true}
            />
            <div className="flex flex-row mt-1 gap-1">
            <CircleCheck className="w-6 h-6 text-selectedBorder"/>
            <CircleX className="w-6 h-6 text-muted-foreground"/>
            </div>
          </div>
        </div>
        <div className="border rounded-lg mt-4 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-sm">
          {/* Left Section (DT Invoice Details) */}
          <div>
            <h4 className="text-sm font-semibold text-foreground">DT Generated Invoice</h4>
            <div className="text-muted-foreground font-medium flex items-center gap-2 mt-1">
              Invoicehspfilena.pdf
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-selectedBorder cursor-pointer" />
                <div className="w-px h-4 bg-border" />
                <Download className="w-4 h-4 text-selectedBorder cursor-pointer" />
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              INVC001 | 05/03/2025
            </div>
          </div>

          {/* Right Section (Upload Proof) */}
          <div>
            <h4 className="text-sm font-semibold text-foreground">Proof Of Delivery<span className="text-selectedBorder ml-0.5">*</span></h4>
            <AppUploadFile
              fileName={fileName}
              setFileName={setFileName}
              enableReplace={true}
              enableSuccessMsg={true}
            />
            <div className="flex flex-row mt-1 gap-1">
            <CircleCheck className="w-6 h-6 text-selectedBorder"/>
            <CircleX className="w-6 h-6 text-muted-foreground"/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


