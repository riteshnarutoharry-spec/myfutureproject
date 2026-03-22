import { AppSelect, AppSwitch, AppTextInput, AppUploadFile, PopupModal } from "@app/components";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@app/components/ui/accordion";
import { FieldError, LicenseSection } from "./(Common)/License";
import { MappingSection } from "./(Common)/Mapping";
import { Assets } from "@app/components/assets";
import { RegistrationFormType } from "./page";
import { Control, Controller, useController, UseFormSetValue, useFormState, UseFormTrigger, useWatch } from "react-hook-form";
import {
  useGenerateOtpMutation,
  useValidateOtpMutation,
  useVerifyPANGSTNumberMutation,
  useLazyGetCityStateOnPincodeQuery,
  useCityTypesQuery,
  useCreateNewCityMutation,
  useLazyGetAreasOnPincodeQuery,
  useValidateStateStationCodeMutation,
} from "@app/lib/services/api";
import { OtpVerificationOnBoarding } from "./(Common)/OtpVerificationOnBoarding";
import { useEffect, useMemo, useRef, useState, Dispatch, SetStateAction } from "react";
import Toaster from "@app/components/common/Toaster";
import { LocationModal } from "./(Common)/Location";
import {
  buildAddressFromGoogleRaw,
  getCityFromGoogleRaw,
  getStateFromGoogleRaw,
} from "@app/lib/utils";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { getStationCodes } from "@app/lib/services/reducers";
import { Loader2 } from "lucide-react";
import { HoverPopover } from "@app/components/ui/popover";
import { Button } from "@app/components/ui/button";
import { USERSUBROLES } from "@app/lib/ENUM";

type MappingDetails = {
  control: Control<RegistrationFormType>;
  setValue?: UseFormSetValue<RegistrationFormType>;
};

