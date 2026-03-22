import {
  useGetExistingCustomerDraftMutation,
  useGetPreferedDistributorsQuery,
  useLazyGetCustomerDetailsQuery,
  useLazyOpenDivisionsListQuery,
  useLinkCustomerDivisionsMutation,
  useLinkDistributorDivisionMutation,
  useValidateCustomerFormMutation,
} from "@app/lib/services/api";
import {
  useAuditLogMutation,
  useGetDraftQuery,
  useReassignMutation,
  useSaveDraftMutation,
  useWorkflowActionsMutation,
} from "@app/lib/services/api/approval";
import { useEffect, useState } from "react";
import { Checkbox } from "@app/components/ui/checkbox";
import {
  CustomerDetailsSchemaType,
  stepInstanceSchema,
} from "@app/lib/services/api/userManagement/apiTypes";
import { PERMISSIONS, useHasPermission } from "@app/lib/middleware";
import {
  applyMappingAction,
  applyMappingApproval,
  findAndUpdateMapping,
  findMappingById,
  formatRegisterData,
  mappingFormat,
  mergeCustomerObjects,
  mergeMapping,
  deepMappingWithDraft,
  removeKeyFromMapping,
  transformCustomerData,
  mergeWithDelete,
} from "../formatData";
import Toaster from "@app/components/common/Toaster";
import { CustomerActions, STATUS, WORKFLOWSTATUS } from "@app/lib/ENUM";
import TabsContent from "./tabsContent";
import { ErrorMessage } from "@app/components/common/errorMessage";
import { useUpdateCustomerGroupMutation } from "@app/lib/services/api/customer/api";
import { CustomerSchema } from "../(services)/type";
import { FormShimmer, PopupModal, SideBarModel, Spinner } from "@app/components";
import { Assets } from "@app/components/assets";
import { Label } from "@radix-ui/react-label";
import { Button } from "@app/components/ui/button";
import { registrationPayload } from "@app/app/onBoarding/formHandles";
import { useRouter } from "next/navigation";
import { StatusPopupModal } from "@app/components/common/statusModal";
import { Loader } from "lucide-react";
import { motion } from "motion/react";
import LogProgressionPopup from "@app/components/common/LogProgressionPopup";


interface CustomerLinkageProps {
  customerId: string;
  isStaging: boolean;
  handleChangeProps?: number;
  openReject?: boolean;
  openLabel?: string;
  _refrechData?: () => void;
  _onclose?: () => void;
  _updateParant?: (data: any, close: boolean) => void;
  openChildCustomer?: (data: any) => void;
  isApproved: any;
  updateParant?: any;
  childTab?: any;
  isChild: boolean;
  active: boolean;
}

