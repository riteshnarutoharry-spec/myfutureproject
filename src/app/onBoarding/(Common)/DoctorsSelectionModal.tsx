"use client";

import React, { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Assets } from "@app/components/assets";
import clsx from "clsx";
import { Button } from "@app/components/ui/button";
import { AppCheckbox } from "@app/components/common/form";
import { useMappingCustomerListingMutation } from "@app/lib/services/api";
import { CustomerSchema } from "@app/lib/services/api/userManagement/apiTypes";
import Toaster from "@app/components/common/Toaster";
import { STATUS } from "@app/lib/ENUM";
import { RegistrationFormType } from "../page";
import { Control, useWatch } from "react-hook-form";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";

type Doctor = z.infer<typeof CustomerSchema>;

type DoctorsSelectionModalProps = {
  initialValue: {
    doctorId?: string;
    doctorName?: string;
    isNew?: boolean;
    isUploadedDocument?: boolean;
  }[];
  onConfirm: (val: { doctorId?: string; doctorName?: string; isNew?: boolean }[]) => void;
  setDoctorModalOpen: (val: boolean) => void;
  selectedCityProp?: number;
  selectedStateProp?: number;
  control: Control<RegistrationFormType>;
  statusStyles: Record<string, string>;
};

export const DoctorsSelectionModal = ({
  initialValue,
  onConfirm,
  setDoctorModalOpen,
  selectedCityProp,
  selectedStateProp,
  control,
  statusStyles
}: DoctorsSelectionModalProps) => {
  const [search, setSearch] = useState("");
  const [localSelected, setLocalSelected] = useState<
    {
      doctorId?: string;
      doctorName?: string;
      isNew?: boolean;
      isProcessed?: boolean;
      customerName?: any;
      cityName?: any;
      customerCode?: any;
      customerId?: any;
      isUploadedDocument?: boolean;
      statusName?: string;
    }[]
  >(initialValue);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [search]);

  const [doctors, setDoctors] = useState<Doctor[]>([]);

  //----State and City API call functionality---------
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [stationCode, customerGroup] = useWatch({
    control,
    name: ["stationCode", "customerGroupId"],
  });
  //----- end-----

  const [CustomerListingApi, CustomerListingRes] = useMappingCustomerListingMutation({});
  useEffect(() => {
    CustomerListingApi({
      typeCode: ["DOCT"],
      ...(debouncedSearch && { searchText: debouncedSearch }),
      statusIds: [
        STATUS.ACTIVE,
        STATUS.APPROVED,
        STATUS.PENDING_APPROVAL,
        STATUS.NOT_ONBOARDED,
        STATUS.PENDING,
      ],
      page: page,
      limit: 20,
      mappingFor: "PCM",
      stationCodes: stationCode ? [String(stationCode)] : undefined,
      customerGroupId: customerGroup ? Number(customerGroup) : undefined,
    });
  }, [debouncedSearch, page]);
  useEffect(() => {
    if (CustomerListingRes.isSuccess) {
      if (CustomerListingRes.data.data.customers) {
        if (page === 1) {
          setDoctors(CustomerListingRes.data.data.customers);
          setHasMore(CustomerListingRes.data.data.customers.length > 0);
        } else {
          setDoctors((prev) => {
            // Check if any new doctors already exist to avoid duplicates
            const existingIds = new Set(prev.map((d) => d.customerId));
            const newDoctors = CustomerListingRes.data.data.customers.filter(
              (d) => !existingIds.has(d.customerId)
            );
            return [...prev, ...newDoctors];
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
        duration: 1000,
      });
    }
  }, [CustomerListingRes]);

  useEffect(() => {
    setPage(1);
    setDoctors([]);
    setHasMore(true);
    // Scroll to top only when filters change
    if (scrollRef.current?.scrollToTop) {
      scrollRef.current.scrollToTop();
    }
  }, [debouncedSearch]);

  const handleToggleDoctor = (doctor: Doctor) => {
    const exists = localSelected.some(
      (d) => d.doctorId == (doctor.stgCustomerId || doctor.customerId)
    );
    if (exists) {
      setLocalSelected(
        localSelected.filter((d) => d.doctorId != (doctor.stgCustomerId || doctor.customerId))
      );
    } else if (localSelected.length < 4) {
      setLocalSelected([
        ...localSelected,
        {
          doctorId: doctor.stgCustomerId ?? doctor.customerId,
          doctorName: doctor.customerName,
          isNew: doctor.stgCustomerId !=null,
          isProcessed: true,
          customerName: doctor.customerName,
          cityName: doctor.cityName,
          customerCode: doctor.customerCode,
          customerId: doctor.customerId,
          isUploadedDocument: doctor?.allMandatoryDocsUploaded !==false,
          statusName: doctor.statusName,
        },
      ]);
    }
  };

  const scrollRef = useRef<{ scrollToTop: () => void }>(null);
  const [hasMore, setHasMore] = useState(true);
  const fetchMore = () => {
    if (hasMore && !CustomerListingRes?.isLoading && doctors.length < totalRecords) {
      setPage((e) => e + 1);
    }
  };

  return (
    <>
      {/* body */}
      <div className="flex-1 flex flex-col overflow-hidden px-4 py-3 h-full">
        <div className="grid grid-cols-4 gap-3 mb-4"></div>
        {/* search */}
        <div className="relative w-full mb-4">
          <input
            type="text"
            placeholder="Search doctors/code here"
            className="w-full px-3 py-3 pl-11 bg-disabledDark/10 rounded-md text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {/* {!search && ( */}
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Assets.SearchIcon />
          </div>
          {/* )}  */}
          {search && (
            <div
              onClick={() => setSearch("")}
              className="cursor-pointer absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <Assets.SearchCloseIcon />
            </div>
          )}
        </div>

        {/* list */}
        <ScrollWrapper
          className="flex-1 overflow-y-auto hide-scrollbar -mx-4"
          onScrollEnd={fetchMore}
          ref={scrollRef}
        >
          {/* header row */}
          <div className="grid grid-cols-10 text-sm font-semibold bg-tableHeader text-disabledDark px-4 py-3 sticky top-0 z-10">
            <div className="col-span-1"></div>
            <div className="col-span-4 text-left">Name</div>
            <div className="col-span-3 text-left">Status</div>
            <div className="col-span-2 text-right">City</div>
          </div>

          {/* Loading state - only show on initial load */}
          {CustomerListingRes.isLoading && page === 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading doctors...
            </div>
          )}

          {!CustomerListingRes.isLoading && doctors.length === 0 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">No doctors found.</div>
          )}

          {doctors.map((doctor, index) => {
            const isSelected = localSelected.some(
              (d) => d.doctorId == (doctor.stgCustomerId ?? doctor.customerId)
            );
            const isLast = index === doctors.length - 1;

            return (
              <React.Fragment key={doctor.stgCustomerId ?? doctor.customerId}>
                <div
                  className={clsx(
                    "grid grid-cols-10 items-center px-4 py-4 text-sm w-full cursor-pointer",
                    isSelected
                      ? "font-semibold text-foreground"
                      : "text-disabledDark hover:bg-gray-50"
                  )}
                  onClick={() => handleToggleDoctor(doctor)}
                >
                  <div className="col-span-1" onClick={(e) => e.stopPropagation()}>
                    <AppCheckbox
                      value={isSelected}
                      disabled={!isSelected && localSelected.length >= 4}
                      setValue={() => handleToggleDoctor(doctor)}
                      className="border-border"
                    />
                  </div>
                  <div className="col-span-4 text-left whitespace-normal break-words pe-4">
                    <div>{doctor.customerName}</div>
                    <div className="text-xs text-muted-foreground mt-1">{doctor.customerCode}</div>
                  </div>
                  <div className="col-span-3 text-left">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-[8px] inline-block ${statusStyles[doctor.statusName] ?? "bg-muted"}`}
                    >
                      {doctor.statusName}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">{doctor.cityName}</div>
                </div>

                {!isLast && (
                  <div className="w-[92%] sm:w-[94%] md:w-[92%] lg:w-[92%] xl:w-[94%] h-px bg-disabled/60 m-auto shrink-0" />
                )}
              </React.Fragment>
            );
          })}
          {CustomerListingRes.isLoading && page > 1 && (
            <div className="px-4 py-4 text-sm text-center text-disabledDark">
              Loading more doctors...
            </div>
          )}
        </ScrollWrapper>

        {/* Footer */}
        <div className="w-full sticky bottom-0 bg-white pt-3 border-t z-10 flex px-6 justify-between gap-4">
          <Button
            onClick={() => setLocalSelected([])}
            variant="outline"
            className="flex-1 text-base h-10 font-bold bg-primary-foreground text-selectedBorder border border-selectedBorder hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-xl"
          >
            Reset
          </Button>
          <Button
            variant="default"
            className="flex-1 text-base h-10 font-bold bg-selectedBorder rounded-xl text-primary-foreground hover:bg-[#e67c00]"
            onClick={() => {
              onConfirm(localSelected);
              setDoctorModalOpen(false);
            }}
          >
            Continue
          </Button>
        </div>
      </div>
    </>
  );
};
