import React, { useCallback, useEffect, useRef, useState } from "react";
import { Assets } from "@app/components/assets";
import { LinkageDistributor } from "./distributorTabContnet";
import { z } from "zod";
import { Button } from "@app/components/ui/button";
import {
  useDivisionBlockUnblockMutation,
  useDivisionsListQuery,
  useFieldListMutation,
} from "@app/lib/services/api/userManagement/api";
import Toaster from "@app/components/common/Toaster";
import { useParams } from "next/navigation";
import { CustomerDetailsSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { useHasPermission } from "@app/lib/middleware/permissionUtils";
import { skipToken } from "@reduxjs/toolkit/query";
import { PERMISSIONS, PermissionWrapper } from "@app/lib/middleware";
import CustomerDataTable from "./dataTable";
import { CompanyUser } from "../(services)/type";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";
import { linkagefeildColumns } from "./sideBarContent";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { CustomerHierarchyTabContent } from "./customerHierarchyTabContent";
import {
  updateCustomerHrhyActiveTab,
  updateCustomerHrhyGRPHSPActiveTab,
} from "@app/lib/services/reducers";
import { WORKFLOWSTATUS } from "@app/lib/ENUM";

// Division item schema
export const DivisionItemSchema = z.object({
  name: z.string(),
  code: z.string(),
});

export const customerHierarchySchema = z.object({
  data: CustomerDetailsSchema,
  // setSidebarCustomerDetails: z.any(),
  setLinkedSelectCustomerId: z.function().args(z.number()).returns(z.void()),
});

export type CustomerHierarchyProps = z.infer<typeof customerHierarchySchema>;

export const CustomHierarchyItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  summary: z.string(),
  hospitalCode: z.string(),
  tableList: z.string(),
  pharmacies: z.array(
    z.object({
      name: z.string(),
      code: z.string(),
      city: z.string(),
    })
  ),
  doctors: z.array(
    z.object({
      name: z.string(),
      code: z.string(),
      city: z.string(),
    })
  ),
});

export type divisionDetails = z.infer<typeof DivisionItemSchema>;
const DivisionArraySchema = z.array(DivisionItemSchema);
type Division = z.infer<typeof DivisionItemSchema>;
export const CustomHierarchyArraySchema = z.array(CustomHierarchyItemSchema);

export type CustomHierarchyItem = z.infer<typeof CustomHierarchyItemSchema>;

interface DivisionsComponentProps {
  selectedCustomerId?: number | string | null;
  selectedDivisions: any;
  setSelectedDivisions: React.Dispatch<React.SetStateAction<string[]>>;
  setDivisionId: React.Dispatch<React.SetStateAction<string[]>>;
  setOpenDivisionsCount: React.Dispatch<React.SetStateAction<number>>;
  saveDraft: any;
  mappedDraftData: any;
  customerDetails: any;
  instance: any;
  isChild: boolean;
  setActiveItem: () => void;
}

interface FieldComponentProps {
  selectedCustomerId: any;
  isStaging: boolean;
  customerDetails: any;
}

