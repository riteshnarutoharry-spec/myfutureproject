"use client"
import { AppCheckbox, Column, DataTable, Header, SideBarModel, Spinner, Toolbar } from "@app/components";
import { Assets } from "@app/components/assets";
import Toaster from "@app/components/common/Toaster";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { Button } from "@app/components/ui/button";
import { CLAIMMODE } from "@app/lib/ENUM";
import { useGetDistributorListMutation, useGetDistributorListsFiltersMutation } from "@app/lib/services/api";
import { usePodExemptionCreateMutation, usePodExemptionListMutation } from "@app/lib/services/api/claims";
import { PodExemptionItemSchema } from "@app/lib/services/api/claims/apiTypes";
import { distributorSchema, OptionsSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { cn } from "@app/lib/utils";
import { Eye } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import z from "zod";


export type DistSchema = z.infer<typeof distributorSchema>;
export type PodExemptionItem = z.infer<typeof PodExemptionItemSchema>;

export default function PODExemption() {

  const [selectedTab, setSelectedTab] = useState<CLAIMMODE>(CLAIMMODE.NETRATE);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dtTypeFilter, setDtTypeFilter] = useState<z.infer<typeof OptionsSchema>[]>([]);
  const [selectedType, setSelectedType] = useState<string[]>([]);
  const [dtList, setDTList] = useState<any[]>([]);
  const [selectedDtList, setSelectedDtList] = useState<Record<number, boolean>>([]);
  const [getDistributorListFilters, distributorListsFiltersResponse] = useGetDistributorListsFiltersMutation();
  const [getDistributorLists, distributorListsResponse] = useGetDistributorListMutation();
  const [getPodExemptionList, podExemptionListResponse] = usePodExemptionListMutation();
  const [podExemptionList, setPodExemptionList] = useState<Record<string, PodExemptionItem>>({});
  const [podExemptionCreate, podExemptionCreateResponse] = usePodExemptionCreateMutation();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<any, any | any[] | undefined>
  >({});

  const [sidebarLinkageTabDefault, setSidebarLinkageTabDefault] = useState(0);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const [sideBarVal, setSideBarVal] = useState<DistSchema>({
    id: "",
    name: "",
    code: "",
    stateId: null,
    stateName: null,
    cityId: null,
    cityName: null,
    email: "",
    mobile1: "",
    mobile2: "",
    address1: null,
    address2: null,
    gstNumber: null,
    panNumber: null,
    pinCode: "",
    doctorSupplyMargin: null,
    hospitalSupplyMargin: null,
    licence20BNo: null,
    licence21BNo: null,
    expiryDate20B: null,
    expiryDate21B: null,
    inviteStatusName: "",
    inviteStatusId: 0,
    distributorType: null,
    typeId: 0,
    isActive: false,
    divisions: [],
    divisionCount: 0,
  });

  const onPageChange = (page: number) => {
    setPage(page);
  };

  const handleSideBarClick = (row: DistSchema, defaultLinkageSelect?: true) => {
    if (defaultLinkageSelect) {
      setSidebarLinkageTabDefault(1);
    } else {
      setSidebarLinkageTabDefault(0);
    }
    setIsSideBarOpen(true);
    setSideBarVal(row);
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const getDistributors = (filters?: any) => {
    const appliedFilters = filters ?? selectedFilters;
    getDistributorLists({
      page: page,
      limit: pageSize,
      types: selectedType,
      stateIds: appliedFilters?.stateId,
      cityIds: appliedFilters?.cityId,
      search: debouncedSearch
    });
  }
  useEffect(() => {
    if (selectedType?.length) {
      getDistributors();
    } else {
      setDTList([]);
    }
  }, [selectedType, debouncedSearch, page, pageSize]);

  const isLoading = useMemo(() => {
    return distributorListsResponse?.isLoading;
  }, [distributorListsResponse])

  const tabs = [
    {
      key: "NetRate",
      value: CLAIMMODE.NETRATE,
    },
    {
      key: "Chargeback",
      value: CLAIMMODE.CHARGEBACK,
    }];

  const onTabChange = (val: any) => {
    setPage(1);
    setSelectedTab(val);
    setDTList([]);
    setSelectedType([]);
  };

  useEffect(() => {
    getDistributorListFilters();
    getPodExemptionList({ isMap: true });
  }, [selectedTab]);

  useEffect(() => {
    if (podExemptionListResponse?.isSuccess && podExemptionListResponse?.data?.data) {
      if (!Array.isArray(podExemptionListResponse?.data?.data)) {
        setPodExemptionList(podExemptionListResponse?.data?.data ?? {});
      }
    }
  }, [podExemptionListResponse]);

  useEffect(() => {
    if (Object.keys(podExemptionList)?.length) {
      const key =
        selectedTab === CLAIMMODE.CHARGEBACK
          ? "isChargeBack"
          : selectedTab === CLAIMMODE.NETRATE
            ? "isNetRate"
            : null;

      if (!key) return;

      const dtMap = Object.values(podExemptionList).reduce(
        (acc, pd) => {
          acc[pd.distributorId] = Boolean(pd[key]);
          return acc;
        },
        {} as Record<number, boolean>
      );

      setSelectedDtList(dtMap);
    }
  }, [selectedTab, podExemptionList]);

  useEffect(() => {
    if (distributorListsFiltersResponse?.isSuccess && distributorListsFiltersResponse?.data?.data?.type?.length) {
      setDtTypeFilter(distributorListsFiltersResponse?.data?.data?.type);
    }
  }, [distributorListsFiltersResponse]);

  useEffect(() => {
    if (distributorListsResponse?.isSuccess && distributorListsResponse?.data?.data) {
      setDTList(distributorListsResponse?.data?.data?.distributors ?? []);
      setTotalRecords(distributorListsResponse?.data?.data?.total ?? 0);
    }
  }, [distributorListsResponse]);

  useEffect(() => {
    if (podExemptionCreateResponse?.isSuccess && podExemptionCreateResponse?.data?.data) {
      Toaster({
        type: "success",
        title: "",
        description: "POD exemption updated successfully",
        duration: 5000,
      });
      getPodExemptionList({ isMap: true });
    }
  }, [podExemptionCreateResponse]);

  const filters: any = useMemo(() => {
    const filterValue: any = [];
    if (distributorListsFiltersResponse?.data?.data?.state?.length && selectedType?.length) {
      filterValue.push({
        key: "stateId",
        label: "State",
        type: "mutiple",
        options: distributorListsFiltersResponse?.data?.data?.state,
        default: "",
      })
    }

    if (distributorListsFiltersResponse?.data?.data?.city?.length && selectedType?.length) {
      filterValue.push({
        key: "cityId",
        label: "City",
        type: "mutiple",
        options: distributorListsFiltersResponse?.data?.data?.city,
        default: "",
      })
    }
    return filterValue;
  }, [distributorListsFiltersResponse?.data?.data, selectedType]);



  const onApplyFilters = () => {
    getDistributors();
  };

  const onClearFilters = () => {
    setSelectedFilters({});
    getDistributors({});
  };

  const onFiltersChange = (val: Record<string, any>) => {
    setSelectedFilters(val);
  };


  const createPodData = () => {
    const payload = Object.keys(selectedDtList).map((id) => ({
      distributorId: Number(id),
      ...(selectedTab === CLAIMMODE.CHARGEBACK
        ? { isChargeBack: selectedDtList[Number(id)] }
        : { isNetRate: selectedDtList[Number(id)] }),
    }));

    if (payload?.length) {
      podExemptionCreate({ data: payload });
    }
  }


  const columns: Column<typeof distributorSchema>[] = [
    {
      key: "name",
      label: "Distributor Name",
      render: (_val, row) => (
        <div className="flex items-start gap-2">
          <div className="flex flex-col gap-1">
            <span
              onClick={() => handleSideBarClick(row)}
              className="text-sm leading-tight text-foreground cursor-pointer underline"
            >
              {row.name}
            </span>
            {row.inviteStatusId === 1 && (
              <span className="flex items-center gap-1 text-xs text-danger">
                <Assets.CrossFillCircle className="w-3 h-3" />
                {row.inviteStatusName}
              </span>
            )}
            {row.inviteStatusId === 2 && (
              <span className="flex items-center gap-1 text-xs text-danger">
                <Assets.CrossFillCircle className="w-3 h-3" />
                Not Accepted
              </span>
            )}
            {row.inviteStatusId === 3 && (
              <span className="flex items-center gap-1 text-xs text-active">
                <Assets.CheckOutIcon className="w-3 h-3" />
                {row.inviteStatusName}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "stateId",
      label: "Status",
      render: (_val, row) => (
        <span
          className={cn(
            "px-3 py-1 text-xs rounded-[8px] font-bold",
            !row.isActive
              ? "bg-blockedBorder text-danger font-bold"
              : "bg-unBlockedBorder text-active font-bold"
          )}
        >
          {!row.isActive ? "BLOCKED" : "UNBLOCKED"}
        </span>
      ),
    },
    {
      key: "code",
      label: "Code",
    },
    {
      key: "distributorType",
      label: "DT Type",
      render: (val: string, row) => <span className="text-sm">{row?.distributorType}</span>,
    },
    {
      key: "divisions",
      label: "Entity",
      render: (val: string, row) => (
        <span className="text-sm">{row?.divisions[0]?.organizationCode}</span>
      ),
    },
    {
      key: "mobile1",
      label: "Mobile",
    },
    {
      key: "divisionCount",
      label: "Divisions",
      render: (val: number, row) =>
        val ? (
          <div className="flex items-center gap-1">
            <span className="text-sm">{val}</span>
            <Eye
              className="w-4 h-4 text-selectedBorder cursor-pointer"
              onClick={() => handleSideBarClick(row, true)}
            />
          </div>
        ) : null,
    },
    {
      key: "doctorSupplyMargin",
      label: "Doctor Supply Margin",
      render: (val: string) => (val ? <span className="text-sm">{val}%</span> : null),
    },
    {
      key: "hospitalSupplyMargin",
      label: "Hospital Supply Margin",
      render: (val: string) => (val ? <span className="text-sm">{val}%</span> : null),
    },
    {
      key: "actions",
      label: "",
      render: (_val, row, idx) => {
        const dtId = Number(row.id);
        return (<div className="">
          <Button
            onClick={() => {
              setSelectedDtList((prev) => ({
                ...prev,
                [dtId]: !prev?.[dtId],
              }));
            }}
            variant="outline"
            className={`flex-1 text-sm font-bold rounded-xl cursor-pointer border
              ${selectedDtList?.[dtId]
                ? "bg-danger-foreground text-danger border-danger hover:bg-white hover:text-danger"
                : "bg-primary-foreground text-selectedBorder border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder"
              }`}
          >
            {selectedDtList?.[dtId] ? "Remove" : "+Add"}
          </Button>
        </div>)
      },
    },
  ];

  const isModified = useMemo(() => {
    if (!Object.keys(podExemptionList).length) return false;

    const key =
      selectedTab === CLAIMMODE.CHARGEBACK
        ? "isChargeBack"
        : selectedTab === CLAIMMODE.NETRATE
          ? "isNetRate"
          : null;

    if (!key) return false;

    const originalMap = Object.values(podExemptionList).reduce(
      (acc, pd) => {
        acc[pd.distributorId] = Boolean(pd[key]);
        return acc;
      },
      {} as Record<number, boolean>
    );

    const allIds = new Set([
      ...Object.keys(originalMap),
      ...Object.keys(selectedDtList),
    ]);

    for (const id of allIds) {
      if (Boolean(originalMap[Number(id)]) !== Boolean(selectedDtList[Number(id)])) {
        return true;
      }
    }

    return false;
  }, [podExemptionList, selectedDtList, selectedTab]);

  return (
    <>
      <Header
        left={<div className='flex flex-row items-center gap-2'>
          <h1 className="text-xl font-semibold">POD Exemption</h1>
        </div>}
        notification={true}
        profile={true}
      />
      <div className="bg-white mt-2">
        <Toolbar
          left={["tabs"]}
          tabs={{ tabs: tabs, selectedTab: selectedTab, onTabChange: onTabChange }} right={["customComponent"]} customComponent={
            <div className="flex gap-2 items-center">
              <Button
                onClick={() => {
                  if (!isModified) return;
                  createPodData()
                }}
                disabled={podExemptionCreateResponse?.isLoading}
                variant={isModified ? "outline" : "default"}
                className={`flex-1 text-sm font-bold rounded-xl border ${isModified ? "bg-primary-foreground text-selectedBorder border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder cursor-pointer border" : "cursor-not-allowed"}`}
              >
                {podExemptionCreateResponse?.isLoading && <Spinner size={5} />}
                Update
              </Button>
            </div>} />
      </div>

      <div className="bg-white p-5">
        {distributorListsFiltersResponse?.isLoading ?
          <TableShimmer columns={1} rows={1} />
          : <div className="border-1 p-5 rounded-lg">
            <h2 className="text-xl font-semibold mb-2 p-2">DT Type Selection</h2>
            <div className="flex gap-10 p-2">
              {dtTypeFilter?.map((dt) => {
                return (<AppCheckbox
                  label={dt.label}
                  key={dt.key}
                  value={selectedType.includes(dt.value)}
                  setValue={() =>
                    setSelectedType((prev) =>
                      prev.includes(dt.value)
                        ? prev.filter((item) => item !== dt.value)
                        : [...prev, dt.value]
                    )
                  }
                  className="border-border"
                />)
              })}
            </div>
          </div>
        }
      </div>
      <div className="bg-white">
        <Toolbar
          left={["search"]}
          right={["filtersNew", "pagination"]}
          pagination={{
            total: totalRecords ?? 0,
            startRecord: (page - 1) * pageSize + 1,
            endRecord: page * pageSize,
            currentPage: page,
            onPageChange: onPageChange,
            onPageSizeChange: onPageSizeChange,
          }}
          search={{
            onSearch: setSearch,
            openSearch: true,
            searchPlaceholder: "Search distributor/code here"
          }}
          filtersNew={{
            filters,
            onApply: onApplyFilters,
            onChange: onFiltersChange,
            selectedFilters: selectedFilters,
            onClear: onClearFilters,
          }}
        />
      </div>
      {
        (!selectedType?.length && !dtList?.length) ?
          <div className="bg-white py-20">
            <div className="flex justify-center items-center">
              <h2 className="text-xl font-semibold mb-2 p-2">Select DT Type to see the result</h2>
            </div>
          </div> : <div className=" p-2.5 bg-[#FFFFFF]">
            {
              isLoading ? (
                <TableShimmer columns={4} rows={20} />
              ) : (
                <DataTable
                  data={dtList}
                  columns={columns}
                  emptyMsg="No DT found"
                />
              )
            }
          </div>
      }

      {isSideBarOpen && (
        <SideBarModel
          isVisible={isSideBarOpen}
          onClose={() => setIsSideBarOpen(false)}
          header={
            <div>
              <div className="text-xl font-bold">{sideBarVal ? sideBarVal.name : ""}</div>
              <div className="flex gap-3 mt-1">
                {sideBarVal.inviteStatusId === 1 && (
                  <span className="flex items-center gap-1 text-xs text-danger border border-danger rounded-[6px] px-2 py-1">
                    <Assets.CrossFillCircle className="w-3 h-3" />
                    {sideBarVal.inviteStatusName}
                  </span>
                )}
                {sideBarVal.inviteStatusId === 2 && (
                  <span className="flex items-center gap-1 text-xs text-danger border border-danger rounded-[6px] px-2 py-1">
                    <Assets.CrossFillCircle className="w-3 h-3" />
                    Not Accepted
                  </span>
                )}
                {sideBarVal.inviteStatusId === 3 && (
                  <span className="flex items-center gap-1 text-xs text-active border border-active rounded-[6px] px-2 py-1">
                    <Assets.CheckOutIcon className="w-3 h-3" />
                    {sideBarVal.inviteStatusName}
                  </span>
                )}
                <span
                  className={cn(
                    "px-3 py-1 text-xs rounded-[8px] font-bold",
                    !sideBarVal.isActive
                      ? "bg-blockedBorder text-danger font-bold"
                      : "bg-unBlockedBorder text-active font-bold"
                  )}
                >
                  {!sideBarVal.isActive ? "BLOCKED" : "UNBLOCKED"}
                </span>
              </div>
            </div>
          }
          tabs={[

          ]}
          defaultActiveTab={sidebarLinkageTabDefault}
        />
      )}
    </>
  );
}