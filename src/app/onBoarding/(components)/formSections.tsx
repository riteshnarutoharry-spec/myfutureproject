import { RegistrationFormType } from "../page";
import { GeneralDetails, LicenseDetails, MappingDetails, SecurityDetails } from "../Sections";
import {
  useFieldArray,
  Control,
  UseFormSetValue,
  UseFormWatch,
  UseFormHandleSubmit,
  FormState,
  useController,
  useWatch,
} from "react-hook-form";
import { AppTextInput } from "@app/components";
import Toaster from "@app/components/common/Toaster";
import { Button } from "@app/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { PermissionWrapper, PERMISSIONS } from "@app/lib/middleware";
import { useDistributorListQuery } from "@app/lib/services/api";
import { useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { validateIsDocumentUploaded } from "@app/app/dashboard/customer/formatData";

type RegistrationFormProps = {
  editOnboarding?: boolean;
  getData?: (data: RegistrationFormType) => void;
  control: Control<RegistrationFormType>;
  setValue: UseFormSetValue<RegistrationFormType>;
  watch: UseFormWatch<RegistrationFormType>;
  handleSubmit: UseFormHandleSubmit<RegistrationFormType>;
  handleDraft?: () => any;
  formState?: FormState<RegistrationFormType>;
  draftForm?: boolean;
  editStationCode?: string | null;
  editStationName?: string | null;
};

export default function OnBoardingFormSections({
  getData,
  control,
  setValue,
  watch,
  handleSubmit,
  handleDraft,
  editOnboarding,
  formState,
  draftForm,
  editStationCode,
  editStationName,
}: RegistrationFormProps) {
  /* -------------------- Other state -------------------- */
  const router = useRouter();
  const userDetails = useSelector((state: RootState) => state.auth);
  const customerState = useAppSelector((s) => s.customer);

  const [ocrState, setOcrState] = useState<string>("");
  const [ocrCity, setOcrCity] = useState<string>("");

  const [ocrCityOptions, setOcrCityOptions] = useState<
    { areas: any[]; label: string; value: number }[]
  >([]);

  const [ocrStateOptions, setOcrStateOptions] = useState<
    { label: string; value: number; gstCode: string }[]
  >([]);

  const mapping = useWatch({
    control,
    name: "mapping",
  });

  const disbledButton = useMemo(() => {
    return !validateIsDocumentUploaded(mapping);
  }, [mapping]);

  /* -------------------- JSX -------------------- */
  return (
    <div>
      <LicenseDetails
        control={control}
        setValue={setValue}
        editOnboarding={editOnboarding}
        setOcrState={setOcrState}
        setOcrCity={setOcrCity}
        draftForm={draftForm}
        setOcrCityOptions={setOcrCityOptions}
        setOcrStateOptions={setOcrStateOptions}
      />

      <GeneralDetails
        control={control}
        setValue={setValue}
        ocrState={ocrState}
        ocrCity={ocrCity}
        editOnboarding={editOnboarding}
        editStationCode={editStationCode}
        editStationName={editStationName}
        ocrCityOptions={ocrCityOptions}
        ocrStateOptions={ocrStateOptions}
      />

      <SecurityDetails
        handleDraft={handleDraft}
        control={control}
        setValue={setValue}
        editOnboarding={editOnboarding}
      />

      <MappingDetails
        control={control}
        setValue={setValue}
        editOnboarding={editOnboarding}
        editStationCode={editStationCode}
        editStationName={editStationName}
      />

      {/* -------- Stockist Suggestion -------- */}
      <StockistSuggestion
        control={control}
        setValue={setValue}
        editOnboarding={editOnboarding}
        editStationCode={editStationCode}
      />

      {/* -------- Action Buttons -------- */}
      {!editOnboarding && !customerState?.isExistDL && (
        <div className="flex mt-6 ml-8 gap-2 mb-5">
          <Button
            variant={formState?.isValid && !disbledButton ? "submit" : "default"}
            onClick={handleSubmit(
              (data) => {
                if (disbledButton) {
                  Toaster({
                    type: "warning",
                    title: "Mapping",
                    description: "Mandatory documents are missing for linked customers.",
                    duration: 10000,
                  });
                  return;
                }
                return getData?.(data);
              },
              (errors) => { }
            )}
          >
            Register
          </Button>

          <Button
            className="bg-card text-submitButton border border-submitButton"
            onClick={() => router.push(`dashboard/customer`)}
          >
            Cancel
          </Button>

          <PermissionWrapper permission={[PERMISSIONS.ONBOARDING_LISTING_PAGE_DRAFT_PAGE_VIEW]}>
            <Button
              type="button"
              className="bg-transparent text-submitButton shadow-none"
              onClick={() => handleDraft?.()}
            >
              Save As Draft
            </Button>
          </PermissionWrapper>
        </div>
      )}
    </div>
  );
}

type StockistDropdownProps = {
  idx: number;
  control: any;
  setValue: any;
  editOnboarding?: boolean;
  excludedNames: string[];
  required?: boolean;
  editStationCode?: string | null;
};

const StockistDropdown = ({
  idx,
  control,
  setValue,
  editOnboarding,
  excludedNames,
  required,
  editStationCode,
}: StockistDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const userDetails = useSelector((state: RootState) => state.auth);
  const customerDivisionIds = useAppSelector((s) => s.customer.customerDivisionIds);

  const { field, fieldState } = useController({
    name: `suggestedDistributors.${idx}.distributorName`,
    control,
  });

  const stationCodeList = (() => {
    try {
      const parsed = JSON.parse(userDetails?.stationCodes || "[]");
      return Array.isArray(parsed) ? parsed.map((s: any) => s.stationCode) : [];
    } catch {
      return [];
    }
  })();
  
  const { data, isLoading } = useDistributorListQuery(
    {
      page: 1,
      limit: 30,
      divisionIds: [
        ...(Array.isArray(customerDivisionIds) ? customerDivisionIds : []),
        ...(Array.isArray(userDetails?.divisionIds) ? userDetails.divisionIds : [])
      ].filter(id => id != null),
      stationCode: editOnboarding && editStationCode ? editStationCode : stationCodeList,
      search: searchText,
    },
    { skip: !isOpen }
  );

  const stockists = data?.data?.distributors ?? [];
  const filteredStockists = stockists.filter((item: any) => !excludedNames.includes(item.name));

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, []);

  useEffect(() => {
    if (field.value) {
      setSearchText(field.value);
    }
  }, [field.value]);

  return (
    <div ref={wrapperRef} className="relative w-full h-full">
      {/* <input
        value={searchText}
        onChange={(e) => {
          setSearchText(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
        placeholder={`Name of the Stockist ${idx + 1} ${required ? "*" : ""}`}
      /> */}
      <input
        value={searchText}
        onChange={(e) => {
          setSearchText(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          if (searchText.trim()) {
            setValue(`suggestedDistributors.${idx}.distributorName`, searchText.trim(), {
              shouldValidate: true,
            });
          }
        }}
        className="w-full h-11 px-3 py-2 border border-gray-300 rounded-lg outline-none"
        placeholder={`Name of the Stockist ${idx + 1} ${required ? "*" : ""}`}
      />

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-sm">
          <div className="max-h-[200px] overflow-y-auto">
            {isLoading && <p className="px-3 py-2 text-sm text-gray-400">Searching...</p>}

            {!isLoading &&
              filteredStockists.map((item: any) => (
                <div
                  key={item.id}
                  className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                  onClick={() => {
                    setValue(`suggestedDistributors.${idx}.distributorName`, item.name ?? "", {
                      shouldValidate: true,
                    });
                    setValue(`suggestedDistributors.${idx}.distributorCode`, item.code ?? "");
                    setValue(`suggestedDistributors.${idx}.city`, item.cityName ?? "");
                    setSearchText(item.name);
                    setIsOpen(false);
                  }}
                >
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.cityName}</p>
                </div>
              ))}

            {!isLoading && filteredStockists.length === 0 && (
              <p className="px-3 py-2 text-sm text-gray-400">No results found</p>
            )}
          </div>
        </div>
      )}
      {fieldState?.error?.message && (
        <p className="mt-1 text-sm text-destructive">{fieldState?.error?.message}</p>
      )}
    </div>
  );
};