const DivisionsComponent: React.FC<DivisionsComponentProps> = ({
  selectedCustomerId,
  selectedDivisions,
  setSelectedDivisions,
  setOpenDivisionsCount,
  setDivisionId,
  saveDraft,
  mappedDraftData,
  customerDetails,
  instance,
  isChild,
  setActiveItem,
}) => {
  // const [getOpenDivisionsList, openDivisionsApiRes] = useLazyOpenDivisionsListQuery();

  const userRole = useSelector((state: RootState) => state.auth?.subrolename);
  const isInstance = [WORKFLOWSTATUS.INPROGRESS, WORKFLOWSTATUS.PENDING].includes(
    instance?.stepInstances?.[0]?.stepInstanceStatus ?? ("" as any)
  );

  const [divisionBlockUnblockApi, divisionBlockUnblockRes] = useDivisionBlockUnblockMutation();

  const [openedDivisions, setOpenedDivisions] = useState<any[]>([]);
  const [otherDivisions, setOtherDivisions] = useState<any[]>([]);
  const [divisionList, setdivisionList] = useState<{
    customerId: number;
    divisionId: number;
    isActive: boolean;
  }>({ customerId: 0, divisionId: 0, isActive: false });

  const hasDivisionPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DIVISION_OTHER_DIVISION_SECTION
    // "customer_edit"
  );
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState("");

  const DivisionListApi = useDivisionsListQuery(
    (hasDivisionPermission && !customerDetails?.stgCustomerId) ||
      (hasDivisionPermission && isInstance)
      ? { limit: 1000, search: search }
      : skipToken
  );

  useEffect(() => {
    setOpenDivisionsCount(openedDivisions.length);
  }, [openedDivisions]);

  // useEffect(() => {
  //   if (selectedCustomerId) {
  //     getOpenDivisionsList({ customerId: Number(selectedCustomerId) });
  //   }
  // }, [getOpenDivisionsList, selectedCustomerId]);
  useEffect(() => {
    if (DivisionListApi.isSuccess && DivisionListApi.data) {
      const divisionsData = DivisionListApi.data ?? [];
      const divisions = divisionsData?.data?.divisions;
      setOtherDivisions(divisions);
    } else if (DivisionListApi.isError) {
      const msg = (DivisionListApi.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: String(msg),
        duration: 5000,
      });
    }
  }, [DivisionListApi]);

  const toggleSelect = (id: string, divisionName: string, divisionCode: string, e: any) => {
    const isChecked = e.target?.checked;

    setSelectedDivisions((prev: any[]) => {
      const index = prev.findIndex((item) => item.divisionId === id);

      const updated = [...prev];

      if (isChecked) {
        // ADD division
        if (index === -1) {
          updated.push({ divisionId: id, divisionName, divisionCode, isOpen: !isInstance });
        }
      } else {
        // REMOVE division
        if (index !== -1) {
          updated.splice(index, 1);
        }
      }

      // Compute "other divisions" excluding already mapped
      const otherdiv = otherDivisions.filter(
        (div) => !mappedDraftData?.divisions?.some((d: any) => d.divisionId === div.divisionId)
      );

      // Set Select All checkbox status
      setCheckedAll(otherdiv.length === updated.length);

      return updated;
    });
  };

  const [checkedAll, setCheckedAll] = useState(false);

  const toggleSelectAll = (checked: boolean) => {
    setCheckedAll(checked);

    if (checked) {
      setSelectedDivisions((prev: any[]) => {
        const updatedList = [...prev];

        otherDivisions.forEach((division) => {
          const exists = updatedList.find((d) => d.divisionId === division.divisionId);

          if (!exists) {
            updatedList.push({
              divisionId: division.divisionId,
              divisionName: division.divisionName,
              divisionCode: division.divisionCode,
              isOpen: !isInstance,
            });
          }
        });

        return updatedList;
      });
    } else {
      setSelectedDivisions(mappedDraftData?.divisions || []);
    }
  };

  const handleContinue = () => {
    if (!selectedCustomerId) return;

    if (selectedDivisions.length === 0) {
      Toaster({
        type: "warning",
        title: "No Divisions Selected",
        description: "Please select at least one division to link.",
        duration: 4000,
      });
      return;
    }
    const dataChanges = { ...mappedDraftData, divisions: selectedDivisions };
    saveDraft(dataChanges, "division");
    setCheckedAll(false);
    setActiveItem?.();
  };

  useEffect(() => {
    setSelectedDivisions(mappedDraftData?.divisions ?? []);
  }, [mappedDraftData]);

  const blockUnblock = (row: any, isActive: boolean) => {
    divisionBlockUnblockApi({
      customerId: Number(row.customerId),
      divisionId: Number(row.divisionId),
      isActive: isActive,
    });
    setdivisionList({
      customerId: Number(row.customerId),
      divisionId: Number(row.divisionId),
      isActive: isActive,
    });
  };

  useEffect(() => {
    if (divisionBlockUnblockRes.status == "fulfilled" && divisionBlockUnblockRes.data) {
      if (divisionBlockUnblockRes?.data?.data.success === true) {
        const dataChanges = {
          ...mappedDraftData,
          divisions: mappedDraftData.divisions.map((e: any) => {
            if (e.divisionId == divisionList.divisionId) {
              return { ...e, isActive: divisionList.isActive };
            }
            return e;
          }),
        };
        saveDraft(dataChanges, "division");

        Toaster({
          type: "success",
          title: "",
          description: divisionBlockUnblockRes?.data?.data.message,
          duration: 4000,
        });
      } else if (divisionBlockUnblockRes?.data?.data.success === false) {
        Toaster({
          type: "warning",
          title: "",
          description: divisionBlockUnblockRes?.data?.data.message,
          duration: 4000,
        });
      }
    } else if (divisionBlockUnblockRes.isError) {
      const msg = (divisionBlockUnblockRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: String(msg),
        duration: 5000,
      });
    }
  }, [divisionBlockUnblockRes]);

  useEffect(() => {
    setSearch("");
    setShowSearch(false);
  }, [selectedCustomerId]);

  const showContinue =
    (hasDivisionPermission || isInstance) &&
    mappedDraftData?.divisions?.length != selectedDivisions.length;

  return (
    <div
      className="h-full flex flex-col justify-between"
    >
      <div className={`flex-1`}>
        <div className="flex gap-1 text-sm -mx-6 h-full">
          {/* Left Column: Opened Divisions */}
          <PermissionWrapper
            permission={[PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DIVISION_REQUESTED_DIVISION]}
          >
            <div
              className={`h-full ${(hasDivisionPermission && !customerDetails?.stgCustomerId) || (hasDivisionPermission && isInstance) ? "" : "flex-1"}`}
            >
              <div className="py-2 px-6 flex justify-between items-center">
                <p className="text-base font-bold">Requested Div</p>
              </div>

              {/* {openDivisionsApiRes.isLoading ? (
            <TableShimmer columns={1} rows={10} />
          ) : ( */}
              <div className="flex flex-col mt-2">
                <div className="sticky top-0 bg-muted/30 text-disabledDark text-sm font-semibold py-2 px-6 z-50">
                  Name & Code
                </div>
                <div
                  className={`overflow-auto hide-scrollbar h-[calc(100vh-${showContinue ? 340 : 270}px)]`}                >
                  {mappedDraftData?.divisions &&
                    mappedDraftData?.divisions?.filter((e: any) => e.isOpen != true).length > 0 ? (
                    mappedDraftData?.divisions
                      .filter((e: any) => e.isOpen != true)
                      ?.sort((a: any, b: any) => a?.divisionName?.localeCompare(b?.divisionName))
                      .map((division: any) => (
                        <div key={division.divisionCode} className="py-2 px-6">
                          <div className="text-sm font-normal text-foreground">
                            {division.divisionName}
                          </div>
                          <div className="text-sm text-disabledDark">{division.divisionCode}</div>
                        </div>
                      ))
                  ) : (
                    <div className="py-4 px-6 text-center text-muted-foreground">
                      No Requested divisions
                    </div>
                  )}
                </div>
              </div>
              {/* )} */}
            </div>
          </PermissionWrapper>
          {/* Right Column: Other Divisions */}
          {((hasDivisionPermission && !customerDetails?.stgCustomerId) ||
            (hasDivisionPermission && isInstance)) && (
              <div className="flex-1 h-full">
                <div className="py-2 px-6 flex justify-between items-center">
                  <p className="text-base font-bold">Other Division</p>
                  {!showSearch && (
                    <button className="cursor-pointer" onClick={() => setShowSearch(true)}>
                      <Assets.SearchIcon />
                    </button>
                  )}

                  {/* <PermissionWrapper
              permission={PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DIVISION_ASSIGN_TO_INSTRA}
            >
              <a href="#" className="text-base text-selectedBorder font-semibold">
                Assign to Instra
              </a>
            </PermissionWrapper> */}
                </div>

                {DivisionListApi.isLoading ? (
                  <TableShimmer columns={1} rows={10} />
                ) : (
                  <div className="flex flex-col border-l border-r border-border ">
                    {showSearch && (
                      <div className="relative w-full my-2">
                        <input
                          type="text"
                          placeholder="Search divisions"
                          className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Assets.SearchIcon />
                        </div>
                      </div>
                    )}
                    <div className="mt-2 sticky top-0 bg-muted/30 text-disabledDark text-sm font-semibold py-2 px-6 z-50">
                      Name & Code
                    </div>
                    <div
                      className={`overflow-auto hide-scrollbar h-[calc(100vh-${showContinue ? 340 : 270}px)]`}
                    >
                      {otherDivisions.length > 0 ? (
                        <>
                          {otherDivisions.filter(
                            (div) =>
                              !mappedDraftData?.divisions?.some(
                                (d: any) => d.divisionId == div.divisionId
                              )
                          )?.length != 0 ? (
                            <label
                              key={"all"}
                              className="flex gap-3 items-start px-6 py-2 cursor-pointer select-none"
                            >
                              <input
                                type="checkbox"
                                checked={checkedAll}
                                onChange={(e) => toggleSelectAll(e?.target?.checked)}
                                className="peer hidden"
                              />
                              <div
                                className="w-4 h-4 mt-1 border border-border rounded-sm flex items-center justify-center
                                  peer-checked:bg-selectedBorder peer-checked:border-selectedBorder
                                  before:content-['✓'] before:text-white before:text-xs before:hidden peer-checked:before:block"
                              ></div>

                              <div>
                                <div className="text-sm font-normal text-foreground">
                                  {"Select All"}
                                </div>
                                {/* <div className="text-sm text-disabledDark">{}</div> */}
                              </div>
                            </label>
                          ) : (
                            <div className="pt-[15px] text-center">
                              No Other divisions
                            </div>
                          )}

                          {otherDivisions
                            .filter(
                              (div) =>
                                !mappedDraftData?.divisions?.some(
                                  (d: any) => d.divisionId == div.divisionId
                                )
                            )
                            ?.sort((a: any, b: any) =>
                              a?.divisionName?.localeCompare(b?.divisionName)
                            )
                            ?.map((division) => (
                              <label
                                key={division.divisionId}
                                className="flex gap-3 items-start px-6 py-2 cursor-pointer select-none"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedDivisions
                                    ?.map((e: any) => e?.divisionId)
                                    .includes(division.divisionId)}
                                  onChange={(e) =>
                                    toggleSelect(
                                      division.divisionId,
                                      division.divisionName,
                                      division.divisionCode,
                                      e
                                    )
                                  }
                                  className="peer hidden"
                                />
                                <div
                                  className="w-4 h-4 mt-1 border border-border rounded-sm flex items-center justify-center
                                  peer-checked:bg-selectedBorder peer-checked:border-selectedBorder
                                  before:content-['✓'] before:text-white before:text-xs before:hidden peer-checked:before:block"
                                ></div>

                                <div>
                                  <div className="text-sm font-normal text-foreground">
                                    {division.divisionName}
                                  </div>
                                  <div className="text-sm text-disabledDark">
                                    {division.divisionCode}
                                  </div>
                                </div>
                              </label>
                            ))}
                        </>
                      ) : (
                        <div className="py-4 px-6 text-center text-muted-foreground">
                          No other divisions found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          <PermissionWrapper
            permission={[PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DIVISION_OPEN_DIVISION]}
          >
            <div
              className={`h-full ${(hasDivisionPermission && !customerDetails?.stgCustomerId) || (hasDivisionPermission && isInstance) ? "" : "flex-1"}`}
            >
              <div className="py-2 px-6 flex justify-between items-center">
                <p className="text-base font-bold">Opened Division</p>
              </div>

              {/* {openDivisionsApiRes.isLoading ? (
            <TableShimmer columns={1} rows={10} />
          ) : ( */}
              <div className="flex flex-col mt-2">
                <div className="sticky top-0 bg-muted/30 text-disabledDark text-sm font-semibold py-2 px-6 z-50">
                  Name & Code
                </div>
                <div
                  className={`overflow-auto hide-scrollbar h-[calc(100vh-${showContinue ? 340 : 270}px)]`}
                >
                  {mappedDraftData?.divisions &&
                    mappedDraftData?.divisions?.filter((e: any) => e.isOpen == true).length > 0 ? (
                    mappedDraftData?.divisions
                      ?.filter((e: any) => e.isOpen == true)
                      ?.sort((a: any, b: any) => a?.divisionName?.localeCompare(b?.divisionName))
                      ?.map((division: any) => (
                        <div key={division.divisionCode} className="py-2 px-6">
                          <div className="text-sm font-normal text-foreground">
                            {division.divisionName}
                          </div>
                          <div className="text-sm text-disabledDark">{division.divisionCode}</div>
                          {division?.isActive !== undefined &&
                            (division.isActive ? (
                              <PermissionWrapper
                                permission={PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_BLOCK_UNBLOCK}
                              >
                                <Button
                                  onClick={() => blockUnblock(division, false)}
                                  variant="outline"
                                  className="text-foreground border-foreground cursor-pointer"
                                >
                                  <Assets.SimpleLock className="w-4 h-4 text-foreground" />
                                  Block
                                </Button>
                              </PermissionWrapper>
                            ) : (
                              <PermissionWrapper
                                permission={PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_BLOCK_UNBLOCK}
                              >
                                <Button
                                  onClick={() => blockUnblock(division, true)}
                                  className="text-danger border border-danger bg-transparent cursor-pointer"
                                >
                                  <Assets.UnLock className="w-4 h-4 text-danger" />
                                  Unblock
                                </Button>
                              </PermissionWrapper>
                            ))}
                        </div>
                      ))
                  ) : (
                    <div className="py-4 px-6 text-center text-muted-foreground">
                      No opened divisions
                    </div>
                  )}
                </div>
              </div>
              {/* )} */}
            </div>
          </PermissionWrapper>
        </div>
      </div>
      {/* Bottom Button */}
      {showContinue && (
        <div
          className="absolute bottom-0 -mx-6  w-full px-6 py-3 bg-primary-foreground flex justify-between gap-4 cursor-pointer shadow-[0px_0px_5px_0px_#0000001F]"
        >
          <Button
            variant="default"
            className="flex-1 text-base font-bold bg-selectedBorder rounded-md text-primary-foreground hover:bg-[#e67c00]"
            onClick={handleContinue}
          >
            Continue
          </Button>
        </div>
      )}
    </div>
  );
};

const FieldComponent: React.FC<FieldComponentProps> = (props) => {
  const { selectedCustomerId, isStaging, customerDetails } = props;

  // mutation to fetch field list
  const [fieldList, { isLoading }] = useFieldListMutation();

  // pagination & data states
  const [fieldpage, setFieldPage] = useState<number>(1);
  const [fieldhasMore, setFieldHasMore] = useState(true);
  const [fieldData, setFieldData] = useState<CompanyUser[]>([]);

  // refs
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const scrollRef = useRef<{ scrollToTop: () => void }>(null);

  const PAGE_SIZE = 20; // items per page

  const getCustomerId = useCallback((): number | undefined => {
    if (
      selectedCustomerId === null ||
      selectedCustomerId === undefined ||
      selectedCustomerId === ""
    ) {
      return undefined;
    }
    const n = Number(selectedCustomerId);
    return Number.isNaN(n) ? undefined : n;
  }, [selectedCustomerId]);

  const loadPage = useCallback(
    async (pageToLoad: number) => {
      const customerId = getCustomerId();
      if (customerId === undefined) return;
      if (!fieldhasMore && pageToLoad !== 1) return;
      if (loadingRef.current) return;

      // stop observing while we load to avoid duplicate calls
      if (sentinelRef.current && observerRef.current) {
        try {
          observerRef.current.unobserve(sentinelRef.current);
        } catch (e) {
          /* ignore */
        }
      }

      try {
        loadingRef.current = true;
        const result = await fieldList({
          page: pageToLoad,
          limit: PAGE_SIZE,
          customerId,
          isStaging: isStaging,
          ...(customerDetails?.createdBy && { userId: customerDetails?.createdBy }),
        }).unwrap();

        const newCompanyusers = result?.data?.companyUsers ?? [];
        if (pageToLoad === 1) {
          setFieldData(newCompanyusers);
        } else {
          setFieldData((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            const filtered = newCompanyusers.filter((u) => !ids.has(u.id));
            return [...prev, ...filtered];
          });
        }

        setFieldHasMore(newCompanyusers.length >= PAGE_SIZE);
      } catch (err) {
        setFieldHasMore(false);
      } finally {
        loadingRef.current = false;
        // re-observe if there's still a sentinel and more pages
        if (sentinelRef.current && observerRef.current && fieldhasMore) {
          try {
            observerRef.current.observe(sentinelRef.current);
          } catch (e) {
            /* ignore */
          }
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fieldList, getCustomerId, fieldhasMore]
  );

  const fetchMore = useCallback(() => {
    if (fieldhasMore && !isLoading) {
      setFieldPage((e) => e + 1);
    }
  }, [fieldhasMore, isLoading]);

  useEffect(() => {
    const customerId = getCustomerId();
    if (customerId === undefined) {
      setFieldData([]);
      setFieldHasMore(true);
      setFieldPage(1);
      return;
    }
    setFieldPage(1);
    setFieldHasMore(true);
    loadPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCustomerId]);

  useEffect(() => {
    if (fieldpage === 1) return;
    const customerId = getCustomerId();
    if (customerId === undefined) return;
    loadPage(fieldpage);
  }, [fieldpage, getCustomerId, loadPage]);

  // check loadingRef and unobserve while loading
  useEffect(() => {
    // clean up any existing observer first
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    const callback: IntersectionObserverCallback = (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (loadingRef.current) return;
        if (!fieldhasMore) return;
        if (observerRef.current && sentinelRef.current) {
          try {
            observerRef.current.unobserve(sentinelRef.current);
          } catch (e) {
            /* ignore */
          }
        }
        fetchMore();
      }
    };

    observerRef.current = new IntersectionObserver(callback, {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    });

    if (sentinelRef.current) observerRef.current.observe(sentinelRef.current);
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [fetchMore, fieldhasMore]);

  return (
    <ScrollWrapper
      className=" overflow-y-auto overflow-x-hidden text-foreground"
      onScrollEnd={fetchMore}
      ref={scrollRef}
    >
      {isLoading && fieldpage === 1 ? (
        <TableShimmer rows={10} columns={3} />
      ) : (
        <div className="mx-6 py-3">
          <CustomerDataTable
            columns={linkagefeildColumns}
            data={fieldData}
            disableRowStripe={false}
            sidebarTable={true}
          />
          <div ref={sentinelRef} />
          {(isLoading || loadingRef.current) && fieldData.length > 0 && (
            <div className="py-4 text-center">Loading more…</div>
          )}
          {!fieldhasMore && fieldData.length > 0 && (
            <div className="py-4 text-center text-sm">No more results</div>
          )}
        </div>
      )}
    </ScrollWrapper>
  );
};

export const MappedContentFooterSchema = z.object({
  label: z.string().optional(),
  onsubmit: z.function().args(z.boolean()).returns(z.void()),
  onContinue: z.function().args(z.boolean()).returns(z.void()),
});

type Props = z.infer<typeof MappedContentFooterSchema>;

export const MappedContentFooter: React.FC<Props> = ({ label, onsubmit, onContinue }) => {
  const customerId = useParams().customerId || 4;

  // const [linkDt, linkDtResponse] = useLinkDistributorDivisionMutation();
  const [btnName, setBtnName] = useState("Continue");

  // useEffect(() => {
  //   if (linkDtResponse.isSuccess) {
  //     Toaster({
  //       type: "success",
  //       title: "",
  //       description: linkDtResponse?.data?.message ?? "Distributor Linked successfully",
  //       duration: 10000,
  //     });
  //     onsubmit(false);
  //     onContinue(false);
  //     setBtnName("Continue");
  //   } else if (linkDtResponse.isError) {
  //     const msg = (linkDtResponse.error as any)?.data?.message;
  //     Toaster({
  //       type: "danger",
  //       title: "",
  //       description: msg ?? "Something went wrong!",
  //       duration: 10000,
  //     });
  //   }
  // }, [linkDtResponse]);

  const handleSubmit = () => {
    if (btnName == "Link Distributors") {
      onsubmit(false);
      setBtnName("Continue");
    } else {
      onContinue(true);
      setBtnName("Link Distributors");
    }
  };

  const renderFooter = () => {
    switch (label) {
      case "Distributors":
        return (
          <Button
            variant="default"
            className="w-full bg-[#F7941E] text-white hover:bg-[#e67c00] cursor-pointer"
            onClick={() => {
              handleSubmit();
            }}
          >
            {btnName}
          </Button>
        );
      // case "Divisions":
      //   return (
      //     <div className="w-full flex justify-between gap-4 cursor-pointer">
      //       {/* <Button
      //         variant="outline"
      //         className="flex-1 text-base font-bold bg-primary-foreground text-selectedBorder border border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-md cursor-pointer"
      //       >
      //         Move to Opened
      //       </Button> */}
      //       <Button
      //         variant="default"
      //         className="flex-1 text-base font-bold bg-selectedBorder rounded-md text-primary-foreground hover:bg-[#e67c00]"
      //       >
      //         Continue
      //       </Button>
      //     </div>
      //   );
      default:
        return null;
    }
  };

  return (
    <div
      className="sticky bottom-0 px-6 py-3 bg-primary-foreground shadow-[0px_0px_5px_0px_#0000001F]"
    >
      {renderFooter()}
    </div>
  );
};

interface MappedContentProps {
  setLabel: any;
  selectedLabel: any;
  sidebarCustomerDetails: any;
  selectedCustomerId: any;
  // setSidebarCustomerDetails: (value: CustomerDetailsSchemaType) => void;
  setLinkedSelectCustomerId?: (data: any) => void;
  mappedDraftData: any;
  saveDraft: (value: any, action?: string, close?: boolean) => void;
  isStaging: boolean;
  instance: any;
  isChild: boolean;
  setHandleChange: (data: any) => void;
  // setIsApprovalsSection: (data: boolean) => void;
}

export const MappedContent = ({
  setLabel,
  selectedLabel,
  sidebarCustomerDetails,
  selectedCustomerId,
  // setSidebarCustomerDetails,
  setLinkedSelectCustomerId,
  mappedDraftData,
  saveDraft,
  // setIsApprovalsSection,
  isStaging,
  instance,
  isChild,
  setHandleChange,
}: MappedContentProps) => {
  const [selectedDivisions, setSelectedDivisions] = useState<any>([]);

  const [linkageFn, setLinkageFn] = useState<(() => void) | null>(null);

  const [openDivisionCount, setOpenDivisionCount] = useState(0);

  const hasDivisonPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DIVISION_PAGE_VIEW
  );
  const hasFieldPermission = useHasPermission(PERMISSIONS.ONBOARDING_LINKAGE_PAGE_FIELD_PAGE_VIEW);
  const hasCustomerHierarchyPermission = useHasPermission(
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_PAGE_VIEW
  );
  const hasDTTabPermission = useHasPermission([
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_PAGE_VIEW,
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_PAGE_VIEW,
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_LINKED_DISTRIBUTOR_PAGE_VIEW,
  ]);

  const mappedItems = [
    { label: "Divisions", icon: Assets.divisionIcon, visible: hasDivisonPermission },
    {
      label: "Distributors",
      icon: Assets.distributorsIcon,
      visible: hasDTTabPermission,
    },
    { label: "Field", icon: Assets.fieldIcon, visible: hasFieldPermission },
    {
      label: "Customer Hierarchy",
      icon: Assets.customerHierarchy,
      visible: hasCustomerHierarchyPermission,
    },
  ].filter((item) => item.visible);
  const [activeItem, setActiveItem] = useState(mappedItems.find((e) => e.label === selectedLabel));
  const [divisionId, setDivisionId] = useState<any[]>([]);
  const dispatch = useDispatch();

  const handleContinue = () => {
    if (
      instance?.stepInstances &&
      instance?.stepInstances?.[0]?.approverValue == "DistributionTeam"
    ) {
      setActiveItem({
        label: "Distributors",
        icon: Assets.distributorsIcon,
        visible: true,
      });
    } else {
      setHandleChange(0);
    }
  };

  const renderContent = (label: string) => {
    switch (label) {
      case "Distributors":
        // return sideModalStatus?.status === "ACTIVE"
        //   ? <LinkageDistributor /> : <DistributorsComponent />
        //   ;
        return (
          <PermissionWrapper
            fallback
            permission={[
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_PAGE_VIEW,
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_LINKED_DISTRIBUTOR_PAGE_VIEW,
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_PAGE_VIEW,
            ]}
          >
            <LinkageDistributor
              customerDetails={sidebarCustomerDetails}
              saveDraft={saveDraft}
              mappedDraftData={mappedDraftData}
              // setIsApprovalsSection={setIsApprovalsSection}
              instance={instance}
              setActiveItem={(type = "Customer Hierarchy") => {
                setActiveItem(mappedItems.find((e) => e.label === type));
              }}
              isChild={isChild}
              setHandleChange={setHandleChange}
            />
          </PermissionWrapper>
        );
      case "Divisions":
        return (
          <DivisionsComponent
            customerDetails={sidebarCustomerDetails}
            selectedCustomerId={selectedCustomerId}
            selectedDivisions={selectedDivisions}
            setSelectedDivisions={setSelectedDivisions}
            setDivisionId={setDivisionId}
            setOpenDivisionsCount={setOpenDivisionCount}
            saveDraft={saveDraft}
            mappedDraftData={mappedDraftData}
            instance={instance}
            isChild={isChild}
            setActiveItem={() => {
              setActiveItem({
                label: "Distributors",
                icon: Assets.distributorsIcon,
                visible: true,
              });
            }}
          />
        );
      case "Field":
        return (
          <FieldComponent
            selectedCustomerId={selectedCustomerId}
            isStaging={isStaging}
            customerDetails={sidebarCustomerDetails}
          />
        );
      case "Customer Hierarchy":
        return (
          <PermissionWrapper
            fallback
            permission={
              PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_PAGE_VIEW
            }
          >
            <CustomerHierarchyTabContent
              data={sidebarCustomerDetails}
              saveDraft={saveDraft}
              mappedDraftData={mappedDraftData}
              // setSidebarCustomerDetails={setSidebarCustomerDetails}
              setLinkedSelectCustomerId={setLinkedSelectCustomerId}
              handleContinue={() => handleContinue()}
            />
          </PermissionWrapper>
        );
      // case "Hospital":
      //   return <HospitalComponent />;
      default:
        return null;
    }
  };

  const handleTabselection = (item: any) => {
    dispatch(updateCustomerHrhyActiveTab(""));
    dispatch(updateCustomerHrhyGRPHSPActiveTab(""));
    // if (divisionId.length > 0) {
    //   setActiveItem(item);
    //   if (setLabel) setLabel(item?.label);
    // } else if (item?.label === "Customer Hierarchy" || item?.label === "Divisions") {
    setActiveItem(item);
    setLabel(item?.label);
    // if (setLabel) setLabel(item?.label);
    // }
  };
  return (
    <div className="flex flex-col gap-4 px-6 py-3 pb-0 h-[100%]">
      {/* Scrollable Row */}
      <div
      className="flex gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] sticky top-0 pt-[13px] z-[5] bg-white max-h-[71px]"
      >
        {mappedItems.map((item) => (
          <button
            key={item.label}
            onClick={() => handleTabselection(item)}
            className={`min-w-max border rounded-md px-4 py-2 text-sm flex flex-row items-center gap-2 cursor-pointer ${activeItem?.label === item.label
              ? "font-bold border border-selectedBorder bg-selectedBorder/10 "
              : "font-normal border border-border text-disabledDark"
              } 
            ${activeItem?.label === "Divisions" ? ((item.label === "Distributors" || item.label === "Field") && !(mappedDraftData?.divisions && mappedDraftData?.divisions.length > 0) ? "opacity-50 pointer-events-none" : "") : ""} `}
          >
            <item.icon
              className={`w-4 h-4  ${activeItem?.label === item.label ? "text-foreground" : "text-disabledDark"
                }`}
            />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Selected Content */}
      <div className="text-sm h-[calc(100%-71px)]">
        {renderContent(activeItem?.label ?? "")}
      </div>
    </div>
  );
};
