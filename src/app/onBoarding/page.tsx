"use client";
import { Card, CardContent } from "@app/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Assets } from "@app/components/assets";
import { ReactNode, useEffect, useRef, useState } from "react";
import { LevelSelections } from "./(Common)/LevelSelections";
import { Resolver, useForm, useWatch, useFieldArray } from "react-hook-form";

import { yupResolver } from "@hookform/resolvers/yup";
import {
  defaultValues,
  getTypeCategoryCodes,
  registrationPayload,
  validationSchema,
} from "./formHandles";
import * as Yup from "yup";
import {
  useAttributeMasterMutation,
  useCreateCustomerMutation,
  useGetCustomerDetailsQuery,
  useUpdateDivisionMappingRequestMutation,
} from "@app/lib/services/api";
import { useCreateCustomerDraftMutation } from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { SuccessModal } from "./(Common)/SuccessModal";
import { AnimatePresence, motion } from "motion/react";
import { downUpAnimation } from "@app/animation/animation";
import OnBoardingFormSections from "./(components)/formSections";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@app/components/ui/button";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import {
  changeCustomerDocFlow,
  clearAttributeDetails,
  clearCustomerUploadedDoc,
  resetIsExistDL,
  setAttributeDetails,
  setAttributeMandatoryField,
  setCustomerDivisionIds,
  setIsExistDL,
  setLicenceTypeIds,
  toggleDocPreview,
} from "@app/lib/services/reducers";
import { skipToken } from "@reduxjs/toolkit/query";
import { addisApproved, formatRegisterData, transformLicenceResponce } from "../dashboard/customer/formatData";
import { buildValidationRequiredObject, buildValidationSchema, getLicenceAndDocType } from "./buildDynamicSchema";

const Wrapper = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 w-screen h-screen">
        <Assets.onBoardBG className="w-screen h-screen" />
      </div>

      <div className="top-2 right-2 z-10 flex w-full justify-end">
        <Assets.SunLogo height={80} width={80} />
      </div>

      <motion.div
        key="onBoardingSceen"
        variants={downUpAnimation}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex justify-center items-start px-16 py-16 pt-0"
      >
        <Card className="w-full max-h-[85vh] h-full overflow-hidden border-0 rounded-2xl shadow-lg bg-primary-foreground">
          <CardContent className="px-2 py-1 h-full">
            <div className="flex items-center space-x-1 mb-4">
              <ArrowLeft
                className="w-7 h-7 cursor-pointer"
                onClick={() => router.push(`dashboard/customer`)}
              />
              <h2 className="text-3xl font-semibold">Registration</h2>
            </div>

            {/* children scrolls independently */}
            <div className="h-[calc(100%-2rem)] pr-4 overflow-y-auto">{children}</div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export type RegistrationFormType = Partial<Yup.InferType<typeof validationSchema>>;

