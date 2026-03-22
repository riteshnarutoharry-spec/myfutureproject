import { useState } from "react";

const FileViewer = () => {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [fileLabel, setFileLabel] = useState("");

  const openViewer = (label: string, url: string) => {
    setFileLabel(label);
    setFileUrl(url);
    setIsViewerOpen(true);
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
    setFileUrl("");
    setFileLabel("");
  };

  return (
    <>
      {/* Button to trigger */}
      <button
        onClick={() =>
          openViewer(
            "Sample PDF",
            "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
          )
        }
        className="w-[272px] h-[34px] border rounded-lg text-sm hover:bg-muted/20 flex items-center gap-2 px-2"
      >
        Open PDF
      </button>

      {/* Manual iFrame Viewer */}
      {isViewerOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
          <div className="relative bg-white rounded-3xl shadow-lg overflow-hidden w-[900px] h-[750px]">
            {/* Close Button (outside top-right corner) */}
            <button
              onClick={closeViewer}
              className="absolute -top-4 -right-4 bg-white rounded-full shadow p-2 hover:scale-105"
            >
              ❌
            </button>

            <div className="p-4 font-bold text-lg">{fileLabel}</div>

            {fileUrl.endsWith(".pdf") ? (
              <iframe
                src={fileUrl}
                title="PDF Viewer"
                width="100%"
                height="100%"
                className="rounded-b-3xl"
              />
            ) : (
              <img
                src={fileUrl}
                alt={fileLabel}
                className="w-full h-full object-contain rounded-b-3xl"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default FileViewer;