const CustomerLinkage = ({
  customerId,
  isStaging,
  handleChangeProps,
  openReject = false,
  openLabel = "Divisions",
  _refrechData,
  _onclose,
  _updateParant,
  openChildCustomer,
  updateParant,
  isApproved,
  childTab,
  isChild,
  active,
}: CustomerLinkageProps) => {
  const [mappedDraftData, setMappedDraftData] = useState<any>({});
  const [draftParams, setDraftParams] = useState<any>(null);
  const [isApprovalsSection, setIsApprovalsSection] = useState(false);
  const [draftres, setDraftRes] = useState<any>({});
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [handleChange, setHandleChange] = useState(0);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isSendBackModalOpen, setIsSendBackModalOpen] = useState(false);
  const [sidebarCustomerDetails, setSidebarCustomerDetails] = useState<CustomerDetailsSchemaType>();
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState<number | undefined>();
  const [label, setLabel] = useState("Divisions");
  const [fetchDistributor, setFetchDistributor] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [selectedAction, setSelectedAction] = useState("");

  const [isDocVerified, setIsDocVerified] = useState(false);

  const [saveDraftreq, saveDraftRes] = useSaveDraftMutation();
  const [getOpenDivisionsList, openDivisionsApiRes] = useLazyOpenDivisionsListQuery();
  const [linkDivistionreq, linkDivistionres] = useLinkCustomerDivisionsMutation({});
  const [linkDistributorreq, linkDistributorres] = useLinkDistributorDivisionMutation({});
  const getDistributorDivision = useGetPreferedDistributorsQuery(fetchDistributor, {
    skip: !fetchDistributor,
  });

  const [getCustomerDetails, customerDetailsApiRes] = useLazyGetCustomerDetailsQuery();
  const { data: draftData, isLoading: isDraftLoading } = useGetDraftQuery(draftParams, {
    skip: !draftParams,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const [customerGroupUpdateReq, customerGroupUpdateRes] = useUpdateCustomerGroupMutation();
  const [workFlowActionApi, workFlowActionRes] = useWorkflowActionsMutation({});
  const [reassignAPI, reassignRes] = useReassignMutation();
  const [validateCustomerForm, validateCustomerFormResponce] = useValidateCustomerFormMutation();
  const [validationError, setValidationError] = useState(false);
  const router = useRouter();
  const [getExistingCustomerDraft, existingDraftResponse] = useGetExistingCustomerDraftMutation();
  const [isAuditTableopen, setIsAuditTableopen] = useState(false)

  const hasBlockUnblockPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_BLOCK_UNBLOCK
  );

  useEffect(() => {
    if (customerGroupUpdateRes?.isSuccess) {
      setTimeout(() => {
        const msg = customerGroupUpdateRes?.data?.message;
        Toaster({
          type: "success",
          title: "",
          description:
            msg == "Success"
              ? "Customer Group updated successfully"
              : msg || "Data updated successfully",
          duration: 10000,
        });
        _onclose?.();
        _refrechData?.();
        _updateParant?.({ reFetch: true }, true);
      }, 1000);
    } else if (customerGroupUpdateRes?.isError) {
      const msg = (customerGroupUpdateRes?.error as any)?.data?.message || "Failed to Update data";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerGroupUpdateRes]);

  useEffect(() => {
    if (linkDistributorres?.status == "fulfilled") {
      Toaster({
        type: "success",
        title: "",
        description: "Distributors Updated Successfully",
        duration: 10000,
      });
    }
  }, [linkDistributorres]);

  useEffect(() => {
    if (linkDivistionres?.status == "fulfilled") {
      Toaster({
        type: "success",
        title: "",
        description: "Divisions Updated Successfully",
        duration: 10000,
      });
    }
  }, [linkDivistionres]);

  useEffect(() => {
    if (getDistributorDivision.status == "fulfilled") {
      const distributor = getDistributorDivision.data?.data?.customer?.distributorDetails;
      if (distributor) {
        const companyCode = {};
        const list = distributor?.map((e) => {
          return {
            id: e.id,
            name: e.name,
            code: e.code,
            cityId: e.name,
            cityName: e.name,
            organizationCode: !e?.organizationCode
              ? "Both"
              : e?.organizationCode == "BOTH"
                ? "Both"
                : e?.organizationCode,
            margin: e.customerDistributorDivisionMargin,
            divisions: e.divisionDetails?.map((d: any) => {
              return {
                divisionName: d.divisionName,
                divisionId: d.id,
                divisionCode: d.divisionCode,
                isActive: d.isActive,
                isChecked: d.isActive,
                organizationCode: d?.organizationCode,
              };
            }),
            supplyMode: e.supplyModeId,
            isActive: true,
          };
        });
        setMappedDraftData((prev: any) => {
          const dataChanges = { ...prev, distributors: list };
          return dataChanges;
        });
      }
    }
  }, [getDistributorDivision]);

  useEffect(() => {
    if (openDivisionsApiRes.status !== "fulfilled") return;

    setMappedDraftData((prev: any) => {
      const apiDivisions = openDivisionsApiRes.data?.data || [];
      const prevDivisions = prev.divisions || [];

      // normalize divisionId to string
      const existingIds = new Set(apiDivisions.map((d: any) => String(d.divisionId)));

      const newDivisions = apiDivisions?.map((item: any) => ({
        ...item,
        divisionId: String(item.divisionId), // normalize here too
        isOpen: true,
      }));

      if (newDivisions.length === 0) return prev;
      return {
        ...prev,
        divisions: [
          ...prevDivisions.filter((item: any) => !existingIds.has(String(item.divisionId))),
          ...newDivisions,
        ],
      };
    });
  }, [openDivisionsApiRes.status]);

  useEffect(() => {
    if (saveDraftRes?.data?.data?.message)
      Toaster({
        type: "success",
        title: "",
        description: saveDraftRes?.data?.data?.message,
        duration: 10000,
      });
    // if (sidebarCustomerDetails?.instance?.stepInstances?.length) {
    //   const step = sidebarCustomerDetails?.instance.stepInstances[0];
    //   setDraftParams({
    //     id: sidebarCustomerDetails?.instance?.workflowInstance.id,
    //     userId: step.assignedUserId,
    //     _force: Date.now(),
    //   });
    // }
  }, [saveDraftRes]);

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

  const transformData_res = (apiData: any) => {
    const tsCustomerId = apiData.customerId;

    const tsStgCustomerId = apiData.stgCustomerId;
    const transformedData: any = {
      typeId: apiData.typeId ?? null,
      categoryId: apiData.categoryId ?? 0,
      subCategoryId: apiData.subCategoryId ?? 0,
      isBuyer: apiData.isBuyer ?? true,
      customerGroupId: apiData?.customerGroupId ?? null,
      createdBy: apiData?.createdBy ?? null,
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
        licence:
          apiData.licenceDetails?.licence?.map((lic: any) => ({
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
          })) ?? [],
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
          (p) => p.id,
          (p: any) => ({
            pharmacyId: p.id,
            pharmacyName: p.customerName,
            isNew: p?.isNew,
            customerName: p?.customerName,
            cityName: p?.cityName,
            customerCode: p?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(p, "isProcessed")
              ? p.isProcessed
              : true,
            isUploadedDocument: true,
          })
        ),

        groupHospitalIds: mapAndDedupeById(
          apiData.mapping?.groupHospitals,
          (gh) => gh.id,
          (gh: any) => ({
            hospitalId: gh.id,
            hospitalName: gh.customerName,
            isNew: gh?.isNew,
            pharmacies: [],
            customerName: gh?.customerName,
            cityName: gh?.cityName,
            customerCode: gh?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(gh, "isProcessed")
              ? gh.isProcessed
              : true,
            isUploadedDocument: true,
          })
        ),

        doctorIds: mapAndDedupeById(
          apiData.mapping?.doctors,
          (d) => d.id,
          (d: any) => ({
            doctorId: d.id,
            doctorName: d.customerName,
            isNew: d?.isNew,
            customerName: d?.customerName,
            cityName: d?.cityName,
            customerCode: d?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(d, "isProcessed")
              ? d.isProcessed
              : true,
            isUploadedDocument: true,
          })
        ),

        hospitalIds: mapAndDedupeById(
          apiData.mapping?.hospitals,
          (h) => h.id,
          (h: any) => ({
            hospitalId: h.id,
            hospitalName: h.customerName,
            isNew: h?.isNew,
            customerName: h?.customerName,
            cityName: h?.cityName,
            customerCode: h?.customerCode,
            isProcessed: Object.prototype.hasOwnProperty.call(h, "isProcessed")
              ? h.isProcessed
              : true,
            isUploadedDocument: true,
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
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "1") || false,
      isPanUpload:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "7") ||
        false,
      isGstUpload:
        apiData.docType?.some((x: any) => String(x?.docTypeId || x?.doctypeId || "") === "2") ||
        false,
      // -----------------------
      // Field for existing customer -----------------------
      isExisting: apiData.isExisting,
      hideExtraSecurityDetails: apiData.isExisting && !isStaging,
      licenceGstPan: !apiData.isExisting ? true : false,
      formId: apiData?.formId,
    };
    return transformedData;
  };

  const validateAttributeForm = () => {
    const payload: any = transformData_res(sidebarCustomerDetails);
    const data = registrationPayload(payload);
    validateCustomerForm(data);
  };

  useEffect(() => {
    if (validateCustomerFormResponce?.isSuccess && validateCustomerFormResponce?.data?.data) {
      setIsLoading(true);
      setValidationError(false);
      handleApproveAction(CustomerActions.APPROVE);
    } else if (
      validateCustomerFormResponce?.isError &&
      ((validateCustomerFormResponce?.error as any)?.data?.errors || [])?.length > 0
    ) {
      setValidationError(true);
    }
  }, [validateCustomerFormResponce]);

  useEffect(() => {
    if (updateParant && childTab && !active) {
      if (updateParant?.isApproved != null) {
        const find = findMappingById(
          sidebarCustomerDetails?.mapping,
          childTab?.id,
          childTab?.activeTab,
          childTab?.activeGrpHosTab,
          childTab?.parant
        );
        if (find?.isApproved == null) {
          const filteredData = { isApproved: updateParant?.isApproved };
          const mapping: any = findAndUpdateMapping(
            sidebarCustomerDetails?.mapping,
            childTab?.id,
            childTab?.activeTab,
            childTab?.activeGrpHosTab,
            childTab?.parant,
            filteredData
          );
          saveDraft({ ...mappedDraftData, mapping }, "mapping");
          setSidebarCustomerDetails((prev: any) => ({ ...prev, mapping: mapping }));
        }
      }
      if (updateParant?.reFetch) {
        getCustomerDetails({
          id: Number(customerId),
          isStaging: isStaging,
        });
      }
    }
  }, [updateParant, childTab, active]);

  const handleAction = (action: any) => {
    if (action == "continue") {
      if (sidebarCustomerDetails?.instance?.stepInstances) {
        setHandleChange(1);
        setLabel("Customer Hierarchy");
        _updateParant?.({ isApproved: true, status: "pending" }, false);
      } else {
        _updateParant?.({ isApproved: true, status: "pending" }, true);
      }
    } else if (action == "sendback") {
      handleApproveAction(CustomerActions.SENDBACK);
    } else if (action == "approve") {
      validateAttributeForm();
    } else if (action == "reject") {
      handleApproveAction(CustomerActions.REJECT);
    }
  };

  const saveDraft = (data: any, action?: string, close?: boolean) => {
    setMappedDraftData(data);
    if (sidebarCustomerDetails?.instance?.stepInstances?.length) {
      const step = sidebarCustomerDetails?.instance.stepInstances[0];
      const filteredData = {
        ...draftres,
        ...data,
        distributors: data?.distributors?.filter((e: any) => e.isActive) || [],
        mapping: mergeWithDelete(mappingFormat(data?.mapping ?? sidebarCustomerDetails.mapping), draftres?.mapping),
      };

      if (action === "mapping") {
        setSidebarCustomerDetails((prev: any) => ({
          ...prev,
          mapping: mappingFormat(data?.mapping),
        }));
      }

      saveDraftreq({
        instanceId: Number(sidebarCustomerDetails?.instance.workflowInstance.id),
        parallelGroup: step.parallelGroup,
        comments: "",
        stepOrder: step.stepOrder,
        actorId: Number(step.assignedUserId),
        dataChanges: filteredData,
      });
    } else {
      if (
        ![WORKFLOWSTATUS.INPROGRESS, WORKFLOWSTATUS.PENDING].includes(
          sidebarCustomerDetails?.statusName ?? ("" as any)
        ) &&
        selectedCustomerId
      ) {
        if (action == "division") {
          const divi: any = data?.divisions.map((e: any) => {
            return {
              divisionId: parseInt(e?.divisionId),
              isActive: e?.isActive ?? true,
            };
          });
          linkDivistionreq({ divisions: divi, customerId: parseInt(selectedCustomerId) });
        } else if (action == "distributor") {
          const distributor = data?.distributors?.map((dist: any) => ({
            distributorId: Number(dist?.id),
            divisions:
              dist?.divisions
                ?.filter((e: any) => e?.isChecked)
                ?.map((div: any) => ({
                  id: Number(div?.divisionId),
                  isActive: div?.isChecked,
                })) ?? [],
            supplyModeId: Number(dist?.supplyMode ?? 3),
            margin: Number(dist?.margin ?? 0),
            isActive: dist?.isActive,
          }));
          linkDistributorreq({ mappings: distributor, userId: parseInt(selectedCustomerId) });
        } else if (action == "customerGroup") {
          const cleanedPayload = transformCustomerData(sidebarCustomerDetails);
          customerGroupUpdateReq({
            ...cleanedPayload,
            ...{ customerGroupId: data?.customerGroupId },
          });
        }
      }
    }
  };
  const setLinkedSelectCustomerId = (data: any) => {
    const findchild = findMappingById(
      sidebarCustomerDetails?.mapping,
      data?.id,
      data?.activeTab,
      data?.activeGrpHosTab,
      data?.parant
    );
    openChildCustomer?.({
      ...data,
      isApproved: sidebarCustomerDetails?.instance?.stepInstances ? findchild?.isApproved : true,
    });
  };

  const tabsContent = TabsContent({
    setLabel,
    label,
    sidebarCustomerDetails,
    selectedCustomerId,
    setLinkedSelectCustomerId: setLinkedSelectCustomerId,
    mappedDraftData,
    saveDraft,
    isChild: isChild,
    handleAction,
    instance: sidebarCustomerDetails?.instance,
    setHandleChange: setHandleChange,
    isApproved,
  });

  const handleApproveAction = (action: string) => {
    getCustomerDetails({
      id: Number(customerId),
      isStaging: isStaging,
    });
    if (action === CustomerActions.APPROVE || action === CustomerActions.VERIFY) {
      setIsApproveModalOpen(true);
    } else if (action === CustomerActions.SENDBACK) {
      setIsSendBackModalOpen(true);
    } else if (action === CustomerActions.REJECT) {
      setIsRejectModalOpen(true);
    }
  };

  useEffect(() => {
    try {
      if (workFlowActionRes.isSuccess || reassignRes?.isSuccess) {
        setTimeout(() => {
          _onclose?.();
          setIsApproveModalOpen(false);
          setComment("");
          _refrechData?.();
          _updateParant?.({ reFetch: true }, true);
          const msg =
            reassignRes?.data?.message ??
            workFlowActionRes?.data?.message ??
            "Customer status changed sucessfully!";
          Toaster({
            type: "success",
            title: "",
            description: msg,
            duration: 1000,
          });
          // getCustomerDetails({
          //   id: Number(customerId?.stgCustomerId ?? customerId.customerId),
          //   isStaging: customerId.stgCustomerId ? true : false,
          // });
          setIsRejectModalOpen(false);
          setIsSendBackModalOpen(false);
        }, 1500);
      } else if (workFlowActionRes.isError || reassignRes?.isError) {
        setIsApproveModalOpen(false);
        setIsRejectModalOpen(false);
        setIsSendBackModalOpen(false);
        setComment("");
        // setSelectedAction("");
        const msg =
          (workFlowActionRes?.error as any)?.data?.message ??
          (reassignRes?.error as any)?.data?.message ??
          "something went wrong!";
        Toaster({
          type: "danger",
          title: "failed!",
          description: msg,
          duration: 1000,
        });
      }
    } catch (error) {
      ErrorMessage(error);
    }
  }, [workFlowActionRes, reassignRes]);

  const handleLinkageApproveAction = (customer: CustomerSchema | any, action: string) => {
    const instance = customer.instance;
    const step = instance?.stepInstances?.[0];
    if (!customer.instaceId || !step?.parallelGroup || !step?.stepOrder || !step?.assignedUserId) {
      Toaster({
        type: "warning",
        title: "",
        description: "Missing required workflow parameters",
        duration: 10000,
      });
      return;
    }

    if (action == CustomerActions.SENDBACK) {
      reassignAPI({
        instanceId: Number(customer.instaceId),
        stepOrder: step.stepOrder,
        parallelGroup: step.parallelGroup,
        actorId: Number(step.assignedUserId),
        reason: comment,
        dataChanges: {},
      });
    } else {
      const { distributors, ...restDraftRes } = draftres;
      const filteredData = formatRegisterData(
        {
          ...restDraftRes,
          ...(sidebarCustomerDetails?.mapping && {
            mapping: mergeWithDelete(mappingFormat(sidebarCustomerDetails.mapping), draftres?.mapping),
          }),
          ...(sidebarCustomerDetails?.divisions && {
            divisions: sidebarCustomerDetails?.divisions,
          }),
          ...(sidebarCustomerDetails?.distributors?.length && {
            distributorMapping: sidebarCustomerDetails.distributors.map(
              ({ divisions = [], ...rest }: any) => ({
                ...rest,
                divisions: divisions.filter((d: any) => d?.isChecked),
              })
            ),
          }),
          customerGroupId: sidebarCustomerDetails?.customerGroupId,
        },
        true
      );
      if (customer?.instance?.stepInstances && action == CustomerActions.APPROVE) {
        const approverValue = customer?.instance?.stepInstances[0]?.approverValue;
        if (approverValue == "DistributionTeam") {
          if (!filteredData?.distributorMapping?.length) {
            Toaster({
              type: "danger",
              title: "",
              description: "Distributor mapping is required",
              duration: 3000,
            });
            setIsApproveModalOpen(false);
            return;
          } else if (!filteredData?.divisions?.length) {
            Toaster({
              type: "danger",
              title: "",
              description: "Division is required",
              duration: 3000,
            });
            setIsApproveModalOpen(false);
            return;
          }
        }
      }
      workFlowActionApi({
        action,
        instanceId: Number(customer.instaceId),
        parallelGroup: step.parallelGroup,
        stepOrder: step.stepOrder,
        actorId: Number(step.assignedUserId),
        comments: comment,
        dataChanges: filteredData,
      });
    }
  };

  useEffect(() => {
    if (draftData?.data?.success && draftData?.data?.hasDraft) {
      const { customerDocs, ...restDraftEdits } = draftData?.data?.draftEdits || {};
      const obj3 = mergeCustomerObjects(sidebarCustomerDetails, {
        ...restDraftEdits,
        createdBy: sidebarCustomerDetails?.createdBy,
        docType: customerDocs
          ? customerDocs?.map((e: any) => {
            return {
              docId: e?.id,
              doctypeId: e?.docTypeId,
              doctypeName: e?.doctypeName,
              fileName: e?.fileName,
              s3Path: e?.s3Path,
            };
          })
          : sidebarCustomerDetails?.docType,
      });
      setDraftRes(draftData?.data?.draftEdits);
      const updatedData = applyMappingApproval(
        {
          ...obj3,
          ...{
            mapping: deepMappingWithDraft(
              draftData?.data?.draftEdits?.mapping,
              sidebarCustomerDetails?.mapping
            ),
          },
        },
        sidebarCustomerDetails?.mapping,
        draftData?.data?.draftEdits?.divisions,
        draftData?.data?.draftEdits?.distributors,
        draftData?.data?.draftEdits?.customerGroupId
      );

      setMappedDraftData((prev: any) => {
        const prevDivisions = prev?.divisions || [];
        const newDivisions = updatedData?.divisions || [];

        const mergedDivisions = [...prevDivisions];

        newDivisions.forEach((div: any) => {
          if (!prevDivisions.some((p: any) => p.divisionId == div.divisionId)) {
            mergedDivisions.push(div);
          }
        });

        return {
          ...prev,
          divisions: mergedDivisions,
          distributors: updatedData?.distributors,
          mapping: updatedData?.mapping,
          customerGroupId: updatedData?.customerGroupId,
        };
      });

      // setMappedDraftData({
      //   divisions: updatedData?.divisions,
      //   distributors: updatedData?.distributors,
      //   mapping: updatedData?.mapping,
      //   customerGroupId: updatedData?.customerGroupId,
      // });
      setSidebarCustomerDetails(updatedData);
    } else {
      setDraftRes({});
      setMappedDraftData((prev: any) => {
        const prevDivisions = prev?.divisions || [];
        const newDivisions = sidebarCustomerDetails?.divisions || [];

        const mergedDivisions = [...prevDivisions];

        newDivisions.forEach((div: any) => {
          if (!prevDivisions.some((p: any) => p.divisionId == div.divisionId)) {
            mergedDivisions.push(div);
          }
        });

        return {
          ...prev,
          divisions: mergedDivisions,
          mapping: sidebarCustomerDetails?.mapping,
          customerGroupId: sidebarCustomerDetails?.customerGroupId,
        };
      });
    }
  }, [draftData]);

  useEffect(() => {
    if (
      existingDraftResponse?.isSuccess &&
      Object.keys(existingDraftResponse?.data?.data || {})?.length
    ) {
      const mapping = deepMappingWithDraft(
        existingDraftResponse?.data?.data?.mapping,
        sidebarCustomerDetails?.mapping
      );

      const { customerDocs, ...restDraftEdits } = existingDraftResponse?.data?.data || {};

      const obj3 = mergeCustomerObjects(sidebarCustomerDetails, {
        ...restDraftEdits,
        createdBy: sidebarCustomerDetails?.createdBy,
        docType: customerDocs
          ? customerDocs?.map((e: any) => {
            return {
              docId: e?.id,
              doctypeId: e?.docTypeId,
              doctypeName: e?.doctypeName,
              fileName: e?.fileName,
              s3Path: e?.s3Path,
            };
          })
          : sidebarCustomerDetails?.docType,
      });
      const updatedData = applyMappingApproval(
        {
          ...obj3,
          ...{
            mapping: deepMappingWithDraft(restDraftEdits?.mapping, sidebarCustomerDetails?.mapping),
          },
        },
        sidebarCustomerDetails?.mapping,
        restDraftEdits?.divisions ?? mappedDraftData?.divisions,
        restDraftEdits?.distributors,
        restDraftEdits?.customerGroupId
      );


      setMappedDraftData((prev: any) => {
        const existingIds = new Set(prev?.divisions.map((d: any) => String(d.divisionId)));

        return {
          divisions: [
            ...prev?.divisions,
            ...updatedData?.divisions?.filter((item: any) => !existingIds.has(String(item.divisionId))),
          ],
          distributors: updatedData?.distributors,
          mapping: updatedData?.mapping,
          customerGroupId: updatedData?.customerGroupId,
        }
      });
      setSidebarCustomerDetails(updatedData);
    }
  }, [existingDraftResponse]);

  useEffect(() => {
    if (customerDetailsApiRes.status == "fulfilled" && customerDetailsApiRes.data?.data) {
      const apiData = customerDetailsApiRes.data.data;
      if (apiData?.instance?.stepInstances?.length) {
        const step = apiData.instance.stepInstances[0];
        setDraftParams({
          userId: step.assignedUserId,
          id: apiData?.instance?.workflowInstance.id,
          _force: Date.now(),
        });
      } else if (
        apiData?.isExisting &&
        apiData?.customerId &&
        (isStaging || Number(apiData.statusId) === STATUS.UNVERIFIED)
      ) {
        getExistingCustomerDraft({ customerId: apiData?.customerId });
      } else {
        if (apiData.id) {
          setDraftParams(null);
        }
      }
      if (apiData?.customerId) {
        getOpenDivisionsList({
          customerId: parseInt(apiData?.customerId),
          includeIsActive: hasBlockUnblockPermission,
        });
        setFetchDistributor({ id: apiData?.customerId, _force: Date.now() });
      } else {
        setFetchDistributor(null);
      }
      if (apiData?.divisions?.length > 0) {
        setMappedDraftData((prev: any) => {
          const existing = prev?.divisions || [];
          const incoming = apiData?.divisions || [];
          const merged = [
            ...existing,
            ...incoming.filter(
              (e: any) => !existing.some((d: any) => d.divisionId == e.divisionId)
            ),
          ];

          return {
            ...prev,
            divisions: merged,
          };
        });
      }
      setSidebarCustomerDetails({
        ...apiData,
        ...{
          mapping: apiData?.instance?.stepInstances?.length
            ? removeKeyFromMapping(apiData?.mapping)
            : apiData?.mapping,
        },
      });
    } else if (customerDetailsApiRes.isError) {
      const msg = (customerDetailsApiRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerDetailsApiRes]);

  useEffect(() => {
    if (customerId && active) {
      if (openReject) {
        handleApproveAction(CustomerActions.REJECT);
      } else {
        setDraftParams(null);
        setMappedDraftData({});
        setHandleChange(handleChangeProps ?? 0);
        getCustomerDetails({
          id: Number(customerId),
          isStaging: isStaging,
        });
        setIsApprovalsSection(true);
        setSelectedCustomerId(customerId);
        setLabel(openLabel);
      }
    }
  }, [customerId, openReject, isStaging, openLabel, hasBlockUnblockPermission, active]);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const isCustomerNotReady = customerDetailsApiRes?.status !== "fulfilled";

    const isStepWaitingForDraft =
      customerDetailsApiRes?.data?.data?.instance?.stepInstances && !isDraftLoading && !draftData;

    const shouldShowLoader: any = isCustomerNotReady || isDraftLoading || isStepWaitingForDraft;

    const timer = setTimeout(() => {
      setIsLoading(shouldShowLoader);
    }, 100);

    return () => clearTimeout(timer);
  }, [
    customerDetailsApiRes?.status,
    customerDetailsApiRes?.data?.data?.instance?.stepInstances,
    isDraftLoading,
    draftData,
  ]);

  const [auditLogrequest, auditLogresponse] = useAuditLogMutation();

  const [logData, setLogData] = useState<any>();


  const auditLogdata = () => {
    // if (isAuditTableopen === false) return
    const details = sidebarCustomerDetails as any;
    let id = null;

    if (details?.isStaging) {
      id = details?.stgCustomerId;
    } else if (details?.stageId && (details?.childStageId || [])?.length) {
      id = [...details?.stageId, ...(details?.childStageId || [])];
    } else if (details?.stageId) {
      id = details?.stageId;
    } else if (details?.stgCustomerId) {
      id = details?.stgCustomerId;
    }

    if (!id && details?.stgCustomerId) {
      id = details?.stgCustomerId;
    }
    auditLogrequest({
      moduleRecordIds: typeof id === "string" || typeof id === "number" ? [id] : id,
      moduleName: ["NEW_CUSTOMER_ONBOARDING", "EXISTING_CUSTOMER_ONBOARDING"]
    })
  }

  useEffect(() => {
    if (auditLogresponse?.isSuccess) {
      setLogData(auditLogresponse?.data?.data)
      setIsAuditTableopen(true)
    } else if (auditLogresponse?.isError) {
      const msg = (auditLogresponse?.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [auditLogresponse])

  return (
    <>
      {isApprovalsSection && (
        <SideBarModel
          outsideFocusClose={false}
          minWidth="min-w-[600px]"
          header={
            <div>
              {/* --- HEADER LOADING SKELETON --- */}
              {isLoading && !isApproveModalOpen && !isRejectModalOpen ? (
                <div className="animate-pulse space-y-3">
                  {/* Customer Name Skeleton */}
                  <div className="w-48 h-5 bg-muted rounded-md"></div>

                  {/* Buttons Skeleton */}
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-20 h-8 bg-muted rounded-md"></div>
                    <div className="w-20 h-8 bg-muted rounded-md"></div>
                  </div>
                </div>
              ) : (
                <>
                  {/* --- ACTUAL CUSTOMER NAME --- */}
                  <span className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {isChild && (
                        <button className="p-0 cursor-pointer" onClick={() => _onclose?.()}>
                          <Assets.BackArrow />
                        </button>
                      )}
                      <span className="text-xl font-bold">
                        {sidebarCustomerDetails?.generalDetails?.name ??
                          sidebarCustomerDetails?.generalDetails?.customerName}
                      </span>
                    </div>
                    {!validationError && sidebarCustomerDetails?.statusId !== "18" && (<button onClick={() => { auditLogdata() }}
                      className="text-xs font-semibold gap-1 flex items-center justify-center border-[0.5px] border-[#2B2B2B] px-2 py-1 mr-5 rounded-[5px] cursor-pointer transition-opacity active:opacity-70 hover:bg-black/5">
                      <Assets.LogIcon /> Logs
                    </button>)}
                  </span>
                </>
              )}
              {validationError && (
                <div className="mt-3 flex gap-2">
                  <span className="text-danger text-sm">
                    Some required fields are missing or incomplete. Please update the form and try
                    again.
                  </span>
                  <Button
                    variant="outline"
                    className="flex-1 text-xs font-bold text-selectedBorder bg-primary-foreground hover:bg-[#fff] hover:text-selectedBorder rounded-lg cursor-pointer border border-[#2B2B2B] text-[#2B2B22] h-[25px]"
                    onClick={() => {
                      if (sidebarCustomerDetails?.id) {
                        _onclose?.();
                        setIsApprovalsSection(false);
                        router.push(
                          `/dashboard/customer/${sidebarCustomerDetails?.id}?isStaging=true&checkWorkflow=false`
                        );
                      }
                    }}
                  >
                    <Assets.EditOne height={16} width={16} />
                    Edit
                  </Button>
                </div>
              )}
            </div>
          }
          isVisible={isApprovalsSection}
          onClose={() => {
            // setIsApprovalsSection(false);
            _onclose?.();
          }}
          styles={{
            activeTabColor: "border-selectedBorder text-selectedBorder",
            headerBgColor: "",
          }}
          defaultActiveTab={handleChange}
          tabs={
            isLoading && !isApproveModalOpen && !isRejectModalOpen
              ? [{ label: "", content: <FormShimmer /> }]
              : tabsContent
          }
          setHandleChange={setHandleChange}
        />
      )}

      <PopupModal
        isOpen={isApproveModalOpen}
        onClose={() => {
          setIsDocVerified(false);
          setIsApproveModalOpen(false);
          setComment("");
        }}
        title={""}
        description={""}
        // showCloseButton={true}
        Icon={<Assets.ApproveModalIcon height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4">
          {isApproveModalOpen && isLoading && (
            <div
              className="fixed inset-0 z-500 flex items-center justify-center bg-black/10 left-0 top-0 w-full h-full"
            >
              <Spinner size={10} />
            </div>
          )}
          <p className="text-2xl font-bold">Are you sure you want to Approve customer?</p>
          <div className="bg-disabled/8 rounded-lg">
            <textarea
              placeholder="Write your Comment"
              required={true}
              rows={3}
              value={comment}
              onChange={({ target: { value } }) => setComment(value)}
              className="w-full rounded-md border-none shadow-none focus-visible:border-none focus-visible:ring-0 p-3 text-sm h-full resize-none outline-0"
            />
          </div>

          <div className="flex items-start space-x-2 py-1 gap-2 px-2">
            <Checkbox
              id={"isDocVerified"}
              checked={isDocVerified}
              onCheckedChange={(checked: any) => setIsDocVerified(checked)}
              className="border-muted text-muted-foreground cursor-pointer gap-4"
            />
            <Label
              htmlFor={"isDocVerified"}
              className="text-sm cursor-pointer flex flex-col leading-tight items-start"
            >
              <span className="text-left">I have verified all details and documents</span>
            </Label>
          </div>

          <div className="flex flex-row gap-3 text-sm justify-between">
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[49%]"
              onClick={() => {
                setIsApproveModalOpen(false);
                setComment("");
                setIsDocVerified(false);
                // setSelectedAction("");
              }}
            >
              No
            </Button>

            <Button
              variant="submit"
              className="gap-2 font-bold w-[49%]"
              disabled={!comment.trim() || workFlowActionRes.isLoading || !isDocVerified}
              onClick={() => {
                // setIsApproveModalOpen(false);
                // if (selectedAction) {
                //   handleAction(selectedAction);
                // } else {
                setIsDocVerified(false);
                handleLinkageApproveAction(sidebarCustomerDetails, "APPROVE");
                // }
              }}
            >
              {workFlowActionRes.isLoading ? <Spinner color="primary-foreground" /> : "Yes"}
            </Button>
          </div>
        </div>
      </PopupModal>

      <PopupModal
        isOpen={isSendBackModalOpen || isRejectModalOpen}
        onClose={() => {
          setIsSendBackModalOpen(false);
          setIsRejectModalOpen(false);
        }}
        title={""}
        description={""}
        // showCloseButton={true}
        Icon={<Assets.WarningModal height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4 px-7">
          <p className="text-2xl font-bold">
            {isSendBackModalOpen
              ? "Are you sure you want to send this request back to the MR?"
              : "Are you sure you want to Reject customer?"}
          </p>
          <div className="bg-disabled/8 rounded-lg">
            <textarea
              placeholder="Write your Comment"
              required={true}
              rows={3}
              value={comment}
              onChange={({ target: { value } }) => setComment(value)}
              className="w-full rounded-md border-none shadow-none focus-visible:border-none focus-visible:ring-0 p-3 text-sm h-full resize-none outline-0"
            />
          </div>
          <div className="flex flex-row gap-3 text-sm justify-center">
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[140px]"
              disabled={!comment.trim() || workFlowActionRes.isLoading}
              onClick={() => {
                // if (selectedAction) {
                //   handleAction(selectedAction);
                // } else {
                if (isSendBackModalOpen) {
                  handleLinkageApproveAction(sidebarCustomerDetails, "SENDBACK");
                } else {
                  handleLinkageApproveAction(sidebarCustomerDetails, "REJECT");
                }

                // }
              }}
            >
              {workFlowActionRes?.isLoading || reassignRes?.isLoading ? <Spinner /> : "Yes"}
            </Button>

            <Button
              variant="submit"
              className="gap-2 font-bold w-[140px] text-white bg-[#909090] hover:bg-[#707070]"
              onClick={() => {
                setIsRejectModalOpen(false);
                setIsSendBackModalOpen(false);
                setComment("");
                // setSelectedAction("");
              }}
            >
              No
            </Button>
          </div>
        </div>
      </PopupModal>

      <StatusPopupModal
        isOpen={isAuditTableopen}
        onClose={() => {
          setIsAuditTableopen(false);
        }}
        title={`Logs`}
        description={""}
        showCloseButton={true}
      // showDownloadeButton={true}
      >
        {false ? (
          <motion.div
            key="loading"
            className="flex items-center justify-center w-full h-[450px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "linear",
              }}
            >
              <Loader className="text-disabled w-20 h-20" />
            </motion.div>
          </motion.div>
        ) : (
          <LogProgressionPopup data={logData} />
        )}
      </StatusPopupModal>
    </>
  );
};

export default CustomerLinkage;
