import React, { useEffect, useState } from "react";
import z from "zod";
import {
  CustomerDetailsSchema,
  CustomerItem,
  workflowItem,
} from "@app/lib/services/api/userManagement/apiTypes";
import { Button } from "@app/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@radix-ui/react-accordion";
import { PERMISSIONS, PermissionWrapper } from "@app/lib/middleware";
import { Assets } from "@app/components/assets";
import {
  setProgressPopUpExpandId,
  updateCustomerHrhyGRPHSPActiveTab,
} from "@app/lib/services/reducers";
import { findAndUpdateMapping, isAllApprovedChecked } from "../formatData";
import {
  useGetApproverAllTypesMutation,
  useGetLinkedChildCustomerDetailsMutation,
} from "@app/lib/services/api";
import { StatusPopupModal } from "@app/components/common/statusModal";
import { motion } from "motion/react";
import ApprovalProgressPopUp from "@app/components/common/ApprovalProgressPopUp";
import ApprovalProgressWithChildPopUp from "@app/components/common/ApprovalProgressWithChildPopUp";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { Loader } from "lucide-react";
import { useDispatch } from "react-redux";
import { useRejectCustomertMutation } from "@app/lib/services/api/customer/api";
import { WORKFLOWSTATUS } from "@app/lib/ENUM";

