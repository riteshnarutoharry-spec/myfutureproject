"use client";
import { JSX, useEffect, useRef, useState } from "react";
import { Header, Toolbar, Wrapper, DataTable } from "@app/components";
import { DateRange } from "react-day-picker";
import { Column } from "@app/models/componentSchema";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import { Download, Eye, Loader, MapPin, Plus } from "lucide-react";
import CustomerDataTable from "./(components)/dataTable";
import { customerTableData } from "./(services)/mockAPIRes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@app/components/ui/dropdown-menu";
import {
  customerSchema,
  Filter,
  CustomerSchema,
  StatusType,
  TypeSchema,
  Category,
  SubCategory,
  City,
  State,
  Tab,
} from "./(services)/type";
import DocumentViewer from "@app/components/common/modals/documentViewer";
import { useRouter, useSearchParams } from "next/navigation";
import Toaster from "@app/components/common/Toaster";
import {
  useCityTypesQuery,
  useCustomerBlockUnblockMutation,
  useCustomerListingMutation,
  useCustomerListStagingMutation,
  useCustomerTypesQuery,
  useDownloadFileWithS3LinkApiMutation,
  useGetCustomerCountByStatusQuery,
  useGetApproverQuery,
  useGetOnboardingCustomerStatusQuery,
  useGetApproverAllTypesMutation,
  useCustomerGroupQuery,
  useGetAllDocumentListQuery,
  useStgCustomerByIdMutation,
  useStateTypesQuery,
  useGetLinkedChildCustomerDetailsMutation,
} from "@app/lib/services/api";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { CustomerItem, workflowItem } from "@app/lib/services/api/userManagement/apiTypes";
import { CustomerActionButton } from "./(components)/customerActionButtons";
import { Spinner } from "@app/components";
import { downloadFileWithLink, downloadZip } from "@app/lib/utils";

interface CustomerMapping {
  doctors?: any[];
  hospitals?: any[];
  groupHospitals?: any[];
  pharmacy?: any[];
}

import { CustomerWaitingForApprovalTabEnum, STATUS } from "@app/lib/ENUM";
import { format } from "date-fns";
import { PERMISSIONS, PermissionWrapper, useFilterTabsByPermission } from "@app/lib/middleware";
import { useHasPermission } from "@app/lib/middleware/permissionUtils";
import { StatusPopupModal } from "@app/components/common/statusModal";
import { motion } from "motion/react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { CustomerWaitingForApprovalTabs } from "@app/components/common/tabbedStatusSelector";
import { useDeleteDraftMutation } from "@app/lib/services/api/customer/api";
import { setCustomerDivisionIds, setDoctorSupplyId, setProgressPopUpExpandId } from "@app/lib/services/reducers";
import ApprovalProgressPopUp from "@app/components/common/ApprovalProgressPopUp";
import { TableCell, TableRow } from "@app/components/ui/table";
import z from "zod";
import { HoverPopover } from "@app/components/ui/popover";
import CustomerLinkage from "./(components)/customerLinkage";
import ApprovalProgressWithChildPopUp from "@app/components/common/ApprovalProgressWithChildPopUp";
import OpenCutomerLinkage from "./(components)/openCustomerDetails";

