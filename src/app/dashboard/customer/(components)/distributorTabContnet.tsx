import { Assets } from "@app/components/assets";
import { Input } from "@app/components/ui/input";
import { SetStateAction, use, useEffect, useMemo, useRef, useState } from "react";
import {
  preferredDistributors,
  allDistributors,
  distributorSuggestions,
  divisions,
} from "../(services)/mockAPIRes";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@app/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Button } from "@app/components/ui/button";
import { Checkbox } from "@app/components/ui/checkbox";
import { Label } from "@app/components/ui/label";
import {
  useCityTypesQuery,
  useDistributorListDefaultMarginQuery,
  useDistributorListQuery,
  useGetPreferedDistributorsQuery,
  useLazyDistributorListQuery,
  useLazyOpenDivisionsListQuery,
  useLinkDistributorDivisionMutation,
  useStateTypesQuery,
} from "@app/lib/services/api";
import { id } from "zod/v4/locales";
import { useParams } from "next/navigation";
import { AppRadioGroup, AppSelect, Column, DataTable } from "@app/components";
import Toaster from "@app/components/common/Toaster";
import { distributorItemSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";
import { RootState } from "@app/lib/rtk/store";
import { useSelector } from "react-redux";
import { PERMISSIONS, PermissionWrapper, useHasPermission } from "@app/lib/middleware";
import { WORKFLOWSTATUS } from "@app/lib/ENUM";
import { QueryStatus } from "@reduxjs/toolkit/query";

export const DistributorsComponent = () => {
  const [activeTab, setActiveTab] = useState("Preferred");
  const [searchVisible, setSearchVisible] = useState<{ [key: string]: boolean[] }>({});
  const [searchModalOpen, setSearchModalOpen] = useState<string | null>(null);
  const [selectedDistributor, setSelectedDistributor] = useState<{ [key: string]: any[] }>({});

  const distributors = activeTab === "Preferred" ? preferredDistributors : allDistributors;

  const openSearchBox = (distName: string) => {
    setSearchVisible((prev) => ({
      ...prev,
      [distName]: [...(prev[distName] || []), true],
    }));
  };

  const closeSearchBox = (distName: string, index: number) => {
    setSearchVisible((prev) => {
      const updated = [...(prev[distName] || [])];
      updated.splice(index, 1);
      return { ...prev, [distName]: updated };
    });
  };

  const handleSelectDistributor = (distName: string, index: number, suggestion: any) => {
    setSelectedDistributor((prev) => {
      const updated = [...(prev[distName] || [])];
      updated[index] = suggestion;
      return { ...prev, [distName]: updated };
    });

    setSearchModalOpen(null);

    setSearchVisible((prev) => {
      const updated = [...(prev[distName] || [])];
      updated[index] = false;
      return { ...prev, [distName]: updated };
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Tabs */}
      <div className="flex gap-4">
        {["Preferred", "All"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-medium px-4 py-1 rounded cursor-pointer ${activeTab === tab ? "font-semibold text-[#F7941E]" : "text-muted-foreground"
              }`}
          >
            {tab} Distributors
          </button>
        ))}
      </div>

      {/* Subheading */}
      <p className="text-sm text-muted-foreground flex gap-2">
        Suggested Stockist by MR <Assets.infoIcon className="cursor-pointer" />
      </p>

      {/* Distributor Blocks */}
      <div className="flex flex-col gap-4 w-full">
        {distributors.map((dist, distIdx) => {
          const distributorData = selectedDistributor[dist.name] || [];
          const visibilities = searchVisible[dist.name] || [];

          return (
            <div
              key={distIdx}
              className="bg-muted/20 w-full min-h-[80px] p-3 rounded-md leading-relaxed space-y-4"
            >
              <div className="text-sm font-semibold">{dist.name}</div>

              {/* Loop through all selections or search boxes */}
              {distributorData.map((distEntry, idx) => (
                <div key={idx} className="w-full bg-muted/20 p-3 rounded-md space-y-2">
                  {/* Selected Row View */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold">{distEntry?.name}</span>
                    <div className="flex gap-2 items-center text-sm text-[#F7941E] cursor-pointer">
                      <button className="text-sm font-medium cursor-pointer">Change</button>
                      <Assets.Delete2
                        className="w-5 h-5 cursor-pointer text-muted-foreground"
                        onClick={() => {
                          setSelectedDistributor((prev) => {
                            const updated = [...(prev[dist?.name] || [])];
                            updated.splice(idx, 1);
                            return { ...prev, [dist?.name]: updated };
                          });
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>
                      {distEntry?.code} | {distEntry.city}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="whitespace-nowrap">Margin</label>
                      <div className="relative w-[80px] h-[30px]">
                        <Input
                          type="number"
                          className="pr-9 h-[30px] bg-white border border-muted [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                          %
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* All visible search boxes */}
              {visibilities.map((visible, idx) =>
                visible ? (
                  <div key={`search-${idx}`} className="relative z-10 w-full">
                    <Input
                      type="text"
                      placeholder="Search & Add stockist preference"
                      className="pl-8 pr-8 py-2 border rounded w-full placeholder:truncate"
                      onFocus={() => setSearchModalOpen(`${dist.name}-${idx}`)}
                    />
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 text-disabledDark pointer-events-none">
                      <Assets.Search />
                    </div>
                    <div
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-disabledDark cursor-pointer"
                      onClick={() => closeSearchBox(dist.name, idx)}
                    >
                      <Assets.Cross />
                    </div>

                    {/* Modal below search box */}
                    {searchModalOpen === `${dist.name}-${idx}` && (
                      <div className="mt-2 w-full border rounded bg-white shadow-md z-0 relative">
                        <div className="grid grid-cols-3 text-xs font-semibold border-b px-4 py-2 bg-muted text-muted-foreground">
                          <span>Name</span>
                          <span>Code</span>
                          <span>City</span>
                        </div>
                        {distributorSuggestions.map((suggestion, sIdx) => (
                          <div
                            key={sIdx}
                            onClick={() => handleSelectDistributor(dist.name, idx, suggestion)}
                            className="grid grid-cols-3 px-4 py-2 text-sm border-b last:border-none hover:bg-muted/30 cursor-pointer"
                          >
                            <span>{suggestion.name}</span>
                            <span>{suggestion.code}</span>
                            <span>{suggestion.city}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null
              )}

              {/* + Add Preference (to add more search boxes) */}
              <button
                className="text-sm text-[#F7941E] font-medium mt-1 cursor-pointer"
                onClick={() => openSearchBox(dist.name)}
              >
                + Add Preference
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface LinkageDistributorProps {
  saveDraft: (data: any, action?: string, close?: boolean) => void;
  mappedDraftData: any;
  customerDetails: any;
  // setIsApprovalsSection: (data: boolean) => void;
  setActiveItem: (data: any) => void;
  isChild: boolean;
  instance: any;
  setHandleChange: (data: any) => void;
}

export const LinkageDistributor: React.FC<LinkageDistributorProps> = ({
  saveDraft,
  mappedDraftData,
  customerDetails,
  // setIsApprovalsSection,
  setActiveItem,
  isChild,
  instance,
  setHandleChange,
}) => {
  const useHasPermissionWrapper = (permission: string) => {
    return useHasPermission(permission);
  };

  const customerId = useParams().customerId || 4;
  const [showStokies, setShowStokies] = useState<boolean>(false);
  const [searchVisible, setSearchVisible] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [cityOptions, setCityOptions] = useState<{ label: string; value: string }[]>([]);
  const [stateOptions, setStateOptions] = useState<{ label: string; value: string }[]>([]);
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [citySearchValue, setCitySearchValue] = useState<string>("");
  const [stateSearchValue, setStateSearchValue] = useState<string>("");
  const [activeTab, setActiveTab] = useState("Preferred");
  const Cities = useCityTypesQuery(
    {
      page: 1,
      limit: 100,
      ...(selectedState && { stateIds: selectedState }),
      search: citySearchValue,
    },
    { skip: selectedState == "" || selectedState == null }
  );

  const States = useStateTypesQuery({ page: 1, limit: 100, search: stateSearchValue });

  const [typeOptions, setTypeOptions] = useState<{ label: string; value: string }[]>([]);
  const [selectedType, setSelectedType] = useState<string>("");
  const isInstance = [WORKFLOWSTATUS.INPROGRESS, WORKFLOWSTATUS.PENDING].includes(
    instance?.stepInstances?.[0]?.stepInstanceStatus ?? ("" as any)
  );


  const hasPreferredPermission =
    useHasPermissionWrapper(
      PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_PAGE_VIEW
    ) &&
    (!customerDetails?.stgCustomerId || isInstance);

  const checkLinkeEditAccess =
    useHasPermissionWrapper(
      PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_LINKED_DISTRIBUTOR_ADD
    ) &&
    (!customerDetails?.stgCustomerId || isInstance);

  const checkLinkedPageview =
    useHasPermissionWrapper(
      PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_LINKED_DISTRIBUTOR_PAGE_VIEW
    );

  const hasAllPermission =
    useHasPermissionWrapper(
      PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_PAGE_VIEW
    ) &&
    (!customerDetails?.stgCustomerId || isInstance);
  const defaultMarginList = useDistributorListDefaultMarginQuery(
    { page: 1, limit: 100 },
    { skip: !hasPreferredPermission }
  );

  useEffect(() => {
    if (defaultMarginList.data?.data?.defaultDistributors) {
      const types = defaultMarginList.data?.data?.defaultDistributors?.map((e: any) => {
        return {
          label: e?.distributorType,
          value: e?.distributorTypeId,
        };
      });
      setTypeOptions(types);
    }
  }, [defaultMarginList]);

  useEffect(() => {
    if (hasPreferredPermission) {
      setActiveTab("Preferred");
    } else if (hasAllPermission) {
      setActiveTab("All");
    } else if (checkLinkedPageview) {
      setActiveTab("Linked");
    }
  }, [hasPreferredPermission, hasAllPermission, checkLinkedPageview]);

  const [showSuggession, setShowSuggession] = useState(false);

  const modifyRed = (data: any) => ({
    ...data,
    distributors:
      data?.distributors?.map((d: any) => ({
        ...d,
      })) ?? [],
  });

  const [localmappedDraftData, setLocalmappedDraftData] = useState(() =>
    modifyRed(mappedDraftData)
  );

  useEffect(() => {
    setLocalmappedDraftData(modifyRed(mappedDraftData));
  }, [mappedDraftData]);

  useEffect(() => { }, [localmappedDraftData]);

  // const [marginData, setMarginData] = useState<Record<number, string>>({});

  // const [getOpenDivisionsList, openDivisionsApiRes] = useLazyOpenDivisionsListQuery();

  // useEffect(() => {
  //   if (selectedCustomerId) {
  //     getOpenDivisionsList({ customerId: Number(selectedCustomerId) });
  //   }
  // }, [getOpenDivisionsList, selectedCustomerId]);

  useEffect(() => {
    if (Cities.status == "fulfilled" && Cities?.data) {
      const data = Cities?.data?.data;
      const cityOptions = data.cities.map((city: { id: string; cityName: string }) => ({
        label: city.cityName,
        value: city.id,
      }));
      setCityOptions(cityOptions);
    } else if (Cities.isError) {
      const msg = Cities?.data?.message || "Something went wrong!";
      Toaster({
        type: "warning",
        title: "Failed to load Cities!",
        description: msg,
        duration: 10000,
      });
    }
  }, [Cities]);

  useEffect(() => {
    if (States.isSuccess) {
      const data = States?.data?.data;
      const stateOptions = data.states.map((city: { id: string; stateName: string }) => ({
        label: city.stateName,
        value: city.id,
      }));
      setStateOptions(stateOptions);
    } else if (States.isError) {
      const msg = States?.data?.message || "Something went wrong!";
      Toaster({
        type: "warning",
        title: "Failed to load States!",
        description: msg,
        duration: 10000,
      });
    }
  }, [States]);

  // useEffect(() => {
  //   if (!getDistributorDivision?.data?.data?.customer?.distributorDetails?.length) return;

  //   const apiDistributors = getDistributorDivision.data.data.customer.distributorDetails;

  //   const defaultMargins: Record<number, string> = {};
  //   const defaultSupplyModes: Record<number, number> = {};

  //   apiDistributors.forEach((dist: any) => {
  //     if (dist.id) {
  //       defaultMargins[dist.id] = String(dist.customerDistributorDivisionMargin || "");
  //       defaultSupplyModes[dist.id] = dist.supplyModeId || 0;
  //     }
  //   });
  //   setMarginData((prev) => (Object.keys(prev).length ? prev : defaultMargins));
  // }, [getDistributorDivision.data]);

  const canAddDistributor = useHasPermissionWrapper(
    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_SEARCH_AND_ADD_DISTRIBUTOR
  );

  const addDistributor = (data: any) => {
    if (canAddDistributor) {
      if (
        localmappedDraftData?.distributors?.filter((e: any) => e?.isActive == true)?.length >= 5
      ) {
        Toaster({
          type: "warning",
          title: "Failed to load states!",
          description: "A maximum of 5 distributors can be linked.",
          duration: 10000,
        });

        return;
      }
      setLocalmappedDraftData((prev: any) => {
        const prevList = prev?.distributors ?? [];

        const index = prevList.findIndex((item: any) => item.id == data.id);

        let updatedList;

        if (index !== -1) {
          // ✅ If exists → activate it
          updatedList = prevList.map((item: any, i: number) =>
            i == index ? { ...item, isActive: true } : item
          );
        } else {
          let findOrganizationCode = "SPLL";

          const divisions = data?.divisions?.map((e: any) => e?.organizationCode) || [];

          const hasSPLL = divisions.includes("SPLL");
          const hasSPIL = divisions.includes("SPIL");

          if (hasSPLL && hasSPIL) {
            findOrganizationCode = "Both";
          } else if (divisions.length && divisions.every((code: any) => code === "SPLL")) {
            findOrganizationCode = "SPLL";
          } else if (divisions.length && divisions.every((code: any) => code === "SPIL")) {
            findOrganizationCode = "SPIL";
          }

          updatedList = [
            ...prevList,
            {
              ...data,
              divisions: data?.divisions?.map((e: any) => ({
                ...e,
                ...((e?.organizationCode == findOrganizationCode ||
                  findOrganizationCode == "Both") && {
                  isChecked: true,
                }),
              })),
              organizationCode: findOrganizationCode,
              margin:
                customerDetails?.customerGroupId == 1
                  ? data?.doctorSupplyMargin
                  : data?.hospitalSupplyMargin,
              isActive: true,
              supplyMode: 1,
            },
          ];
        }

        const dataChanges = {
          ...prev,
          distributors: updatedList,
        };
        return dataChanges;
      });
      Toaster({
        type: "success",
        title: "",
        description: "New Distributor added to linked distributor",
        duration: 10000,
      });
    } else {
      Toaster({
        type: "warning",
        title: "Permission Denied",
        description: "You don't have permission to perform this action",
        duration: 10000,
      });
    }
  };

  const column: Column<typeof distributorItemSchema>[] = [
    {
      key: "name",
      label: "Name, Code & City",
      className: "w-[55%] max-w-[55%]",
      render: (val, row) => (
        <div className="overflow-hidden min-w-0">
          <p className="text-sm text-[#2B2B2B] font-medium truncate">{row.name}</p>
          <div className="text-[#777777] overflow-hidden">
            <p className="truncate">
              {row.code}|{row.cityName}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "distributorType",
      label: "Type",
      className: "w-[30%] max-w-[30%]",
      render: (val, row) => {
        return <div className="overflow-hidden truncate">{row?.distributorType ?? "-"}</div>;
      },
    },
    {
      key: "divisions",
      label: " Action ",
      className: "w-[15%] max-w-[15%]",
      render: (val, row) => (
        <PermissionWrapper
          permission={PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_ADD}
        >
          <div
            className="text-sm text-[#F7941E] font-bold cursor-pointer overflow-hidden truncate"
            onClick={() => addDistributor(row)}
          >
            + Add
          </div>
        </PermissionWrapper>
      ),
    },
  ];

  const scrollRef = useRef<{ scrollToTop: () => void }>(null);

  const [fieldpage, setFieldPage] = useState<number>(1);
  const [fieldhasMore, setFieldHasMore] = useState(true);
  const [allSearch, setAllSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(allSearch);
  const [appliedSearch, setAppliedSearch] = useState("");
  const [originalPage, setOriginalPage] = useState<number>(1);
  const [wasSearching, setWasSearching] = useState<boolean>(false);
  const stationCode = useSelector((state: RootState) => state.auth?.stationCode);
  const [ready, setReady] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [scrollLock, setScrollLock] = useState(false);

  const divisionIds = useMemo(() => {
    return mappedDraftData?.divisions?.map((e: any) => e?.divisionId) ?? [];
  }, [mappedDraftData?.divisions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(allSearch);
    }, 400);

    return () => clearTimeout(timer);
  }, [allSearch]);

  useEffect(() => {
    setReady(true);
    
    // Handle search state persistence
    if (debouncedSearch !== appliedSearch) {
      // If we were previously searching and now clearing search, reset to page 1
      if (wasSearching && !debouncedSearch) {
        setWasSearching(false);
        setFieldPage(1);
        setFieldData([]);
        setFieldHasMore(true);
      } 
      // If starting a new search, save current page and reset to page 1
      else if (!wasSearching && debouncedSearch) {
        setOriginalPage(fieldpage);
        setWasSearching(true);
        setFieldPage(1);
        setFieldData([]);
        setFieldHasMore(true);
      }
      
      setAppliedSearch(debouncedSearch);
    }
  }, [debouncedSearch, appliedSearch, wasSearching, fieldpage]);

  useEffect(() => {
    setAppliedSearch(""); // immediately clear when tab changes
    setOriginalPage(1);
    setWasSearching(false);
  }, [activeTab]);

  // return [...data.data.distributors].sort((a: any, b: any) => a?.name?.localeCompare(b?.name));

  const [getDistributors, distributorsResult] = useLazyDistributorListQuery();

  useEffect(() => {
    if (fieldpage == 1) {
      setFieldData([]);
      setFieldHasMore(true);
    }
    getDistributors({
      page: appliedSearch ? 1 : fieldpage,
      limit: 20,
      divisionIds,
      ...(activeTab === "Preferred" &&
        hasPreferredPermission && {
        userId: customerDetails?.createdBy,
        ...(selectedType && { type: String(selectedType) }),
      }),
      search: appliedSearch,
      ...(activeTab === "All" && {
        ...(selectedCity && { cityIds: [Number(selectedCity)] }),
        ...(selectedState && { stateIds: [Number(selectedState)] }),
      }),
    });
  }, [
    fieldpage,
    divisionIds,
    activeTab,
    hasPreferredPermission,
    selectedType,
    customerDetails,
    appliedSearch,
    selectedCity,
    selectedState,
  ]);
  useEffect(() => {
    if (distributorsResult.status === QueryStatus.pending) {
      setIsFetching(true);
    } else if (distributorsResult.status === QueryStatus.fulfilled) {
      setIsFetching(false);
      setScrollLock(false);
      
      if (!distributorsResult.data?.data?.distributors) return;
      setFieldData((prev: any) => {
        if (fieldpage === 1) {
          return distributorsResult.data?.data?.distributors ?? [];
        }
        return [...prev, ...(distributorsResult.data?.data?.distributors ?? [])];
      });

      if (distributorsResult.data?.data?.distributors?.length < 20 && fieldpage > 1) {
        setFieldHasMore(false);
      }
    } else if (distributorsResult.status === QueryStatus.rejected) {
      setIsFetching(false);
      setScrollLock(false);
      // Allow retry on next scroll
    }
  }, [distributorsResult]);


  // const { data, isLoading, isFetching } = useDistributorListQuery(
  //   {
  //     page: fieldpage,
  //     limit: 20,
  //     divisionIds,
  //     ...(activeTab === "Preferred" &&
  //       hasPreferredPermission && {
  //         userId: customerDetails?.createdBy,
  //         ...(selectedType && { type: String(selectedType) }),
  //       }),
  //     search: appliedSearch,
  //     ...(activeTab === "All" && {
  //       ...(selectedCity && { cityIds: [Number(selectedCity)] }),
  //       ...(selectedState && { stateIds: [Number(selectedState)] }),
  //     }),
  //   },
  //   {
  //     skip: !ready,
  //   }
  // );

  const [fieldData, setFieldData] = useState<any[]>([]);

  useEffect(() => {
    setReady(false);
    setAllSearch("");
    setFieldPage(1);
    setFieldData([]);
    setFieldHasMore(true);
    scrollRef.current?.scrollToTop?.();

    // allow state to settle before firing query
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, [activeTab]);

  // useEffect(() => {
  //   if (!data?.data?.distributors) return;

  //   setFieldData((prev) => {
  //     if (fieldpage === 1) {
  //       return data?.data?.distributors;
  //     }
  //     return [...prev, ...data?.data?.distributors];
  //   });

  //   if (data?.data?.distributors?.length < 20 && fieldpage > 1) {
  //     setFieldHasMore(false);
  //   }
  //   setReady(false);
  // }, [data?.data]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollTop = target.scrollTop;
    const scrollHeight = target.scrollHeight;
    const clientHeight = target.clientHeight;

    // Trigger when within 100px of bottom
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

    if (isNearBottom && fieldhasMore && !isFetching && !scrollLock) {
      setScrollLock(true);
      setFieldPage((e) => e + 1);
      setReady(true);
    }
  };

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setSearchModalOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const shoSuggestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (shoSuggestionRef.current && !shoSuggestionRef.current.contains(event.target as Node)) {
        setShowSuggession(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const validateDistributors = (distributors: any[]) => {
    const latest = distributors.map((e: any) => {
      let error = null;

      if (e?.divisions && !e.divisions.some((a: any) => a.isChecked)) {
        error = "division";
      } else if (e?.margin == null || e?.margin === "") {
        error = "margin";
      } else if (e?.supplyMode == null) {
        error = "supplyMode";
      } else if (Number(e?.margin) < 1 || Number(e?.margin) > 100) {
        error = "margin";
      }

      return { ...e, error };
    });

    const active = latest.filter((e: any) => e.isActive !== false);
    const isValid = active.every((e: any) => e.error == null);

    return { latest, active, isValid };
  };

  const handleContinue = () => {
    if (!localmappedDraftData?.distributors?.length) return;

    const { latest, active, isValid } = validateDistributors(localmappedDraftData.distributors);

    setLocalmappedDraftData((prev: any) => ({
      ...prev,
      distributors: latest,
    }));

    if (!isValid) return;

    const distributorsWithoutError = active.map(({ error, ...rest }: any) => rest);

    saveDraft(
      {
        ...mappedDraftData,
        distributors: distributorsWithoutError,
      },
      "distributor"
    );
    if (instance?.stepInstances) {
      setHandleChange(0);
    } else {
      setActiveItem?.("Customer Hierarchy");
    }
  };

  const childAction = (isApproved: boolean) => {
    if (!isApproved) {
      saveDraft(
        {
          ...mappedDraftData,
          isApproved,
        },
        "distributor",
        true
      );
      return;
    }

    // ✅ Approve flow
    if (!localmappedDraftData?.distributors?.length) return;

    const { latest, active, isValid } = validateDistributors(localmappedDraftData.distributors);

    setLocalmappedDraftData((prev: any) => ({
      ...prev,
      distributors: latest,
    }));

    if (!isValid) return;

    const distributorsWithoutError = active.map(({ error, ...rest }: any) => rest);

    saveDraft(
      {
        ...mappedDraftData,
        distributors: distributorsWithoutError,
        isApproved,
      },
      "distributor",
      true
    );
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Tabs */}
      <div className="flex align-left overflow-x-auto no-scrollbar">
        {[
          ...(hasPreferredPermission ? ["Preferred"] : []),
          ,
          ...(hasAllPermission ? ["All"] : []),
          ,
          ...(checkLinkedPageview ? ["Linked"] : []),
        ].map((tab: any) => (
          <button
            key={tab}
            onClick={() => {
              if (!distributorsResult.isLoading) {
                setActiveTab(tab);
                setSelectedState("");
                setSelectedCity("");
                setSelectedType("");
                setFieldPage(1);
              }
            }}
            className={`min-w-[179px] text-lg font-medium  py-2 rounded cursor-pointer ${activeTab === tab
              ? "font-semibold text-[#F7941E] cursor-pointer"
              : "text-muted-foreground cursor-pointer"
              }`}
          >
            {tab} Distributors
          </button>
        ))}
      </div>
      {activeTab === "Preferred" && (
        <>
          <div className="flex justify-between p-1">
            <div className="relative w-full" ref={shoSuggestionRef}>
              <p className="text-base flex gap-2 items-center">
                Suggested Stockist by MR{" "}
                <Assets.infoIcon
                  className="cursor-pointer"
                  onClick={() => {
                    setShowSuggession(!showSuggession);
                  }}
                />
              </p>
              {showSuggession && (
                <div
                  className="absolute w-full shadow-[0px_0px_14px_0px_#00000012] top-[45px] rounded-[12px] z-30 bg-white"
                >
                  <div className="mt-[-26px] ml-[180px]">
                    <Assets.PopupArrow />
                  </div>

                  <div className="p-5 max-h-[300px] overflow-auto">
                    {customerDetails?.suggestedDistributors &&
                      customerDetails?.suggestedDistributors?.map((e: any) => (
                        <>
                          <div className="mb-[10px]">
                            <h5 className="text-[#2B2B2B] font-normal text-[16px]">
                              Stockist name: {e?.distributorName}
                            </h5>
                            <p className="text-[#909090] text-sm">{e?.city}</p>
                          </div>
                        </>
                      ))}
                    {(!customerDetails?.suggestedDistributors ||
                      (customerDetails?.suggestedDistributors &&
                        customerDetails?.suggestedDistributors?.filter(
                          (e: any) => e?.distributorName != ""
                        ).length == 0)) && (
                        <>
                          <h5
                            className="text-[#2B2B2B] font-normal text-base text-center"
                          >
                            Stockist list empty
                          </h5>
                        </>
                      )}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-5">
            <PermissionWrapper
              permission={
                PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_SEARCH_AND_ADD_DISTRIBUTOR
              }
            >
              <div className="relative w-full my-2">
                <input
                  type="text"
                  placeholder="Search distributor name/code here"
                  className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
                  value={allSearch}
                  onChange={(e) => {
                    setAllSearch(e.target.value);
                    setReady(true);
                  }}
                />
                {/* {!allSearch && ( */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Assets.SearchIcon />
                </div>
                {/* )} */}
              </div>
            </PermissionWrapper>
            <div className="w-[200px]">
              <AppSelect
                placeholder="Type"
                options={typeOptions}
                setValue={(value: any) => {
                  if (!distributorsResult.isLoading || distributorsResult.status == "rejected") {
                    setSelectedType(value);
                    setReady(true);
                    setFieldPage(1);
                  }
                }}
                value={selectedType}
                className="w-[100px]"
              />
            </div>
          </div>
          <div
            className="overflow-auto h-[calc(100vh-400px)]"
            onScroll={handleScroll}
          >
            {fieldData?.filter((e) =>
              localmappedDraftData?.distributors
                ? !localmappedDraftData?.distributors
                  .filter((e: any) => e.isActive)
                  .some((d: any) => d.id == e.id)
                : true
            ).length != 0 && (
                <div className="">
                  <DataTable
                    key={activeTab}
                    columns={column}
                    data={fieldData?.filter((e) =>
                      localmappedDraftData?.distributors
                        ? !localmappedDraftData?.distributors
                          .filter((e: any) => e.isActive)
                          .some((d: any) => d.id == e.id)
                        : true
                    )}
                    fixedLayout={true}
                  />
                </div>
              )}

            {distributorsResult.isFetching && fieldData?.length == 0 && (
              <div className="text-sm text-muted-foreground text-center mt-5">Loading...</div>
            )}

            {!distributorsResult.isFetching && fieldData?.length == 0 && (
              <div className="text-sm text-muted-foreground text-center mt-5">No Distributors</div>
            )}
          </div>
        </>
      )}
      {activeTab === "Linked" && (
        <>
          <div className=" p-1  leading-relaxed space-y-4 pb-[80px]">
            {localmappedDraftData?.distributors &&
              localmappedDraftData?.distributors
                ?.filter((e: any) => e.isActive)
                .map((distEntry: any, idx: any) => {
                  const checkedDivisionCount =
                    distEntry?.divisions?.filter((e: any) => e?.isChecked)?.length ?? 0;

                  return (
                    <div key={idx} className="w-full bg-muted/20 p-3 rounded-md space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold">{distEntry?.name}</span>
                        {checkLinkeEditAccess && (
                          <div
                            className="flex gap-2 items-center text-sm text-[#F7941E] cursor-pointer"
                            onClick={() => {
                              setLocalmappedDraftData((prev: any) => {
                                let prevList = prev?.distributors ?? [];
                                prevList = prevList.map((item: any) => {
                                  return {
                                    ...item,
                                    ...{
                                      isActive: distEntry?.id == item?.id ? false : item?.isActive,
                                    },
                                  };
                                });
                                const dataChanges = { ...prev, distributors: prevList };
                                saveDraft(dataChanges, "distributor");
                                return dataChanges;
                              });
                            }}
                          >
                            <button className="text-sm font-medium cursor-pointer">Remove</button>
                            <Assets.Delete2 className="w-5 h-5 cursor-pointer text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>
                          {distEntry?.code} | {distEntry.city}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="whitespace-nowrap">Margin</label>
                          <div className={`relative w-[80px] h-[30px]`}>
                            <Input
                              type="number"
                              value={distEntry?.margin || ""}
                              disabled={!checkLinkeEditAccess}
                              onChange={(e) => {
                                const inputValue = e.target.value;

                                // Allow empty string for clearing
                                if (inputValue === "") {
                                  setLocalmappedDraftData((prev: any) => {
                                    let prevList = prev?.distributors ?? [];
                                    prevList = prevList.map((item: any) => {
                                      return {
                                        ...item,
                                        ...{
                                          margin: distEntry?.id == item?.id ? "" : item?.margin,
                                        },
                                      };
                                    });
                                    const dataChanges = { ...prev, distributors: prevList };
                                    return dataChanges;
                                  });
                                  return;
                                }

                                const numValue = parseFloat(inputValue);

                                // Only update if value is between 0 and 100
                                if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                  setLocalmappedDraftData((prev: any) => {
                                    let prevList = prev?.distributors ?? [];
                                    prevList = prevList.map((item: any) => {
                                      return {
                                        ...item,
                                        ...{
                                          margin:
                                            distEntry?.id == item?.id ? inputValue : item?.margin,
                                        },
                                      };
                                    });
                                    const dataChanges = { ...prev, distributors: prevList };
                                    return dataChanges;
                                  });
                                }
                                // If value is invalid, the input won't update (keeps old value)
                              }}
                              className={`pr-9 h-[30px] bg-white border border-muted [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${distEntry?.error == "margin" ? "border border-red-500" : ""}`}
                            />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                              %
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Dropdowns */}
                      <div className="flex gap-4">
                        <div className="flex gap-2">
                          {/* SPLL/SPIL Dropdown */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild disabled={!checkLinkeEditAccess}>
                              <Button
                                variant="outline"
                                className="w-[80px] justify-between bg-white text-sm text-black"
                              >
                                {distEntry?.organizationCode ?? "SPLL"}
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className=" w-[80px] !min-w-[80px] p-0">
                              {["SPLL", "SPIL", "Both"].map((item) => (
                                <DropdownMenuItem
                                  key={item}
                                  onClick={() => {
                                    setLocalmappedDraftData((prev: any) => {
                                      const prevList = prev?.distributors ?? [];

                                      const updatedList = prevList.map((dis: any) => {
                                        const isMatch = distEntry?.id === dis?.id;

                                        return {
                                          ...dis,
                                          organizationCode: isMatch ? item : dis?.organizationCode,
                                          divisions: isMatch
                                            ? dis?.divisions?.map((division: any) => ({
                                              ...division,
                                              ...(division?.organizationCode == item ||
                                                item == "Both"
                                                ? { isChecked: true }
                                                : { isChecked: false }),
                                            }))
                                            : dis?.divisions, // keep original divisions for others
                                        };
                                      });

                                      const dataChanges = { ...prev, distributors: updatedList };
                                      return dataChanges;
                                    });
                                  }}
                                  className="cursor-pointer"
                                >
                                  {item}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* Division Dropdown */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild disabled={!checkLinkeEditAccess}>
                              <Button
                                disabled={
                                  distEntry?.organizationCode == null || !checkLinkeEditAccess
                                }
                                variant="outline"
                                className={`w-[160px] justify-between bg-white text-sm text-black ${distEntry?.error == "division" ? "border border-red-500" : ""}`}
                              >
                                {checkedDivisionCount > 0
                                  ? `${checkedDivisionCount} ${checkedDivisionCount === 1 ? "Division" : "Divisions"
                                  }`
                                  : "Select Divisions"}

                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[180px]">
                              {(() => {
                                const filteredList =
                                  distEntry?.divisions?.filter(
                                    (e: any) =>
                                      e.organizationCode ===
                                      (distEntry?.organizationCode === "Both"
                                        ? e.organizationCode
                                        : distEntry?.organizationCode)
                                  ) ?? [];

                                // EMPTY MESSAGE
                                if (filteredList.length === 0) {
                                  return (
                                    <div className="py-3 px-4 text-sm text-muted-foreground text-center">
                                      No divisions found
                                    </div>
                                  );
                                }

                                // NORMAL LIST
                                return filteredList.map((option: any, i: number) => {
                                  const id = `division-${i}`;
                                  return (
                                    <div
                                      key={id}
                                      className="flex items-start space-x-2 py-1 gap-2 px-2"
                                    >
                                      <Checkbox
                                        id={id}
                                        checked={option?.isChecked}
                                        onCheckedChange={(checked) =>
                                          setLocalmappedDraftData((prev: any) => {
                                            const prevList = prev?.distributors?.map(
                                              (item: any) => ({
                                                ...item,
                                                divisions:
                                                  distEntry?.id === item?.id
                                                    ? item.divisions.map((division: any) => ({
                                                      ...division,
                                                      isChecked:
                                                        division.divisionId === option.divisionId
                                                          ? checked
                                                          : division.isChecked,
                                                    }))
                                                    : item.divisions,
                                              })
                                            );

                                            return { ...prev, distributors: prevList };
                                          })
                                        }
                                        className="border-muted text-muted-foreground cursor-pointer gap-4"
                                      />
                                      <Label
                                        htmlFor={id}
                                        className="text-sm cursor-pointer flex flex-col leading-tight items-start"
                                      >
                                        <span className="text-left">{option?.divisionName}</span>
                                        <span className="text-muted-foreground text-xs text-left">
                                          {option?.divisionCode}
                                        </span>
                                      </Label>
                                    </div>
                                  );
                                });
                              })()}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <div>
                            <AppRadioGroup
                              name={"supplyMode" + idx}
                              options={[
                                { label: "Net Rate", value: 1 },
                                { label: "Chargeback", value: 2 },
                              ]}
                              disabled={!checkLinkeEditAccess}
                              value={distEntry?.supplyMode ?? ""}
                              onChange={(val) => {
                                setLocalmappedDraftData((prev: any) => {
                                  let prevList = prev?.distributors ?? [];
                                  prevList = prevList.map((item: any) => {
                                    return {
                                      ...item,
                                      ...{
                                        supplyMode:
                                          distEntry?.id == item?.id ? val : item?.supplyMode,
                                      },
                                    };
                                  });
                                  const dataChanges = { ...prev, distributors: prevList };
                                  return dataChanges;
                                });
                              }}
                              vertical={false}
                              size="sm"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {distEntry?.error == "supplyMode" ? (
                          <p className="text-red-500 font-bold">Select The Supply mode</p>
                        ) : distEntry?.error == "margin" ? (
                          <p className="text-red-500 font-bold">Enter valid margin</p>
                        ) : distEntry?.error == "division" ? (
                          <p className="text-red-500 font-bold">Select division</p>
                        ) : (
                          <></>
                        )}
                      </div>
                    </div>
                  );
                })}
          </div>
          {localmappedDraftData?.distributors &&
            localmappedDraftData?.distributors.filter((e: any) => e.isActive).length == 0 ? (
            <>
              <div className="py-3 px-4 text-sm text-muted-foreground text-center">
                No Linked Distributors
              </div>
            </>
          ) : (
            checkLinkeEditAccess && (
              <>
                <PermissionWrapper
                  fallback
                  permission={
                    PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_LINKED_DISTRIBUTOR_ADD
                  }
                >
                  <div
                    className="absolute bottom-0 -mx-6 w-full px-6 py-3 bg-primary-foreground flex justify-between gap-4 cursor-pointer shadow-[0px_0px_5px_0px_#0000001F]"
                  >
                    <Button
                      variant="default"
                      className="flex-1 text-base font-bold bg-selectedBorder rounded-md text-primary-foreground hover:bg-[#e67c00] py-5"
                      onClick={() => handleContinue()}
                    >
                      Finish
                    </Button>
                  </div>
                </PermissionWrapper>
              </>
            )
          )}
        </>
      )}
      {activeTab === "All" && (
        <div className="flex flex-col h-full">
          <div className="flex w-[250px] gap-4">
            <AppSelect
              placeholder="State"
              options={stateOptions}
              setValue={(value: any) => {
                if (!distributorsResult.isLoading || distributorsResult.status == "rejected") {
                  setCityOptions([]);
                  setSelectedState(value);
                  setSelectedCity("");
                  setReady(true);
                  setFieldPage(1);
                }
              }}
              value={selectedState}
              className="w-[120px]"
              setSearchValue={setStateSearchValue}
              searchValue={stateSearchValue}
            />
            <AppSelect
              placeholder="City"
              options={cityOptions}
              setValue={(value: any) => {
                if (!distributorsResult.isLoading || distributorsResult.status == "rejected") {
                  setSelectedCity(value);
                  setReady(true);
                  setFieldPage(1);
                }
              }}
              value={selectedCity}
              className="w-[100px]"
              setSearchValue={setCitySearchValue}
              searchValue={citySearchValue}
            />
          </div>
          <div className="relative w-full my-4">
            <input
              type="text"
              placeholder="Search distributor name/code here"
              className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
              value={allSearch}
              onChange={(e) => setAllSearch(e.target.value)}
            />
            {/* {!allSearch && ( */}
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Assets.SearchIcon />
            </div>
            {/* )} */}
          </div>

          <div
            className="overflow-auto h-[calc(100vh-400px)]"
            onScroll={handleScroll}
          >
            <div className="">
              {fieldData?.filter((e) =>
                localmappedDraftData?.distributors
                  ? !localmappedDraftData?.distributors
                    ?.filter((e: any) => e.isActive)
                    .some((d: any) => d.id == e.id)
                  : true
              )?.length != 0 && (
                  <DataTable
                    columns={column}
                    data={fieldData?.filter((e) =>
                      localmappedDraftData?.distributors
                        ? !localmappedDraftData?.distributors
                          ?.filter((e: any) => e.isActive)
                          .some((d: any) => d.id == e.id)
                        : true
                    )}
                    fixedLayout={true}
                  />
                )}
              {distributorsResult.isFetching && fieldData?.length == 0 && (
                <div className="text-sm text-muted-foreground text-center mt-5">Loading...</div>
              )}
              {!distributorsResult.isFetching && fieldData?.length == 0 && (
                <div className="text-sm text-muted-foreground text-center mt-5">
                  No Distributors
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