export const GeneralDetails = ({
  control,
  setValue,
  isCollapsible = false,
  ocrCity,
  ocrState,
  editOnboarding,
  editStationCode,
  editStationName,
  ocrCityOptions,
  ocrStateOptions,
  trigger,
}: {
  control: Control<RegistrationFormType>;
  setValue: UseFormSetValue<RegistrationFormType>;
  isCollapsible?: boolean;
  ocrState: string;
  ocrCity: string;
  editOnboarding?: boolean;
  editStationCode?: string | null;
  editStationName?: string | null;
  ocrCityOptions?: { areas: any[]; label: string; value: number }[];
  ocrStateOptions?: { label: string; value: number; gstCode: string }[];
  trigger?: UseFormTrigger<RegistrationFormType>;
}) => {
  const customerState = useAppSelector((s) => s.customer);
  const [cityOptions, setCityOptions] = useState<any[]>([]);
  const [stateOptions, setStateOptions] = useState<any[]>([]);
  const [areaOptions, setAreaOptions] = useState<any[]>([]);
  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");
  const [googleCity, setGoogleCity] = useState<string | null>(null);
  const [stationCodeOptions, setStationCodeOptions] = useState<any[]>([]);
  const [searchStationCode, setSearchStationCode] = useState("");
  const [stationCodePopup, setStationCodePopup] = useState(false);
  const [cityOptionFromOcr, setCityOptionFromOcr] = useState<
    { areas: any[]; label: string; value: number }[]
  >([]);
  const [
    selectedCity,
    selectedState,
    selectedAreaId,
    enteredPincode,
    selectedStationCode,
    doctorMapping,
    groupHospitalMapping,
    hospitalMapping,
    pharmacyMapping,
    cityName,
  ] = useWatch({
    control,
    name: [
      "generalDetails.cityId",
      "generalDetails.stateId",
      "generalDetails.areaId",
      "generalDetails.pincode",
      "stationCode",
      "mapping.doctorIds",
      "mapping.groupHospitalIds",
      "mapping.hospitalIds",
      "mapping.pharmacyIds",
      "generalDetails.cityName",
    ],
  });
  const [getCityStateOnPincodeAPI, getCityStateOnPincodeRes] = useLazyGetCityStateOnPincodeQuery();
  const [getCityStateOnCityAPI, getCityStateOnCityRes] = useLazyGetCityStateOnPincodeQuery();
  const [getAreasOnPincodeAPI, getAreasOnPincodeRes] = useLazyGetAreasOnPincodeQuery();
  const stationCode = useAppSelector(getStationCodes);
  const stationCodesString = useAppSelector(getStationCodes);
  const attributeMandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  useEffect(() => {
    if (enteredPincode && enteredPincode.toString().length === 6) {
      setSearchCity("");
      getCityStateOnPincodeAPI({ pinCode: Number(enteredPincode) });
      getAreasOnPincodeAPI({ pinCode: Number(enteredPincode) });
    }
  }, [enteredPincode]);
  const previousStationCodeRef = useRef<string | undefined>("");
  useEffect(() => {
    if (previousStationCodeRef.current === "") {
      previousStationCodeRef.current = selectedStationCode;
    }
  }, [doctorMapping, groupHospitalMapping, hospitalMapping, pharmacyMapping]);

  useEffect(() => {
    previousStationCodeRef.current = selectedStationCode;
  }, []);
  const closeStationCodePopup = () => {
    const finalval =
      previousStationCodeRef.current === "" ? selectedStationCode : previousStationCodeRef.current;
    setValue("stationCode", finalval);
    setStationCodePopup(false);
  };
  useEffect(() => {
    if (!selectedStationCode) return;
    if (
      (Array.isArray(doctorMapping) && doctorMapping.length > 0) ||
      (Array.isArray(groupHospitalMapping) && groupHospitalMapping.length > 0) ||
      (Array.isArray(hospitalMapping) && hospitalMapping.length > 0) ||
      (Array.isArray(pharmacyMapping) && pharmacyMapping.length > 0)
    ) {
      if (previousStationCodeRef.current !== selectedStationCode) {
        setStationCodePopup(true);
      }
    }
  }, [selectedStationCode]);

  useEffect(() => {
    setCityOptionFromOcr(ocrCityOptions || []);
    if (!ocrStateOptions || !ocrStateOptions.length) return;
    const incoming = ocrStateOptions.map((s) => ({ ...s }));
    const first = incoming[0];
    if (first) {
      setStateOptions(ocrStateOptions);
      setValue("generalDetails.stateId", first.value);
      setValue("generalDetails.stateName", first.label);
      setValue("generalDetails.gstCode", first.gstCode ?? null);
    }
  }, [ocrStateOptions, setValue]);

  useEffect(() => {
    if (!ocrCityOptions || !ocrCityOptions.length) return;
    const incoming = ocrCityOptions.map((c) => ({ ...c }));
    const first = incoming[0];
    if (first.value) {
      setCityOptions(ocrCityOptions);
      setValue("generalDetails.cityId", first.value);
      setValue("generalDetails.cityName", first.label);
    } else {
      const ocrState = ocrStateOptions?.map((s) => ({ ...s })) || [];
      const selectedOcrState = ocrState[0];
      setCityOptions([]);
      setValue("generalDetails.cityId", null as any);
      setValue("generalDetails.cityName", "");
      if (selectedOcrState?.value && first?.label) {
        createnewcityReq({ name: first.label, stateId: selectedOcrState?.value });
      }
    }
  }, [ocrCityOptions, setValue]);

  const cityInitRef = useRef<number | null>(null);

  useEffect(() => {
    if (!selectedCity || !cityName) return;

    const timer = setTimeout(() => {
      setCityOptions((prev) => {
        const exists = prev.some((c) => c.value === selectedCity);
        if (exists) return prev;

        return [{ label: cityName, value: selectedCity }, ...prev];
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [selectedCity, cityName]);


  useEffect(() => {
    if (getCityStateOnPincodeRes.isSuccess) {
      const data = getCityStateOnPincodeRes?.data?.data;
      if (data?.cities?.length > 0) {
        if (cityOptionFromOcr && cityOptionFromOcr.length) {
          setCityOptions(cityOptionFromOcr);
        }
        // setCityOptions((prev) => {
        //   const merged = [...prev];
        //   data.cities.forEach((city: any) => {
        //     if (!merged.some((m) => String(m.value) === String(city.value))) {
        //       merged.push(city);
        //     }
        //   });
        //   return merged;
        // });
        if (!selectedCity) {
          // setValue("generalDetails.cityId", data?.cities[0]?.value);
          // setValue("generalDetails.cityName", data?.cities[0]?.label);
          if (data?.cities[0]?.area?.length) {
            // setAreaOptions(data?.cities[0]?.area);
            // setValue("generalDetails.areaId", data?.cities[0]?.area[0].value);
            // setValue("generalDetails.area", data?.cities[0]?.area[0].label);
          } else {
            // setAreaOptions([]);
            // setValue("generalDetails.areaId", null as any);
            // setValue("generalDetails.area", "");
          }
        }
      }

      if (data?.states?.length > 0) {
        // if (ocrStateOptions) {
        //   setStateOptions(ocrStateOptions);
        // }
        setStateOptions(data.states ?? []);
        // setStateOptions((prev) => {
        //   const merged = [...prev];
        //   data.states.forEach((s: any) => {
        //     if (!merged.some((m) => String(m.value) === String(s.value))) {
        //       merged.push(s);
        //     }
        //   });
        //   return merged;
        // });

        // if (!selectedState) {
        setValue("generalDetails.stateId", data?.states[0]?.value, { shouldValidate: true });
        setValue("generalDetails.stateName", data?.states[0]?.label);
        setValue("generalDetails.gstCode", data?.states[0]?.gstCode);
        // }
      } else {
        // if (!selectedState) {
        setValue("generalDetails.stateId", null as any, { shouldValidate: true });
        setValue("generalDetails.stateName", "");
        setValue("generalDetails.gstCode", null);
        // }
      }
      trigger?.(["generalDetails.stateId"]);
    } else {
      setCityOptions([]);
      setStateOptions([]);
      // setAreaOptions([]);
    }
  }, [getCityStateOnPincodeRes]);

  useEffect(() => {
    if (getAreasOnPincodeRes.isSuccess) {
      const data = getAreasOnPincodeRes?.data?.data;
      if (data?.areas.length) {
        setAreaOptions(data.areas);

        setValue("generalDetails.areaId", data.areas[0].value, {
          shouldDirty: false,
          shouldTouch: true,
          shouldValidate: true,
        });

        setValue("generalDetails.area", data.areas[0].label, {
          shouldDirty: false,
        });
      } else {
        setAreaOptions([]);

        setValue("generalDetails.areaId", null as any, {
          shouldDirty: false,
          shouldTouch: true,
          shouldValidate: true,
        });

        setValue("generalDetails.area", "", {
          shouldDirty: false,
        });
      }
    } else {
      setAreaOptions([]);
    }
  }, [getAreasOnPincodeRes]);

  const { data, isLoading } = useCityTypesQuery(
    {
      page: 1,
      limit: 50,
      ...(searchCity && { search: searchCity }),
    },
    {
      skip: !searchCity,
    }
  );

  const Cities = data?.data?.cities ?? [];

  const cityOptionsBySearch = useMemo(
    () =>
      Cities.map((city: any) => ({
        label: city.cityName,
        value: parseInt(city.id),
      })),
    [Cities]
  );

  useEffect(() => {
    if (getCityStateOnCityRes.isSuccess) {
      const data = getCityStateOnCityRes?.data?.data;
      if (data && data?.cities.length) {
        /* ---------------- CITY OPTIONS ---------------- */
        setCityOptions((prev) => {
          const map = new Map(prev.map((c) => [c.value, c]));

          data.cities?.forEach((city) => {
            const existing = map.get(city.value);
            map.set(city.value, {
              ...existing,
              ...city,
              area: city.area ?? existing?.area,
            });
          });

          return Array.from(map.values());
        });
        /* ---------------- AREA LOGIC ---------------- */
        const fetchedCity = data.cities?.find((c) => c.value === selectedCity);

        if (fetchedCity?.area?.length) {
          setValue("generalDetails.cityId", fetchedCity.value);
          setValue("generalDetails.cityName", fetchedCity.label);
          trigger?.(["generalDetails.cityId"]);
        }
      }
    }
  }, [getCityStateOnCityRes, selectedCity]);

  useEffect(() => {
    if (cityOptions?.length > 0 && selectedCity) {
      const city = cityOptions?.find((item) => item?.value == selectedCity);
      if (city) {
        // if (city?.area && city?.area.length) {
        //   setAreaOptions(city?.area || []);
        // } else {
        //   setAreaOptions(cityOptions[0]?.area || []);
        // }
      } else {
        // setAreaOptions(cityOptions[0]?.area || []);
        // getCityStateOnCityAPI({ cityId: Number(selectedCity) });
      }
    }
  }, [cityOptions]);

  useEffect(() => {
    if (!googleCity || !cityOptions.length) return;

    const matchedCity = cityOptions.find((c) => c.label.toLowerCase() === googleCity.toLowerCase());

    if (!matchedCity) return;

    setValue("generalDetails.cityId", matchedCity.value, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setValue("generalDetails.cityName", matchedCity.label);
    setGoogleCity(null);
    setSearchCity("");
  }, [cityOptions, googleCity]);

  useEffect(() => {
    if (!stateOptions.length || !searchState) return;

    const state = stateOptions.find((s) => s.label.toLowerCase() === searchState.toLowerCase());

    if (state) {
      setValue("generalDetails.stateId", state.value, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("generalDetails.stateName", state.label);
      setValue("generalDetails.gstCode", state.gstCode ?? null);
      setSearchState("");
    }
  }, [stateOptions, searchState]);

  const [tempPincode] = useState(enteredPincode);
  const [tempAreaId] = useState(selectedAreaId);
  const [tempCityId] = useState(selectedCity);

  useEffect(() => {
    if (!selectedCity || !searchCity) return;
    setSearchCity("");
    setCityOptions((prev) => {
      const exists = prev.some((item) => item.value == selectedCity);
      if (exists) return prev;

      const selectedOption = cityOptionsBySearch.find((item) => item.value == selectedCity);

      return selectedOption ? [...prev, selectedOption] : prev;
    });
  }, [selectedCity]);

  useEffect(() => {
    if (!searchCity) {
      const city = cityOptions?.find((item) => item?.value === selectedCity);
      if (tempPincode != enteredPincode) {
        if (city?.area?.length > 0) {
          setValue("generalDetails.areaId", city?.area[0]?.value);
          setValue("generalDetails.area", city?.area[0]?.label);
          trigger?.(["generalDetails.areaId"]);
        }
      }
    }
  }, [cityOptions]);

  useEffect(() => {
    if (!tempCityId) {
      if (getCityStateOnPincodeRes?.isSuccess) {
        const data = getCityStateOnPincodeRes?.data?.data;
        // if (data?.cities[0]?.value) {
        //   setValue("generalDetails.cityId", data?.cities[0]?.value);
        //   setValue("generalDetails.cityName", data?.cities[0]?.label);
        // } else {
        //   setValue("generalDetails.cityId", null as any);
        //   setValue("generalDetails.cityName", "");
        // }
      }
    }
  }, [getCityStateOnPincodeRes]);

  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [customerType] = useWatch({
    control,
    name: ["typeId"],
  });

  useEffect(() => {
    if (!stationCodesString) return;

    try {
      // Parse the JSON string to get the array
      const stationCodesArray = JSON.parse(stationCodesString);

      if (Array.isArray(stationCodesArray)) {
        // Convert array of objects to dropdown options
        const options = stationCodesArray.map((item: any) => ({
          label: item?.stationName,
          value: item?.stationCode,
        }));
        setStationCodeOptions(options);
      }
    } catch (error) { }
  }, [stationCodesString]);

  const [createnewcityReq, createnewcityRes] = useCreateNewCityMutation();

  const createNewCity = () => {
    if (searchCity?.length > 40) {
      Toaster({
        type: "danger",
        title: "",
        description: "City must not exceed 40 characters.",
        duration: 10000,
      });
      return;
    }
    if (selectedState) {
      createnewcityReq({ name: searchCity, stateId: selectedState });
    } else {
      Toaster({
        type: "danger",
        title: "Select State",
        description: "Please select state to create city",
        duration: 10000,
      });
    }
  };
  useEffect(() => {
    if (createnewcityRes.isSuccess) {
      if (createnewcityRes?.data?.data?.cities) {
        const newCity = createnewcityRes?.data?.data?.cities?.[0];
        setValue("generalDetails.cityId", parseInt(newCity?.id), { shouldDirty: false });
        setValue("generalDetails.cityName", newCity?.cityName, { shouldDirty: false });
        setCityOptions((prev) => {
          // Update matching OCR entry (label match) to include parsed id, otherwise append new city
          let updated = prev.map((p) =>
            p.label === newCity.cityName && (!p.value || p.value === "" || p.value === 0)
              ? { ...p, value: parseInt(newCity.id), areas: newCity.area ?? [] }
              : p
          );
          const exists = updated.some((item) => String(item.value) === String(newCity.id));
          if (!exists) {
            updated = [
              ...updated,
              { label: newCity.cityName, value: parseInt(newCity.id), area: newCity.area ?? [] },
            ];
          }
          return updated;
        });

        if (setCityOptionFromOcr) {
          setCityOptionFromOcr((prev = []) => {
            let found = false;
            const mapped = prev.map((p) => {
              if (p.label === newCity.cityName) {
                found = true;
                return { ...p, value: parseInt(newCity.id), areas: newCity.area ?? [] };
              }
              return p;
            });
            if (!found) {
              return [
                { label: newCity.cityName, value: parseInt(newCity.id), areas: newCity.area ?? [] },
                ...mapped,
              ];
            }
            return mapped;
          });
        }

        setSearchCity("");
        Toaster({
          type: "success",
          title: "City Created",
          description: "City created successfully",
          duration: 10000,
        });
      }
    }
  }, [createnewcityRes]);

  const lastCityNameRef = useRef<string | null>(null);
  const lastStateNameRef = useRef<string | null>(null);
  const lastAreaNameRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedCity && cityOptions.length) {
      const city = cityOptions.find((e) => e.value === selectedCity)?.label;

      if (city && lastCityNameRef.current !== city) {
        lastCityNameRef.current = city;
        setValue("generalDetails.cityName", city, { shouldDirty: false });
      }
    }

    if (selectedState && stateOptions.length) {
      const state = stateOptions.find((e) => e.value === selectedState)?.label;

      if (state && lastStateNameRef.current !== state) {
        lastStateNameRef.current = state;
        setValue("generalDetails.stateName", state, { shouldDirty: false });
      }
    }

    if (selectedAreaId && areaOptions.length) {
      const area = areaOptions.find((e) => e.value === selectedAreaId)?.label;

      if (area && lastAreaNameRef.current !== area) {
        lastAreaNameRef.current = area;
        setValue("generalDetails.area", area, { shouldDirty: false });
      }
    }
  }, [selectedCity, selectedState, selectedAreaId, cityOptions, stateOptions, areaOptions]);


  const authState = useAppSelector((s) => s.auth);

  const [validateStateStationCodeApi, validateStateStationCodeRes] = useValidateStateStationCodeMutation();
  useEffect(() => {
    if (!selectedStationCode || !selectedState) {
      return
    }
    validateStateStationCodeApi(
      {
        "stateId": Number(selectedState),
        "stationCode": selectedStationCode
      }
    )
  }, [selectedStationCode, selectedState])
  useEffect(() => {
    if (validateStateStationCodeRes.isError) {
      const msg = (validateStateStationCodeRes.error as any)?.data?.message ?? "Something went wrong!";
      Toaster({
        type: "warning",
        title: "",
        description: msg,
        duration: 10000,
      });
      setValue("generalDetails.pincode", null as any, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("generalDetails.stateId", null as any, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [validateStateStationCodeRes]);

  return (
    <>
      <Accordion type="single" collapsible={isCollapsible} defaultValue="general-details">
        <AccordionItem value="general-details">
          <AccordionTrigger className={!isCollapsible ? "[&>svg]:hidden" : ""}>
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-submitButton rounded-sm" />
              <h2 className="text-xl font-bold px-6">General Details</h2>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 md:${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-x-6 gap-y-4 px-6 py-6 ml-3`}
            >
              {customerType == 1 || customerType == 2 ? (
                <>
                  <div className={`${customerType == 1 ? "col-span-1" : "col-span-2"}`}>
                    <AppTextInput
                      label={customerType == 1 ? "Name of the Pharmacy" : "Hospital Name"}
                      control={control}
                      validation={{ required: attributeMandatoryField["name"] || false }}
                      name="generalDetails.name"
                      config={{ space: true }}
                    />
                  </div>
                  <div className="col-span-1">
                    <AppTextInput
                      label={customerType == 1 ? "Enter OP, IP, Cathlab etc" : "Enter short name"}
                      control={control}
                      name="generalDetails.shortName"
                      validation={{ required: attributeMandatoryField["shortName"] || false }}
                      config={customerType == 1 ? { allow: "text", space: true } : { space: false }}
                    />
                  </div>
                  <div className="col-span-1">
                    <AppSelect
                      name={"stationCode"}
                      placeholder="Station Code"
                      control={control}
                      options={
                        editOnboarding &&
                          editStationCode &&
                          editStationName &&
                          authState.subrolename !== USERSUBROLES.MR
                          ? [{ label: editStationName, value: editStationCode }]
                          : stationCodeOptions
                      }
                      searchValue={searchStationCode}
                      setSearchValue={setSearchStationCode}
                      required={attributeMandatoryField["stationCode"] || false}
                    />
                  </div>
                  {customerType == 1 && <div className="col-span-1">
                    <AppTextInput
                      label="Name of the Owner"
                      control={control}
                      name={"generalDetails.ownerName"}
                      validation={{ required: attributeMandatoryField["ownerName"] }}
                    />
                  </div>}
                </>
              ) : (
                <>
                  <div className="col-span-1">
                    <AppTextInput
                      label="Name of the Doctor"
                      control={control}
                      validation={{ required: attributeMandatoryField["name"] || false }}
                      name={"generalDetails.name"}
                      config={{ space: true }}
                    />
                  </div>
                  <div className="col-span-1">
                    <AppTextInput
                      label="Speciality"
                      control={control}
                      validation={{ required: attributeMandatoryField["specialist"] || false }}
                      name={"generalDetails.specialist"}
                      config={{ allow: "text", space: true }}
                    />
                  </div>
                  <div className="col-span-1">
                    <AppTextInput
                      label="Clinic Name"
                      control={control}
                      name={"generalDetails.clinicName"}
                      validation={{ required: attributeMandatoryField["clinicName"] || false }}
                      config={{ allow: "text", space: true }}
                    />
                  </div>
                  <div className="col-span-1">
                    <AppSelect
                      name={"stationCode"}
                      placeholder="Station Code"
                      control={control}
                      options={
                        editOnboarding &&
                          editStationCode &&
                          editStationName &&
                          authState.subrolename !== USERSUBROLES.MR
                          ? [{ label: editStationName, value: editStationCode }]
                          : stationCodeOptions
                      }
                      searchValue={searchStationCode}
                      setSearchValue={setSearchStationCode}
                      required={attributeMandatoryField["stationCode"] || false}
                    />
                  </div>
                </>
              )}

              <AppTextInput
                label="Address 1"
                control={control}
                name={"generalDetails.address1"}
                validation={{ required: attributeMandatoryField["address1"] || false }}
                config={{ space: true, specialChars: true }}
                right={<Assets.LocationIcon onClick={() => setLocationModalOpen(true)} />}
              />
              <AppTextInput
                label="Address 2"
                control={control}
                name={"generalDetails.address2"}
                validation={{ required: attributeMandatoryField["address2"] || false }}
                config={{ space: true, specialChars: true }}
              />
              <AppTextInput
                label="Address 3"
                control={control}
                name={"generalDetails.address3"}
                validation={{ required: attributeMandatoryField["address3"] || false }}
                config={{ space: true, specialChars: true }}
              />
              <AppTextInput
                label="Address 4"
                control={control}
                name={"generalDetails.address4"}
                config={{ space: true, specialChars: true }}
                validation={{ required: attributeMandatoryField["address4"] || false }}
              />

              <AppTextInput
                label="Pincode"
                control={control}
                name={"generalDetails.pincode"}
                validation={{ required: attributeMandatoryField["pincode"] || false }}
                // config={{ allow: "number" }}
                isLoading={
                  getCityStateOnPincodeRes?.isFetching || getCityStateOnCityRes?.isFetching
                }
                config={{
                  allow: "number",
                  specialChars: false,
                  space: false,
                }}
              />
              {/* <AppTextInput
                label="Area"
                control={control}
                name={"generalDetails.area"}
                validation={{ required: true }}
              /> */}
              <AppSelect
                name={"generalDetails.areaId"}
                placeholder="Area"
                required={attributeMandatoryField["areaId"] || false}
                control={control}
                options={areaOptions}
              />
              <div>
                <AppSelect
                  name={"generalDetails.cityId"}
                  placeholder="City"
                  control={control}
                  options={!searchCity ? cityOptions : cityOptionsBySearch}
                  searchValue={searchCity}
                  setSearchValue={setSearchCity}
                  required={attributeMandatoryField["cityId"] || false}
                  showContent={
                    searchCity ? (
                      isLoading ? (
                        <div
                          className="flex items-center w-full justify-center pt-[10px]"
                        >
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      ) : (
                        <div
                          className="flex items-center w-full justify-center p-[10px]"
                        >
                          <button
                            onClick={() => createNewCity()}
                            className="text-[#F7941E] font-bold cursor-pointer"                          >
                            Add New city
                          </button>
                        </div>
                      )
                    ) : null
                  }
                />
                {/* <span className="mt-2">{ocrCity}</span> */}
              </div>
              <div>
                <AppSelect
                  name={"generalDetails.stateId"}
                  placeholder="State"
                  control={control}
                  options={stateOptions}
                  searchValue={searchState}
                  setSearchValue={setSearchState}
                  required={attributeMandatoryField["stateId"] || false}
                />
                {/* <span className="mt-2">{ocrState}</span> */}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onConfirm={({ location, address, rawAddress }) => {
          const addressLines = buildAddressFromGoogleRaw(rawAddress as any, address);
          setValue("generalDetails.address1", addressLines[0]);
          setValue("generalDetails.address2", addressLines[1]);
          setValue("generalDetails.address3", addressLines[2]);
          setValue("generalDetails.address4", addressLines[3]);
          if (parseInt(addressLines[4])) {
            setValue("generalDetails.pincode", parseInt(addressLines[4]));
          }
          const match = stationCodeOptions.find((o) => o.value === stationCode);
          if (match) {
            setValue("stationCode", match.value);
          }

          const city = getCityFromGoogleRaw(rawAddress as any);
          const state = getStateFromGoogleRaw(rawAddress as any);

          // Save city/state names to trigger search
          if (city) {
            setSearchCity(city);
            setGoogleCity(city.trim());
          }
          if (state) {
            setSearchState(state);
          }
        }}
      />
      <PopupModal
        isOpen={stationCodePopup}
        onClose={() => {
          closeStationCodePopup();
        }}
        title={""}
        description={"Warning!"}
        // showCloseButton={true}
        Icon={<Assets.WarningModal height={150} width={150} />}
      >
        <p className="text-sm">
          Changing the station code will remove all mapped users. Do you want to proceed with
          changing the station code? Yes/No
        </p>
        <div className="mt-4 flex justify-center px-5 gap-4">
          <Button
            className="w-40 text-xs font-bold"
            variant="submit"
            onClick={() => {
              previousStationCodeRef.current = selectedStationCode;
              setValue("mapping.doctorIds", []);
              setValue("mapping.pharmacyIds", []);
              setValue("mapping.hospitalIds", []);
              setValue("mapping.groupHospitalIds", []);
              setStationCodePopup(false);
            }}
          >
            Confirm
          </Button>
          <Button
            className="w-40 text-xs font-bold"
            variant="outline"
            onClick={() => {
              closeStationCodePopup();
            }}
          >
            No
          </Button>
        </div>
      </PopupModal>
    </>
  );
};

export const SecurityDetails = ({
  control,
  isCollapsible = false,
  editOnboarding = false,
  setValue,
  handleDraft,
}: {
  control: Control<RegistrationFormType>;
  isCollapsible?: boolean;
  editOnboarding?: boolean;
  setValue?: UseFormSetValue<any>;
  handleDraft?: () => void;
}) => {
  const customerState = useAppSelector((s) => s.customer);
  const [generateOtpApi, generateOtpRes] = useGenerateOtpMutation();
  const [validateOtpApi, validateOtpRes] = useValidateOtpMutation();
  const [verifyPanGstNumberApi] = useVerifyPANGSTNumberMutation();
  const attributeMandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);

  const [verifyType, setVerifyType] = useState<0 | 1 | 2>(0);
  const [verifiedTypes, setVerifiedTypes] = useState<(0 | 1 | 2)[]>([]);
  const [otp, setOtp] = useState<string | undefined | null>(null);
  const [otp1, setOtp1] = useState<string | undefined | null>(null);
  const [
    mobile,
    email,
    existingDocs,
    hideExtraSecurityDetails,
    customerId,
    isEmailVerified,
    isMobileVerified,
    panNumber,
    stateId,
    stateName,
    gstCode,
    isPanNumberVerified,
    selectedType
  ] = useWatch({
    control,
    name: [
      "securityDetails.mobile",
      "securityDetails.email",
      "existingDocs",
      "hideExtraSecurityDetails",
      "customerId",
      "isEmailVerified",
      "isMobileVerified",
      "securityDetails.panNumber",
      "generalDetails.stateId",
      "generalDetails.stateName",
      "generalDetails.gstCode",
      "isPanVerified",
      "typeId"
    ],
  });
  const { field: mobileVerifiedField } = useController({
    name: "isMobileVerified",
    control,
  });
  const { field: emailVerifiedField } = useController({
    name: "isEmailVerified",
    control,
  });

  const { field: panVerifiedField } = useController({
    name: "isPanVerified",
    control,
  });

  useEffect(() => {
    if (isEmailVerified) {
      setVerifiedTypes((prev) => {
        if (!prev.includes(2)) {
          return [...prev, 2];
        }
        return prev;
      });
    }
    if (isMobileVerified) {
      setVerifiedTypes((prev) => {
        if (!prev.includes(1)) {
          return [...prev, 1];
        }
        return prev;
      });
    }
  }, [isEmailVerified, isMobileVerified]);
  // useEffect(() => {
  //   if(editOnboarding){
  //     setVerifiedTypes([1,2])
  //   }
  // },[editOnboarding])

  //   useEffect(() => {
  //   if (!editOnboarding) {
  //     setVerifiedTypes((prev) =>
  //       prev.includes(1) ? prev.filter((t) => t !== 1) : prev
  //     );
  //     mobileVerifiedField.onChange(false);
  //   }
  // }, [mobile, editOnboarding]);

  // useEffect(() => {
  //   if (!editOnboarding) {
  //     setVerifiedTypes((prev) =>
  //       prev.includes(2) ? prev.filter((t) => t !== 2) : prev
  //     );
  //     emailVerifiedField.onChange(false);
  //   }
  // }, [email, editOnboarding]);

  useEffect(() => {
    if (verifyType === 1) {
      // Mobile verification
      if (mobile && /^[6-9]\d{9}$/.test(mobile)) {
        generateOtpApi({ ...(customerId && { customerId }), mobile: mobile, typeId: Number(selectedType) });
      } else {
        Toaster({
          type: "warning",
          title: "",
          description: "Invalid Mobile Number",
          duration: 10000,
        });
        setVerifyType(0);
      }
    } else if (verifyType === 2) {
      // Email verification
      if (email && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
        generateOtpApi({ ...(customerId && { customerId }), email: email, typeId: Number(selectedType) });
      } else {
        Toaster({
          type: "warning",
          title: "",
          description: "Invalid Email",
          duration: 10000,
        });
        setVerifyType(0);
      }
    } else {
      setVerifyType(0);
    }
  }, [verifyType]);

  const verifyOtp = () => {
    const payload = {
      otp: Number(otp1),
      customerId: 1,
      ...(verifyType === 1 ? { mobile: mobile } : { email: email }),
    };
    if (otp1) {
      validateOtpApi(payload);
    }
  };

  useEffect(() => {
    if (generateOtpRes.isSuccess) {
      const data = generateOtpRes?.data?.data;
      setOtp(String(data.otp).slice(0, 6));
      setOtp1(String(data.otp));
      Toaster({
        type: "success",
        title: "OTP Sent successfully!",
        description: generateOtpRes?.data?.message || "OTP sent successfully",
        duration: 10000,
      });
    } else if (generateOtpRes.isError) {
      const error = (generateOtpRes as any).error;
      const msg =
        (error && typeof error === "object" && "data" in error && (error as any).data?.message) ||
        (error && (error as any).message) ||
        "Something went wrong!";
      Toaster({
        type: "danger",
        title: "Generation failed!",
        description: msg,
        duration: 10000,
      });
      setVerifyType(0);
    }
  }, [generateOtpRes]);

  useEffect(() => {
    if (validateOtpRes.isSuccess) {
      const data = validateOtpRes?.data?.data;
      setVerifiedTypes((prev) => [...new Set([...prev, verifyType])]);
      if (verifyType == 1) {
        mobileVerifiedField.onChange(true);
      } else if (verifyType == 2) {
        emailVerifiedField.onChange(true);
      }
      setVerifyType(0);
      Toaster({
        type: "success",
        title: "Verified Sucessfully!",
        description: validateOtpRes?.data?.message ?? "OTP verified sucessfully",
        duration: 10000,
      });
      if (handleDraft) {
        handleDraft();
      }
      setOtp(null);
      setOtp1(null);
    } else if (validateOtpRes.isError) {
      const msg = validateOtpRes?.data?.message || "Something went wrong!";
      Toaster({
        type: "warning",
        title: "Verification Failed!",
        description: msg,
        duration: 10000,
      });
      setOtp(null);
      setOtp1(null);
      setVerifyType(0);
    }
  }, [validateOtpRes]);

  const [fetchedGSTFromPan, setFetchedGSTFromPan] = useState<string>("");
  const [showGSTOptionsFromPan, setShowGSTOptionsFromPan] = useState<any[] | string>("");
  const [isOcrRequired, setIsOcrRequired] = useState<boolean>(true);
  const [gstActive, setGstActive] = useState<string | null>(null);
  const [gstType, setGstType] = useState<string | null | undefined>("");
  const [isGstUnRegistered, setIsGstUnRegistered] = useState<boolean>(false);
  const [fetchGstButtonVisible, setFetchGstButtonVisible] = useState<boolean>(true);
  const verifiedPanRef = useRef<string | null>(null);

  const { errors } = useFormState({
    control: control,
  });

  const gstError = useMemo(() => {
    return errors?.securityDetails?.gstNumber ? true : false;
  }, [errors]);


  useEffect(() => {
    setFetchGstButtonVisible(true);
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    if ((panNumber || "")?.length < 10) {
      setGstActive("");
      setGstType("");
      setValue?.(
        "isPanVerified",
        false,
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );
    } else if (!isPanNumberVerified && (panNumber || "")?.length == 10) {
      verifyWithoutMsg();
    }
  }, [panNumber, isPanNumberVerified]);

  const disableFeatchGstField = useMemo(() => {
    const gstNumber = control?._getWatch("securityDetails.gstNumber");
    return (
      !control?.getFieldState("securityDetails.gstNumber").invalid &&
      gstNumber?.length
    );
  }, [control]);

  const verifyWithoutMsg = () => {
    if (panNumber && isPanNumberVerified) {
      const payload = {
        panNumber: panNumber,
        docTypeId: 7,
      };

      verifyPanGstNumberApi(payload)
        .unwrap()
        .then((res) => {
          if (res.success) {
            const normalized = res?.data?.verificationData?.panVerify.valid;
            if (normalized) {
              const normalizedPan = String(panNumber).trim().toUpperCase();
              verifiedPanRef.current = normalized;
              panVerifiedField?.onChange(true);
              if (res?.data?.verificationData?.gstByPan?.records) {
                setFetchedGSTFromPan(res?.data?.verificationData?.gstByPan?.records);
              }
            } else {
              verifiedPanRef.current = null;
              panVerifiedField?.onChange(false);
            }
          } else {
            verifiedPanRef.current = null;
            panVerifiedField?.onChange(false);
          }
        })
        .catch((error) => {
          verifiedPanRef.current = null;
          panVerifiedField?.onChange(false);
        });
    }
  };

  const verifyPanNumber = (panNumber: string, docTypeId: number) => {
    setShowGSTOptionsFromPan("");
    setFetchedGSTFromPan("");
    setValue?.("securityDetails.gstNumber", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (panNumber) {
      const payload = {
        panNumber: panNumber,
        docTypeId: docTypeId,
      };

      verifyPanGstNumberApi(payload)
        .unwrap()
        .then((res) => {
          if (res.success) {
            const normalized = res?.data?.verificationData?.panVerify.valid;
            if (normalized) {
              const normalizedPan = String(panNumber).trim().toUpperCase();
              verifiedPanRef.current = normalized;
              panVerifiedField?.onChange(true);
              Toaster({
                type: "success",
                title: "PAN Verified",
                description: "PAN number has been verified successfully.",
                duration: 10000,
              });
              if (res?.data?.verificationData?.gstByPan?.records) {
                setFetchedGSTFromPan(res?.data?.verificationData?.gstByPan?.records);
              }
            } else {
              verifiedPanRef.current = null;
              panVerifiedField?.onChange(false);
              Toaster({
                type: "danger",
                title: "PAN Verification Failed",
                description: "PAN could not be verified. Please enter a valid PAN.",
                duration: 10000,
              });
            }
          } else {
            verifiedPanRef.current = null;
            panVerifiedField?.onChange(false);
            Toaster({
              type: "danger",
              title: "PAN Verification Failed",
              description: "PAN could not be verified. Please upload a valid PAN.",
              duration: 10000,
            });
          }
        })
        .catch((error) => {
          verifiedPanRef.current = null;
          panVerifiedField?.onChange(false);
          Toaster({
            type: "danger",
            title: "PAN Verification Error",
            description:
              error?.data?.message[0] ||
              "An error occurred while verifying the PAN number. Please try again later.",
            duration: 10000,
          });
        });
    }
  };
  useEffect(() => {
    if (!stateId || !showGSTOptionsFromPan) return;
    const gstArray = Array.isArray(showGSTOptionsFromPan)
      ? showGSTOptionsFromPan
      : [{ gstin: String(showGSTOptionsFromPan) }];

    if (gstArray.length === 0) return;

    const stateCode = String(stateId).padStart(2, "0");

    const matchedGST = gstArray.find((g: any) => {
      const gstState = String(g.gstin).slice(0, 2);
      return gstState === stateCode;
    });

    if (matchedGST) {
      setValue?.("securityDetails.gstNumber", matchedGST.gstin, { shouldValidate: true });
    }
  }, [stateId, showGSTOptionsFromPan]);

  const gstNumber = useWatch({ control, name: "securityDetails.gstNumber" });
  useEffect(() => {
    const gstArray = Array.isArray(showGSTOptionsFromPan)
      ? showGSTOptionsFromPan
      : [{ gstin: String(showGSTOptionsFromPan) }];

    const matched = gstArray.find((g: any) => String(g.gstin) === String(gstNumber));
    if (showGSTOptionsFromPan.length > 0) {
      if (matched) {
        // Active flag can be present under different keys depending on source
        const activeVal =
          matched.active ?? matched.isActive ?? matched.is_active ?? matched.status ?? null;

        let activeStatus = "";
        if (typeof activeVal === "boolean") activeStatus = activeVal ? "Active" : "Inactive";
        else if (typeof activeVal === "string") activeStatus = activeVal;

        const typeVal =
          matched.type ??
          matched.gstType ??
          matched.taxType ??
          matched.verificationData?.type ??
          "";

        setGstActive(activeStatus);
        setGstType(typeVal ?? "");
      } else {
        setGstActive("");
        setGstType("");
      }
    }
  }, [gstNumber, showGSTOptionsFromPan]);

  const showGSTStatusAndTypeFromUpload = (
    active: boolean | null | undefined,
    type: string | null | undefined
  ) => {
    const activeStatus = active ? "Active" : "";
    setGstActive(activeStatus);
    setGstType(type);
  };

  return (
    <Accordion type="single" collapsible={isCollapsible} defaultValue="security-details">
      <AccordionItem value="security-details">
        <AccordionTrigger className={!isCollapsible ? "[&>svg]:hidden" : ""}>
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-submitButton rounded-sm" />
            <h2 className="text-xl font-bold pl-6">Login Details</h2>
            {/* {editOnboarding && <span className="text-md text-disabled">(Can't Change)</span>} */}
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 md:${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "grid-cols-2" : "grid-cols-4"} gap-x-6 gap-y-4 px-6 py-6 ml-3`}
          >
            <OtpVerificationOnBoarding
              type={1}
              otp={otp}
              setOtp={setOtp}
              submitOtpAction={verifyOtp}
              verifyType={verifyType}
              verifiedTypes={verifiedTypes}
              setVerifyType={setVerifyType}
              control={control}
              label="Mobile Number"
              name="securityDetails.mobile"
              verifiedTypeNames="isMobileVerified"
              disabled={editOnboarding}
              required={attributeMandatoryField?.["mobile"] || false}
            />
            <OtpVerificationOnBoarding
              type={2}
              otp={otp}
              setOtp={setOtp}
              submitOtpAction={verifyOtp}
              verifyType={verifyType}
              verifiedTypes={verifiedTypes}
              setVerifyType={setVerifyType}
              control={control}
              label="Email Address"
              name="securityDetails.email"
              verifiedTypeNames="isEmailVerified"
              disabled={editOnboarding}
              required={attributeMandatoryField?.["email"] || false}
            />
            {/* <AppTextInput
              label="Email address"
              validation={{ required: true }}
              right={<span className="text-submitButton text-sm">Verify*</span>}
              control={control}
              name="securityDetails.email"
            /> */}
            {/* <OtpVerificationOnBoarding verify={verifyType} setVerify={setVerifyType} control={control} label="Email address" name="securityDetails.email"/>  */}
            {!hideExtraSecurityDetails && (
              <>
                <div>
                  <AppUploadFile
                    placeholder="Upload PAN"
                    accept=".pdf, .jpg, .jpeg, .png"
                    required={attributeMandatoryField?.["isPanUpload"] || false}
                    name="customerDocs"
                    control={control}
                    doctype={7}
                    enableEye={true}
                    {...(() => {
                      const matchedDoc = existingDocs?.find(
                        (doc: any) => Number(doc.doctypeId) === 7
                      );
                      return matchedDoc
                        ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                        : {};
                    })()}
                    onUploadSuccess={() => {
                      if (setValue) {
                        setValue(`isPanUpload`, true, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                    setPanNumber={(pan: string) => {
                      if (pan && setValue) {
                        setValue(`securityDetails.panNumber`, pan, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                    setIfPanIsVerified={(isVerified: boolean, panNumber?: string) => {
                      if (isVerified && panNumber) {
                        const normalized = String(panNumber).trim().toUpperCase();
                        verifiedPanRef.current = normalized;
                        panVerifiedField?.onChange(true);
                        Toaster({
                          type: "success",
                          title: "PAN Verified",
                          description: "PAN number has been verified successfully.",
                          duration: 10000,
                        });
                      } else {
                        verifiedPanRef.current = null;
                        panVerifiedField?.onChange(false);
                        Toaster({
                          type: "danger",
                          title: "PAN Verification Failed",
                          description:
                            "Uploaded PAN could not be verified. Please upload a valid PAN.",
                          duration: 10000,
                        });
                      }
                    }}
                    setGSTFromPan={(gst: any) => {
                      if (gst && setValue) {
                        setFetchedGSTFromPan(gst);
                      } else if (setValue) {
                        setValue("securityDetails.gstNumber", "");
                        setShowGSTOptionsFromPan("");
                        setFetchedGSTFromPan("");
                      }
                    }}
                  />
                  <FieldError control={control} name={`isPanUpload`} />
                </div>
                <div>
                  <AppTextInput
                    name="securityDetails.panNumber"
                    label="PAN number"
                    validation={{
                      required: attributeMandatoryField?.["panNumber"] || false,
                      pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                      upperCase: true,
                    }}
                    config={{
                      specialChars: false,
                      space: false,
                    }}
                    control={control}
                    right={
                      !isPanNumberVerified ? (
                        <span
                          className="text-submitButton text-sm cursor-pointer"
                          onClick={() => {
                            verifyPanNumber(`${panNumber}`, 7);
                          }}
                        >
                          Verify{attributeMandatoryField?.["isPanVerified"] ? "*" : ""}
                        </span>
                      ) : isPanNumberVerified ? (
                        <span className="text-submitButton text-sm">Verified</span>
                      ) : null
                    }
                  />
                  <FieldError control={control} name={'isPanVerified'} />
                  {(fetchGstButtonVisible || gstError) &&
                    <div className="mt-1">
                      <button
                        type="button"
                        disabled={disableFeatchGstField && !gstError}
                        onClick={() => {
                          if (!panNumber) {
                            Toaster({
                              type: "warning",
                              title: "PAN required",
                              description: "Enter PAN number to fetch GST",
                            });
                            return;
                          }
                          if (!isPanNumberVerified) {
                            Toaster({
                              type: "warning",
                              title: "PAN not verified",
                              description: "Verify PAN number to fetch GST",
                            });
                            return;
                          }
                          if (fetchedGSTFromPan.length > 0) {
                            const arr = Array.isArray(fetchedGSTFromPan)
                              ? [...fetchedGSTFromPan]
                              : [{ gstin: String(fetchedGSTFromPan) }];
                            if (!arr.some((g: any) => String(g.gstin) === "Unregistered")) {
                              arr.push({ gstin: "Unregistered" });
                            }
                            setIsGstUnRegistered(false);
                            setShowGSTOptionsFromPan(arr);
                            setIsOcrRequired(false);
                            setFetchGstButtonVisible(false)
                          } else {
                            Toaster({
                              type: "info",
                              title: "No GST Details found",
                              description:
                                "No GST number found for the provided PAN — showing Unregistered option",
                            });
                            setShowGSTOptionsFromPan([{ gstin: "Unregistered" }]);
                            setIsOcrRequired(true);
                            setValue?.("securityDetails.gstNumber", "Unregistered", {
                              shouldValidate: true,
                            });
                            setIsGstUnRegistered(true);
                            setFetchGstButtonVisible(false)
                          }
                        }}
                        className={`flex items-center gap-1 ${(disableFeatchGstField && !gstError) ? "text-muted-foreground" : "text-amber-500 hover:underline"}`}
                      >
                        <Assets.GstFromPan className="w-4 h-4" />
                        <span className="text-s font-semibold">Fetch GST from PAN</span>
                      </button>
                    </div>
                  }
                </div>
                <div>
                  <AppUploadFile
                    placeholder="Upload GST"
                    accept=".pdf, .jpg, .jpeg, .png"
                    name="customerDocs"
                    control={control}
                    enableEye={true}
                    required={attributeMandatoryField?.["isGstUpload"] || false}
                    doctype={2}
                    {...(() => {
                      const matchedDoc = existingDocs?.find(
                        (doc: any) => Number(doc.doctypeId || doc.docTypeId) === 2
                      );
                      return matchedDoc
                        ? { fileName: matchedDoc.fileName, s3Path: matchedDoc.s3Path }
                        : {};
                    })()}
                    onUploadSuccess={() => {
                      if (setValue) {
                        setValue(`isGstUpload`, true, {
                          shouldDirty: true,
                          // shouldValidate: true,
                        });
                      }
                    }}
                    setGstNumber={(
                      gst: string,
                      active: boolean | null | undefined,
                      type: string | null | undefined
                    ) => {
                      if (gst && setValue) {
                        setValue(`securityDetails.gstNumber`, gst, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                      showGSTStatusAndTypeFromUpload(active, type);
                    }}
                    isOcrRequired={isOcrRequired}
                  />
                  <FieldError control={control} name={`isGstUpload`} />
                </div>
                <div className="flex items-center gap-2">
                  {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 ? (
                    <AppSelect
                      name={"securityDetails.gstNumber"}
                      placeholder="Select GST number"
                      control={control}
                      required={attributeMandatoryField?.["gstNumber"] || false}
                      disabled={isGstUnRegistered}
                      options={
                        Array.isArray(showGSTOptionsFromPan)
                          ? showGSTOptionsFromPan.map((g: any) => ({
                            label: String(g.gstin),
                            value: String(g.gstin),
                          }))
                          : [
                            {
                              label: String(showGSTOptionsFromPan),
                              value: String(showGSTOptionsFromPan),
                            },
                          ]
                      }
                    />
                  ) : (
                    <AppTextInput
                      validation={{
                        required: attributeMandatoryField?.["gstNumber"] || false,
                        upperCase: true,
                        pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                      }}
                      control={control}
                      label="GST number"
                      name={"securityDetails.gstNumber"}
                      disabled={showGSTOptionsFromPan.length === 0}
                    />
                  )}
                  {gstCode && stateName && (
                    <HoverPopover
                      trigger={<Assets.infoIcon className="text-muted-foreground cursor-pointer" />}
                      className="w-auto p-0 bg-foreground rounded-[8px]"
                    >
                      <div className="flex items-center font-bold gap-2 p-1 text-sm text-primary-foreground m-1">
                        <span>
                          {gstCode} : {stateName}
                        </span>
                      </div>
                    </HoverPopover>
                  )}
                </div>
                {showGSTOptionsFromPan && showGSTOptionsFromPan.length > 0 && <div>
                  {gstActive && (
                    <span className="mt-2">
                      GST Status:{" "}
                      <span
                        className={
                          gstActive?.toString().toLowerCase() === "active"
                            ? "text-success"
                            : gstActive?.toString().toLowerCase() === "inactive"
                              ? "text-danger"
                              : ""
                        }
                      >
                        {gstActive}
                      </span>
                    </span>
                  )}{" "}
                  <br />
                  {gstType && <span>GST Type: {gstType}</span>}
                </div>}
              </>
            )}
            {/* <AppSelect
              name={"securityDetails.gstNumber"}
              placeholder="GST number"
              control={control}
              options={[
                { label: "27ABCDE1234F1Z5", value: "27ABCDE1234F1Z5" },
                // { label: "GST1234987", value: "GST1234987" },
              ]}
            /> */}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export const LicenseDetails = ({
  control,
  setValue,
  isCollapsible = false,
  editOnboarding = false,
  existingCustomerUpload = false,
  setOcrState,
  setOcrCity,
  draftForm,
  setOcrCityOptions,
  setOcrStateOptions,
}: {
  control: Control;
  setValue?: UseFormSetValue<RegistrationFormType>;
  isCollapsible?: boolean;
  editOnboarding?: boolean;
  existingCustomerUpload?: boolean;
  setOcrState?: (state: string) => void;
  setOcrCity?: (city: string) => void;
  draftForm?: boolean;
  setOcrCityOptions?: Dispatch<SetStateAction<{ areas: any[]; label: string; value: number }[]>>;
  setOcrStateOptions?: Dispatch<
    SetStateAction<{ label: string; value: number; gstCode: string }[]>
  >;
}) => {
  return (
    <Accordion type="single" collapsible={isCollapsible} defaultValue="license-details">
      <AccordionItem value="license-details">
        <AccordionTrigger className={!isCollapsible ? "[&>svg]:hidden" : ""}>
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-submitButton rounded-sm" />
            <h2 className="text-xl font-bold px-6">
              License Details<span className="text-destructive">*</span>
            </h2>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1">
            <LicenseSection
              control={control}
              setValue={setValue}
              sidebar={false}
              editOnboarding={editOnboarding}
              existingCustomerUpload={existingCustomerUpload}
              setOcrState={setOcrState}
              setOcrCity={setOcrCity}
              draftForm={draftForm}
              setOcrCityOptions={setOcrCityOptions}
              setOcrStateOptions={setOcrStateOptions}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export const MappingDetails = ({
  control,
  setValue,
  isCollapsible = false,
  editOnboarding = false,
  disabled = false,
  editStationCode,
  editStationName,
}: {
  control: Control<RegistrationFormType>;
  setValue?: UseFormSetValue<RegistrationFormType>;
  isCollapsible?: boolean;
  editOnboarding?: boolean;
  disabled?: boolean;
  editStationCode?: string | null;
  editStationName?: string | null;
}) => {
  //   // const handleChange = (field: keyof typeof form) => (val: string | null) => {
  // onChange(field as string, val);
  //   // };

  // let type: number | null = null;
  // const values = control?._formValues || {};

  //   const selectedType = values.type;
  const [selectedType, selectedCategory, selectedSubCategory, entityType] = useWatch({
    control,
    name: ["typeId", "categoryId", "subCategoryId", "mapping.entityType"],
  });
  const customerState = useAppSelector((s) => s.customer);
  const attributeMandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);


  return (
    <Accordion type="single" collapsible={isCollapsible} defaultValue="mapping-details">
      <AccordionItem value="mapping-details">
        <AccordionTrigger className={!isCollapsible ? "[&>svg]:hidden" : ""}>
          <div
            className={`flex items-center w-full gap-2 flex-row ${customerState?.isPreview && customerState?.isCustomerCreateFlow ? "justify-between" : ""} `}
          >
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-submitButton rounded-sm" />
              {/* <h2 className="text-xl font-bold px-6">
              Mapping
              {selectedType == 3 ? (
                <span className="text-muted-foreground text-sm ml-1">(Optional)</span>
              ) : !(selectedCategory == 5 || selectedSubCategory == 3 || selectedType == 3) ? (
                <span className="text-destructive"></span>
              ) : null}

            </h2> */}
              <h2 className="text-xl font-bold px-6">
                <span className={`${disabled ? "text-muted-foreground" : "text-foreground"}`}>
                  Mapping
                </span>
                {selectedType == 3 && (
                  <span className="text-muted-foreground text-sm ml-1">(Optional)</span>
                )}
                {selectedType != 3 &&
                  !(selectedCategory == 5 || selectedSubCategory == 3 || selectedType == 3) && (
                    <span className="text-destructive"></span>
                  )}
                {(selectedType == 1 && attributeMandatoryField["isBuyer"]) && <span className="text-destructive">*</span>}
              </h2>
            </div>
            {selectedType != 1 && (
              <div>
                <AppSwitch label="Mark as buying entity" control={control} name="isBuyer" disabled={disabled} disableError={true} />
              </div>
            )}
          </div>
        </AccordionTrigger>
        <Controller
          name={"isBuyer"}
          control={control}
          render={({ field, fieldState }) => (<div className="ml-8">
            {fieldState?.error?.message && <p className="text-sm text-destructive">{fieldState?.error?.message}</p>}
          </div>)} />

        {/* Custom header wrapper */}
        {/* <AccordionHeader asChild>
      <div className="flex items-center gap-4 cursor-pointer">
        <AccordionTrigger className="flex items-center gap-2 flex-shrink-0 [&>svg]:hidden">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-submitButton rounded-sm" />
            <h2 className="text-2xl font-semibold px-6">Mapping<span className="text-destructive">*</span></h2>
          </div>
        </AccordionTrigger>
        <AppSwitch
          label="Mark as buying entity"
          control={control}
          name="mapping.markAsBuyingEntity"
        />
      </div>
    </AccordionHeader> */}
        <AccordionContent>
          <div className="px-6 py-6">
            <MappingSection
              control={control}
              setValue={setValue}
              editOnboarding={editOnboarding}
              disabled={disabled}
              editStationCode={editStationCode}
              editStationName={editStationName}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
