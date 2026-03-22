import {
  AppRadioGroup,
  AppSelect,
  AppTextInput,
  AppUploadFile,
  SideBarModel,
  Spinner,
} from "@app/components";
import { Button } from "@app/components/ui/button";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { RegistrationFormType } from "../page";
import {
  Control,
  Resolver,
  useController,
  useForm,
  UseFormReset,
  UseFormSetValue,
  useFormState,
  useWatch,
} from "react-hook-form";
import { Assets } from "@app/components/assets";
import { LocationModal } from "./Location";
import { OtpVerificationOnBoarding } from "./OtpVerificationOnBoarding";
import {
  useCityTypesQuery,
  useCreateCustomerMutation,
  useCreateNewCityMutation,
  useGenerateOtpMutation,
  useLazyGetCityStateOnPincodeQuery,
  useValidateOtpMutation,
  useVerifyPANGSTNumberMutation,
  useGetCustomerDetailsQuery,
  useLazyGetAreasOnPincodeQuery,
  useAttributeMasterMutation,
  useMappingCustomerDetailsQuery,
  useCreateMappingCustomerMutation,
} from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  defaultValues,
  registrationPayload,
  fixCustomerData,
  validationSchema,
  getTypeCategoryCodes,
} from "../formHandles";
import * as Yup from "yup";
import { FieldError, LicenseSection } from "./License";
import { buildAddressFromGoogleRaw, getStateFromGoogleRaw } from "@app/lib/utils";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import {
  getStationCodes,
  preventParentData,
  setAttributeMandatoryField,
  setLicenceTypeIds,
  setMappingDraftId,
} from "@app/lib/services/reducers";
import { Loader2 } from "lucide-react";
import { formatRegisterData } from "@app/app/dashboard/customer/formatData";
import { skipToken } from "@reduxjs/toolkit/query";
import { instanceSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { USERROLES, USERSUBROLES } from "@app/lib/ENUM";
import { HoverPopover } from "@app/components/ui/popover";
import {
  buildValidationRequiredObject,
  buildValidationSchema,
  getLicenceAndDocType,
} from "../buildDynamicSchema";
import { StockistSuggestion } from "../(components)/formSections";

export const AddCustomerModalPropsSchema = z
  .object({
    isSideBarOpen: z.boolean(),
    setIsSideBarOpen: z.function().args(z.boolean()).returns(z.void()),
    customerType: z.string(),
    customerStgId: z.number(),
    isStaging: z.boolean().optional(),
    setCustomerOpen: z.function().args(z.any()).returns(z.void()),
    validForMapping: z.array(z.any()),
  })
  .passthrough();

type AddCustomerModalProps = z.infer<typeof AddCustomerModalPropsSchema> & {
  control: Control<RegistrationFormType>;
  setValue: any;
  editOnboarding?: boolean;
  editStationCode?: string | null;
  editStationName?: string | null;
  selectedHospitalIndex?: any;
  triggerSource?: any;
  isEdit?: boolean;
  mappingName?: string;
};
export type validationFormType = Partial<Yup.InferType<typeof validationSchema>>;

export const AddCustomerModal = ({
  isSideBarOpen,
  setIsSideBarOpen,
  customerType,
  control,
  setValue,
  customerStgId,
  setCustomerOpen,
  validForMapping,
  editOnboarding,
  editStationCode,
  editStationName,
  isStaging = true,
  selectedHospitalIndex,
  triggerSource = "STANDALONE_PHARMACY",
  isEdit = false,
  mappingName,
}: AddCustomerModalProps) => {
  // form setup------------------------
  type AddCustomerFormType = validationFormType;
  const customerTypesObj = useAppSelector((state) => state.customer.customerTypesObj);
  const [addCustomerModalSchema, setValidationSchema] = useState(
    validationSchema.omit(["mapping", "isBuyer", "customerGroupId"])
  );
  const [googleCity, setGoogleCity] = useState<string | null>(null);
  const [latestPayload, setLatestPayload] = useState<any>({});
  const [responceDeatilsData, setResponceDeatilsData] = useState<any>(null);
  const [fetchAttributeMaster, attributeMasterResponse] = useAttributeMasterMutation();
  const [createMappingCustomer, createMappingCustomerResponse] = useCreateMappingCustomerMutation();
  const customerTypes = useAppSelector((state) => state.customer.customerTypes);
  const dispatch = useAppDispatch();

  const addCustomerModalForm = useForm<AddCustomerFormType>({
    resolver: yupResolver(addCustomerModalSchema) as Resolver<AddCustomerFormType>,
    defaultValues,
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: false,
  });
  const { clearErrors, trigger } = addCustomerModalForm;

  const setCustomerTypeSelection = () => {
    const selectedObj = customerTypesObj[customerType];
    if (selectedObj) {
      addCustomerModalForm.setValue("typeId", selectedObj.id);
      addCustomerModalForm.setValue("categoryId", selectedObj?.customerCategories?.[0]?.id || 0);
      addCustomerModalForm.setValue(
        "subCategoryId",
        selectedObj?.customerCategories?.[0]?.customerSubcategories?.[0]?.id || 0
      );
    }
  };

  useEffect(() => {
    if (!customerStgId && !mappingDraftId) {
      handleResetSidebar();
      setCustomerTypeSelection();
    }
  }, [isSideBarOpen, customerStgId, customerTypesObj]);

  useEffect(() => {
    if (customerStgId) return;
    setCustomerTypeSelection();
  }, [customerType, customerTypesObj]);

  const [
    mainFormTypeId,
    mainFormCustomerGroupId,
    mainFormCategoryId,
    mainFormSubCategoryId,
    generalDetailsName,
    pharmacyIds,
    hospitalIds,
    groupHospitalIds,
    doctorIds,
    stateId,
    stationCodeSelected,
    isExisting,
    parantCustomerId,
  ] = useWatch({
    control: control,
    name: [
      "typeId",
      "customerGroupId",
      "categoryId",
      "subCategoryId",
      "generalDetails.name",
      "mapping.pharmacyIds",
      "mapping.hospitalIds",
      "mapping.groupHospitalIds",
      "mapping.doctorIds",
      "generalDetails.stateId",
      "stationCode",
      "isExisting",
      "customerId",
    ],
  });
  const [
    typeId,
    mobile,
    email,
    categoryId,
    subCategoryId,
    enteredPincode,
    selectedCity,
    selectedState,
    selectedAreaId,
    isEmailVerified,
    isMobileVerified,
    existingDocs,
    stateName,
    gstCode,
    isPanNumberVerified,
    childisExisting,
  ] = useWatch({
    control: addCustomerModalForm.control as Control<AddCustomerFormType>,
    name: [
      "typeId",
      "securityDetails.mobile",
      "securityDetails.email",
      "categoryId",
      "subCategoryId",
      "generalDetails.pincode",
      "generalDetails.cityId",
      "generalDetails.stateId",
      "generalDetails.area",
      "isEmailVerified",
      "isMobileVerified",
      "existingDocs",
      "generalDetails.stateName",
      "generalDetails.gstCode",
      "isPanVerified",
      "isExisting",
    ],
  });

  useEffect(() => {
    if (!typeId && !categoryId && !subCategoryId) return;
    const { typeCode, categoryCode, subCategoryCode, key } = getTypeCategoryCodes(
      customerTypes,
      typeId,
      categoryId,
      subCategoryId
    );
    if (typeCode || categoryCode || subCategoryCode) {
      clearErrors();
      fetchAttributeMaster({
        formId: childisExisting ? 2 : 1,
        params: {
          type: typeCode,
          category: categoryCode,
          subCategory: subCategoryCode || undefined,
        },
      });
    }
  }, [customerTypes, typeId, categoryId, subCategoryId, childisExisting]);

  useEffect(() => {
    if (
      attributeMasterResponse?.isSuccess &&
      Object.keys(attributeMasterResponse?.data?.data?.sections || {})?.length
    ) {
      const sectionDetails = attributeMasterResponse?.data?.data?.sections;
      const dynamicValidationSchema = buildValidationSchema(sectionDetails);
      const attributeMandatoryField = buildValidationRequiredObject(sectionDetails);
      dispatch(preventParentData());
      dispatch(setAttributeMandatoryField(attributeMandatoryField as any));
      dispatch(setLicenceTypeIds(getLicenceAndDocType(sectionDetails?.licenseDetails) as any));
      const data = addCustomerModalForm.getValues();
      setValidationSchema(
        dynamicValidationSchema.omit(["mapping", "isBuyer", "customerGroupId"]) as any
      );
      if (data) {
        (addCustomerModalForm.reset as UseFormReset<AddCustomerFormType>)(data);
      }
    }
  }, [attributeMasterResponse]);

  // -----------------------------------------------
  //  form submit and api call code--------------------------
  const [createNewCustomerApi, createNewCustomerRes] = useCreateCustomerMutation();
  const cleanObject = (obj: any): any => {
    if (obj instanceof Date) {
      return obj.toISOString().split("T")[0];
    }
    if (obj === null || obj === undefined) return undefined;

    if (Array.isArray(obj)) {
      const arr = obj.map(cleanObject).filter((v) => v !== undefined && v !== null);
      return arr.length > 0 ? arr : undefined;
    }

    if (typeof obj === "object") {
      const entries = Object.entries(obj)
        .map(([k, v]) => [k, cleanObject(v)] as const)
        .filter(([k, v]) => {
          if (v === "") return false;
          if (v === undefined) return false;
          return true;
        });

      if (entries.length === 0) return undefined;
      return Object.fromEntries(entries);
    }

    return obj;
  };

  const submitForm = (data: AddCustomerFormType) => {
    const payload = cleanObject(registrationPayload(data));
    setLatestPayload(payload);
    if (customerType === "GroupHospital") {
      payload.customerGroupId = 3; // Group hospital default customer group is VQ
    } else {
      payload.customerGroupId = mainFormCustomerGroupId;
    }
    payload.isChildCustomer = true;
    const finalData = fixCustomerData(payload);
    finalData.isBuyer = true;
    if (customerStgId) {
      finalData.stgCustomerId = customerStgId;
    }
    if (userRole === USERROLES.DISTRIBUTIONADMIN) {
      finalData.isStgUpdate = true;
    }
    createNewCustomerApi(formatRegisterData(finalData, true));
  };

  const upsertByKey = <T extends Record<string, any>>(
    list: T[] = [],
    key: keyof T,
    item: T,
    removeDraftId?: number
  ): T[] => {
    const listData = [...list.filter((i) => String(i[key]) !== String(item[key])), item];
    if (removeDraftId) {
      return listData.filter((i) => String(i[key]) !== String(removeDraftId));
    }
    return listData;
  };

  const setLinkageData = (
    id: any,
    name: string,
    isNew: boolean,
    isProcessed: boolean,
    removeDraftId?: number
  ) => {
    switch (customerType) {
      case "Hospital": {
        const createdCustomerData = {
          hospitalId: String(id),
          hospitalName: name,
          cityName: latestPayload?.generalDetails?.cityName,
          isNew: isNew,
          isProcessed: isProcessed,
          isUploadedDocument: isProcessed != false ? true : false,
          statusName: isNew ? "PENDING" : "ACTIVE",
        };

        setValue?.(
          "mapping.hospitalIds",
          upsertByKey(hospitalIds, "hospitalId", createdCustomerData, removeDraftId),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      case "GroupHospital": {
        const createdCustomerData = {
          hospitalId: String(id),
          hospitalName: name,
          cityName: latestPayload?.generalDetails?.cityName,
          isNew: isNew,
          isProcessed: isProcessed,
          isUploadedDocument: isProcessed != false ? true : false,
          statusName: isNew ? "PENDING" : "ACTIVE",
        };

        setValue?.(
          "mapping.groupHospitalIds",
          upsertByKey(groupHospitalIds, "hospitalId", createdCustomerData, removeDraftId),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      case "Doctor/Clinic": {
        const createdCustomerData = {
          doctorId: String(id),
          doctorName: name,
          cityName: latestPayload?.generalDetails?.cityName,
          isNew: isNew,
          isProcessed: isProcessed,
          isUploadedDocument: isProcessed != false ? true : false,
          statusName: isNew ? "PENDING" : "ACTIVE",
        };

        setValue?.(
          "mapping.doctorIds",
          upsertByKey(doctorIds, "doctorId", createdCustomerData, removeDraftId),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      case "Pharmacy": {
        const createdCustomerData = {
          pharmacyId: String(id),
          pharmacyName: name,
          cityName: latestPayload?.generalDetails?.cityName,
          isNew: isNew,
          isProcessed: isProcessed,
          isUploadedDocument: isProcessed != false ? true : false,
          statusName: isNew ? "PENDING" : "ACTIVE",
        };
        if (triggerSource === "HOSPITAL_LINKED_PHARMACY") {
          const updatedHospitals = hospitalIds?.map((h, idx) =>
            idx === selectedHospitalIndex
              ? {
                ...h,
                pharmacies: upsertByKey(h.pharmacies || [], "pharmacyId", createdCustomerData,removeDraftId),
              }
              : h
          );
          setValue?.("mapping.hospitalIds", updatedHospitals);
        } else {
          setValue?.(
            "mapping.pharmacyIds",
            upsertByKey(pharmacyIds, "pharmacyId", createdCustomerData, removeDraftId),
            { shouldValidate: true, shouldDirty: true }
          );
        }
        break;
      }

      default: {
        const createdCustomerData = {
          doctorId: String(id),
          doctorName: name,
          cityName: latestPayload?.generalDetails?.cityName,
          isNew: isNew,
          isProcessed: isProcessed,
          isUploadedDocument: isProcessed != false ? true : false,
          statusName: isNew ? "PENDING" : "ACTIVE",
        };

        setValue?.("mapping.doctorIds", upsertByKey(doctorIds, "doctorId", createdCustomerData), {
          shouldValidate: true,
          shouldDirty: true,
        });
        break;
      }
    }
  };

  useEffect(() => {
    if (createNewCustomerRes.isSuccess && createNewCustomerRes?.data?.data) {
      Toaster({
        type: "success",
        title: "Success",
        description: createNewCustomerRes?.data?.message ?? "Customer created",
        duration: 10000,
      });
      // set value in mapping in main form
      const childId =
        createNewCustomerRes?.data?.data?.data?.stgCustomerId ?? createNewCustomerRes.data.data.id;
      const childName =
        createNewCustomerRes.data.data.name ||
        createNewCustomerRes?.data?.data?.generalDetails?.name ||
        latestPayload?.generalDetails?.name ||
        `${childId}`;
      if (parantCustomerId && mappingDraftId) {
        const data = addCustomerModalForm.getValues();
        const payload = cleanObject(registrationPayload(data));
        setLatestPayload(payload);
        payload.customerId = parantCustomerId;
        payload.stgCustomerId = childId;
        createMappingCustomer({
          id: mappingDraftId || undefined,
          data: payload,
        });
      } else {
        const isNew = createNewCustomerRes?.data?.data?.isStagingCustomer;
        setLinkageData(
          childId,
          childName,
          isNew == null ? false : isNew,
          true,
          createNewCustomerRes.data.data?.isExisting
            ? createNewCustomerRes.data.data?.customerId
            : 0
        );
        setLatestPayload({});
        handleResetSidebar();
        setIsSideBarOpen(false);
      }
    } else if (createNewCustomerRes.isError) {
      let msg = "Something went wrong!";
      if ((createNewCustomerRes.error as any).data?.errors?.length) {
        const errors = (createNewCustomerRes.error as any).data?.errors;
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
          typeId,
          categoryId,
          subCategoryId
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
      } else if ((createNewCustomerRes.error as any).data?.message) {
        msg = (createNewCustomerRes.error as any).data?.message;
      }
      Toaster({
        type: "danger",
        title: "Warning",
        description: msg,
        duration: 10000,
      });
    }
  }, [createNewCustomerRes]);

  useEffect(() => {
    if (!validForMapping || validForMapping.length === 0) return;

    const v = validForMapping[0];

    addCustomerModalForm.setValue("typeId", v.typeId ?? null);
    addCustomerModalForm.setValue("categoryId", v.categoryId ?? null);
    addCustomerModalForm.setValue("subCategoryId", v.subCategoryId ?? null);
    addCustomerModalForm.setValue("customerGroupId", v.customerGroupId ?? null);

    addCustomerModalForm.setValue("isMobileVerified", true);
    addCustomerModalForm.setValue("isEmailVerified", true);

    addCustomerModalForm.setValue("generalDetails.name", v.customerName ?? "");
    addCustomerModalForm.setValue("generalDetails.cityId", v.cityId ?? null);
    addCustomerModalForm.setValue("generalDetails.cityName", v.cityName ?? "");
    addCustomerModalForm.setValue("generalDetails.stateId", v.stateId ?? null);
    addCustomerModalForm.setValue("generalDetails.stateName", v.stateName ?? "");

    addCustomerModalForm.setValue("securityDetails.mobile", v.mobile ?? "");
    addCustomerModalForm.setValue("securityDetails.email", v.email ?? "");
  }, [validForMapping]);

  const handleselect = () => {
    switch (customerType) {
      case "Hospital": {
        const createdCustomerData = {
          hospitalId: validForMapping[0].customerId,
          hospitalName: validForMapping[0].customerName,
          isNew: false,
          isProcessed: true,
          pharmacies: [],
          customerName: validForMapping[0]?.customerName,
          cityName: validForMapping[0]?.cityName,
          customerCode: validForMapping[0]?.customerCode,
          customerId: validForMapping[0]?.customerId,
          isUploadedDocument: validForMapping[0]?.allMandatoryDocsUploaded,
          // pharmacies: pharmacies.map((pharmacy) => ({
          //   pharmacyId: pharmacy.customerId,
          //   pharmacyName: pharmacy.customerName,
          //   isNew: false,
          // }))
        };

        setValue?.(
          "mapping.hospitalIds",
          upsertByKey(hospitalIds, "hospitalId", createdCustomerData),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      case "GroupHospital": {
        const createdCustomerData = {
          hospitalId: validForMapping[0]?.customerId,
          hospitalName: validForMapping[0]?.customerName,
          isNew: false,
          isProcessed: true,
          pharmacies: [],
          customerName: validForMapping[0]?.customerName,
          cityName: validForMapping[0]?.cityName,
          customerCode: validForMapping[0]?.customerCode,
          customerId: validForMapping[0]?.customerId,
          isUploadedDocument: validForMapping[0]?.allMandatoryDocsUploaded,
          // pharmacies: pharmacies.map((pharmacy) => ({
          //   pharmacyId: pharmacy.customerId,
          //   pharmacyName: pharmacy.customerName,
          //   isNew: false,
          // }))
        };

        setValue?.(
          "mapping.groupHospitalIds",
          upsertByKey(groupHospitalIds, "hospitalId", createdCustomerData),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      case "Doctor": {
        const createdCustomerData = {
          doctorId: validForMapping[0]?.customerId ?? validForMapping[0]?.stgCustomerId,
          doctorName: validForMapping[0]?.customerName,
          isNew: false,
          isProcessed: true,
          customerName: validForMapping[0]?.customerName,
          cityName: validForMapping[0]?.cityName,
          customerCode: validForMapping[0]?.customerCode,
          customerId: validForMapping[0]?.customerId,
          isUploadedDocument: validForMapping[0]?.allMandatoryDocsUploaded,
        };

        setValue?.("mapping.doctorIds", upsertByKey(doctorIds, "doctorId", createdCustomerData), {
          shouldValidate: true,
          shouldDirty: true,
        });
        break;
      }

      case "Pharmacy": {
        const createdCustomerData = {
          pharmacyId: validForMapping[0]?.customerId,
          pharmacyName: validForMapping[0]?.customerName,
          isNew: false,
          isProcessed: true,
          customerName: validForMapping[0]?.customerName,
          cityName: validForMapping[0]?.cityName,
          customerCode: validForMapping[0]?.customerCode,
          customerId: validForMapping[0]?.customerId,
          isUploadedDocument: validForMapping[0]?.allMandatoryDocsUploaded,
        };

        setValue?.(
          "mapping.pharmacyIds",
          upsertByKey(pharmacyIds, "pharmacyId", createdCustomerData),
          { shouldValidate: true, shouldDirty: true }
        );
        break;
      }

      default: {
        const createdCustomerData = {
          doctorId: validForMapping[0]?.customerId,
          doctorName: validForMapping[0]?.customerName,
          isNew: false,
          isProcessed: true,
          customerName: validForMapping[0]?.customerName,
          cityName: validForMapping[0]?.cityName,
          customerCode: validForMapping[0]?.customerCode,
          customerId: validForMapping[0]?.customerId,
          isUploadedDocument: validForMapping[0]?.allMandatoryDocsUploaded,
        };

        setValue?.("mapping.doctorIds", upsertByKey(doctorIds, "doctorId", createdCustomerData), {
          shouldValidate: true,
          shouldDirty: true,
        });
        break;
      }
    }
  };

  // --------------------------------------

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [gstActive, setGstActive] = useState<string | null>(null);
  const [gstType, setGstType] = useState<string | null | undefined>("");

  // Otp Verification ----------------------
  const [otp, setOtp] = useState<string | undefined | null>(null);
  const [otp1, setOtp1] = useState<string | undefined | null>(null);
  const [sidebarFormCategoryId, setSidebarFormCategoryId] = useState<number | undefined | null>(
    categoryId
  );
  const resetCategoryIdForm = () => {
    const blockCategoryId = categoryId;
    if (sidebarFormCategoryId !== blockCategoryId) {
      setSidebarFormCategoryId(blockCategoryId);
      (addCustomerModalForm.reset as UseFormReset<AddCustomerFormType>)();
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "categoryId",
        categoryId
      );
    }
  };
  const { field: mobileVerifiedField } = useController({
    name: "isMobileVerified",
    control: addCustomerModalForm.control as Control<AddCustomerFormType>,
  });
  const { field: emailVerifiedField } = useController({
    name: "isEmailVerified",
    control: addCustomerModalForm.control as Control<AddCustomerFormType>,
  });
  const [generateOtpApi, generateOtpRes] = useGenerateOtpMutation();
  const [validateOtpApi, validateOtpRes] = useValidateOtpMutation();
  const [verifyType, setVerifyType] = useState<0 | 1 | 2>(0);
  const [verifiedTypes, setVerifiedTypes] = useState<(0 | 1 | 2)[]>([]);

  useEffect(() => {
    if (verifyType === 1 && mobile) {
      generateOtpApi({
        mobile: mobile,
        typeId: Number(typeId),
        ...(responceDeatilsData?.customerId && { customerId: responceDeatilsData?.customerId }),
      });
    } else if (verifyType === 2 && email) {
      generateOtpApi({
        email: email,
        typeId: Number(typeId),
        ...(responceDeatilsData?.customerId && { customerId: responceDeatilsData?.customerId }),
      });
    } else {
      setVerifyType(0);
    }
  }, [verifyType]);
  const verifyOtp = () => {
    const payload = {
      otp: Number(otp1),
      ...(responceDeatilsData?.customerId
        ? { customerId: responceDeatilsData?.customerId }
        : { customerId: 1 }),
      ...(verifyType === 1 ? { mobile: mobile } : { email: email }),
    };
    if (otp1) {
      validateOtpApi(payload);
    }
  };
  useEffect(() => {
    if (generateOtpRes.isSuccess) {
      const data = generateOtpRes?.data?.data;
      setOtp(String(data.otp).slice(0, 6));
      setOtp1(String(data.otp));
      Toaster({
        type: "success",
        title: "OTP Sent successfully!",
        description: generateOtpRes?.data?.message || "OTP sent successfully",
        duration: 10000,
      });
    } else if (generateOtpRes.isError) {
      const error = (generateOtpRes as any).error;
      const msg =
        (error && typeof error === "object" && "data" in error && (error as any).data?.message) ||
        (error && (error as any).message) ||
        "Something went wrong!";
      Toaster({
        type: "danger",
        title: "Generation failed!",
        description: msg,
        duration: 10000,
      });
      setVerifyType(0);
    }
  }, [generateOtpRes]);

  useEffect(() => {
    if (validateOtpRes.isSuccess) {
      const data = validateOtpRes?.data?.data;
      setVerifiedTypes((prev) => [...new Set([...prev, verifyType])]);
      if (verifyType == 1) {
        mobileVerifiedField.onChange(true);
      } else if (verifyType == 2) {
        emailVerifiedField.onChange(true);
      }
      setVerifyType(0);
      Toaster({
        type: "success",
        title: "Verified Sucessfully!",
        description: validateOtpRes?.data?.message ?? "OTP verified sucessfully",
        duration: 10000,
      });
      setOtp(null);
      setOtp1(null);
    } else if (validateOtpRes.isError) {
      const msg = validateOtpRes?.data?.message || "Something went wrong!";
      Toaster({
        type: "warning",
        title: "Verification Failed!",
        description: msg,
        duration: 10000,
      });
      setOtp(null);
      setOtp1(null);
    }
  }, [validateOtpRes]);
  // -------------------------------------------------

  // city State API Calls functionality-------------
  const [cityOptions, setCityOptions] = useState<any[]>([]);
  const [stateOptions, setStateOptions] = useState<any[]>([]);
  const [areaOptions, setAreaOptions] = useState<any[]>([]);
  const [debouncedSearchState, setDebouncedSearchState] = useState("");
  const [debouncedSearchCity, setDebouncedSearchCity] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");
  const [fetchedGSTFromPan, setFetchedGSTFromPan] = useState<string>("");
  const [showGSTOptionsFromPan, setShowGSTOptionsFromPan] = useState<any[] | string>("");
  const [isOcrRequired, setIsOcrRequired] = useState<boolean>(true);
  const [verifyPanGstNumberApi] = useVerifyPANGSTNumberMutation();
  const [ocrCity, setOcrCity] = useState<string>("");
  const [ocrState, setOcrState] = useState<string>("");
  const [getCityStateOnPincodeAPI, getCityStateOnPincodeRes] = useLazyGetCityStateOnPincodeQuery();
  const [getCityStateOnCityAPI, getCityStateOnCityRes] = useLazyGetCityStateOnPincodeQuery();
  const stationCodesString = useAppSelector(getStationCodes);
  const [stationCodeOptions, setStationCodeOptions] = useState<any[]>([]);
  const [searchStationCode, setSearchStationCode] = useState("");
  const [ocrCityOptions, setOcrCityOptions] = useState<
    { areas: any[]; label: string; value: number }[]
  >([]);
  const [ocrStateOptions, setOcrStateOptions] = useState<
    { label: string; value: number; gstCode: string }[]
  >([]);
  const [getAreasOnPincodeAPI, getAreasOnPincodeRes] = useLazyGetAreasOnPincodeQuery();
  const [isGstUnRegistered, setIsGstUnRegistered] = useState<boolean>(false);
  const mandatoryField = useAppSelector((st) => st.common.attributeMandatoryField);
  const mappingDraftId = useAppSelector((st) => st.customer.mappingDraftId);
  const userRole = useAppSelector((st) => st.auth.userRole);

  useEffect(() => {
    if (!stationCodesString) return;

    try {
      // Parse the JSON string to get the array
      const stationCodesArray = JSON?.parse(stationCodesString);

      if (Array.isArray(stationCodesArray)) {
        // Convert array of objects to dropdown options
        const options = stationCodesArray?.map((item: any) => ({
          label: item?.stationName,
          value: item?.stationCode,
        }));

        setStationCodeOptions(options);
      }
    } catch (error) { }
  }, [stationCodesString]);

  useEffect(() => {
    // Autopopulate station code if it has a value
    if (stationCodeSelected && isSideBarOpen) {
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "stationCode",
        stationCodeSelected,
        { shouldDirty: false, shouldValidate: true }
      );
    }
  }, [stationCodeSelected, isSideBarOpen]);

  const [tempPincode] = useState(enteredPincode);
  useEffect(() => {
    if (enteredPincode && enteredPincode.toString().length === 6) {
      getCityStateOnPincodeAPI({ pinCode: Number(enteredPincode) });
      getAreasOnPincodeAPI({ pinCode: Number(enteredPincode) });
    }
  }, [enteredPincode]);

  useEffect(() => {
    if (getAreasOnPincodeRes.isSuccess) {
      const data = getAreasOnPincodeRes?.data?.data;
      if (data?.areas.length) {
        setAreaOptions(data?.areas);
        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
          "generalDetails.areaId",
          data?.areas[0].value,
          { shouldValidate: true }
        );
        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
          "generalDetails.area",
          data?.areas[0].label
        );
      } else {
        setAreaOptions([]);
        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
          "generalDetails.areaId",
          null as any,
          { shouldValidate: true }
        );
        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
          "generalDetails.area",
          ""
        );
      }
    } else {
      setAreaOptions([]);
    }
  }, [getAreasOnPincodeRes]);

  useEffect(() => {
    if (!ocrStateOptions || !ocrStateOptions.length) return;
    const incoming = ocrStateOptions.map((s) => ({ ...s }));
    const first = incoming[0];
    if (first) {
      setStateOptions(ocrStateOptions);
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.stateId",
        first.value,
        { shouldValidate: true }
      );
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.stateName",
        first.label
      );
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.gstCode",
        first.gstCode ?? null
      );
    }
  }, [ocrStateOptions, addCustomerModalForm.setValue]);

  useEffect(() => {
    if (!ocrCityOptions || !ocrCityOptions.length) return;
    const incoming = ocrCityOptions.map((c) => ({ ...c }));
    const first = incoming[0];
    if (first.value) {
      setCityOptions(ocrCityOptions);
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.cityId",
        first.value
      );
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.cityName",
        first.label
      );
    } else {
      setCityOptions([]);
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.cityId",
        null as any
      );
      (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        "generalDetails.cityName",
        ""
      );
      if (first?.value && first?.label) {
        createnewcityReq({ name: first.label, stateId: first?.value });
      }
    }
  }, [ocrCityOptions, addCustomerModalForm.setValue]);

  useEffect(() => {
    if (!searchCity) {
      const city = cityOptions?.find((item) => item?.value === selectedCity);
      if (tempPincode != enteredPincode) {
        if (city?.area?.length > 0) {
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.areaId",
            city?.area[0]?.value
          );
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.area",
            ""
          );
        }
      }
    }
  }, [cityOptions]);

  useEffect(() => {
    if (getCityStateOnPincodeRes.isSuccess) {
      const data = getCityStateOnPincodeRes?.data?.data;
      if (data?.cities?.length > 0) {
        // if (addCustomerModalForm?.setValue) {
        //   (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
        //     "generalDetails.cityId",
        //     data?.cities?.[0]?.value
        //   );
        // }
        setCityOptions(data?.cities);
      }
      if (data.states?.length > 0) {
        setStateOptions(data.states);
        if (addCustomerModalForm?.setValue) {
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.stateId",
            data?.states?.[0]?.value
          );
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.gstCode",
            data?.states?.[0]?.gstCode
          );
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.stateName",
            data?.states?.[0]?.label
          );
        }
      }
    } else {
      setCityOptions([]);
      setStateOptions([]);
      setAreaOptions([]);
    }
  }, [getCityStateOnPincodeRes]);

  const panNumber = useWatch({
    control: addCustomerModalForm.control as any,
    name: "securityDetails.panNumber",
  });
  const verifiedPanRef = useRef<string | null>(null);
  const [fetchGstButtonVisible, setFetchGstButtonVisible] = useState<boolean>(true);

  const { errors } = useFormState({
    control: addCustomerModalForm.control,
  });

  const gstError = useMemo(() => {
    return errors?.securityDetails?.gstNumber ? true : false;
  }, [errors]);

  useEffect(() => {
    setFetchGstButtonVisible(true);
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    if (isPanNumberVerified && (panNumber || "")?.length == 10) {
      verifyPanNumber(`${panNumber}`, 7);
    }
    if ((panNumber || "")?.length < 10) {
      setGstActive("");
      setGstType("");
      addCustomerModalForm?.setValue?.("isPanVerified", false, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [panNumber, isPanNumberVerified]);

  const verifyPanNumber = (panNumber: string, docTypeId: number) => {
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    addCustomerModalForm?.setValue?.("securityDetails.gstNumber", "", {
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
              addCustomerModalForm.setValue("isPanVerified", true, { shouldValidate: true });
              Toaster({
                type: "success",
                title: "PAN Verified",
                description: "PAN number has been verified successfully.",
                duration: 10000,
              });
              if (res?.data?.verificationData?.gstByPan?.records) {
                setFetchedGSTFromPan(res?.data?.verificationData?.gstByPan?.records);
              }
            } else {
              verifiedPanRef.current = null;
              addCustomerModalForm.setValue("isPanVerified", false, { shouldValidate: true });
              Toaster({
                type: "danger",
                title: "PAN Verification Failed",
                description: "PAN could not be verified. Please enter a valid PAN.",
                duration: 10000,
              });
            }
          } else {
            verifiedPanRef.current = null;
            addCustomerModalForm.setValue("isPanVerified", false, { shouldValidate: true });
            Toaster({
              type: "danger",
              title: "PAN Verification Failed",
              description: "PAN could not be verified. Please upload a valid PAN.",
              duration: 10000,
            });
          }
        })
        .catch((error) => {
          verifiedPanRef.current = null;
          addCustomerModalForm.setValue("isPanVerified", false, { shouldValidate: true });
          Toaster({
            type: "danger",
            title: "PAN Verification Error",
            description:
              error?.data?.message[0] ||
              "An error occurred while verifying the PAN number. Please try again later.",
            duration: 10000,
          });
        });
    }
  };

  useEffect(() => {
    if (!stateId || !showGSTOptionsFromPan) return;
    // Always convert to an array
    const gstArray = Array.isArray(showGSTOptionsFromPan)
      ? showGSTOptionsFromPan
      : [{ gstin: String(showGSTOptionsFromPan) }];

    if (gstArray.length === 0) return;

    const stateCode = String(stateId).padStart(2, "0");

    const matchedGST = gstArray.find((g: any) => {
      const gstState = String(g.gstin).slice(0, 2);
      return gstState === stateCode;
    });

    if (matchedGST) {
      setValue?.("securityDetails.gstNumber", matchedGST.gstin, { shouldValidate: true });
    }
  }, [stateId, showGSTOptionsFromPan]);

  const [createnewcityReq, createnewcityRes] = useCreateNewCityMutation();

  const handleResetSidebar = () => {
    addCustomerModalForm.reset(defaultValues);
    setVerifiedTypes([]);
    setVerifyType(0);
    setOtp(null);
    setOtp1(null);
    setCityOptions([]);
    setStateOptions([]);
    setAreaOptions([]);
    setFetchedGSTFromPan("");
    setShowGSTOptionsFromPan("");
    addCustomerModalForm.setValue("isPanVerified", false, { shouldValidate: true });
    verifiedPanRef.current = null;
    setOcrCity("");
    setOcrState("");
    setCustomerOpen({});
    setOcrCityOptions([]);
    setOcrStateOptions([]);
  };

  const createNewCity = () => {
    if (searchCity?.length > 40) {
      Toaster({
        type: "danger",
        title: "",
        description: "City must not exceed 40 characters.",
        duration: 10000,
      });
      return;
    }
    if (selectedState) {
      createnewcityReq({ name: searchCity, stateId: selectedState });
    } else {
      Toaster({
        type: "danger",
        title: "Select State",
        description: "Please select state to create city",
        duration: 10000,
      });
    }
  };
  useEffect(() => {
    if (createnewcityRes.isSuccess) {
      if (createnewcityRes?.data?.data?.cities) {
        const newCity = createnewcityRes?.data?.data?.cities?.[0];
        if (addCustomerModalForm?.setValue) {
          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
            "generalDetails.cityId",
            parseInt(newCity?.id)
          );
        }
        setCityOptions((prev) => {
          const exists = prev.some((item) => item.value == newCity?.id);
          if (exists) return prev;
          return [...prev, { label: newCity.cityName, value: parseInt(newCity?.id) }];
        });

        setSearchCity("");
        Toaster({
          type: "success",
          title: "City Created",
          description: "City created successfully",
          duration: 10000,
        });
      }
    }
  }, [createnewcityRes]);

  const { data, isLoading } = useCityTypesQuery(
    {
      page: 1,
      limit: 50,
      ...(searchCity && { search: searchCity }),
    },
    {
      skip: !searchCity,
    }
  );

  const Cities = data?.data?.cities ?? [];

  const cityOptionsBySearch = useMemo(
    () =>
      Cities.map((city: any) => ({
        label: city.cityName,
        value: parseInt(city.id),
      })),
    [Cities]
  );

  useEffect(() => {
    if (!selectedCity || !searchCity) return;
    setSearchCity("");
    setCityOptions((prev) => {
      const exists = prev.some((item) => item.value == selectedCity);
      if (exists) return prev;

      const selectedOption = cityOptionsBySearch.find((item) => item.value == selectedCity);

      return selectedOption ? [...prev, selectedOption] : prev;
    });
  }, [selectedCity]);

  useEffect(() => {
    if (cityOptions?.length > 0 && selectedCity) {
      const city = cityOptions?.find((item) => item?.value == selectedCity);
      if (city) {
        // if (city?.area && city?.area.length) {
        //   setAreaOptions(city?.area || []);
        // } else {
        //   setAreaOptions(cityOptions[0]?.area || []);
        // }
      } else {
        // setAreaOptions(cityOptions[0]?.area || []);
        getCityStateOnCityAPI({ cityId: Number(selectedCity) });
      }
    }
  }, [cityOptions]);

  useEffect(() => {
    if (!googleCity || !cityOptions.length) return;

    const matchedCity = cityOptions.find((c) => c.label.toLowerCase() === googleCity.toLowerCase());

    if (!matchedCity) return;

    addCustomerModalForm.setValue("generalDetails.cityId", Number(matchedCity.value), {
      shouldDirty: true,
      shouldValidate: true,
    });

    addCustomerModalForm.setValue("generalDetails.cityName", matchedCity.label);

    setGoogleCity(null);
    setSearchCity("");
  }, [cityOptions, googleCity]);

  useEffect(() => {
    if (getCityStateOnCityRes.isSuccess) {
      const data = getCityStateOnCityRes?.data?.data;
      if (data && data?.cities.length) {
        /* ---------------- CITY OPTIONS ---------------- */
        setCityOptions((prev) => {
          const map = new Map(prev.map((c) => [c.value, c]));

          data.cities?.forEach((city) => {
            const existing = map.get(city.value);
            map.set(city.value, {
              ...existing,
              ...city,
              area: city.area ?? existing?.area,
            });
          });

          return Array.from(map.values());
        });
        /* ---------------- AREA LOGIC ---------------- */
        const fetchedCity = data.cities?.find((c) => c.value === selectedCity);

        if (fetchedCity?.area?.length) {
          setValue("generalDetails.cityId", fetchedCity.value, { shouldValidate: true });
        }
      }
    }
  }, [getCityStateOnCityRes, selectedCity]);

  const gstNumber = useWatch({
    control: addCustomerModalForm.control as Control<AddCustomerFormType>,
    name: "securityDetails.gstNumber",
  });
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

  // Edit form code---------------------------
  const [stagingInstance, setStagingInstance] = useState<instanceSchema | undefined>();

  const customerDetailsAPI = useGetCustomerDetailsQuery(
    customerStgId ? { id: Number(customerStgId), isStaging: isStaging } : skipToken
  );

  const mappingCustomerDetailsResponse = useMappingCustomerDetailsQuery(
    mappingDraftId ? { id: mappingDraftId } : skipToken
  );

  useEffect(() => {
    if (isEmailVerified) {
      setVerifiedTypes((prev) => {
        if (!prev.includes(2)) {
          return [...prev, 2];
        }
        return prev;
      });
    }
    if (isMobileVerified) {
      setVerifiedTypes((prev) => {
        if (!prev.includes(1)) {
          return [...prev, 1];
        }
        return prev;
      });
    }
  }, [isEmailVerified, isMobileVerified]);

  const transformData = (data: any) => {
    const apiData = { ...data };
    if (!apiData?.docType && apiData?.customerDocs?.length > 0) {
      apiData.docType = apiData?.customerDocs;
    }

    const transformedData: AddCustomerFormType = {
      typeId: apiData.typeId ?? null,
      categoryId: apiData.categoryId ?? 0,
      isExisting: apiData.isExisting ?? false,
      subCategoryId: apiData.subCategoryId ?? 0,
      customerGroupId: apiData?.customerGroupId ?? null,
      isMobileVerified: apiData.isMobileVerified,
      isEmailVerified: apiData.isEmailVerified,
      isPanVerified: apiData?.isPanVerified ?? undefined,
      ...(apiData.customerId && { customerId: Number(apiData.customerId) }),
      // id: Number(apiData.id),
      generalDetails: {
        name: apiData.generalDetails?.customerName || apiData.generalDetails?.name || "",
        shortName: apiData.generalDetails?.shortName ?? "",
        address1: apiData.generalDetails?.address1 ?? "",
        address2: apiData.generalDetails?.address2 ?? "",
        address3: apiData.generalDetails?.address3 ?? "",
        address4: apiData.generalDetails?.address4 ?? "",
        pincode: apiData.generalDetails?.pincode ? apiData.generalDetails?.pincode : null,
        area: apiData.generalDetails?.area ?? "",
        areaId: apiData.generalDetails?.areaId ?? null,
        cityId: apiData.generalDetails?.cityId ?? null,
        stateId: apiData.generalDetails?.stateId ?? null,
        ownerName: apiData.generalDetails?.ownerName ?? "",
        clinicName: apiData.generalDetails?.clinicName ?? "",
        specialist: apiData.generalDetails?.specialist ?? "",
      },
      stationCode: apiData?.stationCode ?? "",

      licenceDetails: {
        licence: apiData.licenceDetails?.licence?.map((lic: any) => ({
          licenceTypeId: lic.licenceTypeId ?? null,
          licenceNo: lic.licenceNo ?? "",
          hospitalCode: lic.hospitalCode ?? "",
          licenceTypeCode: lic.licenceTypeCode ?? "",
          licenceTypeName: lic.licenceTypeName ?? "",
          licenceValidUpto: lic.licenceValidUpto ? new Date(lic.licenceValidUpto) : null,
          docTypeId: lic?.docTypeId ?? null,
          isFileUploaded:
            apiData.docType?.some(
              (x: any) =>
                String(x?.doctypeId || x?.doctypeId || x?.docTypeId || x?.doctypeId || "") ===
                String(lic?.doctypeId || lic?.docTypeId || "")
            ) || false,
        })) ?? [
            {
              licenceTypeId: null,
              licenceNo: "",
              licenceValidUpto: null,
              isFileUploaded: false,
            },
          ],
        registrationDate: apiData.licenceDetails?.registrationDate
          ? new Date(apiData.licenceDetails.registrationDate)
          : null,
      },

      // customerDocIds: apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      customerDocs: apiData.docType?.map((doc: any) => ({
        s3Path: doc.s3Path ?? "",
        docTypeId: doc.doctypeId ?? doc.docTypeId ?? null,
        fileName: doc.fileName ?? "",
        customerId: customerStgId ?? null,
        id: doc.docId ?? doc.id ?? null,
      })),
      // apiData.docType?.map((doc: any) => Number(doc.doctypeId)) ?? [],
      existingDocs: apiData.docType,

      securityDetails: {
        mobile: apiData.securityDetails?.mobile ?? "",
        email: apiData.securityDetails?.email ?? "",
        panNumber: apiData.securityDetails?.panNumber || undefined,
        gstNumber: apiData.securityDetails?.gstNumber || undefined,
      },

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
    };
    return transformedData;
  };

  const enableSave = useMemo(() => {
    const touched = Object.keys(addCustomerModalForm?.formState?.dirtyFields)?.length > 0;
    return touched;
  }, [addCustomerModalForm?.formState]);

  useEffect(() => {
    if (createMappingCustomerResponse.isSuccess && createMappingCustomerResponse.data?.data) {
      const { customerId, ...apiData } = createMappingCustomerResponse?.data?.data?.data;
      const transformedData: AddCustomerFormType = transformData(apiData);
      const draftId =
        createMappingCustomerResponse?.data?.data?.stgCustomerId ||
        createMappingCustomerResponse?.data?.data?.id;
      const draftName =
        createMappingCustomerResponse?.data?.data?.name ||
        createMappingCustomerResponse?.data?.data?.data?.generalDetails?.name ||
        `Draft-${draftId}`;
      if (createMappingCustomerResponse?.data?.data?.id) {
        dispatch(setMappingDraftId(createMappingCustomerResponse?.data?.data?.id));
      }
      if (createMappingCustomerResponse?.data?.data?.stgCustomerId) {
        setLinkageData(
          draftId,
          draftName,
          true,
          true,
          createMappingCustomerResponse?.data?.data?.id
        );
        setLatestPayload({});
        handleResetSidebar();
        setIsSideBarOpen(false);
      } else {
        setLinkageData(draftId, draftName, false, false);
      }
      setResponceDeatilsData(transformedData);
      (addCustomerModalForm.reset as UseFormReset<AddCustomerFormType>)(transformedData);
      Toaster({
        type: "success",
        title: "",
        description: "Data saved successfully",
        duration: 10000,
      });
    } else if (createMappingCustomerResponse.isError) {
      const msg =
        (createMappingCustomerResponse.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [createMappingCustomerResponse]);

  useEffect(() => {
    if (!customerStgId) {
      return; // Exit early - don't process cached data
    }
    if (customerDetailsAPI.isSuccess && customerDetailsAPI.data?.data) {
      const apiData = customerDetailsAPI?.data?.data;
      const transformedData: AddCustomerFormType = transformData(apiData);
      setStagingInstance(apiData?.instance);
      setResponceDeatilsData(transformedData);
      (addCustomerModalForm.reset as UseFormReset<AddCustomerFormType>)(transformedData);
    } else if (customerDetailsAPI.isError) {
      const msg = (customerDetailsAPI.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerDetailsAPI, mappingCustomerDetailsResponse]);

  useEffect(() => {
    if (!mappingDraftId) {
      return; // Exit early - don't process cached data
    }
    if (
      mappingCustomerDetailsResponse?.isSuccess &&
      mappingCustomerDetailsResponse?.data?.data?.length
    ) {
      const { customerId, ...apiData } = mappingCustomerDetailsResponse?.data?.data?.[0].data;
      const transformedData: AddCustomerFormType = transformData(apiData);
      setStagingInstance(apiData?.instance);
      setResponceDeatilsData(transformedData);
      (addCustomerModalForm.reset as UseFormReset<AddCustomerFormType>)(transformedData);
    } else if (customerDetailsAPI.isError) {
      const msg = (customerDetailsAPI.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerDetailsAPI, mappingCustomerDetailsResponse]);

  const authState = useAppSelector((s) => s.auth);

  const isSectionsVisible = () => {
    if (typeId == 1) {
      return categoryId == 1 || categoryId == 2 || categoryId == 3;
    }
    if (typeId == 2) {
      if (categoryId == 5) {
        return true;
      } else if (categoryId == 4) {
        return subCategoryId == 1 || subCategoryId == 2 || subCategoryId == 3;
      }
      return false;
    }

    if (typeId == 3) {
      return true;
    }

    if (typeId == 34) {
      return false;
    }

    return false;
  };

  return (
    <div>
      <SideBarModel
        isFormModal={true}
        isVisible={isSideBarOpen}
        onClose={() => {
          handleResetSidebar();
          setIsSideBarOpen(false);
        }}
        outsideFocusClose={false}
        header={
          <div className="bg-primary-foreground">
            <div className="text-2xl font-medium">
              Add <span className="font-bold">{customerType}</span> account
            </div>
          </div>
        }
        content={
          <div>
            <div className="flex-1 overflow-scroll pl-8 pr-2 py-3">
              {(customerType === "Pharmacy" ||
                (customerType === "Hospital" && Number(mainFormCategoryId) !== 5)) && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold text-foreground mb-3">
                      Category{" "}
                      {customerType === "Pharmacy" ? (
                        <span className="text-disabled text-xl font-normal">(Select Any One)</span>
                      ) : null}
                    </h2>
                    {customerType === "Pharmacy" && (
                      // <div className="mb-5 text-lg" onClick={resetCategoryIdForm}>
                      <div className="mb-5 text-lg">
                        <AppRadioGroup
                          name="categoryId"
                          options={[
                            { label: "Only Retail", value: 1 },
                            { label: "Only Wholesaler", value: 2 },
                            { label: "Retail Cum Wholesaler", value: 3 },
                          ]}
                          control={addCustomerModalForm.control}
                        />
                      </div>
                    )}
                    {customerType === "Hospital" && Number(mainFormCategoryId) !== 5 && (
                      <div className="mb-5 text-lg">
                        <AppRadioGroup
                          name="subCategoryId"
                          options={[{ label: "Private - Individual Hospital", value: 2 }]}
                          control={addCustomerModalForm.control}
                        />
                      </div>
                    )}
                  </div>
                )}

              {/* licence Details */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-foreground mb-3">Licence Details</h2>
                {isSectionsVisible() && (
                  <LicenseSection
                    control={addCustomerModalForm.control}
                    mainControl={control}
                    sidebar={true}
                    setValue={addCustomerModalForm.setValue}
                    setOcrCity={setOcrCity}
                    setOcrState={setOcrState}
                    setOcrCityOptions={setOcrCityOptions}
                    setOcrStateOptions={setOcrStateOptions}
                    editSidebar={customerStgId ? true : false}
                  />
                )}
              </div>

              {/* General Details */}
              <div className="mb-8">
                <div className="mb-3">
                  <h2 className="text-xl font-semibold text-foreground">General Details</h2>
                </div>
                <div className="grid grid-cols-2  gap-x-5 gap-y-6 pr-3">
                  <div className="col-span-2">
                    {(customerType === "Hospital" || customerType === "GroupHospital") && (
                      <AppTextInput
                        label="Enter hospital name"
                        control={addCustomerModalForm.control}
                        validation={{ required: mandatoryField["name"] }}
                        name={"generalDetails.name"}
                        config={{ space: true }}
                      />
                    )}
                    {customerType === "Pharmacy" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-6">
                        <AppTextInput
                          label="Name of the Pharmacy"
                          control={addCustomerModalForm.control}
                          validation={{ required: mandatoryField["name"] }}
                          name={"generalDetails.name"}
                        />
                        <AppTextInput
                          label="Enter OP, IP, Cathlab etc"
                          control={addCustomerModalForm.control}
                          validation={{ required: mandatoryField["shortName"] }}
                          name={"generalDetails.shortName"}
                        />
                      </div>
                    )}
                    {customerType === "Doctor/Clinic" && (
                      <div className="grid grid-cols-1 gap-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-6">
                          <AppTextInput
                            label="Name of the Doctor"
                            control={addCustomerModalForm.control}
                            validation={{ required: mandatoryField["name"] }}
                            name={"generalDetails.name"}
                          />
                          <AppTextInput
                            label="Speciality"
                            control={addCustomerModalForm.control}
                            validation={{ required: mandatoryField["specialist"] }}
                            name={"generalDetails.specialist"}
                          />
                        </div>
                        <AppTextInput
                          label="Clinic Name"
                          control={addCustomerModalForm.control}
                          name={"generalDetails.clinicName"}
                          validation={{ required: mandatoryField["clinicName"] }}
                        />
                        {/* <AppSelect
                              name={"stationCode"}
                              placeholder="Station Code"
                              control={addCustomerModalForm.control}
                              options={stationCodeOptions}
                              searchValue={searchStationCode}
                              setSearchValue={setSearchStationCode}
                              required={true}
                            /> */}
                      </div>
                    )}
                  </div>
                  {/* {customerType === "Pharmacy" || */}
                  {(customerType === "Hospital" || customerType === "GroupHospital") && (
                    <AppTextInput
                      label="Enter short name"
                      control={addCustomerModalForm.control}
                      name={"generalDetails.shortName"}
                      validation={{ required: mandatoryField["shortName"] }}
                    />
                  )}
                  {customerType === "Pharmacy" && (
                    <AppTextInput
                      label="Name of the Owner"
                      control={addCustomerModalForm.control}
                      name={"generalDetails.ownerName"}
                      validation={{ required: mandatoryField["ownerName"] }}
                    />
                  )}
                  <div>
                    <AppSelect
                      name={"stationCode"}
                      placeholder="Station Code"
                      control={addCustomerModalForm.control}
                      // options={stationCodeOptions}
                      options={
                        editOnboarding &&
                          editStationCode &&
                          editStationName &&
                          authState.subrolename !== USERSUBROLES.MR
                          ? [{ label: editStationName, value: editStationCode }]
                          : stationCodeOptions
                      }
                      searchValue={searchStationCode}
                      setSearchValue={setSearchStationCode}
                      required={mandatoryField["stationCode"]}
                      disabled={
                        Number(mainFormTypeId) !== 2 ||
                        (Number(mainFormTypeId) === 2 && Number(typeId) !== 2)
                      }
                    />
                  </div>
                  <AppTextInput
                    label="Address 1"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.address1"}
                    validation={{ required: mandatoryField["address1"] }}
                    right={<Assets.LocationIcon onClick={() => setLocationModalOpen(true)} />}
                  />
                  <AppTextInput
                    label="Address 2"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.address2"}
                    validation={{ required: mandatoryField["address2"] }}
                  />
                  <AppTextInput
                    label="Address 3"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.address3"}
                    validation={{ required: mandatoryField["address3"] }}
                  />
                  <AppTextInput
                    label="Address 4"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.address4"}
                    validation={{ required: mandatoryField["address4"] }}
                  />

                  <AppTextInput
                    label="Pincode"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.pincode"}
                    validation={{ required: mandatoryField["pincode"] }}
                    config={{
                      allow: "number",
                      specialChars: false,
                      space: false,
                    }}
                    isLoading={getAreasOnPincodeRes?.isFetching}
                  />
                  {/* <AppTextInput
                    label="Area"
                    control={addCustomerModalForm.control}
                    name={"generalDetails.area"}
                    validation={{ required: true }}
                  /> */}
                  <AppSelect
                    name={"generalDetails.areaId"}
                    placeholder="Area"
                    required={mandatoryField["areaId"]}
                    control={addCustomerModalForm.control}
                    options={areaOptions}
                  />
                  <div>
                    <AppSelect
                      name={"generalDetails.cityId"}
                      placeholder="City"
                      control={addCustomerModalForm.control}
                      options={!searchCity ? cityOptions : cityOptionsBySearch}
                      searchValue={searchCity}
                      setSearchValue={setSearchCity}
                      required={mandatoryField["cityId"]}
                      showContent={
                        searchCity ? (
                          isLoading ? (
                            <div
                              className="flex items-center w-full justify-center pt-[10px]"
                            >
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                          ) : (
                            <div
                              className="flex items-center w-full justify-center pt-[10px]"
                            >
                              <button
                                onClick={() => createNewCity()}
                                className="text-[#F7941E] font-bold cursor-pointer"                              >
                                Add New city
                              </button>
                            </div>
                          )
                        ) : null
                      }
                    />
                    {/* <span className="mt-2">{ocrCity}</span> */}
                  </div>

                  <div>
                    <AppSelect
                      name={"generalDetails.stateId"}
                      placeholder="State"
                      control={addCustomerModalForm.control}
                      options={stateOptions}
                      searchValue={searchState}
                      setSearchValue={setSearchState}
                      required={mandatoryField["stateId"]}
                    />
                    {/* <span className="mt-2">{ocrState}</span> */}
                  </div>
                </div>
              </div>

              {/* Security Details */}
              <div className="mb-8">
                <div className="mb-3">
                  <h2 className="text-xl font-semibold text-foreground">Login Details</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-6 pr-3">
                  <OtpVerificationOnBoarding
                    type={1}
                    otp={otp}
                    setOtp={setOtp}
                    submitOtpAction={verifyOtp}
                    verifyType={verifyType}
                    verifiedTypes={verifiedTypes}
                    setVerifyType={setVerifyType}
                    control={addCustomerModalForm.control}
                    label="Mobile Number"
                    name="securityDetails.mobile"
                    verifiedTypeNames="isMobileVerified"
                    required={mandatoryField["mobile"]}
                  />
                  <OtpVerificationOnBoarding
                    type={2}
                    otp={otp}
                    setOtp={setOtp}
                    submitOtpAction={verifyOtp}
                    verifyType={verifyType}
                    verifiedTypes={verifiedTypes}
                    setVerifyType={setVerifyType}
                    control={addCustomerModalForm.control}
                    label="Email Address"
                    name="securityDetails.email"
                    verifiedTypeNames="isEmailVerified"
                    required={mandatoryField["email"]}
                  />
                  <div>
                    <AppUploadFile
                      placeholder="Upload PAN"
                      accept=".pdf, .jpg, .jpeg, .png"
                      required={mandatoryField["isPanUpload"]}
                      name="customerDocs"
                      control={addCustomerModalForm.control}
                      doctype={7}
                      enableEye={true}
                      {...(() => {
                        const matchedDoc = existingDocs?.find(
                          (doc: any) => Number(doc.doctypeId) === 7
                        );
                        return matchedDoc
                          ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                          : {};
                      })()}
                      onUploadSuccess={() => {
                        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                          `isPanUpload`,
                          true,
                          {
                            shouldDirty: true,
                            shouldValidate: true,
                          }
                        );
                      }}
                      setPanNumber={(pan: string) => {
                        if (pan && setValue) {
                          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                            `securityDetails.panNumber`,
                            pan,
                            {
                              shouldDirty: true,
                              shouldValidate: true,
                            }
                          );
                        }
                      }}
                      setIfPanIsVerified={(isVerified: boolean, panNumber?: string) => {
                        if (isVerified && panNumber) {
                          const normalized = String(panNumber).trim().toUpperCase();
                          verifiedPanRef.current = normalized;
                          addCustomerModalForm.setValue("isPanVerified", true, {
                            shouldValidate: true,
                          });
                          Toaster({
                            type: "success",
                            title: "PAN Verified",
                            description: "PAN number has been verified successfully.",
                            duration: 10000,
                          });
                        } else {
                          verifiedPanRef.current = null;
                          addCustomerModalForm.setValue("isPanVerified", false, {
                            shouldValidate: true,
                          });
                          Toaster({
                            type: "danger",
                            title: "PAN Verification Failed",
                            description:
                              "Uploaded PAN could not be verified. Please upload a valid PAN.",
                            duration: 10000,
                          });
                        }
                      }}
                      setGSTFromPan={(gst: any) => {
                        if (gst && setValue) {
                          setFetchedGSTFromPan(gst);
                        } else if (setValue) {
                          setValue("securityDetails.gstNumber", "");
                          setShowGSTOptionsFromPan("");
                          setFetchedGSTFromPan("");
                        }
                      }}
                    />
                    <FieldError control={addCustomerModalForm.control} name={`isPanUpload`} />
                  </div>
                  <div>
                    <AppTextInput
                      label="PAN number"
                      control={addCustomerModalForm.control}
                      name={"securityDetails.panNumber"}
                      validation={{
                        required: mandatoryField["panNumber"],
                        pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                        upperCase: true,
                      }}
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
                    <FieldError control={addCustomerModalForm.control} name={"isPanVerified"} />
                    {(fetchGstButtonVisible || gstError) && (
                      <div className="mt-1">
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
                              setFetchGstButtonVisible(false);
                            } else {
                              Toaster({
                                type: "info",
                                title: "No GST Details found",
                                description:
                                  "No GST number found for the provided PAN — showing Unregistered option",
                              });
                              setShowGSTOptionsFromPan([{ gstin: "Unregistered" }]);
                              setIsOcrRequired(true);
                              addCustomerModalForm.setValue?.(
                                "securityDetails.gstNumber",
                                "Unregistered",
                                { shouldValidate: true }
                              );
                              setIsGstUnRegistered(true);
                              setFetchGstButtonVisible(false);
                            }
                          }}
                          className="flex items-center gap-1 text-amber-500 hover:underline"
                        >
                          <Assets.GstFromPan className="w-4 h-4" />
                          <span className="text-s font-semibold">Fetch GST from PAN</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <AppUploadFile
                      placeholder="Upload GST"
                      accept=".pdf, .jpg, .jpeg, .png"
                      required={mandatoryField["isGstUpload"]}
                      name="customerDocs"
                      control={addCustomerModalForm.control}
                      doctype={2}
                      enableEye={true}
                      {...(() => {
                        const matchedDoc = existingDocs?.find(
                          (doc: any) => Number(doc?.doctypeId || doc?.docTypeId) === 2
                        );
                        return matchedDoc
                          ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                          : {};
                      })()}
                      onUploadSuccess={() => {
                        (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                          `isGstUpload`,
                          true,
                          {
                            shouldDirty: true,
                            shouldValidate: true,
                          }
                        );
                      }}
                      setGstNumber={(
                        gst: string,
                        active: boolean | null | undefined,
                        type: string | null | undefined
                      ) => {
                        if (gst && setValue) {
                          (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                            `securityDetails.gstNumber`,
                            gst,
                            {
                              shouldDirty: true,
                              shouldValidate: true,
                            }
                          );
                        }
                        showGSTStatusAndTypeFromUpload(active, type);
                      }}
                      isOcrRequired={isOcrRequired}
                    />
                    <FieldError control={addCustomerModalForm.control} name={"isGstUpload"} />
                  </div>
                  <div className="flex items-center gap-2">
                    {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 ? (
                      <AppSelect
                        name={"securityDetails.gstNumber"}
                        placeholder="Select GST number"
                        control={addCustomerModalForm.control}
                        required={mandatoryField["gstNumber"]}
                        disabled={isGstUnRegistered}
                        options={
                          Array.isArray(showGSTOptionsFromPan)
                            ? showGSTOptionsFromPan.map((g: any) => ({
                              label: String(g.gstin),
                              value: String(g.gstin),
                            }))
                            : [
                              {
                                label: String(showGSTOptionsFromPan),
                                value: String(showGSTOptionsFromPan),
                              },
                            ]
                        }
                      />
                    ) : (
                      <AppTextInput
                        label="GST number"
                        control={addCustomerModalForm.control}
                        name={"securityDetails.gstNumber"}
                        disabled={editOnboarding || showGSTOptionsFromPan.length === 0}
                        validation={{
                          required: mandatoryField["gstNumber"],
                          upperCase: true,
                          pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                        }}
                      />
                    )}
                    {gstCode && stateName && (
                      <HoverPopover
                        trigger={
                          <Assets.infoIcon className="text-muted-foreground cursor-pointer" />
                        }
                        className="w-auto p-0 bg-foreground rounded-[8px]"
                      >
                        <div className="flex items-center font-bold gap-2 p-1 text-sm text-primary-foreground m-1">
                          <span>
                            {gstCode} : {stateName}
                          </span>
                        </div>
                      </HoverPopover>
                    )}
                  </div>
                  {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 && (
                    <div>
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
                    </div>
                  )}
                </div>
              </div>

              {/* Mapping */}
              <div>
                <div className="mb-3">
                  <h2 className="text-xl font-semibold text-foreground">Mapping</h2>
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-semibold text-foreground">
                    {mainFormTypeId == 3
                      ? "Doctor"
                      : mainFormCategoryId == 5
                        ? "Govt"
                        : mainFormTypeId == 1 && mainFormCategoryId == 1
                          ? "Only Retail"
                          : mainFormTypeId == 1 && mainFormCategoryId == 2
                            ? "Only Wholesaler"
                            : mainFormTypeId == 1 && mainFormCategoryId == 3
                              ? "Retail Cum Wholesaler"
                              : mainFormCategoryId == 4 && mainFormSubCategoryId == 1
                                ? "Private - Clinic"
                                : mainFormCategoryId == 4 && mainFormSubCategoryId == 2
                                  ? "Private - Individual Hospital"
                                  : mainFormCategoryId == 4 && mainFormSubCategoryId == 3
                                    ? " Private - Group Hospital / GBU"
                                    : ""}
                  </label>
                  <AppTextInput
                    label={mappingName ?? generalDetailsName}
                    name="mapping.addGroupHospital"
                    control={addCustomerModalForm.control}
                    disabled
                    className="w-full rounded-md border border-border bg-disabledInput px-3 py-3 text-sm text-disabledDark"
                  />
                  {/* </div> */}
                </div>
              </div>
              <StockistSuggestion
                control={addCustomerModalForm.control}
                setValue={addCustomerModalForm.setValue}
                editOnboarding={editOnboarding}
                editStationCode={editStationCode}
                className="ml-0 mt-5"
              />
            </div>
            <LocationModal
              isOpen={locationModalOpen}
              onClose={() => setLocationModalOpen(false)}
              onConfirm={({ location, address, rawAddress }) => {
                const addressLines = buildAddressFromGoogleRaw(rawAddress as any, address);

                (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                  "generalDetails.address1",
                  addressLines[0] || ""
                );
                (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                  "generalDetails.address2",
                  addressLines[1] || ""
                );
                (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                  "generalDetails.address3",
                  addressLines[2] || ""
                );
                (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                  "generalDetails.address4",
                  addressLines[3] || ""
                );
                if (parseInt(addressLines[4])) {
                  (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                    "generalDetails.pincode",
                    parseInt(addressLines[4])
                  );
                }
                (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                  "generalDetails.area",
                  rawAddress?.suburb ?? ""
                );
                // const cityName = getCityFromGoogleRaw(rawAddress as any);
                const stateName = getStateFromGoogleRaw(rawAddress as any);

                // Find matching options (if already available)
                // const cityOption = cityOptions.find(
                //   (c) => c.label.toLowerCase() === cityName.toLowerCase()
                // );
                const stateOption = stateOptions.find(
                  (s) => s.label.toLowerCase() === stateName.toLowerCase()
                );

                // Save city/state names to trigger search
                // if (cityName) {
                //   setSearchCity(cityName);
                //   setGoogleCity(cityName);
                // }
                if (stateName) {
                  setSearchState(stateName);
                }

                // If option already present, set immediately
                // if (cityOption?.value !== undefined) {
                //   (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                //     "generalDetails.cityId",
                //     Number(cityOption.value),
                //     { shouldValidate: true }
                //   );
                // }
                if (stateOption?.value !== undefined) {
                  (addCustomerModalForm.setValue as UseFormSetValue<AddCustomerFormType>)(
                    "generalDetails.stateId",
                    Number(stateOption.value),
                    { shouldValidate: true }
                  );
                }
              }}
            />
          </div>
        }
        footer={
          <div className="sticky bottom-0 bg-popover px-8 py-2 shrink-0">
            <div className="flex justify-start space-x-4">
              <Button
                className={`px-5 py-5 rounded-xl w-40 text-primary-foreground
                                    ? "bg-submitButton"
                                    : "bg-disabled cursor-not-allowed"
                                    } `}
                // onClick={handleSubmit(submitForm)}
                onClick={
                  validForMapping?.length > 0 && isEdit === false
                    ? () => {
                      handleselect();
                      setIsSideBarOpen(false);
                    }
                    : addCustomerModalForm.handleSubmit(
                      (data: any) => submitForm(data), // success
                      (errors: any) => { } // failure
                    )
                }
                variant={
                  validForMapping?.length > 0 && isEdit === false
                    ? "submit"
                    : addCustomerModalForm.formState.isValid
                      ? "submit"
                      : "default"
                }
              >
                {createNewCustomerRes?.isLoading ? (
                  <Spinner color={"white"} />
                ) : validForMapping?.length > 0 && isEdit === false ? (
                  "Select"
                ) : (
                  "Submit"
                )}
              </Button>

              <Button
                className="px-5 py-5 rounded-xl w-40 bg-primary-foreground border border-disabledDark text-disabledDark"
                onClick={() => {
                  handleResetSidebar();
                  setIsSideBarOpen(false);
                }}
              >
                Cancel
              </Button>
              {isExisting && !customerStgId && mainFormTypeId == 1 && (
                <Button
                  className={`px-5 py-5 rounded-xl w-40 text-primary-foreground
                                    ? "bg-submitButton"
                                    : "bg-disabled cursor-not-allowed"
                                    } `}
                  variant={enableSave ? "submit" : "default"}
                  onClick={() => {
                    if (!enableSave) return;
                    const data = addCustomerModalForm.getValues();
                    const payload = cleanObject(registrationPayload(data));
                    setLatestPayload(payload);
                    payload.customerId = parantCustomerId;
                    createMappingCustomer({
                      id: mappingDraftId || undefined,
                      data: payload,
                    });
                  }}
                >
                  {createMappingCustomerResponse?.isLoading ? <Spinner color={"white"} /> : "Save"}
                </Button>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
};