export default function RegistrationPage() {
  const dispatch = useAppDispatch();
  const customerState = useAppSelector((s) => s.customer);
  const [fetchAttributeMaster, attributeMasterResponse] = useAttributeMasterMutation();
  const [onBoardingSchema, setValidationSchema] = useState(validationSchema);
  const attributeDetails = useAppSelector((s) => s.common.attributeDetails);
  const [licenceAttribute, setLicenceAttribute] = useState<any[]>([]);
  const { control, handleSubmit, watch, setValue, formState, reset, getValues, trigger } =
    useForm<RegistrationFormType>({
      resolver: yupResolver(onBoardingSchema) as Resolver<RegistrationFormType>,
      // cast defaultValues to the form type to satisfy useForm's expected shape
      defaultValues: defaultValues as unknown as RegistrationFormType,
      mode: "onChange",
      reValidateMode: "onChange",
    });
  const router = useRouter();
  const [selectedType, selectedCategory, selectedSubCategory, entityType] = useWatch({
    control,
    name: ["typeId", "categoryId", "subCategoryId", "mapping.entityType"],
  });
  const customerTypes = useAppSelector((state) => state.customer.customerTypes);
  const mappingDirty = useWatch({
    control,
    name: "mapping",
  });
  const formError = Object.keys(formState?.errors)?.length > 0;

  useEffect(() => {
    if (mappingDirty && Object.keys(mappingDirty).length && formError) {
      trigger("isBuyer");
    }
  }, [mappingDirty, trigger, formError]);

  useEffect(() => {
    dispatch(clearAttributeDetails());
  }, []);

  useEffect(() => {
    if (!selectedType && !selectedCategory && !selectedSubCategory) return;
    const { typeCode, categoryCode, subCategoryCode, key } = getTypeCategoryCodes(
      customerTypes,
      selectedType,
      selectedCategory,
      selectedSubCategory
    );
    if (attributeDetails[key]) {
      const dynamicValidationSchema = buildValidationSchema(attributeDetails[key]);
      setValidationSchema(dynamicValidationSchema as any);
      reset(getValues(), {
        keepValues: true,
        keepErrors: false,
      });
      return;
    }
    if (typeCode || categoryCode || subCategoryCode) {
      fetchAttributeMaster({
        formId: 1,
        params: {
          type: typeCode,
          category: categoryCode,
          subCategory: subCategoryCode || undefined,
        },
      });
    }
  }, [customerTypes, selectedType, selectedCategory, selectedSubCategory, attributeDetails]);

  useEffect(() => {
    if (
      attributeMasterResponse?.isSuccess &&
      Object.keys(attributeMasterResponse?.data?.data?.sections || {})?.length
    ) {
      const { key } = getTypeCategoryCodes(
        customerTypes,
        selectedType,
        selectedCategory,
        selectedSubCategory
      );
      const sectionDetails = attributeMasterResponse?.data?.data?.sections;
      dispatch(
        setAttributeDetails({
          key: key,
          value: sectionDetails,
        })
      );
      const dynamicValidationSchema = buildValidationSchema(sectionDetails);
      const attributeMandatoryField = buildValidationRequiredObject(sectionDetails);
      dispatch(setAttributeMandatoryField(attributeMandatoryField as any));
      dispatch(setLicenceTypeIds(getLicenceAndDocType(sectionDetails?.licenseDetails) as any));
      setLicenceAttribute(sectionDetails?.licenseDetails?.license ?? []);
      setValidationSchema(dynamicValidationSchema as any);
      reset(getValues(), {
        keepValues: true,
        keepErrors: false,
      });
    }
  }, [attributeMasterResponse]);

  // const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [hospitalModalOpen, setHospitalModalOpen] = useState(false);
  const [pharmacyModalOpen, setPharmacyModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [addPharmacyModal, setAddPharmacyModal] = useState(false);
  const [addDoctorsModal, setAddDoctorsModal] = useState(false);
  const [createCustomerApi, createCustomerRes] = useCreateCustomerMutation();
  const [updateDivisionMapping, updateDivisionMappingRes] =
    useUpdateDivisionMappingRequestMutation();
  const [draftCutomerApi, draftCustomerResponse] = useCreateCustomerDraftMutation();
  const [formKey, setFormKey] = useState(0);
  useEffect(() => {
    // Force complete form remount
    setFormKey((prev) => prev + 1);
  }, [selectedType, selectedCategory, selectedSubCategory]);

  useEffect(() => {
    if (!draftId) {
      setValue("mapping.pharmacyIds", []);
      setValue("mapping.groupHospitalIds", []);
      setValue("mapping.doctorIds", []);
      setValue("mapping.hospitalIds", []);
      setValue("mapping.hasPharmacy", false);
      setValue("mapping.groupCorporateHospital", false);
      if (
        selectedSubCategory !== 0) {
        setValue("customerGroupId", null);
      }
    }
  }, [selectedType, setValue, selectedCategory, selectedSubCategory]);

  useEffect(() => {
    if (!draftId) {
      reset({
        ...defaultValues,
        typeId: selectedType,
        categoryId: 0,
        subCategoryId: 0,
      });
    }
  }, [selectedType]);

  useEffect(() => {
    if (selectedCategory !== 0) {
      if (!draftId) {
        reset({
          ...defaultValues,
          typeId: selectedType,
          categoryId: selectedCategory,
        });
      }
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedSubCategory !== 0) {
      if (!draftId) {
        reset({
          ...defaultValues,
          typeId: selectedType,
          categoryId: selectedCategory,
          subCategoryId: selectedSubCategory,
        });
      }
    }
  }, [selectedSubCategory]);

  // Draft functionality Code==============================
  const searchParams = useSearchParams();
  const draftId = searchParams.get("id");
  const customerDetailsAPI = useGetCustomerDetailsQuery(
    draftId ? { id: Number(draftId), isStaging: true } : skipToken
  );
  const [latestTransformData, setLatestTransformData] = useState<any>(null);


  const transformData = (apiData: any, disableStateUpdate?: boolean) => {
    if (!disableStateUpdate) {
      setLatestTransformData(apiData);
    }
    return {
      typeId: apiData.typeId ?? null,
      categoryId: apiData.categoryId ?? 0,
      subCategoryId: apiData.subCategoryId ?? 0,
      isBuyer: apiData.isBuyer ?? true,
      customerGroupId: apiData.customerGroupId ?? apiData.groupDetails?.customerGroupId ?? null,
      isMobileVerified: apiData.isMobileVerified,
      isEmailVerified: apiData.isEmailVerified,
      customerId: Number(apiData.customerId) || apiData?.isExisting ? Number(apiData.id) : null,

      generalDetails: {
        name: apiData.generalDetails?.customerName ?? "",
        shortName: apiData.generalDetails?.shortName ?? "",
        address1: apiData.generalDetails?.address1 ?? "",
        address2: apiData.generalDetails?.address2 ?? "",
        address3: apiData.generalDetails?.address3 ?? "",
        address4: apiData.generalDetails?.address4 ?? "",
        pincode: apiData.generalDetails?.pincode ?? 0,
        area: apiData.generalDetails?.area ?? "",
        areaId: apiData.generalDetails?.areaId ?? null,
        cityId: apiData.generalDetails?.cityId ?? null,
        cityName: apiData.generalDetails?.cityName ?? null,
        stateId: apiData.generalDetails?.stateId ?? null,
        ownerName: apiData.generalDetails?.ownerName ?? "",
        clinicName: apiData.generalDetails?.clinicName ?? "",
        specialist: apiData.generalDetails?.specialist ?? "",
      },
      stationCode: apiData?.stationCode ?? "",

      licenceDetails: {
        licence: transformLicenceResponce(apiData?.licenceDetails?.licence ?? [], licenceAttribute, apiData?.docType ?? []),
        registrationDate: apiData.licenceDetails?.registrationDate
          ? new Date(apiData.licenceDetails.registrationDate)
          : null,
      },

      // customerDocIds: apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      customerDocs: apiData.docType?.map((doc: any) => ({
        s3Path: doc.s3Path ?? "",
        docTypeId: doc.doctypeId ?? null,
        fileName: doc.fileName ?? "",
        customerId: Number(draftId) ?? null,
        id: doc.docId ?? null,
      })),
      // apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      existingDocs: apiData.docType,

      securityDetails: {
        mobile: apiData.securityDetails?.mobile ?? "",
        email: apiData.securityDetails?.email ?? "",
        panNumber: !apiData?.isExisting ? apiData.securityDetails?.panNumber : "",
        gstNumber: !apiData?.isExisting ? apiData.securityDetails?.gstNumber : "",
      },

      mapping: {
        // markAsBuyingEntity: false,
        groupCorporateHospital: !!apiData?.mapping?.groupHospitals?.length,
        hasPharmacy: !!apiData?.mapping?.pharmacy?.length,
        pharmacyIds:
          apiData.mapping?.pharmacy?.map((p: any) => ({
            pharmacyId: p.id,
            pharmacyName: p.customerName,
            isNew: p.isNew,
            customerName: p?.customerName,
            cityName: p?.cityName,
            customerCode: p?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(p, "isProcessed")
              ? p.isProcessed
              : true,
            isUploadedDocument: p?.isProcessed != false ? p?.allMandatoryDocsUploaded : false,
          })) ?? [],
        groupHospitalIds:
          apiData.mapping?.groupHospitals?.map((gh: any) => ({
            hospitalId: gh.id,
            hospitalName: gh.customerName,
            pharmacies: [],
            isNew: gh.isNew,
            customerName: gh?.customerName,
            cityName: gh?.cityName,
            customerCode: gh?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(gh, "isProcessed")
              ? gh.isProcessed
              : true,
            isUploadedDocument: gh?.isProcessed != false ? gh?.allMandatoryDocsUploaded : false,
          })) ?? [],
        doctorIds:
          apiData.mapping?.doctors?.map((d: any) => ({
            doctorId: d.id,
            doctorName: d.customerName,
            isNew: d.isNew,
            customerName: d?.customerName,
            cityName: d?.cityName,
            customerCode: d?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(d, "isProcessed")
              ? d.isProcessed
              : true,
            isUploadedDocument: d?.isProcessed != false ? d?.allMandatoryDocsUploaded : false,
          })) ?? [],
        hospitalIds:
          apiData.mapping?.hospitals?.map((h: any) => ({
            hospitalId: h.id,
            hospitalName: h.customerName,
            isNew: h.isNew,
            customerName: h?.customerName,
            cityName: h?.cityName,
            customerCode: h?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(h, "isProcessed")
              ? h.isProcessed
              : true,
            isUploadedDocument: h?.isProcessed != false ? h?.allMandatoryDocsUploaded : false,
            pharmacies: h?.pharmacy?.map((p: any) => ({
              pharmacyId: p.id,
              pharmacyName: p.customerName,
              isNew: p.isNew,
              customerName: p?.customerName,
              cityName: p?.cityName,
              customerCode: p?.customerCode,
              isProcessed: Object.prototype.hasOwnProperty.call(p, "isProcessed")
                ? p.isProcessed
                : true,
              isUploadedDocument: p?.isProcessed != false ? p?.allMandatoryDocsUploaded ?? false : false,
            })) ?? [],
          })) ?? [],
        addPharmacy: [],
        entityType: apiData.customerType?.toLowerCase() ?? "hospital",
        customerGroup: apiData.groupDetails?.customerGroupName ?? "",
        addGroupHospital: "",
        addNewPharmacy: "",
        retailer: "",
      },

      suggestedDistributors:
        apiData.suggestedDistributors?.map((dist: any) => ({
          distributorCode: dist.distributorCode ?? "",
          distributorName: dist.distributorName ?? "",
          city: dist.city ?? "",
          customerId: dist.customerId ? Number(dist.customerId) : null,
        })) ?? [],

      //This fields are mandatory during create, edit not allowed----------------
      isAddressProofUploaded: apiData.docType?.some((doc: any) => doc.doctypeName === "ADDRESS PROOF")
        ? true
        : false,
      isImageUpload: apiData.docType?.some((doc: any) => doc.doctypeName === "CLINIC IMAGE")
        ? true
        : false,
      isPanUpload: apiData.docType?.some((doc: any) => doc.doctypeName === "PAN CARD") ? true : false,
      isGstUpload: apiData.docType?.some((doc: any) => doc.doctypeName === "GSTIN") ? true : false,
      // -----------------------
      // Field for existing customer -----------------------
      isExisting: apiData.isExisting,
    };
  }


  useEffect(() => {
    if (licenceAttribute?.length && latestTransformData) {
      reset(transformData(latestTransformData, true));
      setLatestTransformData(null);
    }
  }, [licenceAttribute, latestTransformData])

  useEffect(() => {
    if (customerDetailsAPI.isSuccess && customerDetailsAPI.data?.data) {
      const apiData = customerDetailsAPI.data.data;
      const divisionIds = apiData?.divisions?.map((division: any) => Number(division?.divisionId)) || [];
      dispatch(setCustomerDivisionIds(divisionIds));
      reset(transformData(apiData));
    } else if (customerDetailsAPI.isError) {
      const msg = (customerDetailsAPI.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerDetailsAPI]);

  const {
    fields: stockistSuggestion,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "suggestedDistributors",
  });

  const handleAddStockist = () => {
    append({
      distributorCode: "",
      distributorName: "",
      city: "",
      customerId: null,
    });
  };

  const buildCleanPayload = (data: RegistrationFormType) => {
    const payload = registrationPayload(data);
    const cleanObject = (obj: any, parentKey?: string): any => {
      if (obj instanceof Date) {
        return obj.toISOString().split("T")[0];
      }

      if (obj === null || obj === undefined) return undefined;

      if (Array.isArray(obj)) {
        const arr = obj.map((v) => cleanObject(v)).filter((v) => v !== undefined);
        return arr.length > 0 ? arr : undefined;
      }

      if (typeof obj === "object") {
        const entries = Object.entries(obj)
          .map(([k, v]) => [k, cleanObject(v, k)] as const)
          // .filter(([k, v]) => {
          //   if (k === "gstNumber" && v === "") return false;
          //   return v !== undefined;
          // });
          .filter(([k, v]) => {
            if (v === "") return false;
            if (v === undefined) return false;
            return true;
          });

        if (
          entries.length === 0 || // {}
          entries.every(
            ([_, v]) =>
              v === "" ||
              v === null ||
              v === undefined ||
              (typeof v === "object" && Object.keys(v).length === 0)
          )
        ) {
          return undefined;
        }

        return Object.fromEntries(entries);
      }

      return obj;
    };

    return cleanObject(payload);
  };

  const getData = async (data: RegistrationFormType) => {
    const finalData = buildCleanPayload(data);
    if (draftId) {
      finalData.stgCustomerId = Number(draftId);
    }
    createCustomerApi(
      formatRegisterData({ ...finalData, ...{ mapping: addisApproved(finalData) } }, true)
    );
  };

  const handleDraft = () => {
    const rawValues = getValues();
    const finalData = buildCleanPayload(rawValues);
    if (draftId) {
      finalData.stgCustomerId = Number(draftId);
    }
    draftCutomerApi(formatRegisterData({ ...finalData, ...{ mapping: addisApproved(finalData) } }, false));
  };

  useEffect(() => {
    if (createCustomerRes.isSuccess) {
      Toaster({
        type: "success",
        title: "Upload document successful!",
        description: createCustomerRes?.data?.message || "Document uploaded successfully.",
        duration: 5000,
      });
      setSuccessModalOpen(true);
    } else if (createCustomerRes.isError) {
      const isLicenceAlreadyExist = (createCustomerRes.error as any)?.data?.data?.statusCode == 203;
      if (
        isLicenceAlreadyExist &&
        (createCustomerRes.error as any)?.data.statusCode == 302 &&
        customerState?.isCustomerCreateFlow
      ) {
        dispatch(
          setIsExistDL({
            isExistDL: true,
            existDLCustomerId: (createCustomerRes.error as any)?.data?.data?.customerId,
            existDLCustomerIsStaging: (createCustomerRes.error as any)?.data?.data?.isStaging,
          })
        );
      } else {
        dispatch(resetIsExistDL());
      }
      let msg = "Something went wrong!";
      if ((createCustomerRes.error as any).data?.errors?.length) {
        const errors = (createCustomerRes.error as any).data?.errors;
        const uniqMessages = Array.from(new Set(errors.map((e: any) => e.message)));
        msg = uniqMessages.map((m) => `• ${m}`).join("\n");
        Toaster({
          type: "danger",
          title: "Warning",
          description: (
            <div>
              {uniqMessages.map((mg, i) => (
                <div key={i}>• {mg as string}</div>
              ))}
            </div>
          ),
          duration: 10000,
        });
        const { typeCode, categoryCode, subCategoryCode, key } = getTypeCategoryCodes(
          customerTypes,
          selectedType,
          selectedCategory,
          selectedSubCategory
        );
        if (typeCode || categoryCode || subCategoryCode) {
          fetchAttributeMaster({
            formId: 1,
            params: {
              type: typeCode,
              category: categoryCode,
              subCategory: subCategoryCode || undefined,
            },
          }).then(() => {
            setTimeout(() => {
              trigger();
            }, 100);
          });
        }
        return;
      } else if ((createCustomerRes.error as any).data?.message) {
        msg = (createCustomerRes.error as any).data?.message;
      }
      if ((createCustomerRes.error as any)?.data?.data?.isOwnDraft) {
        dispatch(
          setIsExistDL({
            existingPopup: true,
            existDLCustomerId: (createCustomerRes.error as any)?.data?.data?.customerId ?? null,
          })
        );
      } else if (!(createCustomerRes.error as any)?.data?.data?.isOtherDraft) {
        Toaster({
          type: "warning",
          title: "Warning",
          description: msg,
          duration: 10000,
        });
      }
    }
  }, [createCustomerRes]);

  useEffect(() => {
    if (updateDivisionMappingRes.isSuccess) {
      Toaster({
        type: "success",
        title: "Request Sent",
        description: "Your request for adding customer sent successfully!",
        duration: 10000,
      });
      setTimeout(() => {
        router.push(`dashboard/customer`);
      }, 1500);
    } else if (updateDivisionMappingRes.isError) {
      let msg = "Something went wrong!";
      if ((updateDivisionMappingRes.error as any).data?.message) {
        msg = (updateDivisionMappingRes.error as any).data?.message;
      }
      Toaster({
        type: "danger",
        title: "Error",
        description: msg,
        duration: 10000,
      });
    }
  }, [updateDivisionMappingRes]);

  const isSectionsVisible = () => {
    if (selectedType == 1) {
      return selectedCategory == 1 || selectedCategory == 2 || selectedCategory == 3;
    }

    if (selectedType == 2) {
      if (selectedCategory == 5) {
        return true;
      } else if (selectedCategory == 4) {
        return selectedSubCategory == 1 || selectedSubCategory == 2 || selectedSubCategory == 3;
      }
      return false;
    }

    if (selectedType == 3) {
      return true;
    }

    if (selectedType == 34) {
      return false;
    }

    return false;
  };

  useEffect(() => {
    dispatch(changeCustomerDocFlow(true));
    dispatch(clearCustomerUploadedDoc());
    dispatch(resetIsExistDL());
    return () => {
      dispatch(clearCustomerUploadedDoc());
    };
  }, []);

  useEffect(() => {
    if (draftCustomerResponse.isSuccess) {
      const stgCustomerId = draftCustomerResponse?.data?.data?.data?.stgCustomerId;
      if (stgCustomerId) {
        Toaster({
          type: "success",
          title: "",
          description: draftCustomerResponse?.data?.data?.message ?? "Draft saved successfully!",
          duration: 10000,
        });
        // router.push(
        //   `/onBoarding?id=${stgCustomerId}`,
        //   { scroll: false }
        // );
        window.history.replaceState(null, "", `/onBoarding?id=${stgCustomerId}`);
      } else {
        Toaster({
          type: "warning",
          title: "Warning",
          description: draftCustomerResponse?.data?.data?.message ?? "Customer Draft Failed",
          duration: 10000,
        });
      }
    } else if (draftCustomerResponse.isError) {
      const isLicenceAlreadyExist =
        (draftCustomerResponse.error as any)?.data?.data?.statusCode == 203;
      if (
        isLicenceAlreadyExist &&
        (draftCustomerResponse.error as any)?.data.statusCode == 302 &&
        customerState?.isCustomerCreateFlow
      ) {
        dispatch(
          setIsExistDL({
            isExistDL: true,
            existDLCustomerId: (draftCustomerResponse.error as any)?.data?.data?.customerId,
            existDLCustomerIsStaging: (draftCustomerResponse.error as any)?.data?.data?.isStaging,
          })
        );
      } else {
        dispatch(resetIsExistDL());
      }

      let msg = "Something went wrong!";
      if ((draftCustomerResponse.error as any).data?.message) {
        msg = (draftCustomerResponse.error as any).data?.message;
      }
      if ((draftCustomerResponse.error as any)?.data?.data?.isOwnDraft) {
        dispatch(
          setIsExistDL({
            existingPopup: true,
            existDLCustomerId: (draftCustomerResponse.error as any)?.data?.data?.customerId ?? null,
          })
        );
      } else if (!(draftCustomerResponse.error as any)?.data?.data?.isOtherDraft) {
        Toaster({
          type: "warning",
          title: "Warning",
          description: msg,
          duration: 10000,
        });
      }
    }
  }, [draftCustomerResponse]);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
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
  }, [customerState?.customerUploadedDoc?.docURL]);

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

  const fileName = customerState?.customerUploadedDoc?.filename;
  const ext = fileName?.split(".").pop()?.toLowerCase();
  const isImage = ext ? ["jpg", "jpeg", "png"].includes(ext) : false;
  const isIframe = ext ? ["pdf", "txt", "xlsx", "xls", "csv", "doc", "docx"].includes(ext) : false;
  const fileUrl = customerState?.customerUploadedDoc?.docURL.toString() || "";
  const iframeSrc = ["xlsx", "xls", "csv", "doc", "docx"].includes(ext || "")
    ? `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`
    : fileUrl;

  return (
    <Wrapper>
      <div className="flex w-full">
        {/* LEFT PREVIEW PANEL WITH SLIDE-IN */}
        <AnimatePresence>
          {customerState?.isPreview &&
            customerState?.customerUploadedDoc?.docURL &&
            customerState?.isCustomerCreateFlow && (
              <motion.div
                key="preview-panel"
                initial={{ opacity: 0, x: -80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -80 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="
                fixed md:sticky top-0 left-0 
                w-full md:w-1/2 lg:w-[40%] 
                h-[75vh] bg-[#f5f6f7] shadow-xl 
                z-50 flex flex-col rounded-2xl
              "
              >
                {/* Close button */}
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      dispatch(toggleDocPreview(false));
                      dispatch(clearCustomerUploadedDoc());
                    }}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full p-2"
                  >
                    <Assets.Cross />
                  </button>
                </div>

                <div className="relative w-full h-full overflow-hidden rounded-2xl">
                  {/* Zoom controls */}
                  {isImage && (
                    <div className="absolute top-3 right-3 z-10 flex gap-2 bg-none rounded-md shadow p-1 bg-white">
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
                  )}

                  <div
                    className={`w-full h-full origin-center cursor-grab active:cursor-grabbing transform
${isDragging.current ? "" : "transition-transform duration-150 ease-out"}
translate-x-[${offset.x}px] translate-y-[${offset.y}px] scale-[${zoom}]`}
                    onMouseDown={onMouseDown}
                    onMouseMove={onMouseMove}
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
              </motion.div>
            )}
        </AnimatePresence>

        {/* RIGHT MAIN CONTENT WITH SMOOTH WIDTH ANIMATION */}
        <motion.div
          layout
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`overflow-y-auto h-screen px-4 ${customerState?.isPreview && customerState?.isCustomerCreateFlow
              ? "w-[60%]"
              : "w-full"
            }`}
        >
          <div className="flex flex-col gap-4 pb-64">
            <LevelSelections control={control} setValue={setValue} />
            {customerState?.isExistDL && (
              <>
                <div
                  className="text-danger font-semibold text-lg w-full bg-danger/8 rounded-md px-2 py-1"
                  ref={(el) => {
                    if (!el) return;

                    // helper to find nearest scrollable parent
                    const getScrollParent = (node: HTMLElement | null): HTMLElement | null => {
                      while (node) {
                        const style = window.getComputedStyle(node);
                        const overflowY = style.overflowY;
                        if (overflowY === "auto" || overflowY === "scroll") {
                          return node;
                        }
                        node = node.parentElement;
                      }
                      return null;
                    };

                    const scrollParent = getScrollParent(el.parentElement);
                    scrollParent?.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Customer has been already registered (Customer Code ={" "}
                  {customerState?.existDLCustomerId})
                </div>
                <div
                  className={`absolute bottom-16  right-0  z-20 
                  ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "w-[60%]" : "w-full px-16 left-0"}`}
                >
                  <div className="flex justify-start gap-2 bg-primary-foreground p-3 w-[90%] pl-14 rounded-2xl  ">
                    <Button
                      variant={"submit"}
                      onClick={() => {
                        const customerId = customerState?.existDLCustomerId;
                        const isStaging = customerState?.existDLCustomerIsStaging;
                        if (customerId) {
                          updateDivisionMapping({
                            customerId,
                            isStaging: isStaging ?? false,
                          });
                        }
                      }}
                    >
                      Send Request
                    </Button>
                    <Button
                      variant={"cancel"}
                      onClick={() => {
                        router.push(`dashboard/customer`);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </>
            )}
            {isSectionsVisible() && (
              <OnBoardingFormSections
                control={control}
                setValue={setValue}
                watch={watch}
                getData={getData}
                handleSubmit={handleSubmit}
                formState={formState}
                handleDraft={handleDraft}
                draftForm={true}
              />
            )}
          </div>
        </motion.div>
      </div>

      <div></div>
      <SuccessModal
        isVisible={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        customerCode={createCustomerRes.data?.data.id}
      />
    </Wrapper>
  );
}
