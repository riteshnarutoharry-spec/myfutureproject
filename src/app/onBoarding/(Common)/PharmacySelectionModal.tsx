import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Assets } from "@app/components/assets";
import { AppCheckbox, AppSelect } from "@app/components/common/form";
import { Button } from "@app/components/ui/button";
import {
  useCityTypesQuery,
  useMappingCustomerListingMutation,
  useStateTypesQuery,
} from "@app/lib/services/api";
import { CustomerSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { z } from "zod";
import Toaster from "@app/components/common/Toaster";
import { useRouter } from "next/navigation";
import { RegistrationFormType } from "../page";
import { Control, useWatch } from "react-hook-form";
import { STATUS } from "@app/lib/ENUM";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";

type Pharmacy = z.infer<typeof CustomerSchema>;

type Props = {
  initialValue: { pharmacyId?: string; pharmacyName?: string; isNew?: boolean }[];
  onConfirm?: (val: { pharmacyId?: string; pharmacyName?: string; isNew?: boolean }[]) => void;
  setPharmacyModalOpen?: (val: boolean) => void;
  selectedType?: number;
  selectedCategory?: number;
  mode?: "flat" | "hospital";
  selectedHospitalIndex?: number;
  groupHospitals?: {
    hospitalName: string;
    pharmacies: { pharmacyId: string; pharmacyName: string; isNew?: boolean }[];
  }[];
  onUpdateHospitals?: (
    hospitals: {
      hospitalName: string;
      isNew?: boolean;
      pharmacies: { pharmacyId?: string; pharmacyName?: string; isNew?: boolean }[];
    }[]
  ) => void;
  setAddCustomerModalType: (val: string) => void;
  setAddCustomerModalOpen?: (val: boolean) => void;
  control: Control<RegistrationFormType>;
  selectedCityProp?: number;
  selectedStateProp?: number;
  selectedPharmacies: Record<number, Pharmacy[]>;
  setSelectedPharmacies: React.Dispatch<React.SetStateAction<Record<number, Pharmacy[]>>>;
  selectedHospitalId?: any;
  setAddCustomerTriggerSource?: (val: string) => void;
  addNewPharmacyTriggerSource?: string;
  statusStyles: Record<string, string>;
};

export const PharmacySelectionModal = ({
  initialValue,
  onConfirm,
  setPharmacyModalOpen,
  selectedType,
  selectedCategory,
  mode,
  selectedHospitalIndex,
  groupHospitals,
  onUpdateHospitals,
  setAddCustomerModalType,
  setAddCustomerModalOpen,
  control,
  selectedCityProp,
  selectedStateProp,
  selectedPharmacies,
  setSelectedPharmacies,
  selectedHospitalId,
  setAddCustomerTriggerSource,
  addNewPharmacyTriggerSource,
  statusStyles,
}: Props) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  // const [selectedPharmacies, setSelectedPharmacies] = useState<Record<number, Pharmacy[]>>(selectedPharmacies);
  const [Pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [localSelected, setLocalSelected] = useState(initialValue || []);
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

  const [
    selectedTypeId,
    selectedCategoryId,
    selectedSubCategory,
    stationCode,
    customerGroup,
    hospitalIds,
    pharmacyIds,
  ] = useWatch({
    control,
    name: [
      "typeId",
      "categoryId",
      "subCategoryId",
      "stationCode",
      "customerGroupId",
      "mapping.hospitalIds",
      "mapping.pharmacyIds",
    ],
  });

  const [existingPharmacyIds, setExistingPharmacyIds] = useState<any[]>([]);

  // useEffect(() => {
  //   if (mode != "hospital") {
  //     const pharmacys = hospitalIds?.map((e) => e.pharmacies).flat() || [];
  //     const pharmacyIds = pharmacys?.map((e) => Number(e?.pharmacyId)) || [];
  //     setExistingPharmacyIds(pharmacyIds);
  //   } else {
  //     const pharmacys = pharmacyIds?.map((e) => Number(e?.pharmacyId)) || [];
  //     setExistingPharmacyIds(pharmacys);
  //   }
  // }, [hospitalIds, pharmacyIds]);
  useEffect(() => {
    const hospitalPharmacyIds =
      hospitalIds?.flatMap((h) => h?.pharmacies || [])
        .map((p) => Number(p?.pharmacyId)) || [];

    const directPharmacyIds =
      pharmacyIds?.map((p) => Number(p?.pharmacyId)) || [];

    const allPharmacyIds = [...hospitalPharmacyIds, ...directPharmacyIds];

    setExistingPharmacyIds([...new Set(allPharmacyIds)]);
  }, [hospitalIds, pharmacyIds]);

  const cityStateFilterNeeded = selectedTypeId == 2 && selectedCategoryId == 5 ? true : false;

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
      ...(selectedCityProp && !debouncedSearchCity && { ids: String(selectedCityProp) }),
    },
    { skip: !cityStateFilterNeeded }
  );
  const States = useStateTypesQuery(
    {
      page: 1,
      limit: 20,
      ...(debouncedSearchState && { search: debouncedSearchState }),
      ...(selectedStateProp && !debouncedSearchState && { ids: String(selectedStateProp) }),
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

  // ----end----

  const [CustomerListingApi, CustomerListingRes] = useMappingCustomerListingMutation({});
  useEffect(() => {
    CustomerListingApi({
      typeCode: ["PCM"],
      categoryCode: Number(selectedCategoryId) === 5 ? ["GOV"] : undefined,
      // customerGroupId: customerGroupIdValue ?? undefined,
      ...(debouncedSearch && { searchText: debouncedSearch }),
      statusIds: [STATUS.ACTIVE, STATUS.APPROVED],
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
        Number(selectedTypeId) === 3
          ? "DOCT"
          : Number(selectedCategoryId) === 5
            ? "GOV"
            : Number(selectedSubCategory) === 3
              ? "PGH"
              : "HOSP",
      stationCodes:
        Number(selectedCategoryId) === 5
          ? undefined
          : stationCode
            ? [String(stationCode)]
            : undefined,
      customerGroupId:
        Number(selectedCategoryId) === 5
          ? undefined
          : customerGroup
            ? Number(customerGroup)
            : undefined,
    });
  }, [debouncedSearch, selectedCity, selectedState, page]);
  useEffect(() => {
    if (CustomerListingRes.isSuccess) {
      if (CustomerListingRes.data.data.customers) {
        if (page === 1) {
          setPharmacies(CustomerListingRes.data.data.customers);
          setHasMore(CustomerListingRes.data.data.customers.length > 0);
        } else {
          setPharmacies((prev) => {
            const existingIds = new Set(prev.map((p) => p.stgCustomerId ?? p.customerId));
            const newPharmacies = CustomerListingRes.data.data.customers.filter(
              (p) => !existingIds.has(p.stgCustomerId ?? p.customerId)
            );
            return [...prev, ...newPharmacies];
          });
          setHasMore(CustomerListingRes.data.data.customers.length > 0);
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
    setPharmacies([]);
    setHasMore(true);
    // Scroll to top only when filters change
    if (scrollRef.current?.scrollToTop) {
      scrollRef.current.scrollToTop();
    }
  }, [debouncedSearch, selectedCity, selectedState]);

  const handleSelectPharmacy = (checked: boolean, pharmacy: Pharmacy) => {
    setSelectedPharmacies((prev) => {
      const key = selectedHospitalId ?? -1;
      const existing = prev[key] ?? [];

      let updatedList: Pharmacy[];

      if (checked) {
        // ADD — only if customerId not already present
        const alreadyExists = existing.some(
          (p) => p.customerId == (pharmacy?.stgCustomerId ?? pharmacy.customerId)
        );

        updatedList = alreadyExists
          ? existing // do nothing
          : [...existing, pharmacy]; // add new pharmacy
      } else {
        // REMOVE
        updatedList = existing.filter(
          (p) => p.customerId != (pharmacy?.stgCustomerId ?? pharmacy.customerId)
        );
      }

      return {
        ...prev,
        [key]: updatedList,
      };
    });
  };

  useEffect(() => {
    if (
      selectedType === 1 ||
      (selectedType === 2 && (selectedCategory === 4 || selectedCategory === 5)) ||
      selectedType === 3 ||
      selectedType === 4
    ) {
      setLocalSelected(initialValue); // clears modal selection
      // setValue("mapping.pharmacy", []); // clears parent form
    }
  }, [selectedType, selectedCategory]);

  const handleTogglePharmacy = (pharmacy: Pharmacy) => {
    setLocalSelected((prev) => {
      const exists = prev.some(
        (p) => p.pharmacyId == (pharmacy.stgCustomerId ?? pharmacy.customerId)
      );

      handleSelectPharmacy(!exists, pharmacy);

      return exists
        ? prev.filter((p) => p.pharmacyId != (pharmacy.stgCustomerId ?? pharmacy.customerId))
        : [
            ...prev,
            {
              pharmacyId: pharmacy.stgCustomerId ?? pharmacy.customerId,
              pharmacyName: pharmacy.customerName,
              isNew: pharmacy?.stgCustomerId != null,
              isProcessed: true,
              customerName: pharmacy.customerName,
              cityName: pharmacy.cityName,
              customerCode: pharmacy.customerCode,
              customerId: pharmacy.stgCustomerId ?? pharmacy.customerId,
              isUploadedDocument: pharmacy?.allMandatoryDocsUploaded !==false,
              statusName: pharmacy?.statusName,
            },
          ];
    });
  };

  const scrollRef = useRef<{ scrollToTop: () => void }>(null);
  const [hasMore, setHasMore] = useState(true);
  const fetchMore = () => {
    if (hasMore && !CustomerListingRes?.isLoading && Pharmacies.length < totalRecords) {
      setPage((e) => e + 1);
    }
  };

  return (
    <>
      {/* Body */}
      <div className="flex-1 flex flex-col overflow-hidden px-4 py-3 h-full">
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
        {/* Search */}
        <div className="relative w-full mb-4">
          <input
            type="text"
            placeholder="Search Pharmacy/code here"
            className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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

        {/* Table */}
        <ScrollWrapper
          className="flex-1 overflow-y-auto hide-scrollbar -mx-4"
          onScrollEnd={fetchMore}
          ref={scrollRef}
        >
          <div className="grid grid-cols-10 text-sm font-semibold bg-tableHeader text-disabledDark px-4 py-3 sticky top-0 z-10">
            <div className="col-span-1"></div>
            <div className="col-span-4 text-left">Name</div>
            <div className="col-span-3 text-left">Status</div>
            <div className="col-span-2 text-right">City</div>
          </div>

          {/* Loading */}
          {CustomerListingRes.isLoading && page === 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading Pharmacies...
            </div>
          )}

          {Pharmacies.map((pharmacy, index) => {
            const isSelected = localSelected.some(
              (p) => p.pharmacyId == (pharmacy.stgCustomerId ?? pharmacy.customerId)
            );
            const isLast = index == Pharmacies.length - 1;
            // DISABLE if pharmacy is used in other hospital index
            // const allSelectedPharmacyIdsExceptCurrent = Object.entries(selectedPharmacies)
            //   .filter(
            //     ([key]) =>
            //       Number(key) != selectedHospitalId ||
            //       (Number(key) == -2 && selectedHospitalId != -2)
            //   )
            //   .flatMap(([_, arr]) => arr.map((p) => p.customerId));

            // const isDisabled = allSelectedPharmacyIdsExceptCurrent.includes(
            //   pharmacy.stgCustomerId ?? pharmacy.customerId
            // );

            const isDisabled = existingPharmacyIds?.includes(
              Number(pharmacy.stgCustomerId ?? pharmacy.customerId)
            ) && !isSelected;
            //const isDisabled = false
            return (
              <React.Fragment key={pharmacy.stgCustomerId ?? pharmacy.customerId}>
                <div
                  className={clsx(
                    "grid grid-cols-10 items-center px-4 py-4 text-sm w-full cursor-pointer",
                    isDisabled
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : isSelected
                        ? "bg-selectedBorder/10 font-semibold text-foreground"
                        : "text-disabledDark hover:bg-gray-50"
                  )}
                  onClick={() => {
                    if (isDisabled) return; // block clicking
                    handleTogglePharmacy(pharmacy);
                  }}
                >
                  <div
                    className="col-span-1 flex justify-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AppCheckbox
                      label=""
                      value={isSelected}
                      setValue={(checked?: boolean) => {
                        if (isDisabled && checked) return; // block clicking
                        handleTogglePharmacy(pharmacy);

                        // checked will be true when checkbox is being checked, false when unchecked
                        if (checked) {
                          setLocalSelected((prev) => {
                            if (
                              prev.some(
                                (p) =>
                                  p.pharmacyId == (pharmacy.stgCustomerId ?? pharmacy.customerId)
                              )
                            )
                              return prev;
                            return [
                              ...prev,
                              {
                                pharmacyId: pharmacy.stgCustomerId ?? pharmacy.customerId,
                                pharmacyName: pharmacy.customerName,
                                isNew: pharmacy?.isNew,
                                isProcessed: true,
                                customerName: pharmacy.customerName,
                                cityName: pharmacy.cityName,
                                customerCode: pharmacy.customerCode,
                                customerId: pharmacy.stgCustomerId ?? pharmacy.customerId,
                                isUploadedDocument: pharmacy?.allMandatoryDocsUploaded !==false,
                                statusName: pharmacy.statusName,
                              },
                            ];
                          });
                        } else {
                          setLocalSelected((prev) =>
                            prev.filter(
                              (p) => p.pharmacyId != (pharmacy.stgCustomerId ?? pharmacy.customerId)
                            )
                          );
                        }
                      }}
                      className="border-border"
                    />
                  </div>
                  <div className="col-span-4 text-left text-black whitespace-normal break-words pe-4">
                    <div>{pharmacy?.customerName}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {pharmacy?.customerCode}
                    </div>
                  </div>
                  <div className="col-span-3 text-left">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-[8px] inline-block ${statusStyles[pharmacy.statusName] ?? "bg-muted"}`}
                    >
                      {pharmacy.statusName}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">{pharmacy?.cityName}</div>
                </div>

                {!isLast && <div className="w-[92%] h-px bg-disabled/60 m-auto shrink-0" />}
              </React.Fragment>
            );
          })}
          {/*  */}
          {/* {filteredPharmacys.length === 0 && ( */}
          {!CustomerListingRes.isLoading && Pharmacies.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              {/* Icon */}
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                <Assets.SearchCross />
              </div>

              {/* Heading */}
              <h2 className="text-xl font-bold text-gray-800">Pharmacy Not Found</h2>

              {/* Subtext */}
              <p className="text-sm text-gray-500 mt-3 mb-4">
                Pharmacy not found. You can add a new pharmacy to continue
              </p>

              {/* Add Button */}
              <Button
                onClick={() => {
                  {
                    setAddCustomerModalType?.("Pharmacy");
                  }
                  setAddCustomerModalOpen?.(true);
                  setPharmacyModalOpen?.(false);
                  setAddCustomerTriggerSource?.(addNewPharmacyTriggerSource ?? "");
                }}
                variant="outline"
                className="flex-1 text-base h-10 font-bold bg-primary-foreground text-selectedBorder border border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-xl cursor-pointer"
              >
                +Add New Pharmacy
              </Button>
            </div>
          )}

          {CustomerListingRes.isLoading && page > 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading more Pharmacies...
            </div>
          )}
        </ScrollWrapper>

        <div className="w-full bg-white pt-3 border-t z-10 flex px-6 justify-between gap-4">
          {/* <Button
            onClick={() => {
              if (
                mode === "hospital" &&
                typeof selectedHospitalIndex === "number" &&
                groupHospitals &&
                onUpdateHospitals
              ) {
                const updatedHospitals = groupHospitals.map((h, idx) =>
                  idx === selectedHospitalIndex ? { ...h, pharmacies: [] } : h
                );
                onUpdateHospitals(updatedHospitals);
                setLocalSelected([]);
              } else {
                setLocalSelected([]);
              }
            }}
            variant="outline"
            className="flex-1 text-base h-10 font-bold bg-primary-foreground text-selectedBorder border border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-xl"
          >
            Reset
          </Button> */}
          {Pharmacies.length !== 0 && (
            <Button
              onClick={() => {
                {
                  setAddCustomerModalType?.("Pharmacy");
                }
                setAddCustomerModalOpen?.(true);
                setPharmacyModalOpen?.(false);
                setAddCustomerTriggerSource?.(addNewPharmacyTriggerSource ?? "");
              }}
              variant="outline"
              className="flex-1 text-base h-10 font-bold bg-primary-foreground text-selectedBorder border border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-xl cursor-pointer"
            >
              +Add New Pharmacy
            </Button>
          )}
          <Button
            variant="default"
            className="flex-1 text-base h-10 font-bold bg-selectedBorder rounded-xl text-primary-foreground hover:bg-[#e67c00]"
            onClick={() => {
              if (
                mode === "hospital" &&
                typeof selectedHospitalIndex === "number" &&
                groupHospitals &&
                onUpdateHospitals
              ) {
                const updatedHospitals = groupHospitals.map((h, idx) =>
                  idx == selectedHospitalIndex ? { ...h, pharmacies: localSelected } : h
                );
                onUpdateHospitals(updatedHospitals);
                setPharmacyModalOpen?.(false);
              } else if (onConfirm) {
                onConfirm(localSelected);
                setPharmacyModalOpen?.(false);
              }
            }}
          >
            Continue
          </Button>
        </div>
      </div>
    </>
  );
};