/* -------------------- Stockist Suggestion Component -------------------- */
type StockistSuggestionProps = {
  control: Control<RegistrationFormType>;
  setValue: UseFormSetValue<RegistrationFormType>;
  editOnboarding?: boolean;
  editStationCode?: string | null;
  className?: string;
};

export const StockistSuggestion = ({
  control,
  setValue,
  editOnboarding,
  editStationCode,
  className = "ml-8 mt-5",
}: StockistSuggestionProps) => {
  const {
    fields: stockistSuggestion,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "suggestedDistributors",
  });

  const MAX_STOCKISTS = 4;
  const canAddStockist = stockistSuggestion.length < MAX_STOCKISTS;

  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  const stockistsMandatory = useMemo(() => {
    return (
      mandatoryField["suggestedDistributors.distributorCode"] ||
      mandatoryField["suggestedDistributors.distributorName"] ||
      mandatoryField["suggestedDistributors.city"]
    );
  }, [mandatoryField]);

  const selectedStockists = useWatch({
    control,
    name: "suggestedDistributors",
  });

  const autoAddStockistRef = useRef(false);

  const handleAddStockist = () => {
    append({
      distributorCode: "",
      distributorName: "",
      city: "",
      customerId: null,
    });
  };

  const handleAddStockistClick = () => {
    if (!canAddStockist) {
      Toaster({
        type: "warning",
        title: "Modified",
        description: "Stockist limit exceeded",
        duration: 10000,
      });
      return;
    }
    handleAddStockist();
  };

  useEffect(() => {
    if (stockistsMandatory && stockistSuggestion?.length === 0 && !autoAddStockistRef.current) {
      autoAddStockistRef.current = true;
      setTimeout(() => {
        handleAddStockist();
      }, 1000)
    }
  }, [stockistsMandatory, stockistSuggestion]);

  useEffect(() => {
    if (!stockistsMandatory) {
      autoAddStockistRef.current = false;
    }
  }, [stockistsMandatory]);

  return (
    <div className={className}>
      <h4 className="text-md font-semibold mb-2">
        Stockist Suggestion{" "}
        {stockistsMandatory ? (
          <span className="text-destructive">*</span>
        ) : (
          <span className="text-disabled">(Optional)</span>
        )}
      </h4>

      <div className="flex flex-col gap-2 mt-2">
        {stockistSuggestion.map((stockist, idx) => {
          const excludedNames =
            selectedStockists
              ?.map((item: any, i: number) => (i !== idx ? item?.distributorName : null))
              .filter(Boolean) || [];

          return (
            <div key={stockist.id || idx} className="grid grid-cols-4 gap-4 ">
              <div >
              <StockistDropdown
                idx={idx}
                control={control}
                setValue={setValue}
                editOnboarding={editOnboarding}
                excludedNames={excludedNames}
                required={mandatoryField["suggestedDistributors.distributorName"]}
                editStationCode={editStationCode}
                />
                </div>

              <AppTextInput
                name={`suggestedDistributors.${idx}.distributorCode`}
                label="Distributor code"
                control={control}
                validation={{ required: mandatoryField["suggestedDistributors.distributorCode"] }}
              />

              <AppTextInput
                name={`suggestedDistributors.${idx}.city`}
                label="City"
                control={control}
                config={{ allow: "text", space: true }}
                validation={{ required: mandatoryField["suggestedDistributors.city"] }}
              />

              {stockistsMandatory && idx == 0 ? (
                <></>
              ) : (
                <button
                  type="button"
                  className="text-[#f7941e] text-sm px-2 py-1 cursor-pointer"
                  onClick={() => remove(idx)}
                >
                  Delete
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className={`text-selectedBorder text-sm mt-2 ${canAddStockist ? "cursor-pointer" : "opacity-50 cursor-not-allowed"
          }`}
        onClick={handleAddStockistClick}
        disabled={!canAddStockist}
      >
        + Add More Stockist
      </button>
    </div>
  );
};
