import { AppCheckbox, AppRadioGroup, PopupModal, SideBarModel, Spinner } from "@app/components";
import { RegistrationFormType } from "../page";
import { Control, useWatch, Controller, UseFormSetValue } from "react-hook-form";
import { Info } from "lucide-react";
import { HospitalSelectionModal } from "./HospitalSelectionModal";
import { useEffect, useState } from "react";
import { PharmacySelectionModal } from "./PharmacySelectionModal";
import { DoctorsSelectionModal } from "./DoctorsSelectionModal";
import { EntitySelect } from "./EntitySelect";
import { AddCustomerModal } from "./AddCustomerModal";
import {
  useCustomerGroupQuery,
  useGetCustomerDetailsQuery,
  useMappingCustomerListingMutation,
  useRemoveMappingCustomerMutation,
} from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { number, z } from "zod";
import { CustomerSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { PERMISSIONS, useHasPermission } from "@app/lib/middleware";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import {
  changeCustomerDocFlow,
  clearCustomerUploadedDoc,
  reUpdateParantData,
  setExistCustomer,
  setMappingDraftId,
  setRemoveDraftMappingModel,
} from "@app/lib/services/reducers";
import { STATUS } from "@app/lib/ENUM";
import { skipToken } from "@reduxjs/toolkit/query";
import CustomerLinkage from "@app/app/dashboard/customer/(components)/customerLinkage";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import OpenCustomerLinkage from "@app/app/dashboard/customer/(components)/openCustomerDetails";

type MappingSectiontProps = {
  control: Control<RegistrationFormType>;
  setValue?: UseFormSetValue<RegistrationFormType>;
  editOnboarding?: boolean;
  disabled?: boolean;
  editStationCode?: string | null;
  editStationName?: string | null;
};

export const MappingSection = ({
  control,
  setValue,
  editOnboarding = false,
  disabled = false,
  editStationCode,
  editStationName,
}: MappingSectiontProps) => {
  // const {
  //     control: addCustomerFormControl,
  //     handleSubmit: addCustomerFormSubmit,
  //     watch,
  //     formState: { errors, isValid, isSubmitting },
  // } = useForm<RegistrationFormType>({
  //     resolver: yupResolver(validationSchema) as Resolver<RegistrationFormType>,
  //     defaultValues,
  //     mode: "onChange",
  // });

  const [entityType, setEntityType] = useState("hospital");
  const [customerGroups, setCustomerGroups] = useState<any[]>([]);
  const CustomerGroup = useCustomerGroupQuery();
  const [addCustomerModalOpen, setAddCustomerModalOpen] = useState(false);
  const [customerDetailsOpen, setCustomerDetailsOpen] = useState(false);
  const [customerDetails, setCustomerDetails] = useState<any>({});
  const [customerOpen, setCustomerOpen] = useState<any>({});
  const [customerMapping, setCustomerMapping] = useState<any>({});

  const [addCustomerModalType, setAddCustomerModalType] = useState("");

  const [hospitalModalOpen, setHospitalModalOpen] = useState(false);
  const [pharmacyModalOpen, setPharmacyModalOpen] = useState(false);
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [singleSelect, setSingleSelect] = useState(false);
  const [selectedHospitalIndex, setSelectedHospitalIndex] = useState<number | null>(null);
  const [separatePharmacyModal, setSeparatePharmacyModal] = useState(false);
  const [linkedPharmacyModal, setLinkedPharmacyModal] = useState(false);
  const [selectedTypePharmaOne, setSelectedTypePharmaOne] = useState(false);
  const [typeThreePharmacy, setTypeThreePharmacy] = useState(false);
  const [hierarchyType, setHierarchyType] = useState(0);
  const [groupHospitalModalOpen, setGroupHospitalModalOpen] = useState(false);
  const [validMapping, setValidMapping] = useState<any[]>([]);
  const userDetails = useAppSelector((x) => x.auth);
  const customerState = useAppSelector((s) => s.customer);
  const removeDraftMappingModel = useAppSelector((s) => s.common.removeDraftMappingModel);
  const [removeMappingCustomer, removeMappingCustomerResponse] = useRemoveMappingCustomerMutation();
  const [editModel, setEditModel] = useState(false);

  let type: number | null = null;
  const [
    selectedType,
    selectedCategory,
    selectedSubCategory,
    selectedGroupId,
    selectedCity,
    selectedState,
    hospitalIds,
    doctorIds,
    phamracyIds,
    stationCode,
    groupHospitalIds,
  ] = useWatch({
    control,
    name: [
      "typeId",
      "categoryId",
      "subCategoryId",
      "customerGroupId",
      "generalDetails.cityId",
      "generalDetails.stateId",
      "mapping.hospitalIds",
      "mapping.doctorIds",
      "mapping.pharmacyIds",
      "stationCode",
      "mapping.groupHospitalIds",
    ],
  });
  const selectedGroup = useWatch({
    control,
    name: "customerGroupId",
  });

  type Pharmacy = z.infer<typeof CustomerSchema>;
  const [selectedPharmacies, setSelectedPharmacies] = useState<Record<number, Pharmacy[]>>({});
  const [removedPharmacyId, setRemovedPharmacyId] = useState<string | number | undefined>();
  const [selectedHospitalId, setSelectedHospitalId] = useState<number | string | undefined>();
  const [removedHospId, setRemovedHospId] = useState<string | number | undefined>();
  const [entityTypeInitialized, setEntityTypeInitialized] = useState(false);

  const hasDistributionTeamGroupPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_DISTRIBUTION_TEAM_GROUP
  );

  const hasInstraGroupPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_INSTRA_GROUP
  );

  const hasMrGroupPermission = useHasPermission(PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_MR_GROUP);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (removeMappingCustomerResponse?.isSuccess) {
      if (removeDraftMappingModel.ids?.length) {
        dispatch(setRemoveDraftMappingModel({ ...removeDraftMappingModel, isRemove: true }));
      }
    } else if (removeMappingCustomerResponse?.isError) {
      dispatch(setRemoveDraftMappingModel({ show: false, ids: [], name: "" }));
    }
  }, [removeMappingCustomerResponse]);

  useEffect(() => {
    if ((groupHospitalIds || [])?.length > 0) {
      setValue?.("mapping.groupCorporateHospital", true);
    }
    if ((phamracyIds || [])?.length > 0) {
      setValue?.("mapping.hasPharmacy", true);
    }
  }, [groupHospitalIds, phamracyIds]);

  useEffect(() => {
    if (addCustomerModalOpen) {
      dispatch(changeCustomerDocFlow(false));
      dispatch(clearCustomerUploadedDoc());
    }
    return () => {
      dispatch(clearCustomerUploadedDoc());
      dispatch(changeCustomerDocFlow(true));
    };
  }, [addCustomerModalOpen]);

  useEffect(() => {
    if (removedHospId != null) {
      setSelectedPharmacies((prev) => {
        const { [+removedHospId]: _, ...rest } = prev;
        return rest;
      });
    }
  }, [removedHospId]);

  const [CustomerListingApi, CustomerListingRes] = useMappingCustomerListingMutation({});

  useEffect(() => {
    if (!customerState.existingCustomerId) {
      setValidMapping([]);
      return;
    }

    const isPharmacy = addCustomerModalType === "Pharmacy";
    const isDoctor = addCustomerModalType === "Doctor/Clinic";
    const isHospital = addCustomerModalType === "Hospital";
    const type = Number(selectedType);
    const cat = Number(selectedCategory);
    const subCat = Number(selectedSubCategory);
    const isGov = cat === 5;
    const isGroupHospital = subCat === 3;
    // const group = Number(selectedGroup);

    CustomerListingApi({
      typeCode: isPharmacy ? ["PCM"] : isDoctor ? ["DOCT"] : ["HOSP"],
      statusIds: [STATUS.ACTIVE, STATUS.APPROVED],
      categoryCode: isPharmacy
        ? isGov
          ? ["GOV"]
          : undefined
        : isDoctor
          ? undefined
          : isGroupHospital
            ? ["OR", "RCW", "OW", "PRI"]
            : isGov
              ? ["GOV"]
              : undefined,
      subCategoryCode: addCustomerModalType === "GroupHospital" ? ["PGH"] : undefined,
      mappingFor: isPharmacy
        ? type === 3
          ? "DOCT"
          : isGov
            ? "GOV"
            : isGroupHospital
              ? "PGH"
              : "HOSP"
        : isDoctor
          ? "PCM"
          : type === 1
            ? "PCM"
            : isGov
              ? "GOV"
              : isGroupHospital
                ? "PGH"
                : "HOSP",
      stationCodes: isPharmacy
        ? isGov
          ? undefined
          : stationCode
            ? [String(stationCode)]
            : undefined
        : isDoctor
          ? stationCode
            ? [String(stationCode)]
            : undefined
          : type === 3 || type === 1
            ? stationCode
              ? [String(stationCode)]
              : undefined
            : undefined,
      customerGroupId: isPharmacy
        ? isGov
          ? undefined
          : selectedGroup
            ? Number(selectedGroup)
            : undefined
        : isDoctor
          ? selectedGroup
            ? Number(selectedGroup)
            : undefined
          : type === 1
            ? selectedGroup
              ? Number(selectedGroup)
              : undefined
            : undefined,
      customerIds: [Number(customerState.existingCustomerId)],
      isStaging: customerState?.existCustomerStaging ?? false,
    });
  }, [customerState]);

  useEffect(() => {
    if (CustomerListingRes?.isSuccess) {
      if (CustomerListingRes?.data?.data?.customers?.length > 0) {
        setValidMapping(CustomerListingRes?.data?.data?.customers);
      }
    }
  }, [CustomerListingRes]);
  useEffect(() => {
    setValidMapping([]);
    dispatch(
      setExistCustomer({
        existingCustomerId: null,
        existCustomerStaging: false,
        existingCustomerName: "",
      })
    );
  }, [addCustomerModalOpen]);
  useEffect(() => {
    if (entityTypeInitialized) return;

    const hasHospitals = Array.isArray(hospitalIds) && hospitalIds.length > 0;
    const hasDoctors = Array.isArray(doctorIds) && doctorIds.length > 0;
    const hasPharmacies = Array.isArray(phamracyIds) && phamracyIds.length > 0;
    
    const hasAnyIds = hasHospitals || hasDoctors || hasPharmacies;
    if (!hasAnyIds) return;

    if (selectedType === 1) {
      if (hasHospitals) setEntityType("hospital");
      else if (hasDoctors) setEntityType("doctor");
    } else if (selectedType === 3) {
      if (hasHospitals) setEntityType("hospital");
      else if (hasPharmacies) setEntityType("Pharmacy");
    }

    setEntityTypeInitialized(true);
  }, [editOnboarding, selectedType, hospitalIds, doctorIds, phamracyIds]);

  useEffect(() => {
    if (!editOnboarding) {
      setEntityTypeInitialized(true);
    }
  }, [editOnboarding]);

  // const handleEntityTypeChange = (newEntityType: string) => {
  //   if (!entityTypeInitialized) return;
  //   setEntityType(newEntityType);

  //   if (editOnboarding && setValue) {
  //     switch (newEntityType) {
  //       case "hospital":
  //         setValue("mapping.doctorIds", []);
  //         setValue("mapping.pharmacyIds", []);
  //         break;
  //       case "doctor":
  //         setValue("mapping.hospitalIds", []);
  //         setValue("mapping.pharmacyIds", []);
  //         break;
  //       case "Pharmacy":
  //         setValue("mapping.hospitalIds", []);
  //         setValue("mapping.doctorIds", []);
  //         break;
  //     }
  //   }
  // };

  const handleEntityTypeChange = (newEntityType: string) => {
    // if (!entityTypeInitialized) return;

    // Clear mapping for the deselected entity types
    // if (setValue) {
    //   switch (entityType) {
    //     case "hospital":
    //       setValue("mapping.hospitalIds", []);
    //       break;
    //     case "doctor":
    //       setValue("mapping.doctorIds", []);
    //       break;
    //     case "Pharmacy":
    //       setValue("mapping.pharmacyIds", []);
    //       break;
    //   }
    // }

    // Set the new entity type
    setEntityType(newEntityType);

    // For edit mode, also clear the other mapping fields
    if (editOnboarding && setValue) {
      switch (newEntityType) {
        case "hospital":
          setValue("mapping.doctorIds", []);
          setValue("mapping.pharmacyIds", []);
          break;
        case "doctor":
          setValue("mapping.hospitalIds", []);
          setValue("mapping.pharmacyIds", []);
          break;
        case "Pharmacy":
          setValue("mapping.hospitalIds", []);
          setValue("mapping.doctorIds", []);
          break;
      }
    }
  };

  useEffect(() => {
    if (!removedPharmacyId) return;
    setSelectedPharmacies((prev) => {
      const updated: Record<number, Pharmacy[]> = {};

      for (const hospitalIndex in prev) {
        const list = prev[hospitalIndex];

        // remove matching pharmacy
        const filtered = list.filter((p) => p.customerId != removedPharmacyId);

        updated[hospitalIndex] = filtered;
      }

      return updated;
    });
  }, [removedPharmacyId]);

  useEffect(() => {}, [selectedPharmacies]);

  useEffect(() => {
    if (CustomerGroup?.isSuccess) {
      const transformedOptions = CustomerGroup.data?.data?.map((item: any) => ({
        label: item.customerGroupName,
        value: item.customerGroupId,
      }));
      setCustomerGroups(transformedOptions);

      if (transformedOptions.length > 0 && !selectedGroup && !editOnboarding) {
        let selectedGroupId: number | null = null;

        if (hasMrGroupPermission) {
          if (
            selectedType == 1 ||
            selectedType == 3 ||
            (selectedCategory == 4 && (selectedSubCategory == 1 || selectedSubCategory == 2))
          ) {
            selectedGroupId = 1;
          }
          // Condition 2: VQ - Only allow groups 2 and 3
          else if (selectedCategory == 4 && selectedSubCategory == 3) {
            selectedGroupId = 3;
          }
          // Condition 3: GOVT - Only allow group 4
          else if (selectedType == 2 && selectedCategory == 5) {
            selectedGroupId = 4;
          }
        } else if (hasInstraGroupPermission) {
          if (selectedType == 3) {
            selectedGroupId = 1;
          } else if (selectedType == 1) {
            selectedGroupId = 3;
          }
          // Condition 2: VQ - Only allow groups 2 and 3
          else if (
            (selectedCategory == 4 && selectedSubCategory == 3) ||
            (selectedCategory == 4 && (selectedSubCategory == 1 || selectedSubCategory == 2))
          ) {
            selectedGroupId = 3;
          }
          // Condition 3: GOVT - Only allow group 4
          else if (selectedType == 2 && selectedCategory == 5) {
            selectedGroupId = 4;
          }
        }
        // --- PERMISSION CHECKS (use objects, not values!) ---
        else if (hasDistributionTeamGroupPermission) {
          if (selectedType == 3) {
            selectedGroupId = 1;
          } else if (selectedType == 1) {
            selectedGroupId = 1;
          } else if (
            selectedCategory == 4 &&
            (selectedSubCategory == 1 || selectedSubCategory == 2)
          ) {
            selectedGroupId = 1;
          }
          // Condition 2: VQ - Only allow groups 2 and 3
          else if (selectedCategory == 4 && selectedSubCategory == 3) {
            selectedGroupId = 3;
          }
          // Condition 3: GOVT - Only allow group 4
          else if (selectedType == 2 && selectedCategory == 5) {
            selectedGroupId = 4;
          }
        }

        // Apply selected group if matched, else fallback
        if (selectedGroupId) {
          const match = transformedOptions.find((item) => Number(item.value) == selectedGroupId);
          if (match) {
            setValue?.("customerGroupId", Number(match.value));
          }
        } else {
          // Fallback to first available option
          setValue?.("customerGroupId", Number(transformedOptions[0].value));
        }
      }
    } else if (CustomerGroup?.isError) {
      const msg = (CustomerGroup.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [
    CustomerGroup?.isSuccess,
    CustomerGroup?.isError,
    CustomerGroup?.data,
    selectedGroup,
    selectedType,
    selectedCategory,
    selectedSubCategory,
    setValue,
  ]);

  const getDisabledCustomerGroups = (groups: any[]) => {
    // let filteredGroups = undefined;

    // Condition 1: Doctor Supply - Only allow group 1
    if (selectedGroup && userDetails.userRole == "Customer") {
      return groups
        .filter((g: any) => ![selectedGroup.toString()].includes(String(g.value)))
        .map((g: any) => g.value);
    }
    if (hasMrGroupPermission) {
      if (
        selectedType == 1 ||
        selectedType == 3 ||
        (selectedCategory == 4 && (selectedSubCategory == 1 || selectedSubCategory == 2))
      ) {
        return groups.filter((g: any) => String(g.value) !== "1").map((g: any) => g.value);
      }
      // Condition 2: VQ - Only allow groups 2 and 3
      else if (selectedCategory == 4 && selectedSubCategory == 3) {
        return groups
          .filter((g: any) => !["2", "3"].includes(String(g.value)))
          .map((g: any) => g.value);
      }
      // Condition 3: GOVT - Only allow group 4
      else if (selectedType == 2 && selectedCategory == 5) {
        return groups.filter((g: any) => String(g.value) !== "4").map((g: any) => g.value);
      }
    } else if (hasInstraGroupPermission) {
      if (selectedType == 3) {
        return groups.filter((g: any) => String(g.value) !== "1").map((g: any) => g.value);
      } else if (selectedType == 1) {
        return groups
          .filter((g: any) => !["2", "3", "4"].includes(String(g.value)))
          .map((g: any) => g.value);
      }
      // Condition 2: VQ - Only allow groups 2 and 3
      else if (
        (selectedCategory == 4 && selectedSubCategory == 3) ||
        (selectedCategory == 4 && (selectedSubCategory == 1 || selectedSubCategory == 2))
      ) {
        return groups
          .filter((g: any) => !["2", "3"].includes(String(g.value)))
          .map((g: any) => g.value);
      }
      // Condition 3: GOVT - Only allow group 4
      else if (selectedType == 2 && selectedCategory == 5) {
        return groups.filter((g: any) => String(g.value) !== "4").map((g: any) => g.value);
      }
    }
    // --- PERMISSION CHECKS (use objects, not values!) ---
    else if (hasDistributionTeamGroupPermission) {
      if (selectedType == 3) {
        return groups.filter((g: any) => String(g.value) !== "1").map((g: any) => g.value);
      } else if (selectedType == 1) {
        return groups
          .filter((g: any) => !["1", "2", "3", "4"].includes(String(g.value)))
          .map((g: any) => g.value);
      } else if (selectedCategory == 4 && (selectedSubCategory == 1 || selectedSubCategory == 2)) {
        return groups
          .filter((g: any) => !["1", "2", "3"].includes(String(g.value)))
          .map((g: any) => g.value);
      }
      // Condition 2: VQ - Only allow groups 2 and 3
      else if (selectedCategory == 4 && selectedSubCategory == 3) {
        return groups
          .filter((g: any) => !["2", "3"].includes(String(g.value)))
          .map((g: any) => g.value);
      }
      // Condition 3: GOVT - Only allow group 4
      else if (selectedType == 2 && selectedCategory == 5) {
        return groups.filter((g: any) => String(g.value) !== "4").map((g: any) => g.value);
      }
    }
    return undefined;
  };

  if (selectedType == 2 && selectedCategory == 5) {
    type = 4;
  } else if (selectedType == 1) {
    type = 1;
  } else if (selectedType == 2) {
    type = 2;
  } else if (selectedType == 3) {
    type = 3;
  }

  let content = null;

  useEffect(() => {
    if (selectedCategory == 4 && selectedSubCategory == 3) {
      setSingleSelect(false);
    } else if (selectedCategory == 4 || selectedType == 1 || selectedType == 3) {
      setSingleSelect(true);
    } else {
      setSingleSelect(false);
    }
  }, [selectedCategory, selectedSubCategory, selectedType]);

  const [addCustomerTriggerSource, setAddCustomerTriggerSource] = useState<string | null>(null);

  const handleOpenCustomer = (id: any, isStaging: any, type: any, customerName?: any) => {
    setCustomerOpen({ id, isStaging, type, customerName });
    if (type == "upload") {
      setAddCustomerModalOpen(true);
      setEditModel(id == "" ? false : true);
    } else if (type == "details") {
      setCustomerDetailsOpen(true);
    }
  };

  const customerDetailsAPI = useGetCustomerDetailsQuery(
    customerOpen?.id
      ? { id: Number(customerOpen?.id), isStaging: customerOpen?.isStaging }
      : skipToken
  );

  const statusStyles: Record<string, string> = {
    ACTIVE: "bg-active/10 text-active",
    ONBOARDED: "bg-active/10 text-active",
    PENDING: "bg-warningLight/10 text-warningLight",
    LOCKED: "bg-danger/10 text-danger",
    DRAFT: "bg-draftbg/8 text-draftbg",
    MODIFIED: "bg-[#5995C7]/10 text-[#5995C7]",
    "NOT-ONBOARDED": "bg-warningLight/10 text-selectedBorder",
  };

  useEffect(() => {
    if (customerDetailsAPI.status == "fulfilled") {
      setCustomerDetails(customerDetailsAPI?.data?.data);
    }
  }, [customerDetailsAPI]);
  switch (type) {
    case 1:
      content = (
        <div className="ml-3">
          <div
            className={`grid ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-6`}
          >
            <div className="flex flex-col gap-2">
              <AppRadioGroup
                value={entityType}
                // onChange={setEntityType}
                onChange={handleEntityTypeChange}
                options={[
                  { label: "Hospital", value: "hospital" },
                  { label: "Doctor/ Clinic", value: "doctor" },
                ]}
                disabled={
                  entityType != "hospital"
                    ? doctorIds && doctorIds?.length > 0
                      ? true
                      : false
                    : hospitalIds && hospitalIds?.length > 0
                      ? true
                      : false
                }
              />
              {entityType === "hospital" ? (
                <div
                  className={
                    doctorIds?.length && doctorIds?.every((x) => x.isProcessed) && !editOnboarding
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                >
                  <Controller
                    name="mapping.hospitalIds"
                    control={control}
                    render={({ field }) => (
                      <EntitySelect
                        type="Hospital"
                        control={control}
                        setModalOpen={setHospitalModalOpen}
                        setAddModalOpen={setAddCustomerModalOpen}
                        setAddCustomerModalType={setAddCustomerModalType}
                        singleSelect={singleSelect}
                        setValue={setValue}
                        setRemovedPharmacyId={setRemovedPharmacyId}
                        setSelectedHospitalId={setSelectedHospitalId}
                        setRemovedHospId={setRemovedHospId}
                        onChange={field.onChange}
                        setCustomerOpen={(id, isStaging, type, customerName) =>
                          handleOpenCustomer(id, isStaging, type, customerName)
                        }
                        disabled={disabled}
                        setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                        setCustomerMapping={setCustomerMapping}
                      />
                    )}
                  />
                </div>
              ) : (
                <div
                  className={
                    hospitalIds?.length &&
                    hospitalIds?.every((x) => x.isProcessed) &&
                    !editOnboarding
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                >
                  <EntitySelect
                    type="Doctor"
                    control={control}
                    setAddModalOpen={setAddCustomerModalOpen}
                    setModalOpen={setDoctorModalOpen}
                    setAddCustomerModalType={setAddCustomerModalType}
                    setValue={setValue}
                    setRemovedPharmacyId={setRemovedPharmacyId}
                    setSelectedHospitalId={setSelectedHospitalId}
                    setRemovedHospId={setRemovedHospId}
                    disabled={disabled}
                    setCustomerOpen={(id, isStaging, type, customerName) =>
                      handleOpenCustomer(id, isStaging, type, customerName)
                    }
                    setCustomerMapping={setCustomerMapping}
                  />
                </div>
              )}
            </div>
            <div
              className={`flex flex-col gap-2 ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "col-span-2" : "col-span-1"}`}
            >
              <label
                className={`text-md font-semibold ${disabled ? "text-muted-foreground" : "text-foreground"}`}
              >
                Customer Group
              </label>
              <AppRadioGroup
                name="customerGroupId"
                control={control}
                size="md"
                options={customerGroups}
                disabledOptions={getDisabledCustomerGroups(customerGroups)}
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      );
      break;
    case 2:
      content = (
        <div className="ml-3">
          {(selectedSubCategory == 1 || selectedSubCategory == 2) && (
            <div className="mb-6">
              <h4 className="text-[16px] font-semibold mb-2">
                Select Category <span className="text-muted-foreground">(Optional)</span>
              </h4>
            </div>
          )}

          {selectedSubCategory == 3 && (
            <div className="mb-6">
              <h4 className="text-[16px] font-semibold mb-2">Select Category</h4>
            </div>
          )}
          <div
            className={`grid ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-6`}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 ml-2">
                {selectedCategory == 4 && selectedSubCategory == 3 ? (
                  <label className="flex items-center gap-1 ml-1 text-sm text-foreground font-semibold">
                    Link Child hospital <span className="text-destructive">*</span>
                    <Info className="w-3 h-3 text-disabledDark" />
                  </label>
                ) : selectedCategory == 4 ? (
                  <div className="flex items-center gap-1 ml-1 text-sm text-foreground font-semibold">
                    <AppCheckbox
                      label="Group Corporate hospital"
                      control={control}
                      name="mapping.groupCorporateHospital"
                      disabled={disabled}
                    />
                    <Info className="w-3 h-3 text-disabledDark" />
                  </div>
                ) : (
                  <label className="flex items-center gap-1 ml-1 text-sm text-foreground font-semibold">
                    Link Hospital
                    <Info className="w-3 h-3 text-disabledDark" />
                  </label>
                )}
              </div>
              {Number(selectedSubCategory) === 3 && (
                <>
                  <Controller
                    name="mapping.hospitalIds"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <EntitySelect
                          type="Hospital"
                          control={control}
                          setModalOpen={setHospitalModalOpen}
                          setAddModalOpen={setAddCustomerModalOpen}
                          setAddCustomerModalType={setAddCustomerModalType}
                          onChange={field.onChange}
                          setValue={setValue}
                          setLinkedPharmacyModal={setLinkedPharmacyModal}
                          setSelectedHospitalIndex={setSelectedHospitalIndex}
                          setRemovedPharmacyId={setRemovedPharmacyId}
                          setSelectedHospitalId={setSelectedHospitalId}
                          setRemovedHospId={setRemovedHospId}
                          disabled={disabled}
                          setCustomerOpen={(id, isStaging, type, customerName) =>
                            handleOpenCustomer(id, isStaging, type, customerName)
                          }
                          setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                          setCustomerMapping={setCustomerMapping}
                        />
                        {fieldState.error?.message && (
                          <p className="text-sm text-destructive">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </>
              )}

              {!(Number(selectedSubCategory) === 3) && (
                <>
                  <Controller
                    name="mapping.groupHospitalIds"
                    control={control}
                    render={({ field }) => (
                      <EntitySelect
                        type="GroupHospital"
                        control={control}
                        setModalOpen={setGroupHospitalModalOpen}
                        setAddModalOpen={setAddCustomerModalOpen}
                        setLinkedPharmacyModal={setLinkedPharmacyModal}
                        setAddCustomerModalType={setAddCustomerModalType}
                        singleSelect={singleSelect}
                        setSelectedHospitalIndex={setSelectedHospitalIndex}
                        setValue={setValue}
                        groupHospitals={(field.value || []).map((h: any) => ({
                          customerId: h.customerId ?? "",
                          hospitalName: h.hospitalName,
                          pharmacies: h.pharmacies ?? [],
                        }))}
                        onChange={field.onChange}
                        setRemovedPharmacyId={setRemovedPharmacyId}
                        setSelectedHospitalId={setSelectedHospitalId}
                        setRemovedHospId={setRemovedHospId}
                        disabled={disabled}
                        setCustomerMapping={setCustomerMapping}
                        setCustomerOpen={(id, isStaging, type, customerName) =>
                          handleOpenCustomer(id, isStaging, type, customerName)
                        }
                      />
                    )}
                  />
                </>
              )}
            </div>
            {/* {!(selectedCategory == 4 && selectedSubCategory == 3) && ( */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-1 ml-1 text-sm text-foreground font-semibold">
                <AppCheckbox
                  label="Pharmacy"
                  control={control}
                  name="mapping.hasPharmacy"
                  disabled={disabled}
                />
                <Info className="w-3 h-3 text-disabledDark" />
              </div>

              <EntitySelect
                type="Pharmacy"
                control={control}
                setAddModalOpen={setAddCustomerModalOpen}
                setModalOpen={setPharmacyModalOpen}
                selectedType={selectedType}
                selectedCategory={selectedCategory}
                setAddCustomerModalType={setAddCustomerModalType}
                setValue={setValue}
                setRemovedPharmacyId={setRemovedPharmacyId}
                setSelectedHospitalId={setSelectedHospitalId}
                setRemovedHospId={setRemovedHospId}
                setCustomerMapping={setCustomerMapping}
                setCustomerOpen={(id, isStaging, type, customerName) =>
                  handleOpenCustomer(id, isStaging, type, customerName)
                }
                disabled={disabled}
                setAddCustomerTriggerSource={setAddCustomerTriggerSource}
              />
            </div>
            {/* )} */}
            <div
              className={`flex flex-col gap-2 ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "col-span-2" : ""}`}
            >
              <label
                className={`text-md font-semibold ${disabled ? "text-muted-foreground" : "text-foreground"}`}
              >
                Customer Group
              </label>
              <AppRadioGroup
                name="customerGroupId"
                size="md"
                control={control}
                options={customerGroups}
                disabledOptions={getDisabledCustomerGroups(customerGroups)}
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      );
      break;
    case 3:
      content = (
        <div className="ml-3">
          {/* <div className="mb-6">
            <AppSwitch
              label="Mark as buying entity"
              control={control}
              name="mapping.markAsBuyingEntity"
              // value={form.markAsBuyingEntity}
              // setValue={(val) => onChange("markAsBuyingEntity", val)}
            />
          </div> */}
          <div
            className={`grid ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-6`}
          >
            <div className="flex flex-col gap-3">
              <AppRadioGroup
                value={entityType}
                // onChange={setEntityType}
                onChange={handleEntityTypeChange}
                options={[
                  { label: "Hospital", value: "hospital" },
                  { label: "Pharmacy", value: "Pharmacy" },
                ]}
                disabled={
                  entityType != "hospital"
                    ? phamracyIds && phamracyIds?.length > 0
                      ? true
                      : false
                    : hospitalIds && hospitalIds?.length > 0
                      ? true
                      : false
                }
              />
              {entityType === "hospital" ? (
                <div
                  className={
                    phamracyIds?.length && !editOnboarding ? "pointer-events-none opacity-50" : ""
                  }
                >
                  <Controller
                    name="mapping.hospitalIds"
                    control={control}
                    render={({ field }) => (
                      <EntitySelect
                        type="Hospital"
                        control={control}
                        setModalOpen={setHospitalModalOpen}
                        setAddModalOpen={setAddCustomerModalOpen}
                        setAddCustomerModalType={setAddCustomerModalType}
                        singleSelect={singleSelect}
                        setRemovedPharmacyId={setRemovedPharmacyId}
                        setSelectedHospitalId={setSelectedHospitalId}
                        setRemovedHospId={setRemovedHospId}
                        setValue={setValue}
                        onChange={field.onChange}
                        disabled={disabled}
                        setCustomerMapping={setCustomerMapping}
                        setCustomerOpen={(id, isStaging, type, customerName) =>
                          handleOpenCustomer(id, isStaging, type, customerName)
                        }
                        setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                      />
                    )}
                  />
                </div>
              ) : (
                <div
                  className={
                    hospitalIds?.length && !editOnboarding ? "pointer-events-none opacity-50" : ""
                  }
                >
                  <EntitySelect
                    type="Pharmacy"
                    control={control}
                    setAddModalOpen={setAddCustomerModalOpen}
                    setModalOpen={setPharmacyModalOpen}
                    setAddCustomerModalType={setAddCustomerModalType}
                    selectedType={selectedType}
                    setValue={setValue}
                    setRemovedPharmacyId={setRemovedPharmacyId}
                    setSelectedHospitalId={setSelectedHospitalId}
                    setRemovedHospId={setRemovedHospId}
                    disabled={disabled}
                    setCustomerMapping={setCustomerMapping}
                    setCustomerOpen={(id, isStaging, type, customerName) =>
                      handleOpenCustomer(id, isStaging, type, customerName)
                    }
                    setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                  />
                </div>
              )}
            </div>
            <div
              className={`flex flex-col gap-2 ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "col-span-2" : ""}`}
            >
              <label
                className={`text-md font-semibold ${disabled ? "text-muted-foreground" : "text-foreground"}`}
              >
                Customer Group
              </label>
              <AppRadioGroup
                name="customerGroupId"
                size="md"
                control={control}
                options={customerGroups}
                disabledOptions={getDisabledCustomerGroups(customerGroups)}
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      );
      break;
    case 4: //Gov Hospital
      content = (
        <div className="ml-3">
          <div
            className={`grid ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-6`}
          >
            <div className="flex flex-col gap-3">
              <label className="flex items-center text-md text-foreground">
                Link Hospital
                {/* <span className="text-danger">*</span> */}
                <Info className="w-3 h-3 ml-1 text-disabledDark  " />
              </label>
              <Controller
                name="mapping.hospitalIds"
                control={control}
                render={({ field }) => (
                  <EntitySelect
                    type="Hospital"
                    control={control}
                    setModalOpen={setHospitalModalOpen}
                    setAddModalOpen={setAddCustomerModalOpen}
                    setAddCustomerModalType={setAddCustomerModalType}
                    onChange={field.onChange}
                    setValue={setValue}
                    setLinkedPharmacyModal={setLinkedPharmacyModal}
                    setSelectedHospitalIndex={setSelectedHospitalIndex}
                    setRemovedPharmacyId={setRemovedPharmacyId}
                    setSelectedHospitalId={setSelectedHospitalId}
                    setRemovedHospId={setRemovedHospId}
                    disabled={disabled}
                    setCustomerMapping={setCustomerMapping}
                    setCustomerOpen={(id, isStaging, type, customerName) =>
                      handleOpenCustomer(id, isStaging, type, customerName)
                    }
                    setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                  />
                )}
              />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 ml-2 mb-1">
                <AppCheckbox
                  label="Pharmacy"
                  control={control}
                  name="mapping.hasPharmacy"
                  disabled={disabled}
                />
              </div>

              <EntitySelect
                type="Pharmacy"
                control={control}
                setAddModalOpen={setAddCustomerModalOpen}
                setModalOpen={setPharmacyModalOpen}
                selectedType={selectedType}
                selectedCategory={selectedCategory}
                setAddCustomerModalType={setAddCustomerModalType}
                setValue={setValue}
                setRemovedPharmacyId={setRemovedPharmacyId}
                setSelectedHospitalId={setSelectedHospitalId}
                setRemovedHospId={setRemovedHospId}
                disabled={disabled}
                setCustomerMapping={setCustomerMapping}
                setCustomerOpen={(id, isStaging, type, customerName) =>
                  handleOpenCustomer(id, isStaging, type, customerName)
                }
                setAddCustomerTriggerSource={setAddCustomerTriggerSource}
              />
            </div>
            <div
              className={`flex flex-col gap-2 ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "col-span-2" : ""}`}
            >
              <label
                className={`text-md font-semibold ${disabled ? "text-muted-foreground" : "text-foreground"}`}
              >
                Customer Group
              </label>
              <AppRadioGroup
                name="customerGroupId"
                size="md"
                control={control}
                options={customerGroups}
                disabledOptions={getDisabledCustomerGroups(customerGroups)}
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      );
      break;
  }

  return (
    <>
      {content}
      {groupHospitalModalOpen && (
        <Controller
          name={"mapping.groupHospitalIds"}
          control={control}
          render={({ field }) => (
            <SideBarModel
              isVisible={groupHospitalModalOpen}
              onClose={() => setGroupHospitalModalOpen(false)}
              header="Select Hospital"
              customWith="w-[30%]"
              content={
                <HospitalSelectionModal
                  singleSelect={singleSelect}
                  value={field.value || []}
                  onConfirm={(val) => {
                    field.onChange(val);
                    if (val.length != 0) {
                      setGroupHospitalModalOpen(false);
                    }
                  }}
                  setHospitalModalOpen={setHospitalModalOpen}
                  setGroupHospitalModalOpen={setGroupHospitalModalOpen}
                  control={control}
                  groupHospitalModal={true}
                  selectedCityProp={selectedCity}
                  selectedStateProp={selectedState}
                  statusStyles={statusStyles}
                />
              }
              footer={null}
            />
          )}
        />
      )}
      {linkedPharmacyModal && (
        <div onClick={() => setAddCustomerTriggerSource("HOSPITAL_LINKED_PHARMACY")}>
          <Controller
            // name="mapping.groupHospitalIds"
            name="mapping.hospitalIds"
            control={control}
            render={({ field }) => {
              return (
                <SideBarModel
                  isVisible={linkedPharmacyModal}
                  onClose={() => setLinkedPharmacyModal(false)}
                  header="Select Pharmacy"
                  customWith="w-[30%]"
                  content={
                    <PharmacySelectionModal
                      initialValue={
                        field.value?.[selectedHospitalIndex!]?.pharmacies?.map((p: any) => ({
                          pharmacyId: p.pharmacyId,
                          pharmacyName: p.pharmacyName ?? "", // fallback
                          isNew: p?.isNew,
                          isProcessed: p?.isProcessed,
                          isUploadedDocument: p?.isUploadedDocument,
                        })) || []
                      }
                      setPharmacyModalOpen={setLinkedPharmacyModal}
                      selectedType={selectedType}
                      mode="hospital"
                      selectedHospitalIndex={selectedHospitalIndex!}
                      groupHospitals={field.value?.map((h: any) => ({
                        hospitalId: h.hospitalId,
                        hospitalName: h.hospitalName ?? "", // fallback
                        isNew: h?.isNew,
                        isProcessed: h?.isProcessed,
                        isUploadedDocument: h?.isUploadedDocument,
                        pharmacies:
                          h.pharmacies?.map((p: any) => ({
                            pharmacyId: p.pharmacyId,
                            pharmacyName: p.pharmacyName ?? "",
                            isNew: p.isNew,
                            isProcessed: p?.isProcessed,
                            isUploadedDocument: p?.isUploadedDocument,
                          })) ?? [],
                      }))}
                      onUpdateHospitals={(updatedHospitals) => field.onChange(updatedHospitals)}
                      onConfirm={() => setLinkedPharmacyModal(false)}
                      control={control}
                      setAddCustomerModalType={setAddCustomerModalType}
                      setAddCustomerModalOpen={setAddCustomerModalOpen}
                      selectedCityProp={selectedCity}
                      selectedStateProp={selectedState}
                      selectedPharmacies={selectedPharmacies}
                      setSelectedPharmacies={setSelectedPharmacies}
                      selectedHospitalId={selectedHospitalId}
                      setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                      addNewPharmacyTriggerSource={"STANDALONE_PHARMACY"}
                      statusStyles={statusStyles}
                    />
                  }
                  footer={null}
                />
              );
            }}
          />
        </div>
      )}

      {hospitalModalOpen && (
        <Controller
          name={"mapping.hospitalIds"}
          control={control}
          render={({ field }) => (
            <SideBarModel
              isVisible={hospitalModalOpen}
              onClose={() => setHospitalModalOpen(false)}
              header="Select Hospital"
              customWith="w-[30%]"
              content={
                <HospitalSelectionModal
                  singleSelect={singleSelect}
                  value={field.value || []} // initial value from form
                  onConfirm={(val) => {
                    field.onChange(val);
                    if (val.length != 0) {
                      setHospitalModalOpen(false);
                    }
                  }}
                  setHospitalModalOpen={setHospitalModalOpen}
                  control={control}
                  selectedCityProp={selectedCity}
                  selectedStateProp={selectedState}
                  statusStyles={statusStyles}
                />
              }
              footer={null} // handled inside DoctorsSelectionModal
            />
          )}
        />
      )}

      {pharmacyModalOpen && (
        <Controller
          name={"mapping.pharmacyIds"}
          control={control}
          render={({ field }) => (
            <SideBarModel
              isVisible={pharmacyModalOpen}
              onClose={() => setPharmacyModalOpen(false)}
              header="Select Pharmacy"
              customWith="w-[30%]"
              content={
                <PharmacySelectionModal
                  initialValue={field.value || []}
                  onConfirm={(val) => {
                    field.onChange(val); // updates the correct field dynamically
                  }}
                  setPharmacyModalOpen={setPharmacyModalOpen}
                  selectedType={selectedType}
                  setAddCustomerModalType={setAddCustomerModalType}
                  setAddCustomerModalOpen={setAddCustomerModalOpen}
                  control={control}
                  selectedCityProp={selectedCity}
                  selectedStateProp={selectedState}
                  selectedPharmacies={selectedPharmacies}
                  setSelectedPharmacies={setSelectedPharmacies}
                  selectedHospitalIndex={-2}
                  selectedHospitalId={selectedHospitalId}
                  setAddCustomerTriggerSource={setAddCustomerTriggerSource}
                  addNewPharmacyTriggerSource={"STANDALONE_PHARMACY"}
                  statusStyles={statusStyles}
                />
              }
              footer={null} // handled inside DoctorsSelectionModal
            />
          )}
        />
      )}

      {doctorModalOpen && (
        <Controller
          name="mapping.doctorIds"
          control={control}
          render={({ field }) => (
            <SideBarModel
              isVisible={doctorModalOpen}
              onClose={() => setDoctorModalOpen(false)}
              header="Select Doctor/Clinic"
              customWith="w-[30%]"
              content={
                <DoctorsSelectionModal
                  initialValue={field.value || []}
                  onConfirm={(val) => field.onChange(val)} // update only when confirmed
                  setDoctorModalOpen={setDoctorModalOpen}
                  selectedCityProp={selectedCity}
                  selectedStateProp={selectedState}
                  control={control}
                  statusStyles={statusStyles}
                />
              }
              footer={null} // handled inside DoctorsSelectionModal
            />
          )}
        />
      )}
      {addCustomerModalOpen && (
        <AddCustomerModal
          key={addCustomerModalType}
          control={control}
          setValue={setValue}
          isSideBarOpen={addCustomerModalOpen}
          setIsSideBarOpen={(value) => {
            if (!value) {
              dispatch(reUpdateParantData());
              dispatch(setMappingDraftId(null));
              setCustomerOpen({});
              setCustomerMapping({});
            }
            setAddCustomerModalOpen(value);
          }}
          customerType={addCustomerModalType}
          customerStgId={Number(customerOpen?.id ?? 0)}
          setCustomerOpen={setCustomerOpen}
          validForMapping={validMapping}
          editOnboarding={editOnboarding}
          editStationCode={editStationCode}
          editStationName={editStationName}
          isStaging={customerOpen?.isStaging}
          selectedHospitalIndex={selectedHospitalIndex!}
          triggerSource={addCustomerTriggerSource}
          isEdit={editModel}
          mappingName={customerMapping?.name}
        />
      )}
      {customerDetailsOpen && (
        <OpenCustomerLinkage
          customerId={customerOpen?.id}
          isStaging={customerOpen?.isStaging}
          _onclose={() => {
            setCustomerOpen({});
            setCustomerMapping({});
            setCustomerDetailsOpen(false);
          }}
        />
      )}

      <PopupModal
        isOpen={removeDraftMappingModel?.show}
        onClose={() => {
          dispatch(setRemoveDraftMappingModel({ show: false, ids: [], name: "" }));
        }}
        title={""}
        description={""}
        // showCloseButton={true}
        Icon={<Assets.WarningModal height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4 px-7">
          <p className="text-2xl font-bold">
            {removeDraftMappingModel?.name == "groupHospitalIds"
              ? "Are you sure you want to Remove this mapping?"
              : "Are you sure you want to delete this record? This action is permanent."}
          </p>
          <div className="flex flex-row gap-3 text-sm justify-center mt-4">
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[140px]"
              onClick={() => {
                if (removeDraftMappingModel?.name == "groupHospitalIds") {
                  setValue?.("mapping.groupHospitalIds", []);
                  dispatch(setRemoveDraftMappingModel({ show: false, ids: [], name: "" }));
                } else if (removeDraftMappingModel?.ids?.length) {
                  removeMappingCustomer({
                    ids: removeDraftMappingModel.ids,
                  });
                }
              }}
            >
              {" "}
              {removeMappingCustomerResponse?.isLoading ? <Spinner /> : "Yes"}
            </Button>

            <Button
              variant="submit"
              className="gap-2 font-bold w-[140px] text-white bg-[#909090] hover:bg-[#707070]"
              onClick={() => {
                if (removeDraftMappingModel?.name == "groupHospitalIds") {
                  setValue?.("mapping.groupCorporateHospital", true);
                }
                dispatch(setRemoveDraftMappingModel({ show: false, ids: [], name: "" }));
              }}
            >
              No
            </Button>
          </div>
        </div>
      </PopupModal>
    </>
  );
};