function Customer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filteredData, setFilteredData] = useState<CustomerSchema[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [previewFileName, setPreviewFileName] = useState("");
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [openRowCustomerName, setOpenRowCustomerName] = useState<string | null>(null);
  // const [typeCodeFilter, setTypeCodeFilters] = useState<string[]>([]);
  const [customerGroupFilter, setCustomerGroupFilter] = useState<number[]>([]);
  const [categoryCodeFilters, setCategoryCodeFilters] = useState<string[]>([]);
  const [subCategoryCodeFilters, setSubCategoryCodeFilters] = useState<string[]>([]);
  const [stateFilter, setStateFilter] = useState<number[]>([]);
  const [cityFilter, setcityFilter] = useState<number[]>([]);
  const [stateMap, setStateMap] = useState<Record<string, number>>({});
  const [cityMap, setCityMap] = useState<Record<string, number>>({});
  const [statusIdFilter, setStatusIdFilter] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<{ url: string; name: string } | null>(null);
  const [workflowParentData, setWorkflowParentData] = useState<any>();
  const [statusTypes, setStatusTypes] = useState<StatusType[]>([]);
  const [types, setTypes] = useState<TypeSchema[]>([]);
  const [customerGroups, setCustomerGroups] = useState<StatusType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  const [openCustomerDetails, setOpenCustomerDetails] = useState<any>(null);

  const [filteredCategories, setFilteredCategories] = useState<
    { key: number; label: string; value: string }[]
  >([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState<
    { key: number; label: string; value: string }[]
  >([]);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string | string[] | undefined>
  >({});
  const [sort, setSort] = useState<{ by: string | null; direction: "asc" | "desc" | null }>({
    by: null,
    direction: "asc",
  });

  const doctorSupplyId = useSelector((state: RootState) => state.auth?.doctorSupplyId);

  // const [stgIds, setStgIds] = useState<number[]>([]);
  const [isStagingCustomer, setIsStagingCustomer] = useState(false);
  const [instanceId, setInstanceId] = useState<any>();
  const [customerName, setSelectedCustomerName] = useState<string>();
  const [customerType, setSelectedCustomerType] = useState<string>();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [CustomerListingApi, customerListingRes] = useCustomerListingMutation({});
  const [ChildCustomerListingApi, childCustomerListingRes] = useStgCustomerByIdMutation({});

  const [CustomerStagedListingApi, CustomerStagedRes] = useCustomerListStagingMutation({});
  const {
    data: customerCountData,
    isSuccess: isCountSuccess,
    isError: isCountError,
    error: countError,
    refetch: refetchCustomerCount,
  } = useGetCustomerCountByStatusQuery();

  const { data, isLoading, isFetching, isSuccess } = useGetApproverQuery(
    instanceId ? { instanceId } : skipToken
  );
  const [getWorkflowAPI, getWorkflowRes] = useGetApproverAllTypesMutation();
  const [getWokflowWithChildren, getWokflowWithChildrenResponse] =
    useGetLinkedChildCustomerDetailsMutation({});
  const [approvalProgressionData, setApprovalProgressionData] = useState<workflowItem[]>();
  const [WorkFlowChildData, setWorkFlowChildData] = useState<CustomerItem[]>();
  const [customerBlockUnblockApi, customerBlockUnblockRes] = useCustomerBlockUnblockMutation({});
  const [isApproverTableopen, setIsApproverTableopen] = useState<any>();
  const [isWorkflowTableopen, setIsWorkflowTableopen] = useState<any>();
  const accessToken = useSelector((state: RootState) => state.auth?.accessToken);
  const [stageId, setStageId] = useState<string>();
  const [secondaryTab, setSecondaryTab] = useState<any>(CustomerWaitingForApprovalTabEnum.NEW);

  const [draftDeleteReq, draftDeleteRes] = useDeleteDraftMutation();
  const dispatch = useDispatch();
  const CustomerGroup = useCustomerGroupQuery();
  const [expandedId, setExpandedId] = useState<any>(null);

  const useHasPermissionWrapper = (permission: string) => {
    return useHasPermission(permission);
  };
  const unverifiedEdit = useHasPermissionWrapper(
    PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_EDIT
  );

  useEffect(() => {
    if (CustomerGroup?.data?.data?.length) {
      const data = CustomerGroup?.data?.data?.find(
        (group: any) => group.customerGroupCode === "DSUP"
      );
      if (data) {
        dispatch(setDoctorSupplyId(data?.customerGroupId));
      }
      setCustomerGroups([
        ...CustomerGroup?.data?.data.map((group: any) => ({
          key: group.customerGroupCode,
          label: group.customerGroupName,
          value: String(group.customerGroupId),
        })),
      ]);
    }
  }, [CustomerGroup]);

  useEffect(() => {
    if (isCountSuccess && customerCountData?.data) {
      setTabCounts({
        all: customerCountData.data.allCount ?? 0,
        waiting: customerCountData.data.waitingForApprovalCount ?? 0,
        notOnboarded: customerCountData.data.notOnBoardCount ?? 0,
        unverified: customerCountData.data.unverifiedCount ?? 0,
        rejected: customerCountData.data.rejectedCount ?? 0,
        doctorSupply: customerCountData.data.doctorSupplyCount ?? 0,
        draft: customerCountData.data.draftCount ?? 0,
      });
    }

    if (isCountError) {
      Toaster({
        type: "danger",
        title: "",
        description: (countError as any)?.data?.message ?? "Something went wrong!",
        duration: 10000,
      });
    }
  }, [isCountSuccess, isCountError, customerCountData]);

  // Payload for CustomerStagedListingApi
  const buildStagedListingPayload = (statusKey: keyof typeof STATUS) => ({
    page,
    limit: pageSize,
    statusIds: [STATUS[statusKey]],
    ...(debouncedSearch && { searchText: debouncedSearch }),
    ...(stateFilter.length > 0 && { stateIds: stateFilter }),
    ...(cityFilter.length > 0 && { cityIds: cityFilter }),
    ...(categoryCodeFilters?.includes('DOCT') && {
      typeCode: ['DOCT'],
    }),
    ...(customerGroupFilter.length > 0 && { customerGroupIds: customerGroupFilter }),
    ...(categoryCodeFilters?.filter(c => c !== 'DOCT')?.length && {
      categoryCode: categoryCodeFilters.filter(c => c !== 'DOCT'),
    }),
    ...(subCategoryCodeFilters && { subCategoryCode: subCategoryCodeFilters }),
    ...(dateRange && {
      startDate: dateRange.from ? format(dateRange.from, "yyyy-MM-dd'T'HH:mm:ss'Z'") : undefined,
      endDate: dateRange.to ? format(dateRange.to, "yyyy-MM-dd'T'HH:mm:ss'Z'") : undefined,
    }),
    sortBy: sort.by ?? "",
    sortDirection: (sort.direction?.toUpperCase() as "ASC" | "DESC") ?? "ASC",
    filter: selectedTab === "PENDING" ? secondaryTab || undefined : undefined,
  });

  useEffect(() => {
    if (customerBlockUnblockRes.isSuccess) {
      if (selectedTab === "PENDING" || selectedTab === "REJECTED") {
        CustomerStagedListingApi(buildStagedListingPayload(selectedTab));
      } else {
        _refrechData();
        Toaster({
          type: "success",
          title: "",
          description: customerBlockUnblockRes.data.message ?? "Something went wrong!",
          duration: 10000,
        });
      }
    } else if (customerBlockUnblockRes.isError) {
      const msg = (customerBlockUnblockRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerBlockUnblockRes]);

  const handleStatusClick = (
    instanceId: any,
    customerName: string,
    customerType: string,
    type: number,
    isStaging: boolean | undefined
  ) => {
    setSelectedCustomerName(customerName);
    setSelectedCustomerType(customerType);
    if ((isStaging || selectedTab == "PENDING") && instanceId) {
      getWokflowWithChildren({
        instanceId,
      });
      setStageId(instanceId);
    } else if (instanceId) {
      getWorkflowAPI({
        moduleRecordIds:
          typeof instanceId === "string" || typeof instanceId === "number"
            ? [instanceId]
            : instanceId,
        moduleName: ["NEW_CUSTOMER_ONBOARDING", "EXISTING_CUSTOMER_ONBOARDING"],
      });
    }
    if (instanceId) {
      if (isStaging || selectedTab == "PENDING") {
        setIsWorkflowTableopen(true);
      } else {
        setIsApproverTableopen(true);
      }
    }
  };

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
    getWorkflowAPI({
      moduleRecordIds: Array.isArray(instanceId)
        ? instanceId.map(Number) as [number, ...number[]]
        : [Number(instanceId)],
      moduleName: ["NEW_CUSTOMER_ONBOARDING", "EXISTING_CUSTOMER_ONBOARDING"],
    });
  };

  useEffect(() => {
    if (getWokflowWithChildrenResponse.isSuccess) {
      if (getWokflowWithChildrenResponse?.data?.data && Object.keys(getWokflowWithChildrenResponse.data.data).length > 0) {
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

  useEffect(() => {
    if (!isSuccess) return;
    setApprovalProgressionData(data?.data);
  }, [isSuccess, isFetching, data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(search);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (selectedTab === "PENDING" || selectedTab === "REJECTED" || selectedTab === "DRAFT") {
      CustomerStagedListingApi(buildStagedListingPayload(selectedTab));
    } else {
      if (selectedTab) {
        CustomerListingApi({
          ...(debouncedSearch && { searchText: debouncedSearch }),
          ...(categoryCodeFilters?.includes('DOCT') && {
            typeCode: ['DOCT'],
          }),
          ...(customerGroupFilter.length > 0 && { customerGroupIds: customerGroupFilter }),
          ...(categoryCodeFilters?.filter(c => c !== 'DOCT')?.length && {
            categoryCode: categoryCodeFilters.filter(c => c !== 'DOCT'),
          }),
          ...(subCategoryCodeFilters && { subCategoryCode: subCategoryCodeFilters }),
          ...(statusIdFilter && { statusIds: statusIdFilter }),
          ...(stateFilter.length > 0 && { stateIds: stateFilter }),
          ...(cityFilter.length > 0 && { cityIds: cityFilter }),
          ...(["UNVERIFIED", "NOT_ONBOARDED", "REJECTED"].includes(selectedTab) && {
            statusIds: [STATUS[selectedTab as keyof typeof STATUS]],
          }),
          ...(selectedTab === "DOCTORSUPPLY" ? { statusIds: [STATUS.ACTIVE] } : {}),
          ...(dateRange
            ? {
              startDate: dateRange.from
                ? format(dateRange.from, "yyyy-MM-dd'T'HH:mm:ss'Z'")
                : undefined,
              endDate: dateRange.to
                ? format(dateRange.to, "yyyy-MM-dd'T'HH:mm:ss'Z'")
                : undefined,
            }
            : {}),
          ...(selectedTab === "All" ? { isAll: true } : {}),
          page: page,
          limit: pageSize,
          sortBy: sort.by ? sort.by : "",
          sortDirection: sort.direction ? (sort.direction.toUpperCase() as "ASC" | "DESC") : "ASC",
          customerGroupId: selectedTab === "DOCTORSUPPLY" ? doctorSupplyId : undefined,
        });
      }
    }
  }, [
    page,
    pageSize,
    debouncedSearch,
    selectedTab,
    // typeCodeFilter,
    customerGroupFilter,
    categoryCodeFilters,
    subCategoryCodeFilters,
    statusIdFilter,
    sort,
    dateRange,
    secondaryTab,
  ]);
  useEffect(() => {
    if (customerListingRes.isSuccess) {
      if (customerListingRes.data.data.customers) {
        const customers = customerListingRes?.data?.data?.customers;
        customers?.map((x) => {
          return { ...x, showRowMark: x?.childStageId?.length ? true : false };
        });
        setFilteredData(
          customers?.map((x) => {
            return { ...x, showRowMark: x?.childStageId?.length ? true : false };
          })
        );
        setExpandedId(null);
      }
      if (customerListingRes.data.data.total) {
        setTotalRecords(customerListingRes.data.data.total);
      }
    } else if (customerListingRes.isError) {
      setFilteredData([]);
      const msg = (customerListingRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerListingRes]);

  useEffect(() => {
    if (childCustomerListingRes.isSuccess) {
      if (childCustomerListingRes?.data.data.customers) {
        const customers = childCustomerListingRes?.data?.data?.customers;
      }
    } else if (childCustomerListingRes.isError) {
      const msg = (childCustomerListingRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [childCustomerListingRes]);

  useEffect(() => {
    if (CustomerStagedRes.isSuccess) {
      if (CustomerStagedRes.data.data.customers) {
        setFilteredData(CustomerStagedRes.data.data.customers);
      }
      if (CustomerStagedRes.data.data.total) {
        setTotalRecords(CustomerStagedRes.data.data.total);
      }
    } else if (CustomerStagedRes.isError) {
      setFilteredData([]);
      const msg = (CustomerStagedRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [CustomerStagedRes]);

  const onTabChange = (val: string) => {
    setSelectedTab(val);
    setPage(1);
    setExpandedId(null);
  };

  useEffect(() => {
    if (selectedTab === "PENDING" || selectedTab === "REJECTED" || selectedTab === "DRAFT") {
      if (CustomerStagedRes.data) {
        setFilteredData(CustomerStagedRes.data.data.customers);
      }
    } else {
      if (customerListingRes.data) {
        setFilteredData(customerListingRes.data.data.customers);
      }
    }
  }, [selectedTab, customerTableData]);

  const onPageChange = (page: number) => {
    setPage(page);
  };
  const onPageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    const maxPage = Math.ceil(totalRecords / newPageSize);
    if (page > maxPage) {
      setPage(maxPage);
    } else {
      setPage(1);
    }
  };
  const onApplyFilters = (val: Filter) => {
    const {
      customerGroup = [],
      category = [],
      status = [],
      state = [],
      city = [],
    } = selectedFilters;
    setPage(1);
    setPageSize(10);
    setCustomerGroupFilter(
      customerGroups.filter((t) => customerGroup.includes(t.label)).map((t) => Number(t.value))
    );

    setCategoryCodeFilters(categories.filter((c) => category.includes(c.label)).map((c) => c.code));

    setSubCategoryCodeFilters(
      subCategories.filter((s) => category.includes(s.label)).map((s) => s.code)
    );

    setStatusIdFilter(
      statusTypes
        .filter((s) => status.includes(s.label))
        .map((s) => s.value)
        .map((s) => Number(s))
    );
    const toArray = (val?: string | string[]) =>
      Array.isArray(val) ? val : val ? [val] : [];

    setStateFilter(
      toArray(state)
        .map((name) => stateMap[name])
        .filter((id): id is number => Boolean(id))
    );

    setcityFilter(
      toArray(city)
        .map((name) => cityMap[name])
        .filter((id): id is number => Boolean(id))
    );
  };

  const onClreaFilter = () => {
    // setTypeCodeFilters([]);
    setCategoryCodeFilters([]);
    setCustomerGroupFilter([]);
    setSubCategoryCodeFilters([]);
    setStatusIdFilter([]);
    setStateFilter([]);
    setcityFilter([]);
    setPage(1);
    setPageSize(10);
  };

  const onFiltersChange = (val: Record<string, any>) => {
    const selectedTypes: string[] = val.type || [];
    const selectedCategories: string[] = val.category || [];
    const selectedSubCategories: string[] = val.subCategory || [];

    // if (selectedTypes.length > 0) {
    //   selectedCategories = selectedCategories.filter((cat) =>
    //     categories.some((c) => c.label === cat && selectedTypes.includes(c.typeLabel))
    //   );
    // }

    // if (selectedTypes.length > 0 || selectedCategories.length > 0) {
    //   selectedSubCategories = selectedSubCategories.filter((sub) =>
    //     subCategories.some(
    //       (s) =>
    //         s.label === sub &&
    //         (selectedTypes.length === 0 || selectedTypes.includes(s.typeLabel)) &&
    //         (selectedCategories.length === 0 || selectedCategories.includes(s.categoryLabel))
    //     )
    //   );
    // }

    // let filteredCats = categories;
    // if (selectedTypes.length > 0) {
    //   filteredCats = categories.filter((c) => selectedTypes.includes(c.typeLabel));
    // }

    // setFilteredCategories(filteredCats);

    // let filteredSubs = subCategories;
    // if (selectedTypes.length > 0) {
    //   filteredSubs = filteredSubs.filter((s) => selectedTypes.includes(s.typeLabel));
    // }
    // if (selectedCategories.length > 0) {
    //   filteredSubs = filteredSubs.filter((s) => selectedCategories.includes(s.categoryLabel));
    // }

    // setFilteredSubCategories(filteredSubs);

    const cleanedFilters = {
      ...val,
      category: selectedCategories,
      subCategory: selectedSubCategories,
    };
    setSelectedFilters(cleanedFilters);
  };
  const onChangeDateRange = (dateRange: DateRange) => {
    setDateRange(dateRange);
  };

  const CustomerTypeApi = useCustomerTypesQuery();
  useEffect(() => {
    if (CustomerTypeApi.isSuccess) {
      if (CustomerTypeApi.data?.data?.customerType) {
        const customerTypes = CustomerTypeApi.data.data.customerType;
        const CATEGORY_LABEL_MAP: Record<string, string> = {
          "Private - Clinic": "Clinics",
          "Private - Group Hospital/CBU": "Group Hospital (CBU)",
          "Only Retail": "Retail Pharmacy",
          "Retail Cum Wholesaler": "Retail Cum Wholesale Pharmacy",
          "Only Wholesaler": "Wholesale Pharmacy",
          "Private - Individual Hospital": "Individual Hospital",
          Govt: "Govt Hospital",
          "Doctor/Clinic": "Doctor/Clinic",
        };
        // main types
        const typeList = customerTypes.map((type: any) => ({
          key: type.id,
          label: CATEGORY_LABEL_MAP[type.name] ?? type.name,
          value: String(type.id),
          code: type.code,
        }));
        setTypes(typeList);

        const categoryList = [
          ...customerTypes.flatMap((type: any) =>
            type.customerCategories
              .filter((cat: any) => cat.name !== "Private")
              .map((cat: any) => ({
                key: cat.id,
                label: CATEGORY_LABEL_MAP[cat.name] ?? cat.name,
                value: String(cat.id),
                code: cat.code,
                typeId: type.id,
                typeLabel: type.name,
              }))
          ),
          ...typeList.filter((item: any) => item.label === "Doctor/Clinic"),
        ];
        setCategories(categoryList);
        setFilteredCategories(categoryList);

        const subCategoryList = customerTypes.flatMap((type: any) =>
          type.customerCategories.flatMap((cat: any) =>
            (cat.customerSubcategories || []).map((sub: any) => ({
              key: sub.id,
              label: CATEGORY_LABEL_MAP[sub.name] ?? sub.name,
              value: String(sub.id),
              code: sub.code,
              categoryId: cat.id,
              categoryLabel: cat.name,
              typeId: type.id,
              typeLabel: type.name,
            }))
          )
        );
        setSubCategories(subCategoryList);
        setFilteredSubCategories(subCategoryList);
      }
    } else if (CustomerTypeApi.isError) {
      const msg = (CustomerTypeApi.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [CustomerTypeApi]);

  const customerStatueApi = useGetOnboardingCustomerStatusQuery();
  useEffect(() => {
    if (customerStatueApi.isSuccess) {
      const statusType = customerStatueApi?.data?.data;
      setStatusTypes([
        ...statusType
          // .filter((type: any) => ["ACTIVE", "PENDING", "LOCKED"].includes(type.name?.toUpperCase()))
          .map((type: any) => ({
            key: type.code,
            label: type.name?.toUpperCase(),
            value: String(type.id),
          })),
        // { key: "LOK", label: "LOCKED", value: "" },
      ]);
    } else if (customerStatueApi.isError) {
      const msg = (customerStatueApi.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [customerStatueApi]);

  const [debouncedSearchState, setDebouncedSearchState] = useState("");
  const [debouncedSearchCity, setDebouncedSearchCity] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");

  const Cities = useCityTypesQuery({
    page: 1,
    limit: 100,
    ...(debouncedSearchCity && { search: debouncedSearchCity }),
  });
  const States = useStateTypesQuery({
    page: 1,
    limit: 100,
    ...(debouncedSearchState && { search: debouncedSearchState }),
  });
  const [stateList, setStateList] = useState<State[]>([]);
  const [cityList, setCityList] = useState<City[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchState(searchState);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchState]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchCity(searchCity);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchCity]);
  useEffect(() => {
    if (States?.data?.data) {
      const state = States.data.data.states.map((e) => ({
        id: e.id,
        stateName: e.stateName,
      }));
      setStateList(state);
    }
    if (States?.data?.data?.states) {
      const map: Record<string, number> = {};
      States.data.data.states.forEach((s: any) => {
        map[s.stateName] = s.id;
      });
      setStateMap((prev) => ({ ...prev, ...map }));
    }
  }, [States]);

  useEffect(() => {
    if (Cities?.data?.data) {
      const city = Cities.data.data.cities.map((e) => ({
        id: e.id,
        cityName: e.cityName,
      }));
      setCityList(city);
    }
    if (Cities?.data?.data?.cities) {
      const map: Record<string, number> = {};
      Cities.data.data.cities.forEach((c: any) => {
        map[c.cityName] = c.id;
      });
      setCityMap((prev) => ({ ...prev, ...map }));
    }
  }, [Cities]);

  const [filters, setFilters] = useState<Filter[]>([
    {
      key: "customerGroup",
      label: "Customer Group",
      type: "multiple",
      options: [],
      default: "",
    },
    {
      key: "status",
      label: "Status",
      type: "multiple",
      options: [],
      default: "",
    },
    {
      key: "category",
      label: "Category",
      type: "multiple",
      options: [],
      default: "",
    },
    // {
    //   key: "subCategory",
    //   label: "Sub-Category",
    //   type: "multiple",
    //   options: [],
    //   default: "",
    // },
    {
      key: "state",
      label: "State",
      type: "multiple",
      options: [],
      default: "",
      searchable: true,
      emptyMessage: "No State Found",
      searchValue: "",
    },
    {
      key: "city",
      label: "City",
      type: "multiple",
      options: [],
      default: "",
      searchable: true,
      emptyMessage: "No City Found",
      searchValue: "",
    },
  ]);

  useEffect(() => {
    if (!types || !statusTypes) return;
    const combinedCatSubList = [
      ...categories.map((cat: any) => cat.label),
      ...subCategories.map((sub: any) => sub.label),
    ];
    const shouldShowStatusFilter = selectedTab === "All";
    const baseFilters = [
      {
        key: "customerGroup",
        label: "Customer Group",
        type: "multiple",
        options: customerGroups.map((t: any) => t.label),
        default: "",
      },
      ...(shouldShowStatusFilter
        ? [
          {
            key: "status",
            label: "Status",
            type: "multiple",
            options: statusTypes.map((t: any) => t.label),
            default: "",
          },
        ]
        : []),
      {
        key: "category",
        label: "Category",
        type: "multiple",
        options: combinedCatSubList, // will update later based on type
        default: "",
      },
      // {
      //   key: "subCategory",
      //   label: "Sub-Category",
      //   type: "multiple",
      //   options: filteredSubCategories.map((t: any) => t.label), // initially empty
      //   default: "",
      // },
      {
        key: "state",
        label: "State",
        type: "multiple",
        options: stateList.map((e: State) => e.stateName), // initially empty
        default: "",
        searchable: true,
        emptyMessage: "No State Found",
        searchValue: searchState,
      },
      {
        key: "city",
        label: "City",
        type: "multiple",
        options: cityList.map((e: City) => e.cityName), // initially empty
        default: "",
        searchable: true,
        emptyMessage: "No City Found",
        searchValue: searchCity,
      },
    ];
    setFilters(baseFilters as Filter[]);
  }, [
    types,
    statusTypes,
    filteredCategories,
    filteredSubCategories,
    stateList,
    cityList,
    selectedTab,
  ]);

  const [tabCounts, setTabCounts] = useState({
    all: 0,
    waiting: 0,
    notOnboarded: 0,
    unverified: 0,
    rejected: 0,
    doctorSupply: 0,
    draft: 0,
  });

  const tabsAll: Tab[] = [
    {
      key: "All",
      value: `All (${tabCounts.all})`,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_PAGE_VIEW,
      // permission: "customer_edit",
    },
    {
      key: "PENDING",
      value: `Waiting for Approval (${tabCounts.waiting})`,
      permission: [PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_NEW_CUSTOMER_PAGE_VIEW,
      PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_CUSTOMER_GROUP_CHANGE_PAGE_VIEW,
      PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EDIT_CUSTOMER_PAGE_VIEW,
      PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EXISTING_CUSTOMER_PAGE_VIEW],
      // permission: "customer_edit",
    },
    {
      key: "NOT_ONBOARDED",
      value: `Not Onboarded (${tabCounts.notOnboarded})`,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_NOT_ONBOARDED_PAGE_VIEW,
      // permission: "customer_edit",
    },
    {
      key: "UNVERIFIED",
      value: `Unverified (${tabCounts.unverified})`,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_PAGE_VIEW,
      // permission: "customer_edit",
    },
    {
      key: "REJECTED",
      value: `Rejected (${tabCounts.rejected})`,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_REJECTED_PAGE_VIEW,
      // permission: "customer_edit",
    },
    {
      key: "DOCTORSUPPLY",
      value: `Doctor Supply (${tabCounts.doctorSupply})`,
      // permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_DOCTOR_SUPPLY_PAGE_VIEW,
      // permission: "customer_edit",
    },
    {
      key: "DRAFT",
      value: `Draft (${tabCounts.draft})`,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_DRAFT_PAGE_VIEW,
      // permission: "customer_edit",
    },
  ];

  const getEditPermission = () => {
    switch (secondaryTab) {
      case CustomerWaitingForApprovalTabEnum.NEW:
        return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_NEW_CUSTOMER_EDIT;

      case CustomerWaitingForApprovalTabEnum.GROUPCHANGED:
        return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_CUSTOMER_GROUP_CHANGE_EDIT;

      case CustomerWaitingForApprovalTabEnum.EDITED:
        return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EDIT_CUSTOMER_EDIT;

      default:
        return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EXISTING_CUSTOMER_EDIT;
    }
  };

  const editPermissionTabBased = (customer: any) => {
    if (customer?.statusName !== "NOT-ONBOARDED" && customer?.statusName === "DRAFT") {
      return selectedTab === "All"
        ? [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_EDIT]
        : [PERMISSIONS.ONBOARDING_LISTING_PAGE_DRAFT_EDIT_DELETE];
    } else if (customer?.statusName === "UNVERIFIED" && customer?.stgCustomerId) {
      return selectedTab === "All"
        ? [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_EDIT]
        : [PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_EDIT];
    } else if (customer?.instance?.stepInstances) {
      const isReassigned =
        customer?.instance?.stepInstances[0]?.approverType === "INITIATOR" &&
        customer?.instance?.stepInstances[0]?.stepInstanceStatus !== "APPROVED";

      const editPermission = getEditPermission();

      if (isReassigned) {
        return selectedTab === "All"
          ? [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_EDIT]
          : [editPermission];
      } else if (selectedTab == "PENDING") {
        return [editPermission];
      }
      return [PERMISSIONS.ONBOARDING_WORKFLOW_EDIT];
    } else if (customer?.customerId && !customer?.stgCustomerId && selectedTab === "All") {
      return [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_EDIT];
    } else if (selectedTab === "UNVERIFIED") {
      return [PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_EDIT];
    } else if (selectedTab === "REJECTED") {
      return [PERMISSIONS.ONBOARDING_LISTING_PAGE_REJECTED_EDIT];
    } else if (customer?.customerId && customer?.stgCustomerId && selectedTab === "All" && customer?.statusName === "UNVERIFIED") {
      return [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_EDIT];
    }
    return [];
  };

  const dataTabs = useFilterTabsByPermission(tabsAll);

  const [tabs, setTabs] = useState([] as Tab[]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    dispatch(setCustomerDivisionIds([]));
    if (tab === "draft") {
      setSelectedTab("DRAFT");

      router.replace(window.location.pathname);
    } else {
      setSelectedTab(dataTabs[0]?.key || "");
    }
  }, []);

  useEffect(() => {
    setTabs(dataTabs);
  }, [tabCounts]);

  const _refrechData = () => {
    if (selectedTab === "PENDING" || selectedTab === "REJECTED") {
      CustomerStagedListingApi(buildStagedListingPayload(selectedTab));
    } else {
      CustomerListingApi({
        ...(debouncedSearch && { searchText: debouncedSearch }),
        ...(categoryCodeFilters?.includes('DOCT') && {
          typeCode: ['DOCT'],
        }),
        ...(customerGroupFilter.length > 0 && { customerGroupIds: customerGroupFilter }),
        ...(categoryCodeFilters?.filter(c => c !== 'DOCT')?.length && {
          categoryCode: categoryCodeFilters.filter(c => c !== 'DOCT'),
        }),
        ...(subCategoryCodeFilters && { subCategoryCode: subCategoryCodeFilters }),
        ...(statusIdFilter && { statusIds: statusIdFilter }),
        ...(stateFilter.length > 0 && { stateIds: stateFilter }),
        ...(cityFilter.length > 0 && { cityIds: cityFilter }),
        ...(["UNVERIFIED", "NOT_ONBOARDED", "REJECTED"].includes(selectedTab) && {
          statusIds: [STATUS[selectedTab as keyof typeof STATUS]],
        }),
        ...(selectedTab === "DOCTORSUPPLY" ? { statusIds: [STATUS.ACTIVE] } : {}),
        ...(dateRange
          ? {
            startDate: dateRange.from
              ? format(dateRange.from, "yyyy-MM-dd'T'HH:mm:ss'Z'")
              : undefined,
            endDate: dateRange.to ? format(dateRange.to, "yyyy-MM-dd'T'HH:mm:ss'Z'") : undefined,
          }
          : {}),
        ...(selectedTab === "All" ? { isAll: true } : {}),
        page: page,
        limit: pageSize,
        sortBy: sort.by ? sort.by : "",
        sortDirection: sort.direction ? (sort.direction.toUpperCase() as "ASC" | "DESC") : "ASC",
        customerGroupId: selectedTab === "DOCTORSUPPLY" ? doctorSupplyId : undefined,
      });
    }
  };

  const hasDetailsViewPagePermission = useHasPermission(
    PERMISSIONS.ONBOARDING_DETAILS_PAGE_PAGE_VIEW
    // "customer_edit"
  );

  const handleSideBarClick = (
    row: CustomerSchema,
    handleChange: number,
    label?: string,
    isReject?: boolean
  ) => {
    if (!hasDetailsViewPagePermission && handleChange == 0) return;
    setIsStagingCustomer(row.stgCustomerId ? true : false);
    setOpenCustomerDetails({
      customerId: row?.stgCustomerId ?? row?.customerId,
      isStaging: row.stgCustomerId != null,
      handleChange: handleChange ?? "Divisions",
      label: label,
      isReject: isReject ?? false,
    });
  };

  const [isDocsLoading, setIsDocsLoading] = useState(false);

  const documentListRes = useGetAllDocumentListQuery(
    openRowId ? { id: Number(openRowId), isStaging: isStagingCustomer } : skipToken
  );

  useEffect(() => {
    setIsDocsLoading(documentListRes.isLoading || documentListRes.isFetching);
  }, [documentListRes.isLoading, documentListRes.isFetching]);

  useEffect(() => {
    if (!documentListRes.isLoading) {
      setIsDocsLoading(false);
    }
  }, [documentListRes.isLoading]);

  type SignedUrlAction = "preview" | "download" | null;
  const signedUrlActionRef = useRef<SignedUrlAction>(null);

  const [getSignedUrlApi, getSignedUrlRes] = useDownloadFileWithS3LinkApiMutation();

  useEffect(() => {
    if (getSignedUrlRes.isSuccess) {
      const signedUrl = getSignedUrlRes?.data?.data?.signedUrl;
      if (!signedUrl) return;

      if (signedUrlActionRef.current === "preview") {
        setSelectedDoc({
          url: signedUrl,
          name: previewFileName,
        });
        setOpen(true);
      }

      if (signedUrlActionRef.current === "download") {
        downloadFileWithLink(signedUrl, previewFileName);
        Toaster({
          type: "success",
          title: "",
          description: "Download Successfully",
          duration: 3000,
        });
      }

      signedUrlActionRef.current = null; // reset
    }

    if (getSignedUrlRes.isError) {
      const msg = (getSignedUrlRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
      signedUrlActionRef.current = null;
    }
  }, [getSignedUrlRes.isSuccess, getSignedUrlRes.isError]);

  const handlePrviewClick = (docType: string) => {
    if (!documentListRes?.data?.data?.length) {
      Toaster({
        type: "info",
        title: "",
        description: "No documents available",
        duration: 3000,
      });
      return;
    }

    const docLink = documentListRes?.data?.data?.find(
      (doc: any) => (doc.doctypeName || doc.docTypeName).toUpperCase() === docType.toUpperCase()
    );

    if (!docLink?.s3Path) {
      Toaster({
        type: "warning",
        title: "",
        description: `${docType} document not found!`,
        duration: 3000,
      });
      return;
    }

    setPreviewFileName(docLink.fileName || docType);
    signedUrlActionRef.current = "preview";
    getSignedUrlApi({ s3FileLink: docLink.s3Path });
  };

  const DOCUMENTS = [
    { key: "CLINIC IMAGE", label: "Clinic Image", icon: Assets.DetailsIcon },
    { key: "GSTIN", label: "GST", icon: Assets.DetailsIcon },
    { key: "PAN CARD", label: "PAN", icon: Assets.DetailsIcon },
    { key: "COUNTER IMAGE", label: "Counter Image", icon: Assets.CameraIcon },
    { key: "ADDRESS PROOF", label: "Address Proof", icon: MapPin },
    { key: "PRACTICE LICENCE", label: "MCI Registration", icon: Assets.AddressBook },
    { key: "REGISTRATION", label: "Registration Certificate", icon: Assets.Certificate },
    { key: "LICENCE 20", label: "Licence 20", icon: Assets.Certificate },
    { key: "LICENCE 21", label: "Licence 21", icon: Assets.Certificate },
    { key: "LICENCE 20B", label: "Licence 20B", icon: Assets.Certificate },
    { key: "LICENCE 21B", label: "Licence 21B", icon: Assets.Certificate },
  ];

  const handleDownload = (fileS3Link: string, fileName: string) => {
    if (!fileS3Link) return;
    setPreviewFileName(fileName);
    signedUrlActionRef.current = "download";
    getSignedUrlApi({ s3FileLink: fileS3Link });
  };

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
      if (selectedTab === "DRAFT") {
        CustomerStagedListingApi(buildStagedListingPayload("DRAFT"));
      } else {
        CustomerListingApi({
          ...(debouncedSearch && { searchText: debouncedSearch }),
          ...(categoryCodeFilters?.includes('DOCT') && {
            typeCode: ['DOCT'],
          }),
          ...(customerGroupFilter.length > 0 && { customerGroupIds: customerGroupFilter }),
          ...(categoryCodeFilters?.filter(c => c !== 'DOCT')?.length && {
            categoryCode: categoryCodeFilters.filter(c => c !== 'DOCT'),
          }),
          ...(subCategoryCodeFilters && { subCategoryCode: subCategoryCodeFilters }),
          ...(statusIdFilter && { statusIds: statusIdFilter }),
          ...(stateFilter.length > 0 && { stateIds: stateFilter }),
          ...(cityFilter.length > 0 && { cityIds: cityFilter }),
          ...(["UNVERIFIED", "NOT_ONBOARDED", "REJECTED"].includes(selectedTab) && {
            statusIds: [STATUS[selectedTab as keyof typeof STATUS]],
          }),
          ...(selectedTab === "DOCTORSUPPLY" ? { statusIds: [STATUS.ACTIVE] } : {}),
          ...(dateRange
            ? {
              startDate: dateRange.from
                ? format(dateRange.from, "yyyy-MM-dd'T'HH:mm:ss'Z'")
                : undefined,
              endDate: dateRange.to
                ? format(dateRange.to, "yyyy-MM-dd'T'HH:mm:ss'Z'")
                : undefined,
            }
            : {}),
          ...(selectedTab === "All" ? { isAll: true } : {}),
          page: page,
          limit: pageSize,
          sortBy: sort.by ? sort.by : "",
          sortDirection: sort.direction ? (sort.direction.toUpperCase() as "ASC" | "DESC") : "ASC",
          customerGroupId: selectedTab === "DOCTORSUPPLY" ? doctorSupplyId : undefined,
        });
      }
      refetchCustomerCount();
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

  const onFilterSearch = (...args: any[]) => {
    const [key, text] = args as [string, string];
    if (key === "state") {
      setSearchState(text);
    } else if (key === "city") {
      setSearchCity(text);
    }
  };

  const handleCustomerAction = (customerIds: number[], isActive: boolean) => {
    customerBlockUnblockApi({
      customerId: customerIds,
      isActive: isActive,
    });
  };

  const onSuccess = () => {
    Toaster({
      type: "success",
      title: "",
      description: "Documents downloaded successfully",
      duration: 3000,
    });
  };
  function truncateName(name: string, count?: number) {
    if (!name) return name;
    return name.length > (count || 20) ? name.slice(0, count || 20) + "..." : name;
  }

  const columns: Column<typeof customerSchema>[] = [
    {
      key: "customerName",
      label: "Customer Details",
      sortable: true,
      sticky: true,
      stickyPosition: "left",
      stickyOffset: 0,
      render: (_val, row) => (
        <div className="max-w-[220px] min-w-[220px] flex flex-col justify-center overflow-hidden">
          <div className="flex items-center gap-1 underline text-sm cursor-pointer text-foreground truncate">
            <HoverPopover
              disabled={(row?.customerName || "")?.length <= 22}
              trigger={
                <div
                  onClick={() => {
                    handleSideBarClick(row, 0, "Divisions");
                  }}
                >
                  {truncateName(row.customerName, 22)}
                  {row.stateName === "ACTIVE" && <Assets.IconInfo />}
                </div>
              }
              className="w-auto p-0 bg-black rounded-[8px]"
            >
              <div className="flex items-center font-bold gap-2 p-1 text-[12px] text-white m-1">
                <span>{row.customerName}</span>
              </div>
            </HoverPopover>
            {row?.childStageId?.length && (
              <div
                onClick={() => {
                  if (expandedId != row.customerId && row?.childStageId) {
                    ChildCustomerListingApi({ ids: row.childStageId });
                  }
                  setExpandedId(expandedId === row.customerId ? null : row.customerId);
                }}
                className="cursor-pointer"
              >
                <Assets.ArrowDown
                  height={16}
                  width={16}
                  className={`arrow-icon ${expandedId === row.customerId ? "rotate-180" : "rotate-0"
                    }`}
                />
              </div>
            )}
          </div>

          <div className="text-xs text-disabledDark">
            {row.customerCode} <span className="mx-1">|</span> {truncateName(row.cityName, 15)}
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (_val, row) => (
        <div className="text-sm text-disabledDark">
          <div>{row.customerType}</div>
          {row.customerCategory && (
            <div className="text-xs text-disabled">{row.customerSubcategory}</div>
          )}
          {!row.customerSubcategory && (
            <div className="text-xs text-disabled">{row.customerCategory}</div>
          )}
        </div>
      ),
    },
    {
      key: "linkageCount",
      label: "Linkages",
      render: (_val, row) => (
        <div className="flex items-center gap-1 text-sm text-disabledDark">
          {_val}{" "}
          <button
            className="cursor-pointer"
            onClick={() => {
              handleSideBarClick(row, 1, "Customer Hierarchy");
            }}
          >
            <Eye className="w-4 h-4 text-submitButton" />
          </button>
        </div>
      ),
    },
    {
      key: "groupName",
      label: "Group",
      render: (val) => <div className="truncate max-w-[180px]">{val}</div>,
    },
    {
      key: "statusName",
      label: "Status",
      render: (val, row) => {
        const statusStyles: Record<string, string> = {
          ACTIVE: "bg-active/10 text-active",
          ONBOARDED: "bg-active/10 text-active",
          PENDING: "bg-warningLight/10 text-warningLight",
          LOCKED: "bg-danger/10 text-danger",
          DRAFT: "bg-draftbg/8 text-draftbg",
          MODIFIED: "bg-[#5995C7]/10 text-[#5995C7]",
          "NOT-ONBOARDED": "bg-warningLight/10 text-selectedBorder",
        };

        let type = 0;
        let id = null;
        if (row.isStaging) {
          id = row.stgCustomerId;
        } else if (row?.stageId && (row?.childStageId || [])?.length) {
          id = [...row?.stageId, ...(row.childStageId || [])];
          type = 1;
        } else if (row?.stageId) {
          id = row?.stageId;
          type = 1;
        } else if (row?.stgCustomerId) {
          id = row.stgCustomerId;
        }

        if (!id && row?.stgCustomerId) {
          id = row.stgCustomerId;
        }
        const instanceData = row?.instance?.stepInstances?.[0];
        let status =
          instanceData?.approverType === "INITIATOR" &&
            instanceData?.stepInstanceStatus !== "APPROVED"
            ? "REASSIGNED"
            : instanceData?.approverType === "INITIATOR" &&
              instanceData?.stepInstanceStatus === "APPROVED"
              ? "APPROVED"
              : (instanceData?.stepInstanceStatus ?? val);
        status = row?.childStageId?.length ? "MODIFIED" : status;
        return (
          <button
            onClick={() =>
              handleStatusClick(id, row.customerName, row.customerType, type, row.isStaging)
            }
            // disabled={!id}
            className={`text-xs font-semibold px-3 py-1 rounded-[8px] cursor-pointer ${statusStyles[status] ?? "bg-muted"}`}
          >
            {status}
          </button>
        );
      },
    },
    {
      key: "mobile",
      label: "Mobile Number",
      render: (val) => <div className="truncate max-w-[140px]">{val}</div>,
    },
    {
      key: "email",
      label: "Email Address",
    },
    // {
    //   key: "maxOrderValue",
    //   label: "Max Order Value",
    // },
    {
      key: "action",
      label: "Action",
      sticky: true,
      stickyPosition: "right",
      stickyOffset: 0,
      paddingRight: 30,
      render: (val, row) => {
        return (
          <div className="min-w-[120px]">
            {selectedTab == "DOCTORSUPPLY" ? (
              <PermissionWrapper
                permission={[
                  PERMISSIONS.ONBOARDING_LISTING_PAGE_DOCTOR_SUPPLY_CHANGE_CUSTOMER_GROUP,
                ]}
              >
                <Button
                  variant="outline"
                  className="flex-1 text-base font-bold text-selectedBorder bg-primary-foreground hover:bg-[#FFFFFF] hover:text-selectedBorder rounded-lg cursor-pointer item-center justify-center border border-[#2B2B2B] text-[#2B2B2B]"
                  onClick={() => {
                    handleSideBarClick(row, 0);
                  }}
                >
                  <Assets.ReloadCircle />
                  Change Group
                </Button>
              </PermissionWrapper>
            ) : (
              <div className="flex gap-2">
                <CustomerActionButton
                  val={val}
                  customer={row}
                  handleAction={(customer, action) => {
                    if (action == "APPROVE") {
                      handleSideBarClick(row, 0);
                    } else {
                      handleSideBarClick(row, 0, "Divisions", true);
                    }
                  }}
                  handleBlockUnblock={handleCustomerAction}
                  openLinkage={() => {
                    handleSideBarClick(row, 1, "Customer Hierarchy");
                  }}
                  selectedTab={selectedTab}
                  secondaryTab={secondaryTab}
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "more",
      label: "More",
      sticky: true,
      stickyPosition: "right",
      stickyOffset: 0,
      render: (_val, row, index) => {
        const isOpen = openRowId === (row.stgCustomerId ?? row.customerId); // or row.uniqueKey, etc.
        const PRIORITY_ORDER = ["PAN CARD", "GSTIN"];
        const instanceData = row?.instance?.stepInstances?.[0];
        const showEdit =
          row?.statusName === "UNVERIFIED" && row?.stgCustomerId && unverifiedEdit
            ? true
            : !(
              (row?.statusName === "UNVERIFIED" && !unverifiedEdit) ||
              row?.statusName === "LOCKED" ||
              instanceData?.stepInstanceStatus === "APPROVED" ||
              (row?.childStageId || []).length > 0 ||
              row?.statusName === "HOLD"
            );

        return (
          <div className="flex items-center justify-end gap-2">
            <PermissionWrapper permission={editPermissionTabBased(row) ?? []}>
              {!showEdit && (
                <></>
              )}
              {showEdit && (<Assets.EditOne
                className="w-5 h-5 text-muted-foreground cursor-pointer"
                onClick={() => {
                  if (row.statusName === "DRAFT" && !row?.customerId) {
                    router.push(`/onBoarding?id=${row.stgCustomerId}`);
                  } else if (row.statusName === "UNVERIFIED") {
                    router.push(`customer/${row?.stgCustomerId ?? row?.customerId}?isStaging=${row?.stgCustomerId ? true : false}`);
                  } else {
                    router.push(
                      `customer/${row.stgCustomerId ?? row.customerId}?isStaging=${row.stgCustomerId ? true : false}&checkWorkflow=${false}`
                    );
                  }
                }}
              />
              )}

              {row.statusName === "DRAFT" && (
                <Assets.Delete2
                  className="w-5 h-5 text-muted-foreground cursor-pointer"
                  onClick={() => handleDelete(Number(row.stgCustomerId))}
                />
              )}
            </PermissionWrapper>
            {/* )} */}
            {row.statusName !== "NOT-ONBOARDED" && (
              <PermissionWrapper
                permission={PERMISSIONS.ONBOARDING_DETAILS_PAGE_VIEW_DOWNLOAD_DOCUMENTS}
              >
                <DropdownMenu
                  onOpenChange={(open) => {
                    setOpenRowId(open ? (row.stgCustomerId ?? row.customerId) : null);
                    setOpenRowCustomerName(row.customerName);
                    setIsStagingCustomer(row.stgCustomerId ? true : false);
                  }}
                >
                  <DropdownMenuTrigger
                    className="px-1 py-2 data-[state=open]:bg-selectedBorder/10 rounded-[8px]"
                    asChild
                  >
                    <button className="flex items-center gap-1 cursor-pointer">
                      <Download
                        className={`w-5 h-5 ${isOpen ? "text-selectedBorder" : "text-muted-foreground"
                          }`}
                      />
                      <Assets.ChevronDown
                        className={`w-5 h-5 transform transition-transform duration-200 ${isOpen ? "rotate-180 text-selectedBorder" : "text-muted-foreground"
                          }`}
                      />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    side="left"
                    align="start"
                    className="p-6 pb-2 w-65 shadow-2xl rounded-[8px]"
                  >
                    <div className="text-sm font-semibold text-foreground mb-2">
                      Click to download documents
                    </div>
                    {isDocsLoading && isOpen ? (
                      <div className="flex items-center justify-center py-10">
                        <Spinner />
                      </div>
                    ) : documentListRes?.data?.data && documentListRes?.data?.data?.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        {[...DOCUMENTS]
                          .sort((a, b) => {
                            const aIndex = PRIORITY_ORDER.indexOf(a.key.toUpperCase());
                            const bIndex = PRIORITY_ORDER.indexOf(b.key.toUpperCase());

                            if (aIndex === -1 && bIndex === -1) return 0;
                            if (aIndex === -1) return 1;
                            if (bIndex === -1) return -1;

                            return aIndex - bIndex;
                          })
                          .map(({ key, label, icon: Icon }) => {
                            const doc = documentListRes?.data?.data?.find(
                              (d: any) =>
                                (d.docTypeName || d.doctypeName || "").toUpperCase() ===
                                key.toUpperCase()
                            );

                            if (!doc) return null;

                            return (
                              <DropdownMenuItem
                                key={key}
                                onSelect={(e) => e.preventDefault()}
                                onClick={() => handleDownload(doc.s3Path, doc.fileName)}
                                className="flex items-center justify-between gap-1 cursor-pointer border border-border rounded-[8px] text-xs h-[36px] px-2 col-span-2"
                              >
                                <div className="flex items-center gap-1">
                                  <Icon className="w-4 h-4 shrink-0" />
                                  {label}
                                </div>

                                <button
                                  type="button"
                                  className="w-6 h-6 flex items-center justify-center cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrviewClick(doc.doctypeName || doc.docTypeName);
                                  }}
                                >
                                  <Eye className="w-4 h-4 text-submitButton" />
                                </button>
                              </DropdownMenuItem>
                            );
                          })}
                        <button
                          onClick={() => {
                            if (openRowId) {
                              downloadZip(
                                `/user-management/customer/download-doc-zip?customerId=${openRowId}&isStaging=${isStagingCustomer}`,
                                accessToken,
                                openRowCustomerName,
                                onSuccess
                              );
                            }
                          }}
                          className="flex items-center justify-center gap-1 cursor-pointer col-span-2 py-2 text-submitButton text-sm font-bold hover:opacity-80 transition-opacity"
                        >
                          <Assets.downloadOrange /> Download All
                        </button>
                      </div>
                    ) : (
                      <div className="my-4 text-center py-8 text-disabled">
                        No documents available
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </PermissionWrapper>
            )}
          </div>
        );
      },
    },
  ];

  const childContent = (row: z.infer<typeof customerSchema>): JSX.Element | null => {
    if (expandedId !== row?.customerId || !row?.customerId) return null;
    if (childCustomerListingRes?.isLoading) {
      return (
        <TableRow className="">
          <TableCell
            colSpan={columns.length + 1}
            className="p-0 w-100 border-b border-l border-r border-black rounded-br-[10px] rounded-bl-[10px]"
          >
            <TableShimmer columns={8} rows={2} disableHeader={true} />
          </TableCell>
        </TableRow>
      );
    }
    return (
      <TableRow className="hover:bg-primary-foreground">
        <TableCell
          colSpan={columns.length}
          className="p-0 border-b border-l border-r border-black rounded-br-[10px] rounded-bl-[10px]"
        >
          <div className="px-0 py-3">
            <DataTable
              columns={columns}
              data={childCustomerListingRes?.data?.data?.customers || []}
              showHeading={false}
              disableRowStripe={true}
              showCheckbox={false}
              isChild={true}
            />
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <div className="space-y-3">
      <Header
        left={
          <div className="flex flex-row items-center gap-2">
            <h1 className="text-2xl font-bold">Customer</h1>
          </div>
        }
        right={
          <div className="flex items-center gap-4">
            <PermissionWrapper permission={PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_CREATE_CUSTOMER}>
              <button
                onClick={() => {
                  router.push("/onBoarding");
                }}
                className="flex items-center gap-1 px-4 py-1.5 border-1 border-selectedBorder text-selectedBorder font-bold rounded-[8px] hover:bg-selectedBorder/10 transition-colors"
              >
                <Plus className="w-4 h-4" />

                <span className="text-sm uppercase">Create Customer</span>
              </button>
            </PermissionWrapper>
          </div>
        }
        notification={true}
        profile={true}
      />
      <div className="w-full">
        {/* <div
          className={`w-full ${customerListingRes.isLoading || CustomerStagedRes?.isLoading ? "min-w-full" : "min-w-max"}`}
        > */}
        <Wrapper>
          <Toolbar
            left={["tabs"]}
            right={["search", "filters", "dateRange", "pagination"]}
            title={"List of Employees"}
            pagination={{
              total: totalRecords,
              startRecord: (page - 1) * pageSize + 1,
              endRecord: Math.min(page * pageSize, totalRecords),
              currentPage: page,
              onPageChange: onPageChange,
              pageSize: pageSize,
              onPageSizeChange: onPageSizeChange,
            }}
            filters={{
              filters,
              onApply: onApplyFilters,
              onChange: onFiltersChange,
              selectedFilters: selectedFilters,
              onClear: onClreaFilter,
              onSearch: onFilterSearch,
            }}
            dateRange={{ dateRange, onApply: onChangeDateRange }}
            tabs={{
              tabs: tabs,
              selectedTab: selectedTab,
              onTabChange: onTabChange,
            }}
            search={{
              onSearch: setSearch,
            }}
          />
          <div>
            {selectedTab == "PENDING" && (
              <CustomerWaitingForApprovalTabs
                type={secondaryTab}
                onChange={(value) => {
                  // const tabValue = secondaryTab === value ? null : value;
                  setSecondaryTab(value);
                }}
              />
            )}
            {customerListingRes.isLoading || CustomerStagedRes?.isLoading ? (
              <TableShimmer columns={8} rows={20} />
            ) : (
              <CustomerDataTable
                key={selectedTab}
                data={filteredData}
                columns={columns}
                setSort={setSort}
                sort={sort}
                customRowRenderer={childContent}
              />
            )}
          </div>
          {/* {isSideBarOpen && (
            <SideBarModel
              isVisible={isSideBarOpen}
              onClose={() => setIsSideBarOpen(false)}
              header={
                <div>
                  <div className="text-xl font-bold text-foreground">
                    {sidebarCustomerDetails?.generalDetails.customerName}
                  </div>
                </div>
              }
              tabs={[
                {
                  label: "Details",
                  content: <CustomerDetails customerDetails={sidebarCustomerDetails} />,
                  Icon: Assets.NotebookIcon,
                },
                {
                  label: "Linkages",
                  content: <LinkageTable />,
                  Icon: Assets.LinkIcon,
                },
              ]}
            />
          )} */}
        </Wrapper>
        {/* </div> */}

        {selectedDoc && (
          <DocumentViewer
            open={open}
            onClose={() => setOpen(false)}
            fileUrl={selectedDoc.url}
            fileName={selectedDoc.name}
          />
        )}

        <StatusPopupModal
          isOpen={isApproverTableopen}
          onClose={() => {
            setIsApproverTableopen(false);
          }}
          title={`${customerName} | ${customerType}`}
          description={""}
          showCloseButton={true}
        >
          {isFetching || getWorkflowRes?.isLoading ? (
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

        <OpenCutomerLinkage
          customerId={openCustomerDetails?.customerId}
          isStaging={openCustomerDetails?.isStaging}
          handleChangeProps={openCustomerDetails?.handleChange}
          openLabel={openCustomerDetails?.label}
          openReject={openCustomerDetails?.isReject}
          _onclose={() => setOpenCustomerDetails({})}
          _refrechData={() => _refrechData()}
        />
      </div>
    </div>
  );
}

export default Customer;
