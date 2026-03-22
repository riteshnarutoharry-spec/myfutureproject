import {
  AppCalendar,
  AppRadioGroup,
  AppSelect,
  AppSwitch,
  AppTextInput,
  PopupModal,
  SideBarModel,
  Spinner,
} from "@app/components";
import { Button } from "@app/components/ui/button";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import * as Yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useConfigByModuleMutation, useConfigCreateMutation } from "@app/lib/services/api";
import { Assets } from "@app/components/assets";
import Toaster from "@app/components/common/Toaster";
import { ConfigFormProps } from "./types";

export const ConfigForm = ({
  moduleName,
  title,
  onClose,
}: ConfigFormProps) => {
  const [popup, setPopup] = useState(false);
  const [configDetails, configResponse] =
    useConfigByModuleMutation();
  const [configCreate, configCreateResponse] =
    useConfigCreateMutation();


  useEffect(() => {
    if (moduleName) {
      configDetails({ module: moduleName });
    }
  }, [moduleName]);

  useEffect(() => {
    if (configCreateResponse?.isSuccess && configCreateResponse?.data?.data) {
      Toaster({
        type: "success",
        title: "",
        description: configCreateResponse?.data?.message ?? "",
        duration: 5000,
      });
      onClose(true);
      setPopup(false);
    } else if (configCreateResponse?.isError) {
      Toaster({
        type: "danger",
        title: "",
        description: configCreateResponse?.data?.message ?? "Failed to update config!",
        duration: 5000,
      });
      onClose(true);
      setPopup(false);
    }
  }, [configCreateResponse])

  const formData = useMemo(() => {
    return configResponse?.data?.data;
  }, [configResponse?.isSuccess]);


  const defaultValues = useMemo(() => {
    if (!formData?.properties?.length) return {};

    return formData.properties.reduce((acc: any, section: any) => {
      acc[section.key] = {
        [section.toggle?.key]: section.toggle?.default ?? false,
        config: Object.keys(section.properties || {}).reduce(
          (configAcc: any, propKey: string) => {
            configAcc[propKey] =
              section.properties[propKey]?.default ?? "";
            return configAcc;
          },
          {}
        ),
      };
      return acc;
    }, {});
  }, [formData]);


  const capitalizeFirst = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  const validationSchema = useMemo(() => {
    if (!formData?.properties?.length) return Yup.object({});

    const shape: any = {};

    formData.properties.forEach((section: any) => {
      const configShape: any = {};

      Object.entries(section.properties || {}).forEach(([propKey, field]: any) => {
        let validator: any;
        const filedKey = capitalizeFirst(field.title || propKey);
        if (field.inputType === "multi-select") {
          validator = Yup.array().of(Yup.string());

          if (field.required) {
            validator = validator.min(1, `${filedKey} is required`);
          } else {
            validator = validator.nullable();
          }
        } else if (field.type === "number") {
          validator = Yup.number()
            .transform((value, originalValue) =>
              originalValue === "" || originalValue === null
                ? undefined
                : Number(originalValue)
            )
            .nullable();

          if (field.required) validator = validator.required(`${filedKey} is required`);
          if (field.min !== undefined) validator = validator.min(field.min, `${filedKey} must be ≥ ${field.min}`);
          if (field.max !== undefined) validator = validator.max(field.max, `${filedKey} must be ≤ ${field.max}`);

        } else if (field.type === "boolean") {
          validator = Yup.boolean().nullable();

        } else {
          // string or other
          validator = Yup.string().nullable();
          if (field.required) validator = validator.required(`${filedKey} is required`);
          if (field.min !== undefined) validator = validator.min(field.min, `${filedKey} must have at least ${field.min} characters`);
          if (field.max !== undefined) validator = validator.max(field.max, `${filedKey} must have at most ${field.max} characters`);
        }

        configShape[propKey] = validator;
      });

      shape[section.key] = Yup.object({
        [section.toggle?.key]: Yup.boolean(),
        config: Yup.object(configShape).when(section.toggle?.key as string, {
          is: true,
          then: (schema) => schema,
          otherwise: (schema) =>
            schema.notRequired(),
        }),
      });
    });

    return Yup.object(shape);
  }, [formData]);


  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    getValues,
    formState,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
    mode: "onChange",
  });

  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues);
    }
  }, [defaultValues, reset]);


  const onSubmit = (data: any) => {
    configCreate({
      module: moduleName,
      config: data
    });
  };

  return (
    <>
      <SideBarModel
        isVisible
        onClose={() => onClose()}
        header={title}
        customWith="xl:w-[45%] lg:w-[50%] md:w-[50%] sm:w-[100%]"
        content={
          <>
            {configResponse?.isLoading && (
              <div className="flex justify-center p-6">
                <Loader2 className="h-12 w-12 animate-spin" />
              </div>
            )}

            {!configResponse?.isLoading &&
              formData?.properties?.map((section: any) => {
                const sectionKey = section.key;
                const toggleKey = section.toggle?.key;
                const toggleValue = watch(`${sectionKey}.${toggleKey}`);
                const propertiesCount = Object.keys(section.properties || {}).length;

                return (
                  <div
                    key={sectionKey}
                    className="border rounded-xl p-5 mb-5 mx-6 bg-white shadow"
                  >
                    {/* Section Header */}
                    <div className="flex justify-between items-center mb-4">
                      <p className="font-medium text-gray-800">{section.title}</p>
                      <AppSwitch
                        label=""
                        value={toggleValue}
                        setValue={(val) =>
                          setValue(`${sectionKey}.${toggleKey}`, val, { shouldDirty: true })
                        }
                      />
                    </div>

                    {/* Section Grid */}
                    <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2">
                      {Object.entries(section.properties || {}).map(
                        ([fieldKey, field]: any, index) => {
                          const fieldName = `${sectionKey}.config.${fieldKey}`;
                          const value = watch(fieldName);

                          const spanClass =
                            propertiesCount % 2 !== 0 &&
                              index === propertiesCount - 1
                              ? "md:col-span-2"
                              : "";

                          const commonProps = {
                            key: fieldKey,
                            value,
                            disabled: !toggleValue,
                            setValue: (val: any) => setValue(fieldName, value, { shouldDirty: true }),
                          };

                          return (
                            <div key={fieldKey} className={spanClass}>
                              {field.inputType === "text" && (
                                <AppTextInput
                                  type={field.type === "number" ? "number" : "text"}
                                  control={control}
                                  name={fieldName}
                                  label={field.placeholder ?? field.title}
                                  disabled={!toggleValue}
                                  onChange={(value) => {
                                    setValue(fieldName, value, { shouldDirty: true });
                                  }}
                                />
                              )}

                              {field.inputType === "select" && (
                                <AppSelect
                                  {...commonProps}
                                  options={field.options ?? []}
                                  disableFloatingPlaceholder
                                  name={fieldName}
                                  control={control}
                                />
                              )}

                              {field.inputType === "multi-select" && (
                                <AppSelect
                                  {...commonProps}
                                  options={field.options ?? []}
                                  multiple
                                  showCountSummary
                                  control={control}
                                  name={fieldName}
                                  pluralLabelForCount={`${field.title?.endsWith("s")
                                    ? field.title.slice(0, -1)
                                    : field.title
                                    } Selected`}
                                  disableFloatingPlaceholder
                                />
                              )}

                              {field.inputType === "radio" && (
                                <AppRadioGroup
                                  value={value}
                                  options={field.options ?? []}
                                  vertical={false}
                                  disabled={!toggleValue}
                                  onChange={(val) => setValue(fieldName, val)}
                                />
                              )}

                              {field.inputType === "date" && (
                                <AppCalendar
                                  placeholder={field.placeholder ?? "Date"}
                                  name={fieldName}
                                  control={control}
                                />
                              )}

                              {field.inputType === "checkbox" && (
                                <AppSwitch
                                  label={field.placeholder ?? field.title}
                                  name={fieldName}
                                  control={control}
                                  setValue={(value) => {
                                    setValue(fieldName, value, { shouldDirty: true });
                                  }}
                                />
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                );
              })}
          </>
        }
        footer={
          <div className="px-4 mb-4">
            <Button
              className="w-full bg-[#F7941E]"
              variant="submit"
              disabled={!formState?.isDirty}
              onClick={handleSubmit(
                (data: any) => {
                  setPopup(true)
                },
                (errors: any) => {
                  console.log("Errors:", errors);
                }
              )}
            >
              Save Changes
            </Button>
          </div>
        }
      />

      {/* Confirmation Modal */}
      <PopupModal
        isOpen={popup}
        onClose={() => setPopup(false)}
        title=""
        description=""
        Icon={<Assets.ApproveModalIcon height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4 px-7">
          <p className="text-2xl font-bold text-center">
            Are you sure you want to Save these changes?
          </p>

          <div className="flex flex-row gap-3 text-sm justify-center mt-4">
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[140px]"
              onClick={() => setPopup(false)}
            >
              No
            </Button>
            <Button
              variant="submit"
              className="gap-2 font-bold w-[140px]"
              onClick={handleSubmit(
                (data: any) => {
                  onSubmit(data);
                },
                (errors: any) => {
                  console.log("Errors:", errors);
                }
              )}
            >
              {configCreateResponse?.isLoading ? <Spinner color="white" /> : "Yes"}
            </Button>
          </div>
        </div>
      </PopupModal>
    </>
  );
};