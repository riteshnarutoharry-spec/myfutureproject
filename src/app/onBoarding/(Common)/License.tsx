"use client";
import { AppTextInput, AppCalendar, AppUploadFile, AppSelect, PopupModal } from "@app/components";
import {
  Control,
  Controller,
  FieldValues,
  useController,
  UseFormSetValue,
  useFormState,
  useWatch,
} from "react-hook-form";
import { Info } from "lucide-react";
import { useLicenseTypesQuery, useValidateLicenseMutation, useVerifyPANGSTNumberMutation } from "@app/lib/services/api";
import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import Toaster from "@app/components/common/Toaster";
import { skipToken } from "@reduxjs/toolkit/query";
import type { Path } from "react-hook-form";
import { Assets } from "@app/components/assets";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { Button } from "@app/components/ui/button";
import { useDeleteDraftMutation } from "@app/lib/services/api/customer/api";
import { resetIsExistDL, setExistCustomer, setIsExistDL } from "@app/lib/services/reducers";
import { useParams, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { HoverPopover } from "@app/components/ui/popover";

export const getDateInCorrectFormat = (dateString: string): Date | null => {
  if (!dateString) return null;
  const normalized = dateString.replace(/[./]/g, "-");
  const parts = normalized.split("-");
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // Month is 0-based
  const year = parseInt(parts[2], 10);
  const date = new Date(year, month, day);
  if (isNaN(date.getTime())) return null;

  return date;
};

export const Series20Licenses = ({
  control,
  mainControl,
  sidebar,
  setValue,
  existingDocs,
  existingCustomerUpload = false,
  setOcrCity,
  setOcrState,
  licencesData,
  setOcrCityOptions,
  setOcrStateOptions,
  editOnboarding = false,
  validateLicense
}: {
  control: Control;
  mainControl?: Control;
  sidebar: boolean;
  setValue?: UseFormSetValue<any>;
  existingDocs?: any;
  existingCustomerUpload?: boolean;
  setOcrCity?: (city: string) => void;
  setOcrState?: (state: string) => void;
  licencesData?: {
    code: string;
    name: string;
    id: number;
    docTypeId: number;
    docType: { code: string; name: string; id: string }[];
  }[];
  setOcrCityOptions?: Dispatch<SetStateAction<{ areas: any[]; label: string; value: number }[]>>;
  setOcrStateOptions?: Dispatch<
    SetStateAction<{ label: string; value: number; gstCode: string }[]>
  >;
  editOnboarding?: boolean;
  validateLicense?: (path: string) => void;
}) => {
  const itemClass = sidebar ? "ml-2" : "col-span-1 ml-2 mt-2";
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const customerState = useAppSelector((s) => s.customer);
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  return (
    <>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md text-foreground font-semibold">
          20
          {(mandatoryField["licenceDetails.licence[0].isFileUploaded"] || mandatoryField["licenceDetails.licence[0].licenceNo"] || mandatoryField["licenceDetails.licence[0].licenceValidUpto"]) && <span className="text-danger">*</span>}

          <HoverPopover
            trigger={<Info className="w-3 h-3 text-disabledDark" />}
            className="w-auto p-0 bg-foreground rounded-[8px]"
            side="right"
          >
            <div className="flex items-center font-bold gap-1 p-1 text-sm text-primary-foreground m-1">
              <span>
                Required for retail sale of regular medicines.
              </span>
            </div>
          </HoverPopover>
        </label>
        <Controller
          name={`licenceDetails.licence.${0}.licenceDocTypeId`}
          control={control}
          render={({ field }) => {
            const targetLicence = licencesData?.find((licence) => licence.code === "LIC20");
            const matchedDoc = existingDocs?.find(
              (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
            );
            return (
              <AppUploadFile
                placeholder="Upload 20 license"
                module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                accept=".pdf, .jpg, .jpeg, .png"
                required={mandatoryField["licenceDetails.licence[0].isFileUploaded"]}
                name="customerDocs"
                control={control}
                mainControl={mainControl}
                enableEye={true}
                doctype={Number(targetLicence?.docTypeId) || 0}
                openFileViewer={(url) => setViewerUrl(url)}
                fileName={matchedDoc?.fileName}
                s3Path={matchedDoc?.s3Path}
                existingCustomerUpload={existingCustomerUpload}
                handleFormFileClear={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${0}.isFileUploaded`, false, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                onUploadSuccess={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${0}.isFileUploaded`, true, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue(`licenceDetails.registrationDate`, new Date());
                    setValue?.(`licenceDetails.licence.${0}.licenceTypeId`, targetLicence?.id);
                    setValue?.(
                      `licenceDetails.licence.${0}.licenceDocTypeId`,
                      targetLicence?.docTypeId
                    );
                  }
                }}
                setLicenseNumber={(licence: string) => {
                  if (licence && setValue) {
                    setValue(`licenceDetails.licence.${0}.licenceNo`, licence, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                setExpiryDate={(date: string) => {
                  const formattedDate = getDateInCorrectFormat(date);
                  if (formattedDate && setValue) {
                    setValue(
                      `licenceDetails.licence.${0}.licenceValidUpto`,
                      new Date(formattedDate),
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
                setAddress={(addr: any) => {
                  if (setValue && !existingCustomerUpload) {
                    setValue("generalDetails.address1", addr.address1 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address2", addr.address2 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address3", addr.address3 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address4", addr.address4 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.city", addr.city || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.area", addr.area || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.state", addr.state || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.pincode", addr.pincode || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.name", addr.pharmacyName || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    if (setOcrCityOptions) {
                      const cityIdNum =
                        typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                      setOcrCityOptions([
                        {
                          label: addr.city || "",
                          value: cityIdNum,
                          areas: [],
                        },
                      ]);
                    }
                    if (addr.stateId && setOcrStateOptions) {
                      const stateIdNum =
                        typeof addr.stateId === "string" ? parseInt(addr.stateId) : addr.stateId;
                      setOcrStateOptions([
                        { label: addr.state || "", value: stateIdNum, gstCode: addr.gstCode || "" },
                      ]);
                    }
                    if (setOcrCity) setOcrCity(addr.city || "");
                    if (setOcrState) setOcrState(addr.state || "");
                  }
                }}
              />
            );
          }}
        />
        <FieldError control={control} name={`licenceDetails.licence.${0}.isFileUploaded`} />
      </div>
      {(customerState?.isPreview && customerState?.isCustomerCreateFlow) && (<div></div>)}
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppTextInput
          label="Drug license number"
          validation={{ required: mandatoryField["licenceDetails.licence[0].licenceNo"] }}
          name={`licenceDetails.licence.${0}.licenceNo`}
          control={control}
          onBlur={() => validateLicense?.(`licenceDetails.licence.${0}.licenceNo`)}
        />
      </div>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppCalendar
          placeholder="Expiry date"
          name={`licenceDetails.licence.${0}.licenceValidUpto`}
          control={control}
          required={mandatoryField["licenceDetails.licence[0].licenceValidUpto"]}
          floatPlaceholder={true}
        />
      </div>

      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md text-foreground font-semibold">
          21
          {(mandatoryField["licenceDetails.licence[1].isFileUploaded"] || mandatoryField["licenceDetails.licence[1].licenceNo"] || mandatoryField["licenceDetails.licence[1].licenceValidUpto"]) && <span className="text-danger">*</span>}
          <HoverPopover
            trigger={<Info className="w-3 h-3 text-disabledDark" />}
            className="w-auto p-0 bg-foreground rounded-[8px]"
            side="right"
          >
            <div className="flex items-center font-bold gap-1 p-1 text-sm text-primary-foreground m-1">
              <span>
                Required for retail sale of regular medicines.
              </span>
            </div>
          </HoverPopover>
        </label>
        <Controller
          name={`licenceDetails.licence.${1}.licenceDocTypeId`}
          control={control}
          render={({ field }) => {
            const targetLicence = licencesData?.find((licence) => licence.code === "LIC21");
            const matchedDoc = existingDocs?.find(
              (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
            );
            return (
              <AppUploadFile
                placeholder="Upload 21 license"
                module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                accept=".pdf, .jpg, .jpeg, .png"
                required={mandatoryField["licenceDetails.licence[1].isFileUploaded"]}
                name="customerDocs"
                control={control}
                mainControl={mainControl}
                enableEye={true}
                doctype={Number(targetLicence?.docTypeId) || 0}
                fileName={matchedDoc?.fileName}
                s3Path={matchedDoc?.s3Path}
                existingCustomerUpload={existingCustomerUpload}
                handleFormFileClear={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${1}.isFileUploaded`, false, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                onUploadSuccess={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${1}.isFileUploaded`, true, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue?.(`licenceDetails.licence.${1}.licenceTypeId`, targetLicence?.id);
                    setValue?.(
                      `licenceDetails.licence.${1}.licenceDocTypeId`,
                      targetLicence?.docTypeId
                    );
                  }
                }}
                setLicenseNumber={(licence: string) => {
                  if (licence && setValue) {
                    setValue(`licenceDetails.licence.${1}.licenceNo`, licence, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                setExpiryDate={(date: string) => {
                  const formattedDate = getDateInCorrectFormat(date);
                  if (formattedDate && setValue) {
                    setValue(
                      `licenceDetails.licence.${1}.licenceValidUpto`,
                      new Date(formattedDate),
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
              />
            );
          }}
        />
        <FieldError control={control} name={`licenceDetails.licence.${1}.isFileUploaded`} />
      </div>
      {(customerState?.isPreview && customerState?.isCustomerCreateFlow) && (<div></div>)}
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppTextInput
          label="Drug license number"
          validation={{ required: mandatoryField["licenceDetails.licence[1].licenceNo"] }}
          name={`licenceDetails.licence.${1}.licenceNo`}
          control={control}
          onBlur={() => validateLicense?.(`licenceDetails.licence.${1}.licenceNo`)}
        />
      </div>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppCalendar
          placeholder="Expiry date"
          name={`licenceDetails.licence.${1}.licenceValidUpto`}
          control={control}
          required={mandatoryField["licenceDetails.licence[1].licenceValidUpto"]}
          floatPlaceholder={true}
        />
      </div>
    </>
  );
};

export const Series21Licenses = ({
  control,
  mainControl,
  sidebar,
  docNo,
  setValue,
  existingDocs,
  existingCustomerUpload = false,
  setOcrCity,
  setOcrState,
  licencesData,
  setOcrCityOptions,
  setOcrStateOptions,
  editOnboarding = false,
  validateLicense
}: {
  control: Control;
  mainControl?: Control;
  sidebar: boolean;
  docNo?: number;
  setValue?: UseFormSetValue<any>;
  existingDocs?: any;
  existingCustomerUpload?: boolean;
  setOcrCity?: (city: string) => void;
  setOcrState?: (state: string) => void;
  setOcrCityOptions?: Dispatch<SetStateAction<{ areas: any[]; label: string; value: number }[]>>;
  setOcrStateOptions?: Dispatch<
    SetStateAction<{ label: string; value: number; gstCode: string }[]>
  >;
  licencesData?: {
    code: string;
    name: string;
    id: number;
    docTypeId: number;
    docType: { code: string; name: string; id: string }[];
  }[];
  editOnboarding?: boolean;
  validateLicense?: (path: string) => void;
}) => {
  const itemClass = sidebar ? "ml-2" : "col-span-1 ml-2 mt-2";
  const customerState = useAppSelector((s) => s.customer);
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  return (
    <>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md text-foreground font-semibold">
          20B
          {(mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].isFileUploaded`] || mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].licenceNo`] || mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].licenceValidUpto`]) && <span className="text-danger">*</span>}
          <HoverPopover
            trigger={<Info className="w-3 h-3 text-disabledDark" />}
            className="w-auto p-0 bg-foreground rounded-[8px]"
            side="right"
          >
            <div className="flex items-center font-bold gap-1 p-1 text-sm text-primary-foreground m-1">
              <span>
                Required for wholesale distributor.
              </span>
            </div>
          </HoverPopover>
        </label>
        <Controller
          name={`licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceDocTypeId`}
          control={control}
          render={({ field }) => {
            const targetLicence = licencesData?.find((licence) => licence.code === "LIC20B");
            const matchedDoc = existingDocs?.find(
              (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
            );
            return (
              <AppUploadFile
                placeholder="Upload 20B license"
                module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                accept=".pdf, .jpg, .jpeg, .png"
                required={mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].isFileUploaded`]}
                name="customerDocs"
                control={control}
                mainControl={mainControl}
                enableEye={true}
                doctype={Number(targetLicence?.docTypeId) || 0}
                fileName={matchedDoc?.fileName}
                s3Path={matchedDoc?.s3Path}
                existingCustomerUpload={existingCustomerUpload}
                handleFormFileClear={() => {
                  if (setValue) {
                    setValue(
                      `licenceDetails.licence.${docNo === 1 ? 0 : 2}.isFileUploaded`,
                      false,
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
                onUploadSuccess={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${docNo === 1 ? 0 : 2}.isFileUploaded`, true, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue(`licenceDetails.registrationDate`, new Date());
                    setValue?.(
                      `licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceTypeId`,
                      targetLicence?.id
                    );
                    setValue?.(
                      `licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceDocTypeId`,
                      targetLicence?.docTypeId
                    );
                  }
                }}
                setLicenseNumber={(licence: string) => {
                  if (licence && setValue) {
                    setValue(`licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceNo`, licence, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                setExpiryDate={(date: string) => {
                  const formattedDate = getDateInCorrectFormat(date);
                  if (formattedDate && setValue) {
                    setValue(
                      `licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceValidUpto`,
                      new Date(formattedDate),
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
                setAddress={(addr: any) => {
                  if (setValue && !existingCustomerUpload) {
                    setValue("generalDetails.address1", addr.address1 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address2", addr.address2 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address3", addr.address3 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.address4", addr.address4 || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.city", addr.city || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.area", addr.area || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.state", addr.state || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.pincode", addr.pincode || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue("generalDetails.name", addr.pharmacyName || "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    if (setOcrCityOptions) {
                      const cityIdNum =
                        typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                      setOcrCityOptions([
                        {
                          label: addr.city || "",
                          value: cityIdNum,
                          areas: [],
                        },
                      ]);
                    }
                    if (addr.stateId && setOcrStateOptions) {
                      const stateIdNum =
                        typeof addr.stateId === "string" ? parseInt(addr.stateId) : addr.stateId;
                      setOcrStateOptions([
                        { label: addr.state || "", value: stateIdNum, gstCode: addr.gstCode || "" },
                      ]);
                    }
                    if (setOcrCity) setOcrCity(addr.city || "");
                    if (setOcrState) setOcrState(addr.state || "");
                  }
                }}
              />
            );
          }}
        />
        <FieldError
          control={control}
          name={`licenceDetails.licence.${docNo === 1 ? 0 : 2}.isFileUploaded`}
        />
      </div>
      {(customerState?.isPreview && customerState?.isCustomerCreateFlow) && (<div></div>)}
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppTextInput
          label="Drug license number"
          validation={{ required: mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].licenceNo`] }}
          name={`licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceNo`}
          control={control}
          onBlur={() => validateLicense?.(`licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceNo`)}
        />
      </div>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppCalendar
          placeholder="Expiry date"
          name={`licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceValidUpto`}
          control={control}
          required={mandatoryField[`licenceDetails.licence[${docNo === 1 ? 0 : 2}].licenceValidUpto`]}
          floatPlaceholder={true}
        />
      </div>

      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md text-foreground font-semibold">
          21B
          {(mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].isFileUploaded`] || mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].licenceNo`] || mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].licenceValidUpto`]) && <span className="text-danger">*</span>}
          <HoverPopover
            trigger={<Info className="w-3 h-3 text-disabledDark" />}
            className="w-auto p-0 bg-foreground rounded-[8px]"
            side="right"
          >
            <div className="flex items-center font-bold gap-1 p-1 text-sm text-primary-foreground m-1">
              <span>
                Required for wholesale distributor.
              </span>
            </div>
          </HoverPopover>
        </label>
        <Controller
          name={`licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceDocTypeId`}
          control={control}
          render={({ field }) => {
            const targetLicence = licencesData?.find((licence) => licence.code === "LIC21B");
            const matchedDoc = existingDocs?.find(
              (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
            );
            return (
              <AppUploadFile
                placeholder="Upload 21B license"
                module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                accept=".pdf, .jpg, .jpeg, .png"
                required={mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].isFileUploaded`]}
                name="customerDocs"
                control={control}
                mainControl={control}
                enableEye={true}
                doctype={Number(targetLicence?.docTypeId) || 0}
                fileName={matchedDoc?.fileName}
                s3Path={matchedDoc?.s3Path}
                existingCustomerUpload={existingCustomerUpload}
                handleFormFileClear={() => {
                  if (setValue) {
                    setValue(
                      `licenceDetails.licence.${docNo === 1 ? 1 : 3}.isFileUploaded`,
                      false,
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
                onUploadSuccess={() => {
                  if (setValue) {
                    setValue(`licenceDetails.licence.${docNo === 1 ? 1 : 3}.isFileUploaded`, true, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    setValue?.(
                      `licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceTypeId`,
                      targetLicence?.id
                    );
                    setValue?.(
                      `licenceDetails.licence.${docNo === 1 ? 0 : 2}.licenceDocTypeId`,
                      targetLicence?.docTypeId
                    );
                  }
                }}
                setLicenseNumber={(licence: string) => {
                  if (licence && setValue) {
                    setValue(`licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceNo`, licence, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }}
                setExpiryDate={(date: string) => {
                  const formattedDate = getDateInCorrectFormat(date);
                  if (formattedDate && setValue) {
                    setValue(
                      `licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceValidUpto`,
                      new Date(formattedDate),
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      }
                    );
                  }
                }}
              />
            );
          }}
        />
        <FieldError
          control={control}
          name={`licenceDetails.licence.${docNo === 1 ? 1 : 3}.isFileUploaded`}
        />
      </div>
      {(customerState?.isPreview && customerState?.isCustomerCreateFlow) && (<div></div>)}
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppTextInput
          label="Drug license number"
          validation={{ required: mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].licenceNo`] }}
          name={`licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceNo`}
          control={control}
          onBlur={() => validateLicense?.(`licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceNo`)}
        />
      </div>
      <div className={itemClass}>
        <label className="flex items-center gap-1 ml-1 mb-3 text-md font-semibold invisible">
          1
        </label>
        <AppCalendar
          placeholder="Expiry date"
          name={`licenceDetails.licence.${docNo === 1 ? 1 : 3}.licenceValidUpto`}
          control={control}
          required={mandatoryField[`licenceDetails.licence[${docNo === 1 ? 1 : 3}].licenceValidUpto`]}
          floatPlaceholder={true}
        />
      </div>
    </>
  );
};

interface LicenseSectionProps {
  control: Control<any>;
  mainControl?: Control<any>;
  setValue?: UseFormSetValue<any>;
  sidebar: boolean;
  editOnboarding?: boolean;
  existingCustomerUpload?: boolean;
  setOcrState?: (state: string) => void;
  setOcrCity?: (city: string) => void;
  draftForm?: boolean;
  editSidebar?: boolean;
  setOcrCityOptions?: Dispatch<SetStateAction<{ areas: any[]; label: string; value: number }[]>>;
  setOcrStateOptions?: Dispatch<
    SetStateAction<{ label: string; value: number; gstCode: string }[]>
  >;
}
export const LicenseSection = <T extends FieldValues>({
  control,
  mainControl,
  setValue,
  sidebar,
  editOnboarding = false,
  existingCustomerUpload = false,
  setOcrState,
  setOcrCity,
  draftForm,
  editSidebar = false,
  setOcrCityOptions,
  setOcrStateOptions,
}: LicenseSectionProps) => {
  let type: number | null = null;
  const [typeId, categoryId, subCategoryId, existingDocs, licenceDetails, formCustomerName] = useWatch({
    control,
    name: ["typeId", "categoryId", "subCategoryId", "existingDocs", "licenceDetails", "generalDetails.name"],
  });

  const watchedMain = useWatch({
    control: mainControl ? mainControl : control,
    name: [
      "typeId",
      "categoryId",
      "subCategoryId",
      "mapping.pharmacyIds",
      "mapping.doctorIds",
    ],
    // disabled: !mainControl, // Explicitly disable when no mainControl
  });

  const licenceTypesObj = useAppSelector((s) => s.common.licenseTypeIds);


  useEffect(() => {
    licenceDetails?.licence?.forEach((lc: any, index: number) => {
      const basePath = `licenceDetails.licence.${index}`;

      if (!lc.licenceNo && !lc.licenceValidUpto) {
        if (lc.docTypeId !== undefined) {
          setValue?.(`${basePath}.docTypeId`, undefined, { shouldDirty: false });
        }
        if (lc.licenceTypeId !== undefined) {
          setValue?.(`${basePath}.licenceTypeId`, undefined, { shouldDirty: false });
        }
        return;
      }

      const docTypeIdFromMeta = licenceTypesObj[`docTypeId.${index}`];
      if (
        docTypeIdFromMeta &&
        lc.docTypeId !== docTypeIdFromMeta &&
        (lc.licenceNo || lc.licenceValidUpto)
      ) {
        setValue?.(`${basePath}.docTypeId`, docTypeIdFromMeta, {
          shouldDirty: false,
          shouldValidate: false,
          shouldTouch: false,
        });
      }

      const licenceTypeIdFromMeta = licenceTypesObj[`licenceTypeId.${index}`];
      if (
        licenceTypeIdFromMeta &&
        lc.licenceTypeId !== licenceTypeIdFromMeta
      ) {
        setValue?.(`${basePath}.licenceTypeId`, licenceTypeIdFromMeta, {
          shouldDirty: false,
          shouldValidate: false,
          shouldTouch: false,
        });
      }
    });
  }, [licenceDetails, licenceTypesObj, setValue]);


  const [
    selectedTypeId,
    category,
    subCategory,
    pharmacies,
    doctors,
  ] = mainControl ? watchedMain : [null, null, null, null, null];

  const customerState = useAppSelector((s) => s.customer);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [validateAPI, validateRes] = useValidateLicenseMutation();

  const values = control?._formValues || {};
  const selectedType = values.typeId;
  const selectedCategory = values.categoryId;
  const selectedSubCategory = values.subCategoryId;
  const [draftDeleteReq, draftDeleteRes] = useDeleteDraftMutation();
  const [existDL, setExistDl] = useState<any[]>([]);
  const [existingCustomer, setExistingCustomer] = useState<any[]>([]);
  const [licenceName, setLicenceName] = useState("");
  const [mounted, setMounted] = useState(false);
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  if (selectedType == 1 && selectedCategory == 1) type = 1;
  else if (selectedType == 1 && selectedCategory == 2) type = 2;
  else if (selectedType == 1 && selectedCategory == 3) type = 3;
  else if (selectedType == 2 && selectedCategory == 5) type = 6;
  else if (selectedType == 2) type = 4;
  else if (selectedType == 3) type = 5;

  const [licencesData, setLicencesData] = useState<
    {
      code: string;
      name: string;
      id: number;
      docTypeId: number;
      docType: { code: string; name: string; id: string }[];
    }[]
  >([]);

  const urlParams = useParams();
  const customerId = urlParams?.customerId ? Number(urlParams.customerId) : null;

  // Customer Licence API------------------------
  const params =
    selectedType && selectedType !== 0
      ? {
        typeId: selectedType,
        ...(selectedCategory && selectedCategory !== 0  && selectedType !==3 && { categoryId: selectedCategory }),
        ...(selectedSubCategory && selectedSubCategory !== 0 && selectedType !==3 && { subCategoryId: selectedSubCategory }),
      }
      : skipToken;
      
  const CustomerLicence = useLicenseTypesQuery(params);

  useEffect(() => {
    if (CustomerLicence.isSuccess) {
      if (CustomerLicence?.data?.data) {
        const licences = CustomerLicence.data.data;
        setLicencesData(licences);
        // licences.forEach((licence, index) => {
        //   const code = licence?.code?.toUpperCase();
        //   setValue?.(`licenceDetails.licence.${index}.licenceTypeId`, licence.id);
        //   setValue?.(`licenceDetails.licence.${index}.licenceDocTypeId`, licence.docTypeId);
        // });
      }
    } else if (CustomerLicence.isError) {
      const msg = CustomerLicence?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "Failed to load Licence Types!",
        description: msg,
        duration: 10000,
      });
    }
  }, [CustomerLicence]);
  // -----------------------------------------------
  const getValueByPath = (obj: any, path: string) => {
    const normalizedPath = path.replace(/\[(\d+)\]/g, '.$1');

    return normalizedPath.split('.').reduce((acc, key) => {
      if (!key) return acc;
      return acc?.[key];
    }, obj);
  };

  const validateLicense = (path: string) => {
    const licenceNo = getValueByPath(
      control._formValues,
      path
    );

    setLicenceName(path);
    if (!licenceNo) {
      if (customerState?.existDLName == path) {
        setExistDl((prev: any[]) =>
          prev?.filter(
            (item) => item.existDLName !== (path ?? "")
          ));
        dispatch(resetIsExistDL())
      }
      if (customerState.existingCustomerName == path) {
        setExistingCustomer((prev: any[]) =>
          prev.filter(
            (item) => item.existingCustomerName !== (path ?? "")
          ));
        dispatch(setExistCustomer(
          {
            existingCustomerId: null,
            existCustomerStaging: false,
            existingCustomerName: "",
          }
        ))
      }
    }
    else {
      const type = Number(selectedTypeId);
      const cat = Number(category);
      const subCat = Number(subCategory);
      const isGov = cat === 5;
      const isGroupHospital = subCat === 3;
      validateAPI({
        licenseNumber: String(licenceNo),
        ...(editOnboarding && !sidebar && customerId && { customerId: Number(customerId) }),
        ...(sidebar && {
          selectedType: pharmacies ? (type === 3 ? "DOCT" : isGov ? "GOV" : isGroupHospital ? "PGH" : "HOSP") :
            doctors ? "PCM" :
              type === 1 ? "PCM" : isGov ? "GOV" : isGroupHospital ? "PGH" : "HOSP",
        })
      });
    }
  };

  useEffect(() => {
    if (customerState?.isExistDL == null && existDL?.length !== 0) {
      dispatch(setIsExistDL(existDL[0]));
      setExistDl((prev: any[]) =>
        prev.filter(
          (item) => item.existDLName !== (licenceName ?? "")
        ));
    }
  }, [customerState?.isExistDL])

  useEffect(() => {
    if (customerState?.existingCustomerId == null && existingCustomer?.length !== 0) {
      dispatch(setExistCustomer(existingCustomer?.[0]));
      setExistingCustomer((prev: any[]) =>
        prev.filter(
          (item) => item.existingCustomerName !== (licenceName ?? "")
        ));
    }
  }, [customerState?.existingCustomerId])

  useEffect(() => {
  }, [customerState.existingCustomerName])

  useEffect(() => {
    if (validateRes.isSuccess) {
      if (customerState?.existDLName == licenceName) {
        dispatch(resetIsExistDL())
      }
      const fieldName = customerState.existingCustomerName;
      if (fieldName == licenceName || (fieldName == undefined)) {
        dispatch(setExistCustomer(
          {
            existingCustomerId: null,
            existCustomerStaging: false,
            existingCustomerName: "",
          }
        ))
      }
    }
    if (validateRes.isError) {
      const validateData =
        (validateRes?.error as any)?.data?.existingLicenceDetails?.data ??
        (validateRes?.error as any)?.data?.data;
      const isLicenceAlreadyExist = validateData?.statusCode == 203;
      if (!sidebar && (validateRes?.error as any)?.status == 302) {
      // if ((validateRes?.error as any)?.status == 302) {
        if (customerState.existingCustomerId !== null) {
          setExistingCustomer((prev: any[]) => [
            ...prev, {
              existingCustomerId: validateData?.customerId ?? null,
              existCustomerStaging: validateData?.isStaging ?? false,
              existingCustomerName: licenceName ?? "",
            }
          ])
        }
        else {
          dispatch(
            setExistCustomer({
              existingCustomerId: validateData?.customerId ?? null,
              existCustomerStaging: validateData?.isStaging ?? false,
              existingCustomerName: licenceName ?? "",
            })
          );
        }
      }
      if (isLicenceAlreadyExist && customerState?.isCustomerCreateFlow) {
        if (customerState?.isExistDL == true) {
          setExistDl((prev: any[]) => [
            ...prev, {
              isExistDL: true,
              existDLCustomerId: validateData?.customerId ?? null,
              existDLCustomerIsStaging: validateData?.isStaging ?? null,
              existDLName: licenceName ?? "",
            }])
        }
        else {
          dispatch(
            setIsExistDL({
              isExistDL: true,
              existDLCustomerId: validateData?.customerId ?? null,
              existDLCustomerIsStaging: validateData?.isStaging ?? null,
              existDLName: licenceName ?? "",
            })
          );
        }
      }
      let msg = (validateRes?.error as any)?.data?.existingLicenceDetails?.message;
      if ((validateRes?.error as any).data?.message) {
        msg = (validateRes?.error as any).data?.message;
      }
      if (validateData?.isOwnDraft) {
        dispatch(
          setIsExistDL(
            {
              existingPopup: true,
              existDLCustomerId: (validateRes?.error as any)?.data?.existingLicenceDetails?.data?.customerId ?? null
            }
          )
        )
      }
      else if (!(validateRes?.error as any)?.data?.data?.isOtherDraft) {
        if(!(validateData?.customerName === formCustomerName)){
            Toaster({
            type: "warning",
            title: "Warning",
            description: msg,
            duration: 10000,
          });
        }
      }
    }
  }, [validateRes]);

  const handleDelete = (stgCustomerId: number) => {
    if (!stgCustomerId) return;
    draftDeleteReq({ customerId: stgCustomerId });
  };

  useEffect(() => {
    if (draftDeleteRes.isSuccess) {
      Toaster({
        type: "success",
        title: "",
        description: draftDeleteRes?.data?.message,
        duration: 10000,
      });
      dispatch(setIsExistDL({ existingPopup: false }));
    }
    if (draftDeleteRes.isError) {
      Toaster({
        type: "danger",
        title: "",
        description: "Failed to delete draft",
        duration: 10000,
      });
    }
  }, [draftDeleteRes.isSuccess, draftDeleteRes.isError]);

  const wrapperClass = sidebar
    ? "grid grid-cols-3 gap-4"
    : `grid grid-cols-1 sm:grid-cols-2 md:${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-3"} gap-x-6 gap-y-4 px-6 py-4`;

  const renderLicenseUI = () => {
    switch (type) {
      case 1:
        return (
          <>
            <div className={wrapperClass}>
              <Series20Licenses
                control={control}
                mainControl={mainControl}
                sidebar={sidebar}
                editOnboarding={editOnboarding}
                setValue={setValue}
                existingDocs={existingDocs}
                existingCustomerUpload={existingCustomerUpload}
                setOcrCity={setOcrCity}
                setOcrState={setOcrState}
                licencesData={licencesData}
                setOcrCityOptions={setOcrCityOptions}
                setOcrStateOptions={setOcrStateOptions}
                validateLicense={validateLicense}
              />
            </div>
            {existingCustomerUpload && (
              <div>
                <GstPanUploadSection
                  control={control}
                  setValue={setValue}
                  existingCustomerUpload={existingCustomerUpload}
                />
              </div>
            )}
            <div className={wrapperClass}>
              <div className="ml-2">
                <label className={`flex items-center gap-1 ml-1 mb-1 text-md text-foreground font-semibold ${sidebar ? "mt-3" : ""}`} >
                  Pharmacy Image
                  {mandatoryField["isImageUpload"] ? <span className="text-danger">*</span> : <></>}
                </label>
                <div className="flex flex-col justify-start pt-2">
                  <AppUploadFile
                    placeholder="Upload"
                    module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                    accept=".pdf, .jpg, .jpeg, .png"
                    required={mandatoryField["isImageUpload"] || false}
                    name="customerDocs"
                    control={control}
                    mainControl={mainControl}
                    enableEye={true}
                    // disabled={editOnboarding}
                    existingCustomerUpload={existingCustomerUpload}
                    doctype={1}
                    {...(() => {
                      const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1);
                      return matchedDoc
                        ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                        : {};
                    })()}
                    handleFormFileClear={(flags) =>
                      setValue?.("isImageUpload", flags.isImageUpload, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onUploadSuccess={() => {
                      if (setValue) {
                        setValue(`isImageUpload`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        setValue(`isAddressProofUploaded`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                  <FieldError control={control} name={`isImageUpload`} />
                </div>
              </div>
            </div>
          </>
        );

      case 2:
        return (
          <>
            <div className={wrapperClass}>
              <Series21Licenses
                control={control}
                mainControl={mainControl}
                sidebar={sidebar}
                editOnboarding={editOnboarding}
                docNo={1}
                setValue={setValue}
                existingDocs={existingDocs}
                existingCustomerUpload={existingCustomerUpload}
                setOcrCity={setOcrCity}
                setOcrState={setOcrState}
                licencesData={licencesData}
                setOcrCityOptions={setOcrCityOptions}
                setOcrStateOptions={setOcrStateOptions}
                validateLicense={validateLicense}
              />
            </div>
            {existingCustomerUpload && (
              <GstPanUploadSection
                control={control}
                setValue={setValue}
                existingCustomerUpload={existingCustomerUpload}
              />
            )}
            <div className={wrapperClass}>
              <div className="ml-2">
                <label className={`flex items-center gap-1 ml-1 mb-1 text-md text-foreground font-semibold ${sidebar ? "mt-3" : ""}`} >
                  Pharmacy Image
                  {mandatoryField["isImageUpload"] ? <span className="text-danger">*</span> : <></>}
                </label>
                <div className="flex flex-col justify-start pt-2">
                  <AppUploadFile
                    placeholder="Upload"
                    module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                    accept=".pdf, .jpg, .jpeg, .png"
                    required={mandatoryField["isImageUpload"] || false}
                    name="customerDocs"
                    control={control}
                    mainControl={mainControl}
                    enableEye={true}
                    // disabled={editOnboarding}
                    existingCustomerUpload={existingCustomerUpload}
                    doctype={1}
                    {...(() => {
                      const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1);
                      return matchedDoc
                        ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                        : {};
                    })()}
                    handleFormFileClear={(flags) =>
                      setValue?.("isImageUpload", flags.isImageUpload, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onUploadSuccess={() => {
                      if (setValue) {
                        setValue(`isImageUpload`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        setValue(`isAddressProofUploaded`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                  <FieldError control={control} name={`isImageUpload`} />
                </div>
              </div>
            </div>
          </>
        );

      case 3:
        return (
          <>
            <div className={wrapperClass}>
              <Series20Licenses
                control={control}
                mainControl={mainControl}
                setValue={setValue}
                sidebar={sidebar}
                editOnboarding={editOnboarding}
                existingDocs={existingDocs}
                existingCustomerUpload={existingCustomerUpload}
                setOcrCity={setOcrCity}
                setOcrState={setOcrState}
                licencesData={licencesData}
                setOcrCityOptions={setOcrCityOptions}
                setOcrStateOptions={setOcrStateOptions}
                validateLicense={validateLicense}
              />
              <Series21Licenses
                control={control}
                mainControl={mainControl}
                setValue={setValue}
                sidebar={sidebar}
                editOnboarding={editOnboarding}
                existingDocs={existingDocs}
                existingCustomerUpload={existingCustomerUpload}
                setOcrCity={setOcrCity}
                setOcrState={setOcrState}
                licencesData={licencesData}
                setOcrCityOptions={setOcrCityOptions}
                setOcrStateOptions={setOcrStateOptions}
                validateLicense={validateLicense}
              />
            </div>
            {existingCustomerUpload && (
              <GstPanUploadSection
                control={control}
                setValue={setValue}
                existingCustomerUpload={existingCustomerUpload}
              />
            )}
            <div className={wrapperClass}>
              <div className="ml-2">
                <label className={`flex items-center gap-1 ml-1 mb-1 text-md text-foreground font-semibold ${sidebar ? "mt-3" : ""}`} >
                  Pharmacy Image
                  {mandatoryField["isImageUpload"] ? <span className="text-danger">*</span> : <></>}
                </label>
                <div className="flex flex-col justify-start pt-2">
                  <AppUploadFile
                    placeholder="Upload"
                    module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                    accept=".pdf, .jpg, .jpeg, .png"
                    required={mandatoryField["isImageUpload"] || false}
                    name="customerDocs"
                    control={control}
                    mainControl={mainControl}
                    enableEye={true}
                    // disabled={editOnboarding}
                    existingCustomerUpload={existingCustomerUpload}
                    doctype={1}
                    {...(() => {
                      const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1);
                      return matchedDoc
                        ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                        : {};
                    })()}
                    handleFormFileClear={(flags) =>
                      setValue?.("isImageUpload", flags.isImageUpload, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onUploadSuccess={() => {
                      if (setValue) {
                        setValue(`isImageUpload`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        setValue(`isAddressProofUploaded`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                  <FieldError control={control} name={`isImageUpload`} />
                </div>
              </div>
            </div>
          </>
        );

      case 4:
        return (
          <>
            <div
              className={`text-md font-semibold flex items-center ${sidebar ? "mb-2 ms-2" : "px-8"}`}
            >
              <span>Registration Certificate</span>
              {(mandatoryField["licenceDetails.licence[0].isFileUploaded"] || mandatoryField["licenceDetails.licence[0].licenceNo"] || mandatoryField["registrationDate"]) && <span className="text-destructive">*</span>}
            </div>
            <div className={wrapperClass}>
              <div className="px-0 py-0 ml-2 ">
                <Controller
                  name={`licenceDetails.licence.${0}.licenceDocTypeId`}
                  control={control}
                  render={({ field }) => {
                    const targetLicence = licencesData?.find((licence) => licence.code === "REG");
                    const matchedDoc = existingDocs?.find(
                      (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
                    );
                    return (
                      <AppUploadFile
                        placeholder="Upload registration certificate"
                        module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                        accept=".pdf, .jpg, .jpeg, .png"
                        required={mandatoryField["licenceDetails.licence[0].isFileUploaded"]}
                        name="customerDocs"
                        control={control}
                        mainControl={mainControl}
                        enableEye={true}
                        existingCustomerUpload={existingCustomerUpload}
                        doctype={Number(targetLicence?.docTypeId) || 0}
                        fileName={matchedDoc?.fileName}
                        s3Path={matchedDoc?.s3Path}
                        handleFormFileClear={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, false, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        onUploadSuccess={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, true, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceTypeId`,
                              targetLicence?.id
                            );
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceDocTypeId`,
                              targetLicence?.docTypeId
                            );
                          }
                        }}
                        setLicenseNumber={(licence: string) => {
                          if (licence && setValue) {
                            setValue("licenceDetails.licence[0].licenceNo", licence, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        setRegistrationDate={(date: string) => {
                          const formattedDate = getDateInCorrectFormat(date);
                          if (formattedDate && setValue) {
                            setValue("licenceDetails.registrationDate", new Date(formattedDate), {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        setAddress={(addr: any) => {
                          if (setValue && !existingCustomerUpload) {
                            setValue("generalDetails.address1", addr.address1 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address2", addr.address2 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address3", addr.address3 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address4", addr.address4 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.city", addr.city || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.area", addr.area || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.state", addr.state || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.pincode", addr.pincode || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.name", addr.pharmacyName || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            if (setOcrCityOptions) {
                              const cityIdNum =
                                typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                              setOcrCityOptions([
                                {
                                  label: addr.city || "",
                                  value: cityIdNum,
                                  areas: [],
                                },
                              ]);
                            }
                            if (addr.stateId && setOcrStateOptions) {
                              const stateIdNum =
                                typeof addr.stateId === "string"
                                  ? parseInt(addr.stateId)
                                  : addr.stateId;
                              setOcrStateOptions([
                                {
                                  label: addr.state || "",
                                  value: stateIdNum,
                                  gstCode: addr.gstCode || "",
                                },
                              ]);
                            }
                            if (setOcrCity) setOcrCity(addr.city || "");
                            if (setOcrState) setOcrState(addr.state || "");
                          }
                        }}
                      />
                    );
                  }}
                />
                <FieldError control={control} name={`licenceDetails.licence.${0}.isFileUploaded`} />
              </div>
              {(customerState?.isPreview && customerState?.isCustomerCreateFlow) && (<div></div>)}
              <div className="px-0 py-0 ml-2">
                <AppTextInput
                  label="Registration Number"
                  validation={{ required: mandatoryField["licenceDetails.licence[0].licenceNo"] }}
                  name={"licenceDetails.licence[0].licenceNo"}
                  control={control}
                  onBlur={() => validateLicense("licenceDetails.licence[0].licenceNo")}
                />
              </div>
              <div className="px-0 py-0 ml-2">
                <AppCalendar
                  disablePastDates={false}
                  placeholder="Registration date"
                  name={"licenceDetails.registrationDate"}
                  control={control}
                  required={mandatoryField["registrationDate"]}
                  floatPlaceholder={true}
                  disableFutureDates={true}
                />
              </div>
            </div>
            {existingCustomerUpload && (
              <GstPanUploadSection
                control={control}
                setValue={setValue}
                existingCustomerUpload={existingCustomerUpload}
              />
            )}
            <div className={wrapperClass}>
              <div className="px-0 py-0 ml-2">
                <div className={`text-md font-semibold flex items-center ${sidebar ? "mt-2" : ""}`}>
                  {/* <div className="font-semibold"> */}
                  Image
                  {mandatoryField["isImageUpload"] ? <span className="text-danger">*</span> : <></>}
                </div>
                <div className="gap-x-3 gap-y-3">
                  <div className="flex flex-col justify-start py-4">
                    <AppUploadFile
                      placeholder="Upload"
                      module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                      accept=".pdf, .jpg, .jpeg, .png"
                      required={mandatoryField["isImageUpload"] || false}
                      name="customerDocs"
                      control={control}
                      mainControl={mainControl}
                      enableEye={true}
                      // disabled={editOnboarding}
                      doctype={1}
                      existingCustomerUpload={existingCustomerUpload}
                      {...(() => {
                        const matchedDoc = existingDocs?.find(
                          (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1
                        );
                        return matchedDoc
                          ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                          : {};
                      })()}
                      handleFormFileClear={(flags) =>
                        setValue?.("isImageUpload", flags.isImageUpload, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      onUploadSuccess={() => {
                        if (setValue) {
                          setValue(`isImageUpload`, true, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                          setValue(`isAddressProofUploaded`, true, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                    <FieldError control={control} name={`isImageUpload`} />
                  </div>
                </div>
              </div>
            </div>
          </>
        );

      case 5:
        return (
          <>
            <div
              className={`text-md font-semibold flex items-center  ${sidebar ? "my-4" : "px-8 my-0"}`}
            >
              <span>Clinic/ Shop Registration</span>
              {(mandatoryField["licenceDetails.licence[0].isFileUploaded"] || mandatoryField["licenceDetails.licence[0].licenceNo"] || mandatoryField["licenceDetails.licence[0].licenceValidUpto"]) && <span className="text-destructive">*</span>}
            </div>
            <div className={wrapperClass}>
              <div className="ml-2">
                <Controller
                  name={`licenceDetails.licence.${0}.licenceDocTypeId`}
                  control={control}
                  render={({ field }) => {
                    const targetLicence = licencesData?.find((licence) => licence.code === "REG");
                    const matchedDoc = existingDocs?.find(
                      (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
                    );
                    return (
                      <AppUploadFile
                        placeholder="Upload Certificate"
                        module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                        accept=".pdf, .jpg, .jpeg, .png"
                        required={mandatoryField["licenceDetails.licence[0].isFileUploaded"]}
                        name="customerDocs"
                        control={control}
                        mainControl={mainControl}
                        enableEye={true}
                        doctype={Number(targetLicence?.docTypeId) || 0}
                        fileName={matchedDoc?.fileName}
                        s3Path={matchedDoc?.s3Path}
                        existingCustomerUpload={existingCustomerUpload}
                        handleFormFileClear={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, false, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        onUploadSuccess={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, true, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue(`licenceDetails.registrationDate`, new Date());
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceTypeId`,
                              targetLicence?.id
                            );
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceDocTypeId`,
                              targetLicence?.docTypeId
                            );
                          }
                        }}
                        setLicenseNumber={(licence: string) => {
                          if (licence && setValue) {
                            setValue("licenceDetails.licence[0].licenceNo", licence, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        setExpiryDate={(date: string) => {
                          const formattedDate = getDateInCorrectFormat(date);
                          if (formattedDate && setValue) {
                            setValue(
                              "licenceDetails.licence[0].licenceValidUpto",
                              new Date(formattedDate),
                              {
                                shouldDirty: true,
                                shouldValidate: true,
                              }
                            );
                          }
                        }}
                        setAddress={(addr: any) => {
                          if (setValue && !existingCustomerUpload) {
                            setValue("generalDetails.address1", addr.address1 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address2", addr.address2 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address3", addr.address3 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address4", addr.address4 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.city", addr.city || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.area", addr.area || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.state", addr.state || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.pincode", addr.pincode || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.name", addr.pharmacyName || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            if (setOcrCityOptions) {
                              const cityIdNum =
                                typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                              setOcrCityOptions([
                                {
                                  label: addr.city || "",
                                  value: cityIdNum,
                                  areas: [],
                                },
                              ]);
                            }
                            if (addr.stateId && setOcrStateOptions) {
                              const stateIdNum =
                                typeof addr.stateId === "string"
                                  ? parseInt(addr.stateId)
                                  : addr.stateId;
                              setOcrStateOptions([
                                {
                                  label: addr.state || "",
                                  value: stateIdNum,
                                  gstCode: addr.gstCode || "",
                                },
                              ]);
                            }
                            if (setOcrCity) setOcrCity(addr.city || "");
                            if (setOcrState) setOcrState(addr.state || "");
                          }
                        }}
                      />
                    );
                  }}
                />
                <FieldError control={control} name={`licenceDetails.licence.${0}.isFileUploaded`} />
              </div>
              <div className="px-0 py-0 ml-2">
                <AppTextInput
                  label={sidebar ? "Registration number" : "Clinic Registration Number"}
                  validation={{ required: mandatoryField["licenceDetails.licence[0].licenceNo"] }}
                  name={"licenceDetails.licence[0].licenceNo"}
                  control={control}
                  onBlur={() => validateLicense("licenceDetails.licence[0].licenceNo")}
                />
              </div>
              <div className="px-0 py-0 ml-2">
                <AppCalendar
                  placeholder="Expiry date"
                  name={`licenceDetails.licence[0].licenceValidUpto`}
                  control={control}
                  required={mandatoryField["licenceDetails.licence[0].licenceValidUpto"]}
                  floatPlaceholder={true}
                />
              </div>
            </div>
            <div
              className={`text-md font-semibold flex items-center  ${sidebar ? "my-4" : "px-8 my-0"}`}
            >
              <span>MCI Registration</span>
              {(mandatoryField["licenceDetails.licence[1].isFileUploaded"] || mandatoryField["licenceDetails.licence[1].licenceNo"] || mandatoryField["licenceDetails.licence[1].licenceValidUpto"]) && <span className="text-destructive">*</span>}
            </div>
            <div className={wrapperClass}>
              <div className="ml-2 py-1 px-0">
                <Controller
                  name={`licenceDetails.licence.${1}.licenceDocTypeId`}
                  control={control}
                  render={({ field }) => {
                    const targetLicence = licencesData?.find((licence) => licence.code === "PRLIC");
                    const matchedDoc = existingDocs?.find(
                      (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
                    );
                    return (
                      <AppUploadFile  
                        placeholder="Upload"
                        module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                        accept=".pdf, .jpg, .jpeg, .png"
                        required={mandatoryField["licenceDetails.licence[1].isFileUploaded"]}
                        name="customerDocs"
                        control={control}
                        mainControl={mainControl}
                        enableEye={true}
                        doctype={Number(targetLicence?.docTypeId) || 0}
                        fileName={matchedDoc?.fileName}
                        s3Path={matchedDoc?.s3Path}
                        existingCustomerUpload={existingCustomerUpload}
                        handleFormFileClear={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${1}.isFileUploaded`, false, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        onUploadSuccess={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${1}.isFileUploaded`, true, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue?.(
                              `licenceDetails.licence.${1}.licenceTypeId`,
                              targetLicence?.id
                            );
                            setValue?.(
                              `licenceDetails.licence.${1}.licenceDocTypeId`,
                              targetLicence?.docTypeId
                            );
                          }
                        }}
                        setLicenseNumber={(licence: string) => {
                          if (licence && setValue) {
                            setValue("licenceDetails.licence[1].licenceNo", licence, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        setExpiryDate={(date: string) => {
                          const formattedDate = getDateInCorrectFormat(date);
                          if (formattedDate && setValue) {
                            setValue(
                              "licenceDetails.licence[1].licenceValidUpto",
                              new Date(formattedDate),
                              {
                                shouldDirty: true,
                                shouldValidate: true,
                              }
                            );
                          }
                        }}
                          setAddress={(addr: any) => {
                          if (setValue && !existingCustomerUpload) {
                            setValue("generalDetails.address1", addr.address1 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address2", addr.address2 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address3", addr.address3 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address4", addr.address4 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.city", addr.city || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.area", addr.area || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.state", addr.state || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.pincode", addr.pincode || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.name", addr.pharmacyName || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            if (setOcrCityOptions) {
                              const cityIdNum =
                                typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                              setOcrCityOptions([
                                {
                                  label: addr.city || "",
                                  value: cityIdNum,
                                  areas: [],
                                },
                              ]);
                            }
                            if (addr.stateId && setOcrStateOptions) {
                              const stateIdNum =
                                typeof addr.stateId === "string"
                                  ? parseInt(addr.stateId)
                                  : addr.stateId;
                              setOcrStateOptions([
                                {
                                  label: addr.state || "",
                                  value: stateIdNum,
                                  gstCode: addr.gstCode || "",
                                },
                              ]);
                            }
                            if (setOcrCity) setOcrCity(addr.city || "");
                            if (setOcrState) setOcrState(addr.state || "");
                          }
                        }}
                      />
                    );
                  }}
                />
                <FieldError control={control} name={`licenceDetails.licence.${1}.isFileUploaded`} />
              </div>
              <div className="px-0 py-0 ml-2">
                <AppTextInput
                  label="MCI Registration Number"
                  validation={{ required: mandatoryField["licenceDetails.licence[1].licenceNo"] }}
                  name={"licenceDetails.licence[1].licenceNo"}
                  control={control}
                  onBlur={() => {}}
                />
              </div>
              <div className="px-0 py-0 ml-2">
                <AppCalendar
                  placeholder="Expiry date"
                  name={`licenceDetails.licence[1].licenceValidUpto`}
                  control={control}
                  required={mandatoryField["licenceDetails.licence[1].licenceValidUpto"]}
                  floatPlaceholder={true}
                />
              </div>
            </div>
            {existingCustomerUpload && (
              <GstPanUploadSection
                control={control}
                setValue={setValue}
                existingCustomerUpload={existingCustomerUpload}
              />
            )}
            <div className={wrapperClass}>
              <div className="ml-2">
                <div className={`font-semibold mb-3 ${sidebar ? "my-4" : ""}`}>
                  Address Proof {mandatoryField["isAddressProofUploaded"] ? <span className="text-destructive ml-0.5">*</span> : <></>}
                </div>

                <AppUploadFile
                  placeholder="Upload Electricity/Telephone Bill"
                  module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                  accept=".pdf, .jpg, .jpeg, .png"
                  required={mandatoryField["isAddressProofUploaded"] || false}
                  name="customerDocs"
                  control={control}
                  mainControl={mainControl}
                  enableEye={true}
                  // disabled={editOnboarding}
                  existingCustomerUpload={existingCustomerUpload}
                  doctype={11}
                  {...(() => {
                    const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 11);
                    return matchedDoc
                      ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                      : {};
                  })()}
                  handleFormFileClear={(flags) =>
                    setValue?.("isAddressProofUploaded", flags.isAddressProofUploaded, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  onUploadSuccess={() => {
                    if (setValue) {
                      setValue(`isAddressProofUploaded`, true, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                />
                <FieldError control={control} name={`isAddressProofUploaded`} />
              </div>
              <div className="ml-2">
                <div className={`font-semibold mb-3 ${sidebar ? "my-4" : ""}`}>
                  Clinic Image {mandatoryField["isImageUpload"] ? <span className="text-destructive ml-0.5">*</span> : <></>}
                </div>
                <AppUploadFile
                  placeholder="Upload"
                  module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                  accept=".pdf, .jpg, .jpeg, .png"
                  required={mandatoryField["isImageUpload"] || false}
                  name="customerDocs"
                  control={control}
                  mainControl={mainControl}
                  enableEye={true}
                  // disabled={editOnboarding}
                  existingCustomerUpload={existingCustomerUpload}
                  doctype={1}
                  {...(() => {
                    const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1);
                    return matchedDoc
                      ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                      : {};
                  })()}
                  handleFormFileClear={(flags) =>
                    setValue?.("isImageUpload", flags.isImageUpload, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  onUploadSuccess={() => {
                    if (setValue) {
                      setValue(`isImageUpload`, true, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                />
                <FieldError control={control} name={`isImageUpload`} />
              </div>
            </div>
          </>
        );

      case 6:
        return (
          <>
            <div
              className={`${sidebar ? "grid grid-cols-2 gap-3" : `grid grid-cols-4 gap-3 sm:grid-cols-2 md:${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} px-6 py-4 gap-x-6 gap-y-4`}`}
            >
              <div className="">
                <Controller
                  name={`licenceDetails.licence.${0}.licenceDocTypeId`}
                  control={control}
                  render={({ field }) => {
                    const targetLicence = licencesData?.find((licence) => licence.code === "REG");
                    const matchedDoc = existingDocs?.find(
                      (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === Number(targetLicence?.docTypeId)
                    );
                    return (
                      <AppUploadFile
                        placeholder="Upload Govt. Establishment Order"
                        module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                        accept=".pdf, .jpg, .jpeg, .png"
                        required={mandatoryField["licenceDetails.licence[0].isFileUploaded"]}
                        name="customerDocs"
                        control={control}
                        mainControl={mainControl}
                        enableEye={true}
                        doctype={Number(targetLicence?.docTypeId) || 0}
                        fileName={matchedDoc?.fileName}
                        s3Path={matchedDoc?.s3Path}
                        existingCustomerUpload={existingCustomerUpload}
                        handleFormFileClear={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, false, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        onUploadSuccess={() => {
                          if (setValue) {
                            setValue(`licenceDetails.licence.${0}.isFileUploaded`, true, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue(`licenceDetails.registrationDate`, new Date());
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceTypeId`,
                              targetLicence?.id
                            );
                            setValue?.(
                              `licenceDetails.licence.${0}.licenceDocTypeId`,
                              targetLicence?.docTypeId
                            );
                          }
                        }}
                        setLicenseNumber={(licence: string) => {
                          if (licence && setValue) {
                            setValue("licenceDetails.licence[0].licenceNo", licence, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                        setExpiryDate={(date: string) => {
                          const formattedDate = getDateInCorrectFormat(date);
                          if (formattedDate && setValue) {
                            setValue(
                              "licenceDetails.licence[0].licenceValidUpto",
                              new Date(formattedDate),
                              {
                                shouldDirty: true,
                                shouldValidate: true,
                              }
                            );
                          }
                        }}
                        setAddress={(addr: any) => {
                          if (setValue && !existingCustomerUpload) {
                            setValue("generalDetails.address1", addr.address1 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address2", addr.address2 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address3", addr.address3 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.address4", addr.address4 || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.city", addr.city || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.area", addr.area || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.state", addr.state || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.pincode", addr.pincode || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("generalDetails.name", addr.pharmacyName || "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            if (setOcrCityOptions) {
                              const cityIdNum =
                                typeof addr.cityId === "string" ? parseInt(addr.cityId) : addr.cityId;
                              setOcrCityOptions([
                                {
                                  label: addr.city || "",
                                  value: cityIdNum,
                                  areas: [],
                                },
                              ]);
                            }
                            if (addr.stateId && setOcrStateOptions) {
                              const stateIdNum =
                                typeof addr.stateId === "string"
                                  ? parseInt(addr.stateId)
                                  : addr.stateId;
                              setOcrStateOptions([
                                {
                                  label: addr.state || "",
                                  value: stateIdNum,
                                  gstCode: addr.gstCode || "",
                                },
                              ]);
                            }
                            if (setOcrCity) setOcrCity(addr.city || "");
                            if (setOcrState) setOcrState(addr.state || "");
                          }
                        }}
                      />
                    );
                  }}
                />
                <FieldError control={control} name={`licenceDetails.licence.${0}.isFileUploaded`} />
              </div>
              {/* <AppTextInput label="Hospital Code" /> */}
              <AppTextInput
                label="Hospital Code"
                name={"licenceDetails.licence[0].hospitalCode"}
                control={control}
                config={{ specialChars: true, space: true }}
                validation={{ required: mandatoryField["licenceDetails.licence[0].hospitalCode"] }}
                onBlur={() => validateLicense("licenceDetails.licence[0].hospitalCode")}
              />
              <AppTextInput
                label="NIN (National Identification Number)"
                name={"licenceDetails.licence[0].licenceNo"}
                control={control}
                config={{ specialChars: true, space: true }}
                validation={{ required: mandatoryField["licenceDetails.licence[1].licenceNo"] }}
                onBlur={() => validateLicense("licenceDetails.licence[0].licenceNo")}
              />
              <AppCalendar
                disablePastDates={false}
                placeholder="Legal Start date"
                name={"licenceDetails.licence[0].licenceValidUpto"}
                control={control}
                required={mandatoryField["licenceDetails.licence[0].licenceValidUpto"]}
                floatPlaceholder={true}
                disableFutureDates={true}
              />
            </div>
            {existingCustomerUpload && (
              <GstPanUploadSection
                control={control}
                setValue={setValue}
                existingCustomerUpload={existingCustomerUpload}
              />
            )}
            <div
              className={`${sidebar ? "grid grid-cols-2 gap-3 pt-4" : `grid grid-cols-4 gap-3 sm:grid-cols-2 md:${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} px-6 me-4 py-4`}`}
            >
              <div className="">
                <AppUploadFile
                  placeholder="Official Letter on Dept. Letterhead"
                  module={sidebar ? "sidebar" : editOnboarding ? "edit" : "register"}
                  accept=".pdf, .jpg, .jpeg, .png"
                  required={mandatoryField["isImageUpload"] || false}
                  name="customerDocs"
                  control={control}
                  mainControl={mainControl}
                  doctype={1}
                  // disabled={editOnboarding}
                  enableEye={true}
                  existingCustomerUpload={existingCustomerUpload}
                  {...(() => {
                    const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 1);
                    return matchedDoc
                      ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                      : {};
                  })()}
                  handleFormFileClear={(flags) =>
                    setValue?.("isImageUpload", flags.isImageUpload, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  onUploadSuccess={() => {
                    if (setValue) {
                      setValue(`isImageUpload`, true, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                />
                <FieldError control={control} name={`isImageUpload`} />
              </div>
            </div>
          </>
        );

      default:
        return null;
    }
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      {renderLicenseUI()}
      {mounted && document.body &&
        createPortal(
          <div className="z-60">
            <PopupModal
              isOpen={
                customerState.existingPopup &&
                customerState.existDLCustomerId !== null
              }
              title=""
              description=""
              Icon={<Assets.WarningModal height={150} width={150} />}
            >
              <div className="w-full flex flex-col space-y-4 px-7">
                <p className="text-2xl font-bold">
                  Customer already exists in Draft. Do you still want to continue?
                </p>

                <div className="flex flex-row gap-3 text-sm justify-center">
                  <Button
                    variant="submit"
                    className="gap-2 font-bold w-[140px]"
                    onClick={() =>
                      handleDelete(Number(customerState.existDLCustomerId))
                    }
                  >
                    Yes
                  </Button>

                  <Button
                    variant="outline"
                    className="gap-2 text-disabledDark font-bold w-[140px]"
                    onClick={() => {
                      router.push(`/dashboard/customer?tab=draft`);
                      dispatch(setIsExistDL({ existingPopup: false }));
                    }}
                  >
                    No
                  </Button>
                </div>
              </div>
            </PopupModal>
          </div>
          ,
          document.body
        )}
    </>
  );
};

type FieldErrorProps<T extends FieldValues> = {
  control: Control<any, any>;
  name: Path<T>;
};

export function FieldError<T extends FieldValues>({ control, name }: FieldErrorProps<T>) {
  const {
    fieldState: { error },
  } = useController({
    control,
    name,
  });

  if (!error) return null;

  return <p className="text-sm text-red-500 mt-1">{error.message?.toString()}</p>;
}

const GstPanUploadSection = <T extends FieldValues>({
  control,
  setValue,
  existingCustomerUpload = false,
}: {
  control: Control;
  setValue?: UseFormSetValue<any>;
  existingCustomerUpload?: boolean;
}) => {
  const [existingDocs, stateName, gstCode, isPanNumberVerified] = useWatch({
    control,
    name: ["existingDocs", "generalDetails.stateName", "generalDetails.gstCode", "isPanVerified"],
  });
  const [fetchedGSTFromPan, setFetchedGSTFromPan] = useState<string>("");
  const [showGSTOptionsFromPan, setShowGSTOptionsFromPan] = useState<any[] | string>("");
  const [isOcrRequired, setIsOcrRequired] = useState<boolean>(true);
  const [verifyPanGstNumberApi] = useVerifyPANGSTNumberMutation();
  const [fetchGstButtonVisible, setFetchGstButtonVisible] = useState<boolean>(true);
  const [gstActive, setGstActive] = useState<string | null>(null);
  const [gstType, setGstType] = useState<string | null | undefined>("");

  const panNumber = useWatch({
    control: control as any,
    name: "securityDetails.panNumber",
  });
  const verifiedPanRef = useRef<string | null>(null);

  const { errors } = useFormState({
    control: control,
  });

  const gstError = useMemo(() => {
    return (errors?.securityDetails as any)?.gstNumber ? true : false;
  }, [errors]);

  useEffect(() => {
    setFetchGstButtonVisible(true);
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    if (isPanNumberVerified && panNumber.length == 10) {
      verifyPanNumber(`${panNumber}`, 7, true)
    }
    if ((panNumber || "")?.length < 10) {
      setGstActive("");
      setGstType("");
      setValue?.(
        "isPanVerified",
        false,
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );
    }
  }, [panNumber, isPanNumberVerified]);

  const verifyPanNumber = (panNumber: string, docTypeId: number, disableToaster?: boolean) => {
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    setValue?.("securityDetails.gstNumber", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (panNumber) {
      const payload = {
        panNumber: panNumber,
        docTypeId: docTypeId,
      };

      verifyPanGstNumberApi(payload)
        .unwrap()
        .then((res) => {
          if (res.success) {
            const normalized = res?.data?.verificationData?.panVerify.valid;
            if (normalized) {
              const normalizedPan = String(panNumber).trim().toUpperCase();
              verifiedPanRef.current = normalized;
              setValue?.("isPanVerified", true, { shouldValidate: true });
              if (!disableToaster) {
                Toaster({
                  type: "success",
                  title: "PAN Verified",
                  description: "PAN number has been verified successfully.",
                  duration: 10000,
                });
              }
              if (res?.data?.verificationData?.gstByPan?.records) {
                setFetchedGSTFromPan(res?.data?.verificationData?.gstByPan?.records);
              }
            } else {
              verifiedPanRef.current = null;
              setValue?.("isPanVerified", false, { shouldValidate: true });
              if (!disableToaster) {
                Toaster({
                  type: "danger",
                  title: "PAN Verification Failed",
                  description: "PAN could not be verified. Please enter a valid PAN.",
                  duration: 10000,
                });
              }
            }
          } else {
            verifiedPanRef.current = null;
            setValue?.("isPanVerified", false, { shouldValidate: true });
            if (!disableToaster) {
              Toaster({
                type: "danger",
                title: "PAN Verification Failed",
                description: "PAN could not be verified. Please upload a valid PAN.",
                duration: 10000,
              });
            }
          }
        })
        .catch((error) => {
          verifiedPanRef.current = null;
          setValue?.("isPanVerified", false, { shouldValidate: true });
          if (!disableToaster) {
            Toaster({
              type: "danger",
              title: "PAN Verification Error",
              description:
                error?.data?.message[0] ||
                "An error occurred while verifying the PAN number. Please try again later.",
              duration: 10000,
            });
          }
        });
    }
  };
  const gstNumber = useWatch({ control, name: "securityDetails.gstNumber" });
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);
  const [isGstUnRegistered, setIsGstUnRegistered] = useState<boolean>(false);

  useEffect(() => {
    const gstArray = Array.isArray(showGSTOptionsFromPan)
      ? showGSTOptionsFromPan
      : [{ gstin: String(showGSTOptionsFromPan) }];

    const matched = gstArray.find((g: any) => String(g.gstin) === String(gstNumber));
    if (showGSTOptionsFromPan.length > 0) {
      if (matched) {
        // Active flag can be present under different keys depending on source
        const activeVal =
          matched.active ?? matched.isActive ?? matched.is_active ?? matched.status ?? null;

        let activeStatus = "";
        if (typeof activeVal === "boolean") activeStatus = activeVal ? "Active" : "Inactive";
        else if (typeof activeVal === "string") activeStatus = activeVal;

        const typeVal =
          matched.type ??
          matched.gstType ??
          matched.taxType ??
          matched.verificationData?.type ??
          "";
        if (typeof activeVal === "boolean") activeStatus = activeVal ? "Active" : "Inactive";
        else if (typeof activeVal === "string") activeStatus = activeVal;

        setGstActive(activeStatus);
        setGstType(typeVal ?? "");
      } else {
        setGstActive("");
        setGstType("");
      }
    }
  }, [gstNumber, showGSTOptionsFromPan]);

  const showGSTStatusAndTypeFromUpload = (
    active: boolean | null | undefined,
    type: string | null | undefined
  ) => {
    const activeStatus = active ? "Active" : "";
    setGstActive(activeStatus);
    setGstType(type);
  };
  // const wrapperClass = sidebar
  // ? "grid grid-cols-3 gap-4"
  // : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 px-6 py-4";
  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-2 lg:grid-cols-3 px-6 py-4 gap-x-6 gap-y-4">
        <div className="px-0 py-0 ml-2">
          <AppUploadFile
            placeholder="Upload PAN"
            accept=".pdf, .jpg, .jpeg, .png"
            required={mandatoryField["isPanUpload"]}
            name="customerDocs"
            control={control}
            doctype={7}
            disabled={false}
            enableEye={true}
            existingCustomerUpload={existingCustomerUpload}
            {...(() => {
              const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 7);
              return matchedDoc ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path } : {};
            })()}
            onUploadSuccess={() => {
              if (setValue) {
                setValue(`isPanUpload`, true, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
            handleFormFileClear={() => {
              if (setValue) {
                setValue(`isPanUpload`, false, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
            setPanNumber={(pan: string) => {
              if (pan && setValue) {
                setValue(`securityDetails.panNumber`, pan, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
            setIfPanIsVerified={(isVerified: boolean, panNumber?: string) => {
              if (isVerified && panNumber) {
                const normalized = String(panNumber).trim().toUpperCase();
                verifiedPanRef.current = normalized;
                setValue?.("isPanVerified", true, { shouldValidate: true });
                Toaster({
                  type: "success",
                  title: "PAN Verified",
                  description: "PAN number has been verified successfully.",
                  duration: 10000,
                });
              } else {
                verifiedPanRef.current = null;
                setValue?.("isPanVerified", false, { shouldValidate: true });
                Toaster({
                  type: "danger",
                  title: "PAN Verification Failed",
                  description: "Uploaded PAN could not be verified. Please upload a valid PAN.",
                  duration: 10000,
                });
              }
            }}
            setGSTFromPan={(gst: any) => {
              if (gst && setValue) {
                setFetchedGSTFromPan(gst);
              } else if (setValue) {
                setValue("securityDetails.gstNumber", "", {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setShowGSTOptionsFromPan("");
                setFetchedGSTFromPan("");
              }
            }}
          />
          <FieldError control={control} name={`isPanUpload`} />
        </div>
        <div className="px-0 py-0 ml-2">
          <AppTextInput
            name="securityDetails.panNumber"
            label="PAN number"
            validation={{ required: mandatoryField["panNumber"] }}
            control={control}
            config={{
              specialChars: false,
              space: false,
            }}
            right={
              !isPanNumberVerified ? (
                <span
                  className="text-submitButton text-sm cursor-pointer"
                  onClick={() => {
                    verifyPanNumber(`${panNumber}`, 7);
                  }}
                >
                  Verify{mandatoryField?.["isPanVerified"] ? "*" : ""}
                </span>
              ) : isPanNumberVerified ? (
                <span className="text-submitButton text-sm">Verified</span>
              ) : null
            }
          />
          <FieldError control={control} name={'isPanVerified'} />
          {(fetchGstButtonVisible || gstError) && <div className="mt-1">
            <button
              type="button"
              onClick={() => {
                if (!panNumber) {
                  Toaster({
                    type: "warning",
                    title: "PAN required",
                    description: "Enter PAN number to fetch GST",
                  });
                  return;
                }
                if (!isPanNumberVerified) {
                  Toaster({
                    type: "warning",
                    title: "PAN not verified",
                    description: "Verify PAN number to fetch GST",
                  });
                  return;
                }

                if (fetchedGSTFromPan.length > 0) {
                  const arr = Array.isArray(fetchedGSTFromPan)
                    ? [...fetchedGSTFromPan]
                    : [{ gstin: String(fetchedGSTFromPan) }];
                  if (!arr.some((g: any) => String(g.gstin) === "Unregistered")) {
                    arr.push({ gstin: "Unregistered" });
                  }
                  setIsGstUnRegistered(false);
                  setShowGSTOptionsFromPan(arr);
                  setIsOcrRequired(false);
                  setFetchGstButtonVisible(false)
                } else {
                  Toaster({
                    type: "info",
                    title: "No GST Details found",
                    description: "No GST number found for the provided PAN — showing Unregistered option",
                  });
                  setShowGSTOptionsFromPan([{ gstin: "Unregistered" }]);

                  setIsOcrRequired(true);
                  setValue?.("securityDetails.gstNumber", "Unregistered", { shouldValidate: true });
                  setIsGstUnRegistered(true);
                  setFetchGstButtonVisible(false)
                }
              }}
              className="flex items-center gap-1 text-amber-500 hover:underline"
            >
              <Assets.GstFromPan className="w-4 h-4" />
              <span className="text-s font-semibold">Fetch GST from PAN</span>
            </button>
          </div>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-2 lg:grid-cols-3 px-6 pb-4 pt-0 gap-x-6 gap-y-4">
        <div className="px-0 py-0 ml-2">
          <AppUploadFile
            placeholder="Upload GST"
            accept=".pdf, .jpg, .jpeg, .png"
            required={mandatoryField["isGstUpload"]}
            name="customerDocs"
            control={control}
            enableEye={true}
            existingCustomerUpload={existingCustomerUpload}
            doctype={2}
            {...(() => {
              const matchedDoc = existingDocs?.find((doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 2);
              return matchedDoc ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path } : {};
            })()}
            onUploadSuccess={() => {
              if (setValue) {
                setValue(`isGstUpload`, true, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
            setGstNumber={(
              gst: string,
              active: boolean | null | undefined,
              type: string | null | undefined
            ) => {
              if (gst && setValue) {
                setValue(`securityDetails.gstNumber`, gst, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
              showGSTStatusAndTypeFromUpload(active, type);
            }}
            isOcrRequired={isOcrRequired}
          />
          <FieldError control={control} name={`isGstUpload`} />
        </div>

        <div className="px-0 py-0 ml-2 flex gap-2">
          {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 ? (
            <AppSelect
              name={"securityDetails.gstNumber"}
              placeholder="Select GST number"
              control={control}
              disabled={isGstUnRegistered}
              required={mandatoryField["gstNumber"]}
              options={
                Array.isArray(showGSTOptionsFromPan)
                  ? showGSTOptionsFromPan.map((g: any) => ({
                    label: String(g.gstin),
                    value: String(g.gstin),
                  }))
                  : [{ label: String(showGSTOptionsFromPan), value: String(showGSTOptionsFromPan) }]
              }
            />
          ) : (
            // <div className="px-0 py-0 ml-2">
            <AppTextInput
              name="securityDetails.gstNumber"
              label="GST number"
              disabled={showGSTOptionsFromPan.length === 0}
              validation={{ required: mandatoryField["gstNumber"] }}
              control={control}
            />

          )
          }
          <div className="flex items-center">
            {(gstCode && stateName) &&
              <HoverPopover
                trigger={
                  <Assets.infoIcon className="text-muted-foreground cursor-pointer" />
                }
                className="w-auto p-0 bg-foreground rounded-[8px]"
              >
                <div className="flex items-center font-bold gap-2 p-1 text-sm text-primary-foreground m-1">
                  <span>{gstCode} :  {stateName}</span>
                </div>
              </HoverPopover>
            }
          </div>
        </div>
        <div>
          {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 && <div>
            {gstActive && (
              <span className="mt-2">
                GST Status:{" "}
                <span
                  className={
                    gstActive?.toString().toLowerCase() === "active"
                      ? "text-success"
                      : gstActive?.toString().toLowerCase() === "inactive"
                        ? "text-danger"
                        : ""
                  }
                >
                  {gstActive}
                </span>
              </span>
            )}{" "}
            <br />
            {gstType && <span>GST Type: {gstType}</span>}
          </div>}
        </div>
        {/* <AppTextInput
          validation={{ required: true }}
          control={control} label="GST number" name={"securityDetails.gstNumber"} /> */}
      </div>
    </div>
  );
};
