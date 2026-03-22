import React, { useEffect, useRef, useState } from "react";
import { Assets } from "@app/components/assets";
import clsx from "clsx";
import { AppCheckbox, AppSelect } from "@app/components/common/form"; // adjust import path if different
import {
  useCityTypesQuery,
  useCustomerGroupQuery,
  useMappingCustomerListingMutation,
  useStateTypesQuery,
} from "@app/lib/services/api";
import { CustomerSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { z } from "zod";
import Toaster from "@app/components/common/Toaster";
import { RegistrationFormType } from "../page";
import { Control, useWatch } from "react-hook-form";
import { STATUS } from "@app/lib/ENUM";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";

type Hospital = z.infer<typeof CustomerSchema>;

type Hospitals = {
  id: string;
  hospitalCode: number;
  hospitalName: string;
  city: string;
};

type Props = {
  singleSelect?: boolean;
  value: {
    hospitalId?: string | null;
    hospitalName?: string;
    isNew?: boolean;
    pharmacies?: any[];
  }[];
  onChange?: (val: { hospitalName?: string; isNew?: boolean; pharmacies?: any[] }[]) => void;
  onConfirm: (val: { hospitalName?: string; isNew?: boolean; pharmacies?: any[] }[]) => void;
  setHospitalModalOpen?: (val: boolean) => void;
  setGroupHospitalModalOpen?: (val: boolean) => void;
  control: Control<RegistrationFormType>;
  selectedCityProp?: number;
  selectedStateProp?: number;
  groupHospitalModal?: boolean;
  statusStyles: Record<string, string>;
};

export const HospitalSelectionModal: React.FC<Props> = ({
  singleSelect,
  value,
  onChange,
  onConfirm,
  setHospitalModalOpen,
  setGroupHospitalModalOpen,
  control,
  selectedCityProp,
  selectedStateProp,
  groupHospitalModal,
  statusStyles,
}) => {
  const [search, setSearch] = useState("");
  const [selectedHospitals, setSelectedHospitals] = useState<number[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [localSelected, setLocalSelected] = useState(value || []);
  const customerName = useWatch({ control, name: "generalDetails.name" }) as string | undefined;

  const [selectedTypeId, selectedCategory, selectedSubCategory, stationCode, customerGroup] =
    useWatch({
      control,
      name: ["typeId", "categoryId", "subCategoryId", "stationCode", "customerGroupId"],
    });

  const cityStateFilterNeeded = selectedTypeId == 2 ? true : false;

  const [cityOptions, setCityOptions] = useState<{ label: string; value: string | number }[]>([]);
  const [stateOptions, setStateOptions] = useState<{ label: string; value: string | number }[]>([]);
  const [selectedState, setSelectedState] = useState<string[] | undefined>(
    selectedStateProp ? [String(selectedStateProp)] : []
  );
  const [selectedCity, setSelectedCity] = useState<string[] | undefined>(
    selectedCityProp ? [String(selectedCityProp)] : []
  );

  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");

  const [debouncedSearchState, setDebouncedSearchState] = useState("");
  const [debouncedSearchCity, setDebouncedSearchCity] = useState("");

  const Cities = useCityTypesQuery(
    {
      page: 1,
      limit: 20,
      ...(debouncedSearchCity && { search: debouncedSearchCity }),
      ...(selectedCity && !debouncedSearchCity && { ids: String(selectedCity) }),
    },
    { skip: !cityStateFilterNeeded }
  );
  const States = useStateTypesQuery(
    {
      page: 1,
      limit: 20,
      ...(debouncedSearchState && { search: debouncedSearchState }),
      ...(selectedState && !debouncedSearchState && { ids: String(selectedState) }),
    },
    { skip: !cityStateFilterNeeded }
  );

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
    if (Cities.isSuccess) {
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

  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [search]);

  //----State and City API call functionality---------
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [CustomerListingApi, CustomerListingRes] = useMappingCustomerListingMutation({});

  useEffect(() => {
    CustomerListingApi({
      typeCode: ["HOSP"],
      // customerGroupId: customerGroupIdValue ?? undefined,
      ...(debouncedSearch && { searchText: debouncedSearch }),
      statusIds: [STATUS.ACTIVE, STATUS.APPROVED],
      categoryCode:
        Number(selectedSubCategory) === 3
          ? ["OR", "RCW", "OW", "PRI"]
          : Number(selectedCategory) === 5
            ? ["GOV"]
            : undefined,
      // subCategoryCode: (Number(selectedType) === 2 && Number(selectedCategory) === 5) ? undefined : groupHospitalModal? ["PGH"] : ["PCL","PIH"],
      subCategoryCode: groupHospitalModal ? ["PGH"] : undefined,
      page: page,
      limit: 20,
      // ...(selectedStateProp && { stateIds: [selectedStateProp] }),
      // ...(selectedCityProp && { cityIds: [selectedCityProp] }),
      ...(cityStateFilterNeeded &&
        selectedState &&
        selectedState.length > 0 && { stateIds: selectedState?.map(Number) }),
      ...(cityStateFilterNeeded &&
        selectedCity &&
        selectedCity.length > 0 && { cityIds: selectedCity?.map(Number) }),
      mappingFor:
        Number(selectedTypeId) === 1
          ? "PCM"
          : Number(selectedTypeId) === 3
            ? "DOCT"
            : Number(selectedCategory) === 5
              ? "GOV"
              : Number(selectedSubCategory) === 3
                ? "PGH"
                : "HOSP",
      stationCodes:
        Number(selectedTypeId) === 3 || Number(selectedTypeId) === 1
          ? stationCode
            ? [String(stationCode)]
            : undefined
          : undefined,
      customerGroupId:
        Number(selectedTypeId) === 1
          ? customerGroup
            ? Number(customerGroup)
            : undefined
          : undefined,
    });
  }, [debouncedSearch, selectedCity, selectedState, page]);

  useEffect(() => {
    if (CustomerListingRes.isSuccess) {
      if (CustomerListingRes.data.data.customers) {
        const filteredCustomers = CustomerListingRes?.data?.data?.customers?.filter(
          (e) => e.customerName !== customerName
        );

        if (page === 1) {
          setHospitals(filteredCustomers);
          setHasMore(filteredCustomers.length > 0);
        } else {
          setHospitals((prev) => {
            const existingIds = new Set(prev.map((h) => h.customerId));
            const newHospitals = filteredCustomers.filter((h) => !existingIds.has(h.customerId));
            return [...prev, ...newHospitals];
          });
          setHasMore(filteredCustomers.length > 0);
        }
      }
      if (CustomerListingRes.data.data.total) {
        setTotalRecords(CustomerListingRes.data.data.total);
      }
    } else if (CustomerListingRes.isError) {
      const msg = (CustomerListingRes.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }
  }, [CustomerListingRes]);

  useEffect(() => {
    setPage(1);
    setHospitals([]);
    setHasMore(true);
    // Scroll to top only when filters change
    if (scrollRef.current?.scrollToTop) {
      scrollRef.current.scrollToTop();
    }
  }, [debouncedSearch, selectedCity, selectedState]);

  const handleSelectHospital = (hospital: Hospital, checked: boolean) => {
    const hospitalId = hospital.stgCustomerId ?? hospital.customerId;
    const hospitalObj = {
      hospitalId,
      hospitalName: hospital.customerName,
      isNew: hospital?.stgCustomerId !=null,
      isProcessed: true,
      customerName: hospital?.customerName,
      cityName: hospital?.cityName,
      customerCode: hospital?.customerCode,
      customerId: hospitalId,
      pharmacies:
        hospital?.pharmacy?.map((pharmacy) => ({
          pharmacyId: pharmacy.stgCustomerId ?? pharmacy.customerId,
          pharmacyName: pharmacy?.customerName,
          isNew: pharmacy.stgCustomerId !=null,
          isProcessed: true,
          statusName: pharmacy?.statusName,
          isUploadedDocument: pharmacy.allMandatoryDocsUploaded !==false,
        })) ?? [],
      isUploadedDocument: hospital.allMandatoryDocsUploaded !==false,
      statusName: hospital?.statusName,
    };
    if (singleSelect) {
      setLocalSelected(checked ? [hospitalObj] : []);
    } else {
      setLocalSelected((prev) =>
        checked ? [...prev, hospitalObj] : prev.filter((h) => h.hospitalId !== hospitalId)
      );
    }
  };
  const scrollRef = useRef<{ scrollToTop: () => void }>(null);
  const [hasMore, setHasMore] = useState(true);
  const fetchMore = () => {
    if (hasMore && !CustomerListingRes?.isLoading && hospitals.length < totalRecords) {
      setPage((e) => e + 1);
    }
  };

  return (
    <>
      {/* Body */}
      <div className="flex-1 flex flex-col overflow-hidden px-4 py-3 h-full">
        {/* Search */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {cityStateFilterNeeded && (
            <>
              <AppSelect
                disableFloatingPlaceholder={true}
                placeholder="State"
                options={stateOptions}
                searchEnable
                searchValue={searchState}
                setSearchValue={setSearchState}
                setValue={setSelectedState}
                value={selectedState}
                multiple
                showCountSummary
                labelForCount="State"
                pluralLabelForCount="States"
              />
              <AppSelect
                disableFloatingPlaceholder={true}
                placeholder="City"
                options={cityOptions}
                searchEnable
                searchValue={searchCity}
                setSearchValue={setSearchCity}
                setValue={setSelectedCity}
                value={selectedCity}
                multiple
                showCountSummary
                labelForCount="City"
                pluralLabelForCount="Cities"
              />
            </>
          )}
        </div>

        {/* Search input */}
        <div className="relative w-full mb-4">
          <input
            type="text"
            placeholder="Search hospital/code here"
            className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
          />
          {/* {!search && ( */}
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Assets.SearchIcon />
          </div>
          {/* )} */}
          {search && (
            <div
              onClick={() => setSearch("")}
              className="cursor-pointer absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <Assets.SearchCloseIcon />
            </div>
          )}
        </div>
        {/* Scrollable list */}
        <ScrollWrapper
          className="flex-1 overflow-y-auto hide-scrollbar -mx-4 pb-20"
          onScrollEnd={fetchMore}
          ref={scrollRef}
        >
          {/* Table header */}
          <div className="grid grid-cols-10 text-sm font-semibold bg-tableHeader text-disabledDark px-4 py-3 sticky top-0 z-10">
            <div className="col-span-1"></div>
            <div className="col-span-4 text-left">Name</div>
            <div className="col-span-3 text-left">Status</div>
            <div className="col-span-2 text-right">City</div>
          </div>

          {/* Loading */}
          {CustomerListingRes.isLoading && page === 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading Hospitals...
            </div>
          )}

          {/* Hospital list */}
          {hospitals.map((hospital, index) => {
            // const isSelected = selectedHospitals.includes(
            //   Number(hospital.customerCode)
            // );
            const isSelected = localSelected.some(
              (h) => h.hospitalId == (hospital.stgCustomerId ?? hospital.customerId)
            );
            const isLast = index == hospitals.length - 1;

            return (
              <React.Fragment key={`${hospital.stgCustomerId ?? hospital.customerId}-${index}`}>
                <div
                  className={clsx(
                    "grid grid-cols-10 items-center px-4 py-4 text-sm w-full cursor-pointer",
                    isSelected
                      ? "bg-selectedBorder/10 font-semibold text-foreground"
                      : "text-disabledDark hover:bg-gray-50"
                  )}
                  onClick={() => {
                    if (singleSelect) {
                      handleSelectHospital(hospital, true); // always replace selection
                    } else {
                      handleSelectHospital(hospital, !isSelected); // toggle in multi-select
                    }
                  }}
                >
                  <div className="col-span-1 flex justify-center">
                    {singleSelect ? (
                      <div
                        className={clsx(
                          "h-4 w-4 rounded-full border-2",
                          isSelected ? "bg-selectedBorder border-selectedBorder" : "border-gray-400"
                        )}
                      />
                    ) : (
                      <div onClick={(e) => e.stopPropagation()}>
                        <AppCheckbox
                          label=""
                          value={isSelected}
                          setValue={(val) => handleSelectHospital(hospital, val)}
                          className="border-border"
                        />
                      </div>
                    )}
                  </div>
                  <div className="col-span-4 text-left text-black whitespace-normal break-words pe-4">
                    <div>{hospital?.customerName}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {hospital?.customerCode}
                    </div>
                  </div>
                  <div className="col-span-3 text-left">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-[8px] inline-block ${statusStyles[hospital.statusName] ?? "bg-muted"}`}
                    >
                      {hospital.statusName}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">{hospital?.cityName}</div>
                </div>

                {!isLast && (
                  <div className="w-[92%] sm:w-[94%] md:w-[92%] lg:w-[92%] xl:w-[94%] h-px bg-disabled/60 m-auto shrink-0" />
                )}
              </React.Fragment>
            );
          })}

          {!CustomerListingRes.isLoading && hospitals.length === 0 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              No hospitals found.
            </div>
          )}
          {CustomerListingRes.isLoading && page > 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading more hospitals...
            </div>
          )}
        </ScrollWrapper>
      </div>

      {/* Fixed Bottom Buttons */}
      <div className="w-full sticky bottom-2 bg-white py-4 border-t flex justify-between gap-4 px-6">
        {Array.isArray(localSelected) && localSelected.length > 0 ? (
          // When there's at least one selection show Reset (clears selection)
          <button
            className="flex-1 h-10 rounded-xl border border-selectedBorder text-selectedBorder bg-primary-foreground font-bold hover:bg-[#f7941e1a] cursor-pointer"
            onClick={() => {
              setLocalSelected([]);
              onChange?.([]);
              // onConfirm?.([]);
            }}
          >
            Reset
          </button>
        ) : (
          // When nothing is selected show Cancel (close modal)
          <button
            className="flex-1 h-10 rounded-xl border border-selectedBorder text-selectedBorder bg-primary-foreground font-bold hover:bg-[#f7941e1a] cursor-pointer"
            onClick={() => {
              setHospitalModalOpen?.(false);
              setGroupHospitalModalOpen?.(false);
            }}
          >
            Cancel
          </button>
        )}
        <button
          className="flex-1 h-10 rounded-xl bg-selectedBorder text-primary-foreground font-bold hover:bg-[#e67c00]"
          onClick={() => {
            onConfirm?.(localSelected);
          }}
        >
          Continue
        </button>
      </div>
    </>
  );
};
