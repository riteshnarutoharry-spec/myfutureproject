"use client";
import React, { useEffect, useRef, useState } from "react";
import { Input } from "../../ui/input";
import { Assets } from "../../assets";
import { boolean, object, string, z } from "zod";
import { useForm, useController, useWatch } from "react-hook-form";
import { Eye } from "lucide-react";
import { useUploadDocMutation, useDownloadDocQuery } from "@app/lib/services/api";
import Toaster from "../Toaster";
import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import DocumentViewer from "../modals/documentViewer";
import { Spinner } from "../Loader";
import {
  clearCustomerUploadedDoc,
  resetIsExistDL,
  setCustomerUploadedDoc,
  setExistCustomer,
  setIsExistDL,
  toggleDocPreview,
} from "@app/lib/services/reducers";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { limitChars, uploadMutex } from "@app/lib/utils";
import { useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { USERROLES } from "@app/lib/ENUM";

export const AppUploadFileSchema = z.object({
  accept: z.string().optional(),
  label: z.string().optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  fileName: z.string().nullable().optional(),
  name: z.string().optional(),
  control: z.any().optional(),
  mainControl: z.any().optional(),
  enableReplace: z.boolean().optional(),
  enableSuccessMsg: z.boolean().optional(),
  enableEye: z.boolean().optional(),
  setFileObj: z.function().args(z.any()).returns(z.any()).optional(),
  setFileName: z.function().args(z.any()).returns(z.any()).optional(),
  openFileViewer: z.function().args(z.string()).returns(z.any()).optional(),
  doctype: z.number().optional(),
  onUploadSuccess: z.function().args(z.any()).returns(z.any()).optional(),
  s3Path: z.string().optional(),
  disabled: z.boolean().optional(),
  handleFormFileClear: z.function().args(z.any()).returns(z.any()).optional(),
  maxFileSize: z.number().optional(),
  isStaging: z.boolean().optional(),
  setPanNumber: z.function().args(z.string()).returns(z.any()).optional(),
  setGstNumber: z.function().args(z.string(), z.boolean(), z.string()).returns(z.any()).optional(),
  existingCustomerUpload: z.boolean().optional(),
  setLicenseNumber: z.function().args(z.string()).returns(z.any()).optional(),
  setExpiryDate: z.function().args(z.string()).returns(z.any()).optional(),
  setRegistrationDate: z.function().args(z.string()).returns(z.any()).optional(),
  setAddress: z.function().args(z.any()).returns(z.any()).optional(),
  setGSTFromPan: z.function().args(z.any()).returns(z.any()).optional(),
  isOcrRequired: z.boolean().default(true).optional(),
  setIfPanIsVerified: z
    .function()
    .args(z.boolean(), z.string().optional())
    .returns(z.any())
    .optional(),
  module: z.enum(["edit", "sidebar", "register"]).default("register").optional(),
});

type AppUploadFileProps = z.infer<typeof AppUploadFileSchema>;

export function AppUploadFile({
  accept = "*",
  label,
  placeholder = "Upload File",
  required = false,
  name,
  control,
  mainControl,
  fileName,
  setFileObj,
  setFileName,
  enableReplace = false,
  enableSuccessMsg = false,
  enableEye = false,
  openFileViewer,
  doctype,
  onUploadSuccess,
  s3Path,
  disabled,
  handleFormFileClear,
  maxFileSize = 15,
  isStaging = true,
  setPanNumber,
  setGstNumber,
  existingCustomerUpload = false,
  setLicenseNumber,
  setExpiryDate,
  setRegistrationDate,
  setAddress,
  setGSTFromPan,
  isOcrRequired = true,
  setIfPanIsVerified,
  module = "register",
}: AppUploadFileProps) {
  const userDetails = useSelector((state: RootState) => state.auth);

  const dispatch = useAppDispatch();
  const customerState = useAppSelector((s) => s.customer);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isControlled = !!(name && control);
  const fallback = useForm();
  const controller = useController({
    name: name || "",
    control: control || fallback.control,
    defaultValue: null,
    rules: {
      required: required ? `${label || "File"} is required` : false,
    },
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const [viewerKey, setViewerKey] = useState(0);
  const [open, setOpen] = useState(false);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localFileName, setLocalFileName] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [myDocumentId, setMyDocumentId] = useState<number | null>(null);
  const [uploadedS3Path, setUploadedS3Path] = useState<string | null>(null);
  const [customerId, stgCustomerId, selectedTypeId] = useWatch({
    control,
    name: ["customerId", "stgCustomerId", "typeId"],
  });

  
  const watchedMain = useWatch({
    control: mainControl?mainControl:control,
    name: [
      "typeId",
      "categoryId",
      "subCategoryId",
      "mapping.pharmacyIds",
      "mapping.doctorIds",
    ],
    // disabled: !mainControl, // Explicitly disable when no mainControl
  });
  
  const [
    selectedType,
    selectedCategory,
    selectedSubCategory,
    pharmacies,
    doctors,
  ] = mainControl ? watchedMain : [null, null, null, null, null];

  useEffect(() => {
    dispatch(resetIsExistDL());
  }, []);

  useEffect(() => {
    if (s3Path) {
      setUploadedS3Path(s3Path);
    }
  }, [s3Path]);
  useEffect(() => {
    if (fileName) {
      setLocalFileName(fileName);
    }
  }, [fileName]);
  const [uploadDocApi, uploadDocRes] = useUploadDocMutation();
  const [existDL, setExistDl] = useState<any[]>([]);
  const [isWaiting, setIsWaiting] = useState(false);
  const uploadDocument = async (payload: any) => {
    setIsWaiting(true);
    const unlock = await uploadMutex.acquire(); // ⏳ wait if someone else is uploading
    try {
      return await uploadDocApi(payload).unwrap(); // 🔥 actual upload
    } finally {
      unlock(); // 🔓 release lock for next upload
      setIsWaiting(false);
    }
  };
  const {
    data: downloadData,
    isFetching: isDownloading,
    refetch: refetchDownload,
    isSuccess: isDownloadSuccess,
  } = useDownloadDocQuery(uploadedS3Path ? { s3Path: uploadedS3Path } : skipToken);

  useEffect(() => {
    if (isDownloadSuccess) {
      if (downloadData?.data?.signedUrl) {
        setPreviewUrl(downloadData?.data?.signedUrl);
      }
    }
  }, [downloadData, isDownloadSuccess]);

  // useEffect(() => {
  //   setOpen(customerState?.isPreview);
  // }, [customerState?.isPreview]);

  const file: File | null = isControlled
    ? Array.isArray(controller.field.value) && controller.field.value.length > 0
      ? selectedFile
      : null
    : null;
  // let fileNameLocally = file?.name ?? fileName ?? "";
  const fileNameLocally = localFileName ?? file?.name ?? "";
  const error = isControlled ? controller.fieldState?.error?.message : "";

  const uniqueId = useMemo(() => Math.random().toString(36).slice(2), []);

  useEffect(() => {
    if (!selectedFile) return;

    if (doctype !== undefined) {
      let finalCustomerId = undefined;
      let finalIsStaging = isStaging;

      if (!stgCustomerId && userDetails?.userRole === USERROLES.DISTRIBUTIONADMIN) {
        finalIsStaging = false;
        finalCustomerId = customerId;
      } else if (!stgCustomerId && customerId) {
        finalCustomerId = customerId;
        finalIsStaging = true;
      } else if (stgCustomerId || customerId) {
        finalIsStaging = true;
        finalCustomerId = stgCustomerId || customerId;
      }


      const type = Number(selectedType);
      const cat = Number(selectedCategory);
      const subCat = Number(selectedSubCategory);
      const isGov = cat === 5;
      const isGroupHospital = subCat === 3;
      const uploadJson = {
        docTypes: [doctype],
        files: selectedFile,
        isStaging: finalIsStaging,
        isOcrRequired,
        customerTypeId: selectedTypeId,
        ...(finalCustomerId && { customerId: finalCustomerId }),
        ...(module == "sidebar" && {
          selectedType: pharmacies ? (type === 3 ? "DOCT" : isGov ? "GOV" : isGroupHospital ? "PGH" : "HOSP") :
            doctors ? "PCM" :
              type === 1 ? "PCM" : isGov ? "GOV" : isGroupHospital ? "PGH" : "HOSP"
        })
      };

      uploadDocument(uploadJson);
      // uploadDocApi(uploadJson);
    } else {
      if (isControlled) {
        controller.field.onChange(selectedFile);
      }
      setFileObj?.(selectedFile);
      setFileName?.(selectedFile.name);
    }
  }, [selectedFile, doctype]);

  const MAX_LEN = 40;

  const splitToMaxLines = (text: string, maxLen: number): string[] => {
    const words = text.replace(/\s*,\s*/g, ", ").split(" ");
    const lines: string[] = [];
    let current = "";

    for (const word of words) {
      const next = current ? `${current} ${word}` : word;

      if (next.length <= maxLen) {
        current = next;
      } else {
        lines.push(current);
        current = word;
      }
    }

    if (current) lines.push(current);
    return lines;
  };

  const rebalanceToFourLines = (lines: string[]): string[] => {
    while (lines.length < 4) {
      // find the longest line and split it
      const idx = lines.reduce(
        (maxIdx, line, i, arr) => (line.length > arr[maxIdx].length ? i : maxIdx),
        0
      );

      const words = lines[idx].split(" ");
      if (words.length < 2) break;

      const mid = Math.ceil(words.length / 2);
      const first = words.slice(0, mid).join(" ");
      const second = words.slice(mid).join(" ");

      lines.splice(idx, 1, first, second);
    }
    return lines;
  };

  const fillAddressLines = (
    fullAddress: string,
    city?: string,
    state?: string,
    pincode?: string,
    area?: string,
    pharmacyName?: string,
    cityId?: number,
    stateId?: number,
    gstCode?: string
  ) => {
    if (!fullAddress) {
      const empty = {
        address1: "",
        address2: "",
        address3: "",
        address4: "",
        city: city || "",
        area: area || "",
        state: state || "",
        pincode: pincode || "",
        pharmacyName: pharmacyName || "",
        cityId: cityId || null,
        stateId: stateId || null,
        gstCode: gstCode || "",
      };
      setAddress?.(empty);
      return empty;
    }

    let addressText = fullAddress
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ", ")
      .trim();

    // remove trailing pincode only
    if (pincode) {
      addressText = addressText.replace(new RegExp(`\\b${pincode}\\b`), "").trim();
    }

    // Initial split
    let lines = splitToMaxLines(addressText, MAX_LEN);

    // Rebalance if < 4
    lines = rebalanceToFourLines(lines);

    // Clamp if > 4
    if (lines.length > 4) {
      lines = [lines[0], lines[1], lines[2], lines.slice(3).join(" ").slice(0, MAX_LEN)];
    }

    const result = {
      address1: lines[0] || "",
      address2: lines[1] || "",
      address3: lines[2] || "",
      address4: lines[3] || "",
      city: city || "",
      area: area || "",
      state: state || "",
      pincode: pincode || "",
      pharmacyName: pharmacyName || "",
    };

    setAddress?.(result);
    return result;
  };

  const clearFileUI = () => {
    setSelectedFile(null);
    setMyDocumentId(null);
    setLocalFileName(null);
    setFileObj?.(null);
    setFileName?.(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    if (uploadDocRes.isSuccess) {
      // Receives the S3Path and store it in local state
      const document = uploadDocRes?.data?.data[0];
      const s3Path = document?.s3Path;

      if (s3Path) {
        setUploadedS3Path(s3Path);
      }

      if (selectedFile) {
        const documentId = uploadDocRes?.data.data[0].id;

        if (selectedFile && isControlled && documentId) {
          setMyDocumentId(documentId);

          const documentObject = {
            s3Path: document.s3Path || "",
            docTypeId: String(doctype) || null,
            fileName: selectedFile?.name || "",
            customerId: String(stgCustomerId ?? document?.customerId) ?? null,
            id: String(documentId) || null,
          };
          const currentValue = controller.field.value || [];

          const index = currentValue.findIndex(
            (doc: any) => doc.docTypeId === documentObject.docTypeId
          );

          const updatedArray = [...currentValue];

          if (index !== -1) {
            // 🔁 Replace existing object with same docTypeId
            updatedArray[index] = documentObject;
          } else {
            // ➕ Add new object
            updatedArray.push(documentObject);
          }

          const cleanedArray = updatedArray.filter((doc: any) =>
            Object.values(doc).some((v) => v !== "" && v !== null && v !== undefined)
          );

          if (document?.PANNumber) {
            setPanNumber?.(document.PANNumber);
            setGSTFromPan?.(document?.verificationData?.gstByPan?.records);
            setIfPanIsVerified?.(
              document?.verificationData?.panVerify.valid || false,
              document.PANNumber
            );
          }

          if (document?.GSTNumber) {
            setGstNumber?.(
              document.GSTNumber,
              document?.verificationData?.active,
              document?.verificationData?.type
            );
          }

          if (document?.LicenseNumber) {
            setLicenseNumber?.(document.LicenseNumber);
          }

          if (document?.ExpiryDate) {
            setExpiryDate?.(document.ExpiryDate);
          }

          if (document?.RegistrationDate) {
            setRegistrationDate?.(document.RegistrationDate);
          }

          const address = document?.PharmacyAddress || document?.Address || "";
          const name = document?.PharmacyName || document?.Name || "";
          if (
            address ||
            name ||
            document?.City ||
            document?.State ||
            document?.Pincode ||
            document?.Area
          ) {
            const addressObj = fillAddressLines(
              address,
              document.City,
              document.State,
              document.Pincode,
              document.Area,
              limitChars(name, 40)
            );

            setAddress?.({
              address1: addressObj.address1,
              address2: addressObj.address2,
              address3: addressObj.address3,
              address4: addressObj.address4,
              city: addressObj.city,
              area: addressObj.area,
              state: addressObj.state,
              pincode: addressObj.pincode,
              pharmacyName: limitChars(name || "", 40),
              cityId: document.cityId || null,
              stateId: document.stateId || null,
              gstCode: document.gstCode || "",
            });
          }

          controller.field.onChange(cleanedArray);
          onUploadSuccess?.(doctype);
        }
        setFileObj?.(selectedFile);
        setFileName?.(selectedFile.name);
      }

      const isLicenceAlreadyExist = uploadDocRes?.data?.data[0]?.statusCode == 203;

      if (module == "sidebar" && isLicenceAlreadyExist) {
        dispatch(
          setExistCustomer({
            existingCustomerId: (uploadDocRes as any).data?.data[0]?.customerId ?? null,
          })
        );
      }
      if (isLicenceAlreadyExist && customerState?.isCustomerCreateFlow) {
        if (customerState?.isExistDL == true) {
          setExistDl((prev: any[]) => [
            ...prev,
            {
              isExistDL: true,
              existDLCustomerId: document?.customerId ?? null,
              existDLCustomerIsStaging: document?.isStaging ?? null,
              existDLName: placeholder ?? "",
            },
          ]);
        } else {
          dispatch(
            setIsExistDL({
              isExistDL: true,
              existDLCustomerId: document?.customerId ?? null,
              existDLCustomerIsStaging: document?.isStaging ?? null,
              existDLName: placeholder ?? "",
            })
          );
        }
      }
      if (
        uploadDocRes?.data?.data?.[0]?.statusCode === 302 &&
        uploadDocRes.data?.data?.[0]?.isOwnDraft
      ) {
        dispatch(
          setIsExistDL({
            existingPopup: true,
            existDLCustomerId: uploadDocRes?.data.data[0].customerId ?? null,
          })
        );
      } else {
        Toaster({
          type: isLicenceAlreadyExist ? "warning" : Number(uploadDocRes?.data?.data?.[0]?.statusCode) === 202 ? "warning" : "success",
          title: "Upload document successful!",
          description: uploadDocRes?.data?.message || "Document uploaded successfully.",
          duration: 5000,
        });
      }

      if (!customerState?.isCustomerCreateFlow) {
        if (module === "sidebar") {
          setViewerKey((prev) => prev + 1);
        } else {
          setOpen(true);
        }
        if (module == "sidebar") {
          dispatch(toggleDocPreview(true));
        }
      } else {
        openFileViewer?.(previewUrl || "");
        dispatch(
          setCustomerUploadedDoc({
            docURL: previewUrl || "",
            filename: fileNameLocally,
          })
        );
      }
    } else if (uploadDocRes.isError) {
      setTimeout(() => {
        clearFileUI();
      }, 2000);

      if (
        (uploadDocRes as any).error?.data?.statusCode === 302 &&
        module == "sidebar"
      ) {
        dispatch(
          setExistCustomer({
            existingCustomerId: (uploadDocRes as any).error?.data?.data?.customerId ?? null,
          })
        );
      }

      if (isControlled) {
        if (myDocumentId) {
          const currentValue = controller.field.value || [];
          const updatedArray = currentValue.filter((id: number) => id !== myDocumentId);
          controller.field.onChange(updatedArray);
        }
      }

      if (fileInputRef.current) fileInputRef.current.value = "";
      let msg =
        ((uploadDocRes as any)?.error?.data?.message as string) ?? "Failed to upload document.";
      if (msg === "Internal server error") {
        msg = "Failed to upload document.";
      }
      Toaster({
        type: "warning",
        title: "Upload document failed!",
        description: msg,
        duration: 10000,
      });
    }
  }, [uploadDocRes]);

  const handleFileReplace = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setLocalFileName(e.target.files?.[0]?.name ?? null);
    setSelectedFile(file);

    if (file) {
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
    } else {
      setPreviewUrl(null);
    }
  };

  const deriveFlags = (docs: any[]) => ({
    isAddressProofUploaded: docs.some((d) => d.docTypeId === 11),
    isImageUpload: docs.some((d) => d.docTypeId === 1),
  });

  useEffect(() => {
    if (customerState?.isExistDL == null && existDL?.length !== 0) {
      dispatch(setIsExistDL(existDL[0]));
      setExistDl((prev: any[]) => prev?.filter((item) => item.existDLName !== (placeholder ?? "")));
    }
  }, [customerState?.isExistDL]);

  const handleClear = () => {
    if (customerState?.existDLName == placeholder) {
      setExistDl((prev: any[]) => prev?.filter((item) => item.existDLName !== (placeholder ?? "")));
      dispatch(resetIsExistDL());
    }
    dispatch(clearCustomerUploadedDoc());

    if (isControlled) {
      // Remove the document with the current doctype
      const currentValue = controller.field.value || [];
      const updatedValue = currentValue.filter((doc: any) => doc.docTypeId != doctype);
      controller.field.onChange(updatedValue);

      handleFormFileClear?.(deriveFlags(updatedValue));
    }
    if (s3Path) {
      setUploadedS3Path(null);
    }

    setLocalFileName(null);
    setSelectedFile(null);
    setFileObj?.(null);
    setFileName?.(null);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    if (customerState.isPreview == false) {
      if (module === "sidebar") {
        setViewerKey(0);
      } else {
        setOpen(false);
      }
    }
  }, [customerState]);

  {
  }

  return (
    <div>
      {label && (
        <div className="mx-2 my-2 font-semibold">
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </div>
      )}

      <div>
        <div className="p-2.5 text-sm flex items-center rounded-md border border-dashed border-selectedBorder bg-selectedBorder/8 cursor-pointer">
          <label
            className="flex-1 flex items-center min-w-0"
            htmlFor={`file-upload-${name ?? "unnamed"}-${doctype ?? "noType"}-${uniqueId}`}
          >
            {fileNameLocally ? (
              <span
                className="text-foreground truncate flex-1 overflow-hidden pr-3"
                title={fileNameLocally}
              >
                {fileNameLocally}
              </span>
            ) : (
              <div className="flex items-center justify-between w-full">
                <span className="text-foreground">
                  {placeholder.replaceAll("/", "/\u200B")}
                  {required && <span className="text-destructive">*</span>}
                </span>
                <Assets.Upload2 className="text-selectedBorder cursor-pointer ml-2 flex-shrink-0" />
              </div>
            )}
          </label>
          {fileNameLocally && (
            <div className="ml-3 flex items-center gap-2">
              {enableReplace && (
                <button
                  type="button"
                  onClick={handleFileReplace}
                  className="flex items-center text-selectedBorder hover:text-selectedBorder/80 text-sm cursor-pointer"
                >
                  Replace
                </button>
              )}

              {enableEye && uploadedS3Path && (
                <button
                  className="cursor-pointer"
                  type="button"
                  disabled={previewUrl ? false : true}
                  onClick={() => {
                    if (previewUrl) {
                      if (customerState?.isCustomerCreateFlow) {
                        openFileViewer?.(previewUrl);
                        dispatch(
                          setCustomerUploadedDoc({
                            docURL: previewUrl,
                            filename: fileNameLocally,
                          })
                        );
                      }
                      if (!customerState?.isCustomerCreateFlow) {
                        setOpen(true);
                        if (module == "sidebar") {
                          setViewerKey((prev) => prev + 1);
                          dispatch(toggleDocPreview(true));
                        }
                      }
                      dispatch(toggleDocPreview(true));
                    } else if (uploadedS3Path) {
                      refetchDownload().then((res: any) => {
                        const signedUrl = res?.data?.data?.signedUrl;
                        if (signedUrl) {
                          setPreviewUrl(signedUrl);
                          if (module === "sidebar") {
                            setViewerKey((prev) => prev + 1);
                            dispatch(toggleDocPreview(true));
                          }
                          if (customerState?.isCustomerCreateFlow) {
                            openFileViewer?.(signedUrl);
                            dispatch(
                              setCustomerUploadedDoc({
                                docURL: signedUrl,
                                filename: fileNameLocally,
                              })
                            );
                          }
                          if (!customerState?.isCustomerCreateFlow) {
                            setOpen(true);
                            if (module == "sidebar") {
                              setViewerKey((prev) => prev + 1);
                              dispatch(toggleDocPreview(true));
                            }
                          }
                          dispatch(toggleDocPreview(true));
                        }
                      });
                    }
                  }}
                >
                  <Eye
                    className={
                      previewUrl
                        ? "text-submitButton" // grey when true
                        : "text-gray-400" // default color
                    }
                  />
                </button>
              )}
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex items-center text-foreground hover:text-danger text-sm cursor-pointer"
                >
                  {uploadDocRes?.isLoading || isWaiting ? <Spinner /> : <Assets.Remove />}{" "}
                </button>
              )}
            </div>
          )}

          <Input
            id={`file-upload-${name ?? "unnamed"}-${doctype ?? "noType"}-${uniqueId}`}
            ref={fileInputRef}
            type="file"
            accept={accept}
            className="hidden"
            // onChange={handleFileChange}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > maxFileSize * 1024 * 1024) {
                setLocalError(
                  `File size exceeds ${maxFileSize} MB limit. Please upload a smaller file.`
                );
                e.target.value = "";
              } else {
                setLocalError("");
                handleFileChange(e);
              }
            }}
            disabled={disabled}
          />
        </div>
        {localError && <div className="text-sm text-destructive mt-1">{localError}</div>}

        {/* {error && <p className="mt-1 text-sm text-destructive">{error}</p>} */}

        {fileNameLocally && enableSuccessMsg && (
          <p className="mt-1 text-xs flex items-center gap-1 text-active">
            <Assets.CheckOutIcon className="w-3 h-3" />
            File successfully uploaded
          </p>
        )}
      </div>
      <DocumentViewer
        key={module === "sidebar" ? viewerKey : undefined}
        sideViewContent
        forceClose={true}
        open={
          module === "sidebar"
            ? !!previewUrl && viewerKey > 0 && customerState.isPreview
            : !!previewUrl && open
        }
        onClose={() => {
          if (module === "sidebar") {
            dispatch(toggleDocPreview(false));
            setViewerKey(0);
          } else {
            setOpen(false);
          }
        }}
        fileUrl={previewUrl || ""}
        // fileUrl={previewUrl || (downloadData as any)?.data?.signedUrl || ""}
        // fileName={localFileName || fileName || undefined}
        fileName={fileNameLocally || undefined}
      />
    </div>
  );
}
