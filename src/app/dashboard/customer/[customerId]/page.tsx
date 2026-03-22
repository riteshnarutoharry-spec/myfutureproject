"use client";
import { Assets } from "@app/components/assets";
import { Resolver, useController, useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  validationSchema,
  defaultValues,
  registrationPayload,
  getTypeCategoryCodes,
} from "@app/app/onBoarding/formHandles";
import { AppTextInput, FormShimmer, Header, PopupModal, Spinner } from "@app/components";
import OnBoardingFormSections from "@app/app/onBoarding/(components)/formSections";
import { useEffect, useMemo, useRef, useState } from "react";
import Toaster from "@app/components/common/Toaster";
import {
  useAttributeMasterMutation,
  useCreateCustomerDraftMutation,
  useCreateCustomerMutation,
  useCustomerTypesQuery,
  useDistributorListQuery,
  useExistingCustomerDraftMutation,
  useGetCustomerDetailsQuery,
  useGetExistingCustomerDraftMutation,
  useLazyGetUserDetailsQuery,
  useRegisterCustomerMutation,
} from "@app/lib/services/api";
import { SuccessModal } from "@app/app/onBoarding/(Common)/SuccessModal";
import { useParams, useSearchParams } from "next/navigation";
import * as Yup from "yup";
import { Button } from "@app/components/ui/button";
import { useRouter } from "next/navigation";
import {
  GeneralDetails,
  LicenseDetails,
  MappingDetails,
  SecurityDetails,
} from "@app/app/onBoarding/Sections";
import { LevelSelections } from "@app/app/onBoarding/(Common)/LevelSelections";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import {
  changeCustomerDocFlow,
  clearCustomerUploadedDoc,
  onMakeSidebarHidden,
  resetIsExistDL,
  setAttributeMandatoryField,
  setCustomerDivisionIds,
  setLicenceTypeIds,
  toggleDocPreview,
  updateUploadDocs,
} from "@app/lib/services/reducers";
import { ArrowLeft } from "lucide-react";
import { instanceSchema } from "@app/lib/services/api/userManagement/apiTypes";
import {
  useGetDraftQuery,
  useSaveDraftMutation,
  useWorkflowActionsMutation,
} from "@app/lib/services/api/approval";
import { ApprovalAction, STATUS, WORKFLOWAPPROVERTYPE } from "@app/lib/ENUM";
import { skipToken } from "@reduxjs/toolkit/query";
import { AnimatePresence, motion } from "motion/react";
import {
  addisApproved,
  applyMappingAction,
  deepMappingWithDraft,
  formatRegisterData,
  isArrayEmpty,
  isDeletedCheck,
  mergeMapping,
  transformLicenceResponce,
  validateIsDocumentUploaded,
} from "../formatData";
import { useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { RegistrationFormType } from "@app/app/onBoarding/page";
import {
  buildValidationRequiredObject,
  buildValidationSchema,
  getLicenceAndDocType,
} from "@app/app/onBoarding/buildDynamicSchema";

export default function EditOnboardingPage() {
  const router = useRouter();
  const customerId = useParams().customerId || 0;
  const authState = useAppSelector((s) => s.auth);

  type UpdateCustomerFormType = Partial<Yup.InferType<typeof validationSchema>>;
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [uploadLicenceByMr, setUploadLicenceByMr] = useState(false);
  const [isAssignToCustomer, setIsAssignToCustomer] = useState(false);
  const [disableAssignToCustomerBtn, setDisableAssignToCustomerBtn] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [stgCustomerId, setStgCustomerId] = useState<number>();
  const [editValidationSchema, setValidationSchema] = useState(validationSchema);
  const dashboardState = useAppSelector((s) => s.dashboard);
  const [licenceAttribute, setLicenceAttribute] = useState<any[]>([]);
  const [latestTransformData, setLatestTransformData] = useState<any>(null);
  const [getUserDetails, { data, isSuccess }] = useLazyGetUserDetailsQuery();

  const resolvedSchema = useMemo(() => {
    if (!uploadLicenceByMr && !authState.uploadCustomerDocs && dashboardState.isSidebarHidden) {
      return editValidationSchema
        .omit([
          "licenceDetails",
          "isPanUpload",
          "isImageUpload",
          "isAddressProofUploaded",
          "isGstUpload",
          "isPanVerified",
        ])
        .shape({
          securityDetails: (editValidationSchema.fields.securityDetails as any).omit([
            "panNumber",
            "gstNumber",
          ]),
        });
    }
    return editValidationSchema;
  }, [
    editValidationSchema,
    uploadLicenceByMr,
    authState.uploadCustomerDocs,
    dashboardState.isSidebarHidden,
  ]);

  const yupResolverSchema = useMemo(() => yupResolver(resolvedSchema), [resolvedSchema]);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState,
    reset,
    formState: { dirtyFields, errors },
    clearErrors,
    getValues,
    trigger,
  } = useForm<UpdateCustomerFormType>({
    resolver: yupResolverSchema as Resolver<UpdateCustomerFormType>,
    defaultValues: defaultValues,
    mode: "onChange",
  });

  useEffect(() => {
    if (isAssignToCustomer) {
      const data = getValues();
      reset(data);
    }
  }, [resolvedSchema, isAssignToCustomer]);

  type Props = {
    idx: number;
    control: any;
    setValue: any;
    editOnboarding?: boolean;
    required?: boolean;
  };
  const searchParams = useSearchParams();
  const isStaging = searchParams.get("isStaging") === "true" ? true : false;
  const isExisting = searchParams.get("isExisting") === "true" ? true : false;
  const isCheckWorkflow = searchParams.get("checkWorkflow") === "true" ? true : false;
  const customerDetailsAPI = useGetCustomerDetailsQuery(
    customerId ? { id: Number(customerId), isStaging, isCheckWorkflow } : skipToken
  );
  const [stagingInstance, setStagingInstance] = useState<instanceSchema | undefined>();
  const [isWorkflowOnGoing, setIsWorkflowOnGoing] = useState<boolean | null>(null);
  const dispatch = useAppDispatch();
  const userDetails = useSelector((state: RootState) => state.auth);
  const [draftCutomerApi, draftCustomerResponse] = useCreateCustomerDraftMutation();
  const [customerDetails, setCustomerDetails] = useState<any>(null);
  const [draftValue, setDraftValue] = useState<any>(null);
  const [draftParams, setDraftParams] = useState<any>(null);
  const { data: draftData, isLoading: isDraftLoading } = useGetDraftQuery(draftParams, {
    skip: !draftParams,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const [editOnboarding, setEditOnboarding] = useState(true);
  const [createCustomerApi, createCustomerRes] = useCreateCustomerMutation();
  const [registrationCustomerApi, registrationCustomerRes] = useRegisterCustomerMutation();
  const [workFlowActionApi, workFlowActionRes] = useWorkflowActionsMutation();
  const [saveDraftreq, saveDraftRes] = useSaveDraftMutation();
  const customerTypesObj = useAppSelector((state) => state.customer.customerTypesObj);
  const watchedTypeId = watch("typeId");
  const watchedCategoryId = watch("categoryId");
  const watchedSubCategoryId = watch("subCategoryId");
  const prevRef: any = useRef(null);
  const userRole = useSelector((state: RootState) => state.auth?.userRole);
  const [fetchAttributeMaster, attributeMasterResponse] = useAttributeMasterMutation();
  const CustomerTypeApi = useCustomerTypesQuery();
  const customerTypes = useAppSelector((state) => state.customer.customerTypes);
  const [createExistingCustomerDraft, existingCustomerDraftResponse] =
    useExistingCustomerDraftMutation();
  const [getExistingCustomerDraft, existingDraftResponse] = useGetExistingCustomerDraftMutation();
  const [showSuccessPopup, setShowSuccessPopup] = useState(true);
  const [showNonMappingPopup, setShowNonMappingPopup] = useState(false);
  const [isDraftMode, setIsDraftMode] = useState(false);

  const [selectedType, selectedCategory, selectedSubCategory] = useWatch({
    control,
    name: ["typeId", "categoryId", "subCategoryId"],
  });
  const mappingDirty = useWatch({
    control,
    name: "mapping",
  });

  useEffect(() => {
    if (mappingDirty && Object.keys(mappingDirty).length) {
      trigger("isBuyer");
    }
  }, [mappingDirty, trigger]);

  const formId = useMemo(() => {
    if (formState?.defaultValues?.isExisting || getValues()?.isExisting || isExisting) {
      return 2;
    }
    return 1;
  }, [formState]);

  useEffect(() => {
    if (!selectedType && !selectedCategory && !selectedSubCategory) return;
    const { typeCode, categoryCode, subCategoryCode, key } = getTypeCategoryCodes(
      customerTypes,
      selectedType,
      selectedCategory,
      selectedSubCategory
    );
    if (typeCode || categoryCode || subCategoryCode) {
      clearErrors();
      fetchAttributeMaster({
        formId: formId,
        params: {
          type: typeCode,
          category: categoryCode,
          subCategory: subCategoryCode || undefined,
        },
      });
    }
  }, [customerTypes, selectedType, selectedCategory, selectedSubCategory, formId]);

  useEffect(() => {
    if (
      attributeMasterResponse?.isSuccess &&
      Object.keys(attributeMasterResponse?.data?.data?.sections || {})?.length
    ) {
      const sectionDetails = attributeMasterResponse?.data?.data?.sections;
      const dynamicValidationSchema = buildValidationSchema(sectionDetails);
      const attributeMandatoryField = buildValidationRequiredObject(sectionDetails);
      dispatch(setAttributeMandatoryField(attributeMandatoryField as any));
      dispatch(setLicenceTypeIds(getLicenceAndDocType(sectionDetails?.licenseDetails) as any));
      setLicenceAttribute(sectionDetails?.licenseDetails?.license ?? []);
      setValidationSchema(dynamicValidationSchema as any);
      if (latestTransformData) {
        reset(
          transformData_res({
            ...latestTransformData,
            typeId: selectedType,
            categoryId: selectedCategory,
            subCategoryId: selectedSubCategory,
          })
        );
      }
      clearErrors();
    }
  }, [attributeMasterResponse]);

  // useEffect(() => {
  //   if (editValidationSchema) {
  //     trigger();
  //   }
  // }, [editValidationSchema, trigger]);

  useEffect(() => {
    dispatch(
      onMakeSidebarHidden({
        isSidebarHidden: true,
      })
    );
  }, []);
  useEffect(() => {
    return () => {
      // cleanup runs when component unmounts
      dispatch(
        onMakeSidebarHidden({
          isSidebarHidden: false,
        })
      );
    };
  }, [dispatch]);

  useEffect(() => {
    if (draftCustomerResponse?.isSuccess && draftCustomerResponse?.data?.data?.id) {
      if (!isStaging) {
        router.push(
          `/dashboard/customer/${draftCustomerResponse?.data?.data?.id}?isStaging=true&checkWorkflow=false`
        );
      } else {
        customerDetailsAPI.refetch();
        setIsDraftMode(true);
      }
      Toaster({
        type: "success",
        title: "",
        description: "Data saved as draft sucessfully!",
        duration: 10000,
      });
    } else if (draftCustomerResponse?.isError) {
      const msg = (draftCustomerResponse.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [draftCustomerResponse]);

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

  const enableSaveDraft = useMemo(() => {
    const touched = Object.keys(formState?.dirtyFields)?.length > 0;
    return touched;
  }, [formState]);

  const isDataModified = Object.keys(dirtyFields)?.length > 0;

  useEffect(() => {
    const current = {
      typeId: watchedTypeId,
      categoryId: watchedCategoryId,
      subCategoryId: watchedSubCategoryId,
    };

    // Skip until all values are defined
    if (Object.values(current).some((v) => v === undefined)) {
      return;
    } else if (Object.values(current).every((v) => v === 0)) {
      return;
    }

    if (prevRef.current === null) {
      prevRef.current = current;
      return;
    }

    const hasChanged =
      prevRef.current.typeId !== current.typeId ||
      prevRef.current.categoryId !== current.categoryId ||
      prevRef.current.subCategoryId !== current.subCategoryId;

    if (hasChanged) {
      const shortName = getValues("generalDetails.shortName");
      if (shortName) {
        setValue("generalDetails.shortName", "", {
          shouldDirty: true,
        });
      }
    }

    prevRef.current = current;
  }, [watchedTypeId, watchedCategoryId, watchedSubCategoryId]);

  const handleDraft = (data: UpdateCustomerFormType) => {
    const finalData = buildCleanPayload(data);
    draftCutomerApi(
      formatRegisterData({ ...finalData, ...{ mapping: addisApproved(finalData) } }, false)
    );
  };

  const handleOkayClick = () => {
    getUserDetails({});
  };

  useEffect(() => {
    if (draftData) {
      setIsDraftMode(true);
      if (draftData?.data?.success && draftData?.data?.hasDraft) {
        const mapping: any = deepMappingWithDraft(
          draftData?.data?.draftEdits?.mapping,
          customerDetails?.mapping
        );

        let draftObj = draftData?.data?.draftEdits;
        if (Object?.keys(mapping)?.length) {
          draftObj = { ...draftObj, mapping };
        }
        setDraftValue(draftObj);
        const finalCustomerPayload = deepMergeDraft(customerDetails, {
          ...draftObj,
          docType: draftData?.data?.draftEdits?.customerDocs,
        });
        transformData({
          ...finalCustomerPayload,
          ...{ mapping: draftObj?.mapping ?? customerDetails?.mapping },
        });
      } else {
        transformData(customerDetails);
      }
    }
  }, [draftData]);

  const deepMergeDraft = (draft: any, dirty: any): any => {
    // If draft is null/undefined → return dirty
    if (draft == null) return dirty;

    // If dirty is null/undefined → return draft
    if (dirty == null) return draft;

    // Array → merge by index
    if (Array.isArray(draft) && Array.isArray(dirty)) {
      const maxLength = Math.max(draft.length, dirty.length);

      return Array.from({ length: maxLength }).map((_, index) =>
        deepMergeDraft(draft[index], dirty[index])
      );
    }

    if (typeof draft !== "object" || typeof dirty !== "object") {
      return dirty;
    }

    // Object → deep merge
    const result: any = { ...draft };

    Object.keys(dirty).forEach((key) => {
      result[key] = deepMergeDraft(draft[key], dirty[key]);
    });

    return result;
  };

  const mapAndDedupeById = <T, R>(
    data: T[] | undefined,
    getId: (item: T) => string | number,
    mapFn: (item: T) => R
  ): R[] => {
    return Array.from(
      new Map(
        (data ?? []).map((item) => [
          String(getId(item)), // normalize number/string ids
          mapFn(item),
        ])
      ).values()
    );
  };

  const mappingId = (mapping: any, name: any) => {
    return mapping?.[name] ?? mapping?.id ?? mapping?.customerId ?? mapping?.stgCustomerId;
  };


  const transformData_res = (apiData: any, disableStateUpdate?: boolean) => {
    setLatestTransformData(apiData);
    if (!(apiData?.docType || [])?.length && (apiData?.customerDocs || [])?.length) {
      apiData.docType = apiData.customerDocs || [];
    }
    const tsCustomerId =
      apiData.customerId != null && !isNaN(Number(apiData.customerId))
        ? Number(apiData.customerId)
        : isExisting && !isStaging && apiData.id != null && !isNaN(Number(apiData.id))
          ? Number(apiData.id)
          : null;

    const tsStgCustomerId =
      apiData.stgCustomerId != null && !isNaN(Number(apiData.stgCustomerId))
        ? Number(apiData.stgCustomerId)
        : isStaging
          ? Number(apiData.id)
          : null;
    const transformedData: UpdateCustomerFormType = {
      typeId: apiData.typeId ?? null,
      categoryId: apiData.categoryId ?? 0,
      subCategoryId: apiData.subCategoryId ?? 0,
      isBuyer: apiData.isBuyer ?? true,
      customerGroupId: apiData?.customerGroupId ?? null,
      isMobileVerified: apiData.isMobileVerified,
      isEmailVerified: apiData.isEmailVerified,
      isPanVerified: (apiData.isPanVerified ?? apiData.securityDetails?.panNumber) ? true : false,
      customerId: tsCustomerId,
      stgCustomerId: tsStgCustomerId,
      generalDetails: {
        name: apiData.generalDetails?.name ?? apiData.generalDetails?.customerName ?? "",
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
      stationName: apiData?.stationName ?? "",

      licenceDetails: {
        licence: transformLicenceResponce(
          apiData?.licenceDetails?.licence ?? [],
          licenceAttribute,
          apiData?.docType ?? []
        ),
        registrationDate: apiData.licenceDetails?.registrationDate
          ? new Date(apiData.licenceDetails.registrationDate)
          : null,
      },

      // customerDocIds: apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      customerDocs: apiData.docType?.map((doc: any) => ({
        s3Path: doc.s3Path ?? "",
        docTypeId: doc.docTypeId ?? doc.doctypeId ?? null,
        fileName: doc.fileName ?? "",
        customerId: customerId ?? tsCustomerId ?? null,
        id: doc.docId ?? null,
      })),
      // apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      existingDocs: apiData.docType?.map((doc: any) => ({
        s3Path: doc.s3Path ?? "",
        doctypeId: doc.docTypeId ?? doc.doctypeId ?? null,
        fileName: doc.fileName ?? "",
        customerId: customerId ?? tsCustomerId ?? null,
        id: doc.docId ?? null,
      })),

      securityDetails: {
        mobile: apiData.securityDetails?.mobile ?? "",
        email: apiData.securityDetails?.email ?? "",
        panNumber: apiData.securityDetails?.panNumber || undefined,
        gstNumber: apiData.securityDetails?.gstNumber || undefined,
      },

      mapping: {
        // markAsBuyingEntity: false,
        groupCorporateHospital: !!apiData?.mapping?.groupHospitals?.length,
        hasPharmacy: !!apiData?.mapping?.pharmacy?.length,
        pharmacyIds: mapAndDedupeById(
          apiData.mapping?.pharmacy,
          (p) => mappingId(p, "pharmacyId"),
          (p: any) => ({
            pharmacyId: mappingId(p, "pharmacyId"),
            pharmacyName: p.customerName,
            isNew: p.isNew,
            customerName: p?.customerName,
            cityName: p?.cityName,
            customerCode: p?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(p, "isProcessed")
              ? p.isProcessed
              : true,
            isUploadedDocument:
              apiData?.statusId != "7"
                ? p?.isProcessed != false
                  ? p?.allMandatoryDocsUploaded !== false
                  : false
                : true,
            statusName: p?.statusName,
          })
        ),

        groupHospitalIds: mapAndDedupeById(
          apiData.mapping?.groupHospitals,
          (gh) => mappingId(gh, "hospitalId"),
          (gh: any) => ({
            hospitalId: mappingId(gh, "hospitalId"),
            hospitalName: gh.customerName,
            isNew: gh.isNew,
            pharmacies: [],
            customerName: gh?.customerName,
            cityName: gh?.cityName,
            customerCode: gh?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(gh, "isProcessed")
              ? gh.isProcessed
              : true,
            isUploadedDocument:
              apiData?.statusId != "7"
                ? gh?.isProcessed != false
                  ? gh?.allMandatoryDocsUploaded !== false
                  : false
                : true,
            statusName: gh?.statusName,
          })
        ),

        doctorIds: mapAndDedupeById(
          apiData.mapping?.doctors,
          (d) => mappingId(d, "doctorId"),
          (d: any) => ({
            doctorId: mappingId(d, "doctorId"),
            doctorName: d.customerName,
            isNew: d.isNew,
            customerName: d?.customerName,
            cityName: d?.cityName,
            customerCode: d?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(d, "isProcessed")
              ? d.isProcessed
              : true,
            isUploadedDocument:
              apiData?.statusId != "7"
                ? d?.isProcessed != false
                  ? d?.allMandatoryDocsUploaded !== false
                  : false
                : true,
            statusName: d?.statusName,
          })
        ),

        hospitalIds: mapAndDedupeById(
          apiData.mapping?.hospitals,
          (h) => mappingId(h, "hospitalId"),
          (h: any) => ({
            hospitalId: mappingId(h, "hospitalId"),
            hospitalName: h.customerName,
            isNew: h.isNew,
            customerName: h?.customerName,
            cityName: h?.cityName,
            customerCode: h?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(h, "isProcessed")
              ? h.isProcessed
              : true,
            isUploadedDocument:
              apiData?.statusId != "7"
                ? h?.isProcessed != false
                  ? h?.allMandatoryDocsUploaded !== false
                  : false
                : true,
            statusName: h?.statusName,
            pharmacies: mapAndDedupeById(
              h?.pharmacy,
              (p) => mappingId(p, "pharmacyId"),
              (p: any) => ({
                pharmacyId: mappingId(p, "pharmacyId"),
                pharmacyName: p.customerName,
                isNew: p.isNew,
                customerName: p?.customerName,
                cityName: p?.cityName,
                customerCode: p?.customerCode,
                isProcessed: Object.prototype.hasOwnProperty.call(p, "isProcessed")
                  ? p.isProcessed
                  : true,
                isUploadedDocument:
                  apiData?.statusId != "7"
                    ? p?.isProcessed != false
                      ? p?.allMandatoryDocsUploaded !== false
                      : false
                    : true,
                statusName: p?.statusName,
              })
            ),
          })
        ),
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
      isAddressProofUploaded:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "11") ||
        false,
      isImageUpload:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "1") ||
        false,
      isPanUpload:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "7") ||
        false,
      isGstUpload:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "2") ||
        false,
      // -----------------------
      // Field for existing customer -----------------------
      isExisting: apiData.isExisting,
      hideExtraSecurityDetails:
        apiData.isExisting && (!isStaging || dashboardState.isSidebarHidden),
      licenceGstPan: !apiData.isExisting ? true : false,
      formId: formId ?? apiData?.formId,
    };
    return transformedData;
  };

  const transformData = async (apiData: any) => {
    if (apiData) {
      reset(transformData_res(apiData));
      clearErrors(["securityDetails.panNumber", "securityDetails.gstNumber"]);
      dispatch(
        onMakeSidebarHidden({
          // isSidebarHidden: apiData.isExisting
          isSidebarHidden: isExisting
            ? true
            : Number(apiData.statusId) === STATUS.NOT_ONBOARDED ||
            Number(apiData.statusId) === STATUS.UNVERIFIED,
        })
      );
    }
  };

  useEffect(() => {
    if (customerDetailsAPI.isSuccess) {
      if (customerDetailsAPI?.data?.statusCode === 204) {
        setIsWorkflowOnGoing(true);
      }
      const apiData = customerDetailsAPI?.data?.data;
      if (Number(apiData.statusId) === STATUS.UNVERIFIED || isStaging) {
        setDisableAssignToCustomerBtn(true);
      }
      if (apiData?.instance?.stepInstances?.length) {
        const step = apiData.instance.stepInstances[0];
        setDraftParams({
          userId: step.assignedUserId,
          id: apiData?.instance?.workflowInstance.id,
          _force: Date.now(),
        });
      } else if (isExisting || apiData?.isExisting) {
        getExistingCustomerDraft({ customerId: apiData?.customerId });
      } else {
        transformData(customerDetailsAPI?.data?.data);
      }
      setCustomerDetails(apiData);
      setStagingInstance(apiData?.instance);
      const divisionIds =
        apiData?.divisions?.map((division: any) => Number(division?.divisionId)) || [];
      dispatch(setCustomerDivisionIds(divisionIds));
    } else if (customerDetailsAPI?.isError) {
      const msg = (customerDetailsAPI?.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerDetailsAPI]);

  useEffect(() => {
    if (existingDraftResponse.isSuccess) {
      if (Object.keys(existingDraftResponse?.data?.data || {})?.length) {
        setIsDraftMode(true);
        const { isAssignedToCustomer, ...rest } = existingDraftResponse?.data?.data;
        let existingFromData = {
          ...rest,
          ...{
            mapping: deepMappingWithDraft(rest?.mapping, customerDetails?.mapping),
          },
        };
        if (
          (existingFromData?.existingDocs || [])?.length !==
          (existingFromData?.customerDocs || [])?.length
        ) {
          existingFromData = { ...existingFromData, existingDocs: existingFromData?.customerDocs };
        }
        existingFromData = { ...(customerDetailsAPI?.data?.data || {}), ...existingFromData };
        if (isAssignedToCustomer) {
          setUploadLicenceByMr(true);
          setIsAssignToCustomer(true);
        }
        reset(transformData_res(existingFromData));
        dispatch(
          onMakeSidebarHidden({
            isSidebarHidden: isExisting ? true : existingFromData?.isExisting ? true : false,
          })
        );
      } else {
        transformData(customerDetailsAPI?.data?.data);
      }
    }

    if (existingDraftResponse.isError) {
      transformData(customerDetailsAPI?.data?.data);
    }
  }, [existingDraftResponse]);

  useEffect(() => {
    if (isStaging) {
      console.log("In staging mode, ensuring isDraftMode is true");
      setIsDraftMode(true);
    }
  }, [isStaging]);

  useEffect(() => {
    if (saveDraftRes.isSuccess) {
      Toaster({
        type: "success",
        title: "",
        description: saveDraftRes.data?.data?.message ?? "Draft saved successfully",
        duration: 10000,
      });
      router.back();
      // Incase of failed fall back handled to customer list page
      router.replace(`/dashboard/customer`);
    }

    if (saveDraftRes.isError) {
      Toaster({
        type: "danger",
        title: "",
        description: (saveDraftRes.error as any)?.data?.message ?? "Draft save failed",
        duration: 10000,
      });
    }
  }, [saveDraftRes.isSuccess, saveDraftRes.isError]);

  function getDirtyPayload(original: any, modified: any) {
    const result: any = {};

    Object.keys(modified).forEach((key) => {
      const origVal = original?.[key];
      const newVal = modified[key];

      // ARRAY → if changed, return full array
      if (Array.isArray(newVal)) {
        if (JSON.stringify(origVal) !== JSON.stringify(newVal)) {
          result[key] = newVal;
        }
        return;
      }

      // OBJECT → recurse
      if (typeof newVal === "object" && newVal !== null && typeof origVal === "object") {
        const nestedDiff = getDirtyPayload(origVal || {}, newVal);
        if (Object.keys(nestedDiff).length) {
          result[key] = nestedDiff;
        }
        return;
      }

      // PRIMITIVE
      if (origVal !== newVal) {
        result[key] = newVal;
      }
    });

    return result;
  }

  const addApproveKey = (mapping: any, draftMapping: any) => {
    return Object.keys(mapping).reduce((acc: any, key) => {
      const drfMapping = draftMapping?.[key] || [];

      acc[key] = mapping[key].map((x: any) => {
        const isApproved = drfMapping.find((dm: any) => dm.id === x.id)?.isApproved;

        return typeof isApproved === "boolean" ? { ...x, isApproved } : x;
      });

      return acc;
    }, {});
  };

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

  const submitExistingDraftData = (data: UpdateCustomerFormType, shwoToast: boolean = false) => {
    setShowSuccessPopup(shwoToast);
    data.formId = formId ?? data?.formId;
    const payload = registrationPayload(data);
    const finalData = cleanObject(payload);
    if (isAssignToCustomer) {
      finalData.isAssignedToCustomer = true;
    } else {
      delete finalData.isAssignedToCustomer;
    }
    if (!finalData?.stgCustomerId || finalData?.stgCustomerId == "NAN") {
      delete finalData.stgCustomerId;
    }
    createExistingCustomerDraft({
      ...finalData,
      ...{ mapping: isDeletedCheck(finalData?.mapping ?? {}, customerDetails?.mapping) },
    });
  };

  useEffect(() => {
    if (existingCustomerDraftResponse?.isSuccess) {
      if (showSuccessPopup) {
        Toaster({
          type: "success",
          title: "Success",
          description: "Existing draft saved successfully",
          duration: 10000,
        });
      }
      setShowSuccessPopup(true);
      if (existingCustomerDraftResponse?.data?.data?.data) {
        let existingFromData = existingCustomerDraftResponse?.data?.data?.data;
        if (
          (existingFromData?.existingDocs || [])?.length !==
          (existingFromData?.customerDocs || [])?.length
        ) {
          existingFromData = { ...existingFromData, existingDocs: existingFromData?.customerDocs };
        }
        existingFromData = { ...(customerDetailsAPI?.data?.data || {}), ...existingFromData };
        reset(transformData_res(existingFromData));
      }
    }
  }, [existingCustomerDraftResponse]);

  const submitData = (
    data: UpdateCustomerFormType,
    isAssignedToCustomer: boolean = false,
    isRegister: boolean = false
  ) => {
    data.formId = formId ?? data?.formId;
    const payload = registrationPayload(data);
    setIsRegister(isRegister);
    const finalData = cleanObject(payload);
    if (!finalData?.customerId && !isStaging) {
      finalData.customerId = Number(customerId);
    }

    if (isAssignedToCustomer) {
      finalData.isAssignedToCustomer = true;
      setUploadLicenceByMr(false);
      setIsAssignToCustomer(true);
      setIsRegister(false);
    }
    if (!finalData?.stgCustomerId) {
      finalData.stgCustomerId = stgCustomerId;
    }
    if (isExisting) {
      finalData.stgCustomerId = Number(customerId);
      finalData.customerId = Number(data.customerId);
    }
    if (isRegister) {
      finalData.isAssignedToCustomer = false;
      finalData.isExisting = true;
    }
    let draftEditsData = {};
    if (Object.keys(draftData?.data?.draftEdits ?? {})?.length) {
      draftEditsData = draftData?.data?.draftEdits;
    }
    const dirtyPayload = getDirtyPayload(
      { ...transformData_res(customerDetails, true), ...draftEditsData },
      finalData
    );
    if (!dirtyPayload?.formId) {
      dirtyPayload.formId = formId;
    }
    const isGroupHospital =
      customerTypesObj["GroupHospital"]?.customerCategories
        ?.find((x) => x.id === finalData?.categoryId)
        ?.customerSubcategories?.some((cs) => cs.id === finalData?.subCategoryId) ?? false;
    const instance = stagingInstance;
    if (
      Object.keys(dirtyPayload?.mapping || {}).length &&
      Object.keys(draftData?.data?.draftEdits?.mapping || {}).length
    ) {
      dirtyPayload.mapping = addApproveKey(
        dirtyPayload.mapping,
        draftData?.data?.draftEdits?.mapping
      );
    }

    if (isStaging && !isExisting && instance?.stepInstances) {
      const step = instance?.stepInstances?.[0];

      if (!step?.instanceId || !step?.parallelGroup || !step?.assignedUserId) {
        Toaster({
          type: "warning",
          title: "",
          description: "Missing required workflow parameters",
          duration: 10000,
        });
        return;
      }
      const mergedResult = replaceIfExists(draftValue, dirtyPayload);
      if ((!dirtyPayload?.isBuyer && !finalData?.isBuyer) || isGroupHospital) {
        const hasLinkageAvailable = Object.values(dirtyPayload?.mapping || {}).some(
          (value) => Array.isArray(value) && value.length > 0
        );
        if (!hasLinkageAvailable) {
          Toaster({
            type: "danger",
            title: "",
            description: "Mapping is mandatory for non-buying entities.",
            duration: 10000,
          });
          return;
        }
      }

      if (step?.approverType == WORKFLOWAPPROVERTYPE.INITIATOR) {
        const finalResult = mergedResult?.mapping
          ? {
            ...mergedResult,
            mapping: applyMappingAction(
              mergeMapping(mergedResult.mapping, draftValue?.mapping),
              true
            ),
          }
          : mergedResult;

        workFlowActionApi({
          action: ApprovalAction.MODIFY,
          instanceId: Number(step.instanceId),
          parallelGroup: step.parallelGroup,
          stepOrder: step.stepOrder,
          actorId: Number(step.assignedUserId),
          dataChanges: formatRegisterData(
            {
              ...finalData,
              ...{ mapping: isDeletedCheck(addisApproved(finalData), customerDetails?.mapping) },
            },
            true
          ),
        });
        if (finalData?.customerId && finalData?.isExisting) {
          submitExistingDraftData(getValues());
        }
      } else {
        saveDraftreq({
          instanceId: Number(step.instanceId),
          parallelGroup: step.parallelGroup,
          comments: "",
          stepOrder: step.stepOrder,
          actorId: Number(step.assignedUserId),
          dataChanges: {
            ...mergedResult,
            ...{ mapping: isDeletedCheck(mergedResult?.mapping ?? {}, customerDetails?.mapping) },
          },
        });
        if (finalData?.customerId && finalData?.isExisting) {
          submitExistingDraftData(getValues());
        }
      }
    } else {
      const obj = addisApproved(finalData ?? {});

      const payload = {
        ...finalData,
        ...(Object.keys(obj).length && { mapping: obj })
      };

      createCustomerApi(
        formatRegisterData(payload, true)
      );
      if (finalData?.customerId && (isAssignToCustomer || isAssignedToCustomer)) {
        submitExistingDraftData(getValues());
      }
    }
  };

  const replaceIfExists = (base: any, override: any): any => {
    return {
      ...base,
      ...override,
    };
  };

  useEffect(() => {
    if (createCustomerRes.isSuccess) {
      Toaster({
        type: "success",
        title: "Success",
        description: uploadLicenceByMr ? "Customer Data Saved" : "Customer Data Updated",
        duration: 10000,
      });
      // if (!uploadLicenceByMr) {
      //     setSuccessModalOpen(true);
      //     return
      // }
      setStgCustomerId(Number(createCustomerRes?.data?.data?.id) ?? 0);
      if (isAssignToCustomer && !isRegister && createCustomerRes?.data?.data?.id) {
        const payload = {
          customerId: Number(customerId),
          stgCustomerId: Number(createCustomerRes?.data?.data?.id) || undefined,
          isExisting: true,
        };
        assignToCustomer(payload);
      } else {
        setSuccessModalOpen(true);
      }
    } else if (createCustomerRes.isError) {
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
            formId: formId,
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
        setIsDraftMode(true);
        return;
      } else if ((createCustomerRes.error as any).data?.message) {
        msg = (createCustomerRes.error as any).data?.message;
        setIsDraftMode(true);
      }
      Toaster({
        type: "danger",
        title: "Warning",
        description: msg,
        duration: 10000,
      });
    }
  }, [createCustomerRes]);

  useEffect(() => {
    if (workFlowActionRes.isSuccess) {
      Toaster({
        type: "success",
        title: "",
        description: workFlowActionRes?.data?.message ?? "Customer Data updated sucessfully!",
        duration: 10000,
      });
      if (!uploadLicenceByMr) {
        setSuccessModalOpen(true);
      }
    } else if (workFlowActionRes.isError) {
      const msg = (workFlowActionRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [workFlowActionRes]);
  //   ------------------------------------------------------------------------------
  // register customer api call-----------------------------
  const assignToCustomer = (data: any) => {
    // const payload = {
    //     "customerId": data.customerId ?? 0,
    //     "stgCustomerId": Number(createCustomerApiData.id) || undefined,
    //     // "isRegister": true,
    //     "isExisting": true
    // }
    registrationCustomerApi(data);
  };
  useEffect(() => {
    if (registrationCustomerRes.isSuccess) {
      router.push("/dashboard/customer");
      Toaster({
        type: "success",
        title: "Assigned to Customer",
        description:
          registrationCustomerRes?.data?.message ??
          "Existing User Onboarding has been assigned to customer itself!",
        duration: 10000,
      });
    } else if (registrationCustomerRes.isError) {
      let msg = "Something went wrong!";
      if (
        registrationCustomerRes?.error &&
        typeof (registrationCustomerRes.error as any).data?.message === "string"
      ) {
        msg = (registrationCustomerRes.error as any).data.message;
      }
      Toaster({
        type: "danger",
        title: "Warning",
        description: msg,
        duration: 10000,
      });
    }
  }, [registrationCustomerRes]);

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
    if (isSuccess && data?.data?.userDetails?.[0]?.uploadCustomerDocs !== undefined) {
      dispatch(updateUploadDocs(data.data.userDetails[0].uploadCustomerDocs));
    }
  }, [isSuccess, data]);

  useEffect(() => {
    dispatch(changeCustomerDocFlow(true));
    dispatch(clearCustomerUploadedDoc());
    dispatch(resetIsExistDL());
    return () => {
      dispatch(clearCustomerUploadedDoc());
    };
  }, []);

  // ----------------------------
  const onBack = () => {
    const role = authState?.userRole;

    if (role === "Customer") return router.push("/dashboard/orders");
    if (role) return router.push("/dashboard/customer");

    router.push("/login");
  };

  const [ocrState, setOcrState] = useState<string>("");
  const [ocrCity, setOcrCity] = useState<string>("");
  const customerState = useAppSelector((s) => s.customer);
  const [editStationCode, setEditStationCode] = useState<string | null>(null);
  const [editStationName, setEditStationName] = useState<string | null>(null);
  const customerDivisionIds = useAppSelector((s) => s.customer.customerDivisionIds);

  function WorkflowOngoing({ message }: { message?: string }) {
    const [seconds, setSeconds] = useState(5);

    useEffect(() => {
      // countdown
      const interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);

      // auto redirect
      const timeout = setTimeout(() => {
        router.replace("/dashboard/customer");
      }, 5000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }, [router]);

    return (
      <div className="flex w-full h-[calc(100vh-110px)] bg-white p-4 rounded-xl shadow">
        <div className="flex flex-col items-center justify-center w-full gap-4">
          <p className="text-red-600 font-bold text-lg text-center">{message}</p>

          <div className="text-gray-600 text-sm">
            Redirecting in <span className="font-bold text-red-600">{seconds}</span> seconds…
          </div>

          <Button
            type="button"
            variant="submit"
            onClick={() => router.replace("/dashboard/customer")}
          >
            Go Back Now
          </Button>
        </div>
      </div>
    );
  }

  const {
    fields: stockistSuggestion,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "suggestedDistributors",
  });
  const MAX_STOCKISTS = 4;
  const canAddStockist = stockistSuggestion.length < MAX_STOCKISTS;
  const handleAddStockistClick = () => {
    if (!canAddStockist) {
      Toaster({
        type: "warning",
        title: "Modified",
        description: "stockist are exeed",
        duration: 10000,
      });
      return;
    }
    handleAddStockist();
  };

  const handleAddStockist = () => {
    append({
      distributorCode: "",
      distributorName: "",
      city: "",
      customerId: null,
    });
  };
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);
  const existsLicence = useAppSelector((s) => {
    return s.customer.existCustomerStaging || s.customer.existingCustomerId;
  });

  const stockistsMandatory = useMemo(() => {
    return (
      mandatoryField["suggestedDistributors.distributorCode"] ||
      mandatoryField["suggestedDistributors.distributorName"] ||
      mandatoryField["suggestedDistributors.city"]
    );
  }, [mandatoryField]);
  const autoAddStockistRef = useRef(false);

  const { mappingChildDraftCount, disableSubmitButton } = useMemo(() => {
    if (!formState.isValid) return { mappingChildDraftCount: {}, disableSubmitButton: false };
    const data = getValues();
    const mapp = {
      Doctor: data?.mapping?.doctorIds?.filter((x) => !x.isProcessed)?.length,
      GroupHospital: data?.mapping?.groupHospitalIds?.filter((x) => !x.isProcessed)?.length,
      Hospital: data?.mapping?.hospitalIds?.filter((x) => !x.isProcessed)?.length,
      Pharmacy: data?.mapping?.pharmacyIds?.filter((x) => !x.isProcessed)?.length,
    };
    return {
      mappingChildDraftCount: mapp,
      disableSubmitButton: formState.isValid
        ? Object.values(mapp)?.some((c) => (c || 0) > 0) && watchedTypeId == 1
        : false,
    };
  }, [formState]);

  const buildMappingKey = (mapping: any) =>
    [
      ...(mapping?.doctorIds ?? []),
      ...(mapping?.groupHospitalIds ?? []),
      ...(mapping?.hospitalIds ?? []),
      ...(mapping?.pharmacyIds ?? []),
    ]
      .map((x) => {
        if (x?.hospitalId) {
          return x?.hospitalId;
        } else if (x?.doctorId) {
          return x?.doctorId;
        } else if (x?.pharmacyId) {
          return x?.pharmacyId;
        }
        return x.id;
      })
      .sort()
      .join("|");

  const lastSavedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const formData = getValues();
    const existing = existingDraftResponse?.data?.data;

    if (!formData?.mapping || !existing?.mapping) return;

    const currentKey = buildMappingKey(formData.mapping);
    const existingKey = buildMappingKey(existing.mapping);

    if (lastSavedKeyRef.current === currentKey) return;

    if (currentKey !== existingKey) {
      lastSavedKeyRef.current = currentKey;

      setShowSuccessPopup(false);
      const payload = registrationPayload({
        ...formData,
        formId: formId ?? formData.formId,
      });
      const finalData = cleanObject(payload);
      if (isAssignToCustomer) {
        finalData.isAssignedToCustomer = true;
      } else {
        delete finalData.isAssignedToCustomer;
      }
      createExistingCustomerDraft(finalData);
    }
  }, [mappingDirty, existingDraftResponse]);

  const mapping = useWatch({
    control,
    name: "mapping",
  });

  const disbledButton = useMemo(() => {
    return !validateIsDocumentUploaded(mapping);
  }, [mapping]);

  useEffect(() => {
    if (
      stockistsMandatory &&
      stockistSuggestion?.length === 0 &&
      !autoAddStockistRef.current &&
      dashboardState.isSidebarHidden
    ) {
      autoAddStockistRef.current = true;
      setTimeout(() => {
        handleAddStockist();
      }, 1000);
    }
  }, [stockistsMandatory, stockistSuggestion, dashboardState.isSidebarHidden]);

  useEffect(() => {
    if (!stockistsMandatory) {
      autoAddStockistRef.current = false;
    }
  }, [stockistsMandatory]);

  const StockistDropdown = ({ idx, control, setValue, editOnboarding, required }: Props) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const { field, fieldState } = useController({
      name: `suggestedDistributors.${idx}.distributorName`,
      control,
    });
    const [searchText, setSearchText] = useState<string>("");
    const stationCodeList = (() => {
      try {
        const parsed = JSON.parse(userDetails?.stationCodes || "[]");
        return Array.isArray(parsed) ? parsed.map((s: any) => s.stationCode) : [];
      } catch {
        return [];
      }
    })();
    const { data, isLoading } = useDistributorListQuery(
      {
        page: 1,
        limit: 30,
        divisionIds: [
          ...(Array.isArray(customerDivisionIds) ? customerDivisionIds : []),
          ...(Array.isArray(userDetails?.divisionIds) ? userDetails.divisionIds : []),
        ].filter((id) => id != null),
        stationCode: editOnboarding && editStationCode ? editStationCode : stationCodeList,
        search: searchText,
      },
      { skip: !isOpen }
    );
    const stockists = data?.data?.distributors ?? [];

    useEffect(() => {
      const handlePointerDown = (e: PointerEvent) => {
        if (!wrapperRef.current?.contains(e.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener("pointerdown", handlePointerDown, true);
      return () => document.removeEventListener("pointerdown", handlePointerDown, true);
    }, []);
    useEffect(() => {
      if (!isOpen && searchText !== "") {
        field.onChange(searchText);
      }
    }, [isOpen]);

    useEffect(() => {
      if (field.value != null && field.value != "") {
        setSearchText(field.value);
      }
    }, [field.value]);

    return (
      <div ref={wrapperRef} className="relative w-full">
        {/* Input */}
        <input
          value={searchText ?? field.value}
          onChange={(e) => {
            setSearchText(e.target.value);
            setIsOpen(true); //  keep open while typing
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
          placeholder={`Name of the Stockist ${idx + 1} ${required ? "*" : ""}`}
        />

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-sm">
            <div className="max-h-[200px] overflow-y-auto">
              {isLoading && <p className="px-3 py-2 text-sm text-gray-400">Searching...</p>}

              {!isLoading &&
                stockists.map((item: any) => (
                  <div
                    key={item.id}
                    className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                    onClick={(e) => {
                      e.preventDefault();
                      setValue(`suggestedDistributors.${idx}.distributorName`, item.name ?? "", {
                        shouldValidate: true,
                      });
                      setValue(`suggestedDistributors.${idx}.distributorCode`, item.code ?? "");
                      setValue(`suggestedDistributors.${idx}.city`, item.cityName ?? "");
                      setSearchText(item.name);
                      setIsOpen(false);
                    }}
                  >
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {/* {item.code} */}
                      {item.cityName && `${item.cityName}`}
                    </p>
                  </div>
                ))}

              {!isLoading && stockists.length === 0 && (
                <p className="px-3 py-2 text-sm text-gray-400">No results found</p>
              )}
            </div>
          </div>
        )}
        {fieldState?.error?.message && (
          <p className="mt-1 text-sm text-destructive">{fieldState?.error?.message}</p>
        )}
      </div>
    );
  };

  const DocumentViewerModal = () => {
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
    const isIframe = ext
      ? ["pdf", "txt", "xlsx", "xls", "csv", "doc", "docx"].includes(ext)
      : false;
    const fileUrl = customerState?.customerUploadedDoc?.docURL.toString() || "";
    const iframeSrc = ["xlsx", "xls", "csv", "doc", "docx"].includes(ext || "")
      ? `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`
      : fileUrl;

    return (
      <AnimatePresence>
        {customerState?.customerUploadedDoc?.docURL && (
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
                className={`w-full h-full origin-center cursor-grab active:cursor-grabbing transform ${isDragging.current ? "" : "transition-transform duration-150 ease-out"
                  } ${`translate-x-[${offset.x}px]`} ${`translate-y-[${offset.y}px]`} ${`scale-[${zoom}]`}`}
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
    );
  };

  useEffect(() => {
    if (customerDetailsAPI?.isSuccess && customerDetailsAPI?.data?.data) {
      const stationCode = customerDetailsAPI?.data?.data?.stationCode;
      const stationName = customerDetailsAPI?.data?.data?.stationName;
      setEditStationCode(stationCode);
      setEditStationName(stationName);
    }
  }, [customerDetailsAPI?.isSuccess, customerDetailsAPI?.data]);

  return (
    <div className="space-y-3">
      {!dashboardState.isSidebarHidden && (
        <Header
          left={
            <div className="flex flex-row items-center gap-2">
              <Assets.BackIcon height={16} width={16} className="cursor-pointer" onClick={onBack} />
              <h1 className="text-2xl font-bold">Edit Customer</h1>
            </div>
          }
          right={
            <div>
              {!isCheckWorkflow && (
                <div className="flex items-center gap-4">
                  {!stagingInstance?.stepInstances &&
                    userRole !== "DistributionAdmin" &&
                    userRole !== "Distributor" && (
                      <Button
                        variant={enableSaveDraft || isDataModified ? "submit" : "default"}
                        onClick={() => {
                          const data = getValues();
                          if (!enableSaveDraft) {
                            Toaster({
                              type: "warning",
                              title: "No Changes",
                              description:
                                "No changes detected. Please modify the form before save as Draft.",
                              duration: 3000,
                            });
                            return;
                          }
                          handleDraft(data);
                        }}
                        type="submit"
                        className="cursor-pointer"
                      >
                        <span className="text-sm uppercase">Save As Draft</span>
                      </Button>
                    )}
                  <Button variant={"cancel"} onClick={onBack} className="cursor-pointer">
                    <span className="text-sm uppercase">Cancel</span>
                  </Button>
                  <Button
                    variant={
                      formState?.isValid &&
                        !disableSubmitButton &&
                        !disbledButton &&
                        (isDataModified || isDraftMode) && 
                        !existsLicence
                        ? "submit"
                        : "default"
                    }
                    onClick={handleSubmit(
                      (data: any) => {
                        const hasNoChanges = Object.keys(dirtyFields).length === 0;
                        if (hasNoChanges && !isDraftMode) {
                          Toaster({
                            type: "warning",
                            title: "No Changes",
                            description:
                              "No changes detected. Please modify the form before updating.",
                            duration: 3000,
                          });
                          return;
                        }
                        if (disbledButton) {
                          Toaster({
                            type: "warning",
                            title: "Mapping",
                            description: "Mandatory documents are missing for linked customers.",
                            duration: 10000,
                          });
                          return;
                        }
                        if (disableSubmitButton || existsLicence) return;
                        setIsDraftMode(false);
                        submitData(data);
                      }, // success
                      (errors: any) => { } // failure
                    )}
                    type="submit"
                    className="cursor-pointer"
                  >
                    <span className="text-sm uppercase">Update</span>
                  </Button>
                </div>
              )}
            </div>
          }
        />
      )}

      {(customerDetailsAPI.isFetching || isDraftLoading) && <FormShimmer />}

      {isWorkflowOnGoing && <WorkflowOngoing message={customerDetailsAPI?.data?.message} />}

      {customerDetailsAPI.isSuccess &&
        !isWorkflowOnGoing &&
        !isDraftLoading &&
        (!dashboardState.isSidebarHidden ? (
          <div className="flex w-full h-[calc(100vh-110px)] overflow-hidden bg-white p-4 rounded-xl shadow">
            <DocumentViewerModal />
            <motion.div
              layout
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className={`overflow-y-auto h-auto px-4 ${customerState?.isPreview ? "w-[60%]" : "w-full"
                }`}
            >
              <OnBoardingFormSections
                editOnboarding={editOnboarding}
                control={control}
                setValue={setValue}
                watch={watch}
                getData={submitData}
                handleSubmit={handleSubmit}
                editStationCode={editStationCode}
                editStationName={editStationName}
              />
              {disableSubmitButton && (
                <div className="list-disc pl-6 text-destructive my-1 ">
                  The following mappings are in draft and must be processed or removed:
                  <ul className="ml-3 pb-0 flex flex-col gap-2 px-6 my-1 list-disc list-inside">
                    {Object.keys(mappingChildDraftCount || {}).map((key: any) => {
                      const count = (mappingChildDraftCount as any)?.[key] || 0;
                      if (count > 0) {
                        return (
                          <li key={key} className="text-destructive">
                            {key} ({count})
                          </li>
                        );
                      } else {
                        <></>;
                      }
                    })}
                  </ul>
                </div>
              )}
            </motion.div>
          </div>
        ) : (
          <div className="relative min-h-full overflow-hidden">
            <div className="fixed inset-0 -z-10 w-screen h-full">
              <Assets.onBoardBG className="w-screen h-full" />
            </div>
            <div className="fixed top-0 right-0 z-[1] pointer-events-none">
              <Assets.SunLogo height={80} width={80} />
            </div>
            <div className="flex items-center justify-center min-h-full px-4 pt-17">
              <div className="w-full max-w-screen h-[calc(86vh)] border-0 rounded-2xl bg-primary-foreground p-2">
                <div className="px-2 py-1 h-full">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-1">
                      <ArrowLeft className="w-7 h-7 cursor-pointer" onClick={onBack} />
                      <h2 className="text-3xl font-semibold">Registration-Existing</h2>
                    </div>
                    <Button
                      className={`px-2 py-3 mr-5 rounded-xl w-30 text-primary-foreground ? "bg-submitButton" : "bg-disabled cursor-not-allowed" } `}
                      variant={enableSaveDraft ? "submit" : "default"}
                      onClick={() => {
                        if (!enableSaveDraft) {
                          return;
                        }
                        submitExistingDraftData(getValues(), true);
                      }}
                    >
                      {customerDetailsAPI?.isLoading ? <Spinner color={"white"} /> : "Save"}
                    </Button>
                  </div>

                  <div className="flex w-full h-full">
                    {<DocumentViewerModal />}
                    <motion.div
                      layout
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className={`overflow-y-auto h-full px-4 ${customerState?.isPreview ? "w-[60%]" : "w-full"
                        }`}
                    >
                      {/* <ScrollArea className="h-[calc(100%-2rem)] pr-4"> */}
                      <LevelSelections control={control} setValue={setValue} isExisting={true} />
                      {isSectionsVisible() && (
                        <>
                          <GeneralDetails
                            control={control}
                            setValue={setValue}
                            isCollapsible={false}
                            ocrCity={ocrCity}
                            ocrState={ocrState}
                            editStationCode={editStationCode}
                            editStationName={editStationName}
                            editOnboarding={editOnboarding}
                            trigger={trigger}
                          />
                          <SecurityDetails
                            control={control}
                            setValue={setValue}
                            isCollapsible={false}
                            editOnboarding={authState?.uploadCustomerDocs || false}
                          />
                          <MappingDetails
                            control={control}
                            setValue={setValue}
                            isCollapsible={false}
                            disabled={isStaging && isExisting}
                          />
                          <div className="ml-8 mt-5">
                            <h4 className="text-md font-semibold mb-2">
                              Stockist Suggestion{" "}
                              {stockistsMandatory ? (
                                <span className="text-destructive">*</span>
                              ) : (
                                <span className="text-disabled">(Optional)</span>
                              )}
                            </h4>

                            <div className="flex flex-col gap-2 mt-2">
                              {stockistSuggestion.map((stockist: { id: any }, idx: number) => (
                                <div
                                  key={stockist.id || idx}
                                  className="grid grid-cols-4 gap-4 "
                                >
                                  <StockistDropdown
                                    idx={idx}
                                    control={control}
                                    setValue={setValue}
                                    editOnboarding={editOnboarding}
                                    required={
                                      mandatoryField["suggestedDistributors.distributorName"]
                                    }
                                  />

                                  <AppTextInput
                                    name={`suggestedDistributors.${idx}.distributorCode`}
                                    label="Distributor code"
                                    control={control}
                                    validation={{
                                      required:
                                        mandatoryField["suggestedDistributors.distributorCode"],
                                    }}
                                  />

                                  <AppTextInput
                                    name={`suggestedDistributors.${idx}.city`}
                                    label="City"
                                    control={control}
                                    config={{ allow: "text", space: true }}
                                    validation={{
                                      required: mandatoryField["suggestedDistributors.city"],
                                    }}
                                  />

                                  {stockistsMandatory && idx == 0 ? (
                                    <></>
                                  ) : (
                                    <button
                                      type="button"
                                      className="text-[#f7941e] text-sm px-2 py-1 cursor-pointer"
                                      onClick={() => remove(idx)}
                                    >
                                      Delete
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              className={`text-selectedBorder text-sm mt-2 ${canAddStockist ? "cursor-pointer" : "opacity-50 cursor-not-allowed"
                                }`}
                              onClick={handleAddStockistClick}
                              disabled={!canAddStockist}
                            >
                              + Add More Stockist
                            </button>
                          </div>
                          {(uploadLicenceByMr || authState.uploadCustomerDocs) && (
                            <LicenseDetails
                              control={control}
                              setValue={setValue}
                              isCollapsible={false}
                              existingCustomerUpload={true}
                            />
                          )}
                          {(uploadLicenceByMr || authState.uploadCustomerDocs) &&
                            disableSubmitButton && (
                              <div className="list-disc pl-6 text-destructive my-1 ">
                                The following mappings are in draft and must be processed or
                                removed:
                                <ul className="ml-3 pb-0 flex flex-col gap-2 px-6 my-1 list-disc list-inside">
                                  {Object.keys(mappingChildDraftCount || {}).map((key: any) => {
                                    const count = (mappingChildDraftCount as any)?.[key] || 0;
                                    if (count > 0) {
                                      return (
                                        <li key={key} className="text-destructive">
                                          {key} ({count})
                                        </li>
                                      );
                                    } else {
                                      <></>;
                                    }
                                  })}
                                </ul>
                              </div>
                            )}
                          <div className="pb-5 flex flex-row gap-2 px-6 mt-5 mb-5">
                            {!uploadLicenceByMr && !authState.uploadCustomerDocs && (
                              <Button
                                variant={
                                  formState?.isValid && !disbledButton ? "submit" : "default"
                                }
                                onClick={() => {
                                  setValue("securityDetails.gstNumber", "");
                                  setIsAssignToCustomer(true);
                                  if (disbledButton) {
                                    Toaster({
                                      type: "warning",
                                      title: "Mapping",
                                      description:
                                        "Mandatory documents are missing for linked customers.",
                                      duration: 10000,
                                    });
                                    return;
                                  }
                                  handleSubmit(
                                    (data: any) => {
                                      // submitData(data);
                                      setUploadLicenceByMr(true);
                                    }, // success
                                    (errors: any) => { } // failure
                                  )();
                                }}
                                type="submit"
                              >
                                <span className="text-sm uppercase">
                                  Continue to Upload Documents
                                </span>
                              </Button>
                            )}
                            {(uploadLicenceByMr || authState.uploadCustomerDocs) && (
                              <Button
                                variant={
                                  formState?.isValid && !disableSubmitButton ? "submit" : "default"
                                }
                                onClick={() => {
                                  if (disableSubmitButton) {
                                    trigger();
                                    return;
                                  }
                                  const { mapping, typeId } = getValues();

                                  const emptyMapping =
                                    Number(typeId) === 1 &&
                                    isArrayEmpty(mapping?.hospitalIds) &&
                                    isArrayEmpty(mapping?.pharmacyIds) &&
                                    isArrayEmpty(mapping?.groupHospitalIds) &&
                                    isArrayEmpty(mapping?.doctorIds);
                                  if (emptyMapping) {
                                    Toaster({
                                      type: "error",
                                      title: "",
                                      description: "Hospital or Doctor Mapping is required",
                                      duration: 10000,
                                    });
                                    return;
                                  }
                                  handleSubmit(
                                    (data: any) => {
                                      submitData(data, false, true);
                                    },
                                    (errors: any) => {
                                      console.log("errors", errors);
                                    } // failure
                                  )();
                                }}
                                type="submit"
                              >
                                <span className="text-sm uppercase">Register</span>
                              </Button>
                            )}

                            {!authState.uploadCustomerDocs && !disableAssignToCustomerBtn && (
                              <Button
                                variant={"cancel"}
                                onClick={() => {
                                  if (disbledButton) {
                                    trigger();
                                    Toaster({
                                      type: "warning",
                                      title: "Mapping",
                                      description:
                                        "Mandatory documents are missing for linked customers.",
                                      duration: 10000,
                                    });
                                    return;
                                  }
                                  setUploadLicenceByMr(false);
                                  setIsAssignToCustomer(true);
                                  clearErrors([
                                    "securityDetails.panNumber",
                                    "securityDetails.gstNumber",
                                    "licenceDetails",
                                    "isPanUpload",
                                    "isImageUpload",
                                    "isGstUpload",
                                  ]);
                                  // setValue?.("licenceDetails", undefined);
                                  // setValue?.("customerDocs", []);
                                  handleSubmit(
                                    (data: any) => {
                                      const { mapping, typeId } = getValues();

                                      const emptyMapping =
                                        Number(typeId) === 1 &&
                                        isArrayEmpty(mapping?.hospitalIds) &&
                                        isArrayEmpty(mapping?.pharmacyIds) &&
                                        isArrayEmpty(mapping?.groupHospitalIds) &&
                                        isArrayEmpty(mapping?.doctorIds);
                                      if (disableSubmitButton || emptyMapping) {
                                        setShowNonMappingPopup(true);
                                      } else {
                                        submitData(data, true);
                                        setIsAssignToCustomer(true);
                                      }
                                    }, // success
                                    (errors: any) => { }
                                  )();
                                }}
                                type="submit"
                              >
                                <span className="text-sm uppercase">Assign to Customer</span>
                              </Button>
                            )}
                          </div>
                        </>
                      )}
                      {/* </ScrollArea> */}
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      {/* </motion.div> */}
      {customerDetailsAPI?.isError && !isWorkflowOnGoing && (
        <div className="flex w-full h-[calc(100vh-110px)] bg-white p-4 rounded-xl shadow">
          <div className="flex flex-col items-center justify-center w-full gap-4">
            <p className="text-red-600 font-bold text-lg text-center">Something went wrong!</p>

            <div className="text-gray-600 text-sm">Please try again later.</div>

            <Button
              type="button"
              variant="submit"
              onClick={() => router.replace("/dashboard/customer")}
            >
              Go Back Now
            </Button>
          </div>
        </div>
      )}

      <SuccessModal
        isVisible={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        redirectTo={isExisting ? "/dashboard/orders" : "/dashboard/customer"}
        customerCode={createCustomerRes.data?.data.id}
        replaceRoute={true}
        onOkayClick={handleOkayClick}
      />

      <PopupModal
        isOpen={showNonMappingPopup}
        onClose={() => {
          setShowNonMappingPopup(false);
        }}
        title={""}
        description={""}
        // showCloseButton={true}
        Icon={<Assets.WarningModal height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4 px-7">
          <p className="text-2xl font-bold">
            Are you sure you want to proceed{" "}
            {disableSubmitButton ? "with draft mapping" : "without mapping"}?
          </p>
          <div className="flex flex-row gap-3 text-sm justify-center mt-4">
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[140px]"
              onClick={() => {
                setShowNonMappingPopup(false);
                submitData(getValues(), true);
                setIsAssignToCustomer(true);
              }}
            >
              {" "}
              Yes
            </Button>

            <Button
              variant="submit"
              className="gap-2 font-bold w-[140px] text-white bg-[#909090] hover:bg-[#707070]"
              onClick={() => {
                setShowNonMappingPopup(false);
              }}
            >
              No
            </Button>
          </div>
        </div>
      </PopupModal>
    </div>
  );
}