const customerListSchema = z.object({
  id: z.string().optional(),
  customerId: z.string(),
  cityId: z.number(),
  typeId: z.number(),
  stateId: z.number(),
  cityName: z.string(),
  stateName: z.string(),
  categoryId: z.number(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  subCategoryId: z.number(),
  stationCode: z.string().nullable(),
  isActive: z.boolean(),
  action: z.any(),
  isApproved: z.boolean().optional(),
  isNew: z.boolean(),
  statusName: z.string().optional(),
});

export const customerHierarchySchema = z.object({
  data: CustomerDetailsSchema,
  saveDraft: z
    .function()
    .args(z.any(), z.string().optional(), z.boolean().optional())
    .returns(z.void()),
  pharmacyDataToggle: z.function().args(z.boolean(), z.number()).returns(z.void()).optional(),
  setLinkedSelectCustomerId: z.function().args(z.any()).returns(z.void()).optional(),
  mappedDraftData: z.any(),
  handleContinue: z.function().args().returns(z.void()),
});

export type CustomerHierarchyProps = z.infer<typeof customerHierarchySchema>;

export const CustomerHierarchyTabContent: React.FC<CustomerHierarchyProps> = ({
  data,
  saveDraft,
  pharmacyDataToggle,
  setLinkedSelectCustomerId,
  mappedDraftData,
  handleContinue,
}) => {
  const statusStyles: Record<string, string> = {
    ACTIVE: "bg-active/10 text-active",
    ONBOARDED: "bg-active/10 text-active",
    PENDING: "bg-warningLight/10 text-warningLight",
    LOCKED: "bg-danger/10 text-danger",
    DRAFT: "bg-draftbg/8 text-draftbg",
    MODIFIED: "bg-[#5995C7]/10 text-[#5995C7]",
    "NOT-ONBOARDED": "bg-warningLight/10 text-selectedBorder",
  };

  const [activeTabData, setActiveTabData] = useState<any[]>([]);
  const [openItem, setOpenItem] = useState<string | undefined>(undefined);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("");
  const [activeGrpHosTab, setActiveGrpHosTab] = useState<any>("");

  // const [systemRejectReq, systemRejectRes] = useSystemRejectMutation();
  const [rejectCustomerReq, rejectCustomerRes] = useRejectCustomertMutation();

  const isMappingdone = isAllApprovedChecked(mappedDraftData?.mapping);

  const isInstance = !!(
    data?.instance?.stepInstances &&
    data?.instance?.stepInstances.length &&
    (data?.instance?.stepInstances[0].stepInstanceStatus == WORKFLOWSTATUS.INPROGRESS ||
      data?.instance?.stepInstances[0].stepInstanceStatus == WORKFLOWSTATUS.PENDING)
  );

  useEffect(() => {
    if (data) {
      if (data?.mapping?.pharmacy?.length > 0) {
        setActiveTab("pharmacy");
      } else if (data?.mapping?.doctors?.length > 0) {
        setActiveTab("doctors");
      } else if (data?.mapping?.hospitals?.length > 0) {
        setActiveTab("hospitals");
      }
    }
  }, [data]);

  useEffect(() => {
    if (activeTab == "pharmacy") {
      setActiveTabData(data?.mapping?.pharmacy || []);
    } else if (activeTab == "doctors") {
      setActiveTabData(data?.mapping?.doctors || []);
    } else if (activeTab == "hospitals") {
      setActiveTabData(data?.mapping?.hospitals || []);
    }
    setActiveGrpHosTab(undefined);
    setOpenItem(undefined);
  }, [data, activeTab]);

  useEffect(() => {
    if (data?.mapping?.hospitals?.flatMap((hs) => hs?.pharmacy || [])?.length) {
      setActiveGrpHosTab("pharmacy");
    } else {
      setActiveGrpHosTab(undefined);
    }
  }, [data, openItem]);

  const handleCustomerClick = ({
    isParent,
    id,
    isNew,
    active = activeTab,
    parantId = openItem,
  }: {
    isParent: boolean;
    id: any;
    isNew: boolean;
    active?: string;
    parantId?: any;
  }) => {
    setLinkedSelectCustomerId?.({
      id,
      isNew: isNew == true,
      activeTab: active,
      activeGrpHosTab: isParent ? "" : activeGrpHosTab,
      parant: parantId,
    });
  };

  const handleApproveChild = ({
    statusName,
    id,
    active = activeTab,
    parantId = openItem,
  }: {
    statusName: any;
    id: any;
    active?: string;
    parantId?: any;
  }) => {
    const isPharmacy = active === "pharmacy" || activeGrpHosTab === "pharmacy";
    const shouldReject = statusName !== "ACTIVE" && isPharmacy;
    const updateValue = {
      isApproved: false,
      ...(shouldReject && { statusName: "REJECTED" }),
    };
    if (shouldReject) {
      updateValue["statusName"] = "REJECTED";
      rejectCustomerReq({ id: id });
      // systemRejectReq({
      //   moduleRecordId: id,
      //   rejectionReason: "Child Customer Linkage Rejected",
      //   rejectedBySystem: false,
      //   customerWorkflow: true,
      //   orderWorkflow: false,
      //   claimsWorkflow: false,
      //   pricingWorkflow: false,
      // });
    }
    const mapping: any = findAndUpdateMapping(
      mappedDraftData?.mapping,
      id,
      active,
      activeGrpHosTab,
      parantId,
      updateValue
    );
    saveDraft({ ...mappedDraftData, mapping }, "mapping", false);
  };

  const [SelectedCustomer, setSelectedCustomer] = useState<any>();
  const [getWokflowWithChildren, getWokflowWithChildrenResponse] =
    useGetLinkedChildCustomerDetailsMutation({});
  const [WorkFlowChildData, setWorkFlowChildData] = useState<CustomerItem[]>();
  const [getWorkflowAPI, getWorkflowRes] = useGetApproverAllTypesMutation();
  const [stageId, setStageId] = useState<string>();
  const [isApproverTableopen, setIsApproverTableopen] = useState<any>();
  const [isWorkflowTableopen, setIsWorkflowTableopen] = useState<any>();
  const [approvalProgressionData, setApprovalProgressionData] = useState<workflowItem[]>();
  const [workflowParentData, setWorkflowParentData] = useState<any>();

  useEffect(() => {
    if (getWorkflowRes?.isSuccess) {
      const sortedData = [...(getWorkflowRes?.data?.data ?? [])].sort(
        (a, b) => (Number(a?.instanceId) || 0) - (Number(b?.instanceId) || 0)
      );

      setApprovalProgressionData(sortedData);
      dispatch(setProgressPopUpExpandId(sortedData?.[0]?.instanceId ?? null));
    } else if (getWorkflowRes?.isError) {
      setApprovalProgressionData([]);
    }
  }, [getWorkflowRes]);

  const triggerWorkflowApi = (instanceId: string | string[]) => {
    const moduleRecordIds: any = Array.isArray(instanceId)
      ? (instanceId.map(Number) as [number, ...number[]])
      : [Number(instanceId)];
    if (!moduleRecordIds || !moduleRecordIds?.length) {
      return;
    }
    getWorkflowAPI({
      moduleRecordIds: moduleRecordIds,
      moduleName: ["NEW_CUSTOMER_ONBOARDING", "EXISTING_CUSTOMER_ONBOARDING"],
    });
  };

  useEffect(() => {
    if (getWokflowWithChildrenResponse.isSuccess) {
      if (
        getWokflowWithChildrenResponse?.data?.data &&
        Object.keys(getWokflowWithChildrenResponse.data.data).length > 0
      ) {
        setWorkFlowChildData(getWokflowWithChildrenResponse?.data?.data?.childData);
        setWorkflowParentData(getWokflowWithChildrenResponse?.data?.data?.parentData);
      } else {
        setWorkFlowChildData([]);
        setWorkflowParentData(null);
      }
      if (stageId) {
        triggerWorkflowApi(stageId);
      }
    } else if (getWokflowWithChildrenResponse.isError) {
      setWorkFlowChildData([]);
      setWorkflowParentData(null);
      if (stageId) {
        triggerWorkflowApi(stageId);
      }
    }
  }, [getWokflowWithChildrenResponse]);

  const handleStatusClick = (
    items: any,
    customerName: string,
    customerType: string,
    isStaging: boolean | undefined
  ) => {
    setSelectedCustomer({ customerName, customerType: items?.customerCode });
    if (isStaging && (items?.stageId || items?.id)) {
      if ((items?.isNew && items?.id) || items?.stageId?.length) {
        getWokflowWithChildren({
          instanceId: items?.isNew ? [items?.id] : items?.stageId,
        });
      }

      setStageId(items?.isNew ? [items?.id] : items?.stageId);
    } else if (items?.stageId || (items?.id && items?.isNew)) {
      const payload: any = {
        moduleRecordIds: items?.isNew ? [items?.id] : items?.stageId,
        moduleName: ["NEW_CUSTOMER_ONBOARDING", "EXISTING_CUSTOMER_ONBOARDING"],
      };
      if (payload?.moduleRecordIds?.length) {
        getWorkflowAPI(payload);
      }
    }
    if ((items?.stageId && items?.stageId?.length) || (items?.id && items?.isNew)) {
      if (isStaging) {
        setIsWorkflowTableopen(true);
      } else {
        setIsApproverTableopen(true);
      }
    }
  };

  const tabs = [
    {
      key: "pharmacy",
      value: `Linked Pharmacies (${data?.mapping?.pharmacy?.length || 0})`,
      isVisible: data?.mapping?.pharmacy?.length ? true : false,
    },
    {
      key: "doctors",
      value: `Linked Doctors (${data?.mapping?.doctors?.length || 0})`,
      isVisible: data?.mapping?.doctors?.length ? true : false,
    },
    {
      key: "hospitals",
      value: `Linked Hospitals (${data?.mapping?.hospitals?.length || 0})`,
      isVisible: data?.mapping?.hospitals?.length ? true : false,
    },
  ];

  const groupHospitaltabs = [
    {
      key: "pharmacy",
      value: `Pharmacies`,
      isVisible: data?.mapping?.hospitals?.flatMap((hs) => hs?.pharmacy || [])?.length
        ? true
        : false,
    },
    {
      key: "doctors",
      value: `Doctors`,
      isVisible: false,
    },
  ];
  const renderItem = (item: any, parentId: any) => {
    return (
      <div className="mb-3 border border-[#D9D9D9] rounded-[10px] p-[15px]">
        <div className="flex justify-between items-center">
          <div className="flex-[2]">
            <div className="text-sm font-normal">
              <div
                className="flex items-center gap-1 underline text-sm cursor-pointer text-foreground"
                onClick={() => {
                  const id = item?.id ?? Number(item?.customerId);
                  if (!id) return;
                  handleCustomerClick({
                    isParent: false,
                    isNew: item?.isNew,
                    id: Number(id),
                    parantId: parentId,
                  });
                }}
              >
                {item?.customerName}
              </div>
              <div className="text-xs text-disabledDark">{item?.customerCode}</div>
              <div className="text-xs text-disabledDark">| {item?.cityName}</div>
            </div>
          </div>
          <div className="text-sm text-disabledDark pr-4 flex-[1]">
            <button
              onClick={() =>
                handleStatusClick(item, item?.customerName, item?.customerType, item.isNew)
              }
              // disabled={!id}
              className={`text-xs font-semibold px-3 py-1 rounded-[8px] cursor-pointer ${statusStyles[item?.statusName] ?? "bg-muted"}`}
            >
              {item?.statusName}
            </button>
          </div>
          <PermissionWrapper
            permission={
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_APPROVE_REJECT
            }
          >
            {data?.instance?.stepInstances && item?.statusName != "REJECTED" ? (
              <div className="flex-[1]">
                <>
                  {isInstance ? (
                    <>
                      {item?.isApproved == null ? (
                        <div className="flex items-center gap-2">
                          <button
                            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-selectedBorder text-primary-foreground text-sm font-bold cursor-pointer"
                            onClick={() => {
                              const id = item?.id ?? Number(item?.customerId);
                              if (!id) return;
                              handleCustomerClick({
                                isParent: false,
                                isNew: item?.isNew,
                                id: Number(id),
                                parantId: parentId,
                              });
                            }}
                          >
                            <Assets.TickIcon />
                            Approve
                          </button>

                          <button
                            className="flex items-center justify-center w-9 h-9 cursor-pointer"
                            onClick={() => {
                              handleApproveChild({
                                statusName: item?.statusName,
                                id: Number(item?.customerId ?? item?.id),
                                parantId: parentId,
                              });
                            }}
                          >
                            <Assets.crossCircle />
                          </button>
                        </div>
                      ) : (
                        statusContent(item?.isApproved)
                      )}
                    </>
                  ) : (
                    statusContent(item?.isApproved)
                  )}
                </>
              </div>
            ) : (
              <div className="flex-[1]">{statusContent(item?.isApproved)}</div>
            )}
          </PermissionWrapper>
        </div>
      </div>
    );
  };

  const renderTable = (data: any, parentId?: any) => {
    return (
      <>
        <div className="flex justify-between mb-5 pl-5">
          <span className="font-[14] flex-[2]">name & Code</span>
          <span className="font-[14] flex-[1]">Status</span>
          <PermissionWrapper
            permission={
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_APPROVE_REJECT
            }
          >
            <span className="font-[14] flex-[1]">Approve/Reject</span>
          </PermissionWrapper>
        </div>
        <div className="pl-3 pr-3">{data?.map((e: any) => renderItem(e, parentId))}</div>
      </>
    );
  };

  const renderContent = () => {
    if (
      activeTab == "hospitals" &&
      data?.mapping?.hospitals?.flatMap((hs) => hs?.pharmacy || [])?.length
    ) {
      return (
        <Accordion
          type="single"
          collapsible
          value={openItem?.toString()}
          onValueChange={(value) => setOpenItem(value)}
          className="w-full mt-3 mx-2"
        >
          {data?.mapping?.hospitals?.map((item, i) => {
            const idx = String(item.id);
            const isOpen = openItem == idx.toString();
            return (
              <AccordionItem
                key={idx}
                value={idx}
                className={`rounded-lg mb-3 transition-all ${isOpen ? "border border-border" : "border-0"
                  }`}
              >
                <div className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg border-0">
                  <div className="flex flex-col flex-1.5">
                    <span
                      className="font-bold text-base"
                      onClick={() => {
                        const id = item?.id ?? Number(item?.customerId);
                        if (!id) return;
                        handleCustomerClick({
                          isParent: true,
                          isNew: item?.isNew,
                          id: Number(id),
                        });
                      }}
                    >
                      {item.customerName}
                    </span>
                    <span className="text-sm text-disabledDark">
                      {item.customerCode} | Hospital
                    </span>
                    {item?.pharmacy?.length ? (
                      <AccordionTrigger
                        className="text-left no-underline hover:no-underline focus:no-underline cursor-pointer bg-tableHeader rounded-md py-0 flex gap-2 mt-1 items-center"
                        onClick={() => {
                          setOpenItem(idx);
                        }}
                      >
                        <span className="text-sm text-foreground">Linked Pharmacies</span>
                        <Assets.ChevronDown
                          className={`mt-1 w-[14PX] h-[14PX] transition-transform duration-300 ${isOpen ? "transform rotate-180" : ""}`}
                        />
                      </AccordionTrigger>
                    ) : null}
                  </div>
                  <div className="text-sm text-disabledDark pr-4 flex-1">
                    <button
                      onClick={() => handleStatusClick(item, item?.customerName, "", item.isNew)}
                      // disabled={!id}
                      className={`text-xs font-semibold px-3 py-1 rounded-[8px] cursor-pointer ${statusStyles[item?.statusName ?? ""] ?? "bg-muted"}`}
                    >
                      {item?.statusName}
                    </button>
                  </div>
                  <PermissionWrapper
                    permission={
                      PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_APPROVE_REJECT
                    }
                  >
                    {item.isApproved == null && isInstance && item?.statusName != "REJECTED" ? (
                      <div className="flex items-center gap-2">
                        <button
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-selectedBorder text-primary-foreground text-sm font-bold cursor-pointer"
                          onClick={() => {
                            handleCustomerClick({
                              isParent: true,
                              isNew: item?.isNew,
                              id: Number(item?.id),
                            });
                          }}
                        >
                          <Assets.TickIcon />
                          Approve
                        </button>
                        <button
                          className="flex items-center justify-center w-9 h-9 cursor-pointer"
                          onClick={() => {
                            handleApproveChild({
                              statusName: item?.statusName,
                              id: Number(item?.id),
                            });
                          }}
                        >
                          <Assets.crossCircle />
                        </button>
                      </div>
                    ) : (
                      statusContent(item.isApproved)
                    )}
                  </PermissionWrapper>
                </div>

                <AccordionContent className="pb-0">
                  <div className="mt-2">
                    <div className="flex gap-4 mb-4">
                      {groupHospitaltabs?.map((tab) =>
                        tab.isVisible ? (
                          <button
                            key={`grp_hos_${tab.key}`}
                            onClick={() => dispatch(updateCustomerHrhyGRPHSPActiveTab(tab.key))}
                            className={`px-4 cursor-pointer ${activeGrpHosTab === tab.key
                              ? "text-selectedBorder font-bold "
                              : "font-normal text-disabledDark"
                              }`}
                          >
                            {`${tab.value} (${item?.pharmacy?.length || 0})`}
                          </button>
                        ) : (
                          <div key={`grp_hos_${tab.key}`}></div>
                        )
                      )}
                    </div>
                    {renderTable(item?.pharmacy, item?.id)}
                    {/* <DataTable columns={columns} data={item?.pharmacy || []} /> */}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      );
    } else {
      return renderTable(activeTabData);
    }
  };

  const statusContent = (status?: boolean) => {
    if (status == true) {
      return (
        <div className="flex items-center gap-1 flex-[1]">
          <Assets.LucideCheck />
          <div className="text-[#169560] text-sm">APPROVED</div>
        </div>
      );
    } else if (status == false) {
      return (
        <div className="flex items-center gap-1 text-center flex-[1]">
          <Assets.RejectCircle />
          <div className="text-red-600 text-sm">REJECTED</div>
        </div>
      );
    } else {
      return <div className="flex-[1]"></div>;
    }
  };

  if (!data) return <></>;

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {data?.mapping?.groupHospitals?.length == 1 && (
          <div className=" bg-[#FBFBFB] rounded-2xl p-4 flex justify-between items-center">
            <div>
              <div
                className=" flex gap-1 items-center"
                onClick={() => {
                  const id =
                    data?.mapping?.groupHospitals[0]?.id ??
                    Number(data?.mapping?.groupHospitals[0]?.id);
                  if (!id) return;
                  handleCustomerClick({
                    isParent: false,
                    isNew: data?.mapping?.groupHospitals?.[0]?.isNew,
                    id: Number(id),
                    active: "groupHospitals",
                  });
                }}
              >
                <p className=" text-lg font-bold">Parent Hospital</p>
                <p className=" text-sm font-medium text-[#777777]">
                  {data?.mapping?.groupHospitals?.[0]?.customerName}
                </p>
              </div>
              <div className=" flex gap-1 mt-2">
                {/* <p className=" text-sm font-medium">{data.mapping.groupHospitals[0].customerName}</p> */}
                {/* <p>|</p> */}
                <p className=" text-sm font-medium">
                  {data?.mapping?.groupHospitals?.[0]?.customerCode}
                </p>
              </div>
            </div>
            <div className="ml-4 text-sm text-disabledDark pr-4">
              <button
                onClick={() =>
                  handleStatusClick(
                    data?.mapping?.groupHospitals?.[0],
                    data?.mapping?.groupHospitals?.[0]?.customerName,
                    "",
                    data?.mapping?.groupHospitals?.[0]?.isNew
                  )
                }
                // disabled={!id}
                className={`text-xs font-semibold px-3 py-1 rounded-[8px] cursor-pointer ${statusStyles[data?.mapping?.groupHospitals?.[0]?.statusName ?? ""] ?? "bg-muted"}`}
              >
                {data?.mapping?.groupHospitals?.[0]?.statusName}
              </button>
            </div>
            <PermissionWrapper
              permission={
                PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_APPROVE_REJECT
              }
            >
              {data?.mapping?.groupHospitals[0]?.isApproved == null &&
                isInstance &&
                data?.mapping?.groupHospitals?.[0]?.statusName != "REJECTED" ? (
                <div className="flex items-center gap-2 flex-1">
                  <button
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-selectedBorder text-primary-foreground text-sm font-bold cursor-pointer"
                    onClick={() => {
                      handleCustomerClick({
                        isParent: false,
                        isNew: data?.mapping?.groupHospitals?.[0]?.isNew,
                        id: Number(data?.mapping?.groupHospitals[0]?.id),
                        active: "groupHospitals",
                      });
                    }}
                  >
                    <Assets.TickIcon />
                    Approve
                  </button>
                  <button
                    className="flex items-center justify-center w-9 h-9 cursor-pointer"
                    onClick={() =>
                      handleApproveChild({
                        statusName: data?.mapping?.groupHospitals?.[0]?.statusName,
                        id: Number(data?.mapping?.groupHospitals[0]?.id),
                        active: "groupHospitals",
                      })
                    }
                  >
                    <Assets.crossCircle />
                  </button>
                </div>
              ) : (
                statusContent(data?.mapping?.groupHospitals[0]?.isApproved)
              )}
            </PermissionWrapper>
          </div>
        )}

        <div className="flex gap-6 border-b border-border mb-3 text-[16px] font-bold">
          {tabs?.map((tb) => {
            return tb.isVisible ? (
              <button
                key={tb.key}
                onClick={() => setActiveTab(tb.key)}
                className={`text-sm font-bold py-3 px-2 border-b-2 transition-colors ${activeTab === tb.key
                  ? "border-[#F7941E] text-[#F7941E] font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                {tb.value}
              </button>
            ) : (
              <></>
            );
          })}
        </div>
        <div className="mx-1 mt-5">
          {activeTabData?.length > 0 ? (
            renderContent()
          ) : data?.mapping?.groupHospitals?.length ? (
            <></>
          ) : (
            <div className="text-center text-sm text-muted-foreground py-8">
              No {(activeTab || "linkages").toLowerCase()} found.
            </div>
          )}
        </div>
      </div>
      {isMappingdone && isInstance && (
        <div className="w-[100%]">
          <Button
            onClick={() => handleContinue()}
            variant="default"
            className="flex-1 text-base font-bold bg-selectedBorder rounded-md text-primary-foreground hover:bg-[#e67c00] w-[100%]"
          >
            Continue
          </Button>
        </div>
      )}

      <StatusPopupModal
        isOpen={isApproverTableopen}
        onClose={() => {
          setIsApproverTableopen(false);
        }}
        title={`${SelectedCustomer?.customerName} | ${SelectedCustomer?.customerType}`}
        description={""}
        showCloseButton={true}
      >
        {getWorkflowRes?.isLoading ? (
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
          <ApprovalProgressPopUp
            data={approvalProgressionData?.length ? approvalProgressionData : []}
          />
        )}
      </StatusPopupModal>

      <StatusPopupModal
        isOpen={isWorkflowTableopen}
        onClose={() => {
          setIsWorkflowTableopen(false);
        }}
        showCloseButton={true}
        className="p-10"
      >
        {getWokflowWithChildrenResponse.isLoading ? (
          <TableShimmer columns={2} rows={3} disableHeader={true} />
        ) : (
          <ApprovalProgressWithChildPopUp
            data={WorkFlowChildData?.length ? WorkFlowChildData : []}
            parentDetails={workflowParentData}
            triggerWorkflowApi={triggerWorkflowApi}
            workflowData={approvalProgressionData?.length ? approvalProgressionData : []}
            isWorkflowLoading={getWorkflowRes?.isLoading}
          />
        )}
      </StatusPopupModal>
    </div>
  );
};
