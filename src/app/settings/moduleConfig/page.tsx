"use client"
import { Column, DataTable, Header, PopupModal, SideBarModel } from "@app/components";
import { Assets } from "@app/components/assets";
import AppDropDown from "@app/components/common/form/AppDropDown";
import Toaster from "@app/components/common/Toaster";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { Button } from "@app/components/ui/button";
import { useCreateAttributeConfigCacheMutation, useCustomerTypesQuery, useGetAttributesListMutation, useListFormConfigsMutation, useSaveFormFieldValuesMutation } from "@app/lib/services/api/customer/api";
import { formAttributeSchema, FormDataSchema, FormSelection } from "@app/lib/services/api/customer/apiTypes";
import { useEffect, useState } from "react";
import z from "zod";

export default function ModuleConfig() {

  const [form, setForm] = useState<string | undefined>(undefined);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [formId, setFormId] = useState<number | null>(null);
  const [popup, setpopup] = useState(false);
  const [listFormsApi, listFormsResponse] = useListFormConfigsMutation();
  const getCustomerTypesApi = useCustomerTypesQuery(undefined, { skip: !activeModal });
  const [formList, setFormList] = useState<z.infer<typeof FormDataSchema>[]>([]);
  const [customerTypeEntities, setCustomerTypeEntities] = useState<any[]>([]);
  const [fetchAttributesApi, fetchAttributesApiResponse] = useGetAttributesListMutation();
  const [formFields, setFormFields] = useState<any[]>([]);
  const [disabledFormFields, setDisabledFormFields] = useState<any[]>([]);
  const [mandatoryValues, setMandatoryValues] = useState<Array<{ id: number, isMandatory: boolean }>>([]);
  const [saveFormFieldValidationsApi, saveFormFieldValidationsApiResponse] = useSaveFormFieldValuesMutation();
  const [createAttributeConfigCache, createAttributeConfigCacheResponse] = useCreateAttributeConfigCacheMutation();

  const columns: Column<typeof FormDataSchema>[] = [
    {
      key: "formName",
      label: "Module Name",
      render: (_val) => (
        <div>
          <p className="text-sm font-semibold text-[#2B2B2B]">{_val}</p>
        </div>
      ),
    },
    {
      key: "activeSettings",
      label: "Active Settings",
      render: (_val) => (
        <div >
          <p className="text-sm font-normal text-[#777777]">1 Setting(s)</p>
        </div>
      ),
    },
    {
      key: "modifiedDate",
      label: "Last Updated",
      render: (_val, row) => {
        if (typeof _val !== "string") return null;
        const latestModifiedDate = row?.latestModifiedDate ?? row.modifiedDate;
        const formattedDate = new Date(latestModifiedDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        });

        return (
          <p className="text-sm font-normal text-[#777777]">
            {formattedDate}
          </p>
        );
      },
    },
    {
      key: "action",
      label: "Action",
      render: (_val, row) => (
        <div className="flex gap-1 items-center cursor-pointer" onClick={() =>{ 
          resetModalState();
          setActiveModal(row.formName);
          setFormId(row.id);
          }}>
          <p className="text-sm font-medium text-[#F7941E]">Manage Setting</p>
          <Assets.CircleWithRight />
        </div>
      ),
    },
  ];

  const formColumn: Column<typeof formAttributeSchema>[] = [
    {
      key: "attributeName",
      label: "",
      render: (val, row) => (
        <div className="max-w-[200px] min-w-0 whitespace-normal break-words">
          <p className="text-sm font-semibold">
            {row?.attributeName}
          </p>
        </div>
      )
    },
    {
      key: "isMandatory",
      label: "",
      render: (val, row) => (
        <div className="flex gap-6 justify-end">
          {[{ label: "Mandatory", value: "1" }, { label: "Optional", value: "2" }].map(
            (opt) => {
              const currentValue =
                mandatoryValues.find(
                  (item) => item.id === row.attributeFormId
                )?.isMandatory !== undefined
                  ? mandatoryValues.find(
                    (item) => item.id === row.attributeFormId
                  )?.isMandatory
                    ? "1"
                    : "2"
                  : val
                    ? "1"
                    : "2";

              return (
                <label className="flex items-center gap-2 cursor-pointer" key={opt.value}>
                  <input
                    type="radio"
                    name={`mandatory-${row.attributeFormId}`}
                    className="sr-only peer"
                    checked={currentValue === opt.value}
                    onChange={() => {
                      if (row?.disable) return;
                      setMandatoryValues((prev) => {
                        const existingIndex = prev.findIndex(
                          (item) => item.id === row.attributeFormId
                        );

                        const newItem = {
                          id: row.attributeFormId,
                          isMandatory: opt.value === "1",
                        };

                        if (existingIndex !== -1) {
                          const updated = [...prev];
                          updated[existingIndex] = newItem;
                          return updated;
                        }

                        return [...prev, newItem];
                      });
                    }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border-2 border-gray-400 flex items-center justify-center peer-checked:border-[#f7941e] peer-checked:after:content-[''] peer-checked:after:h-2 peer-checked:after:w-2 peer-checked:after:rounded-full peer-checked:after:bg-[#f7941e]"
                  />
                  {opt.label}
                </label>

              );
            }
          )}
        </div>
      )
    },
  ]

  useEffect(() => {
    listFormsApi();
  }, [])

  useEffect(() => {
    if (listFormsResponse.isSuccess) {
      if (listFormsResponse?.data?.data?.length) {
        setFormList(listFormsResponse?.data?.data)
      }
    } else if (listFormsResponse.isError) {
      Toaster({
        type: "danger",
        title: "Something went Wrong!",
        description: "Failed to fetch forms. Please try again later.",
        duration: 10000,
      });
    }
  }, [listFormsResponse])

  const buildCustomerEntityOptions = (
    customerTypes: any[]
  ): any[] => {
    const result: any[] = [];

    customerTypes.forEach((type: any) => {
      // No categories → Type itself is entity
      if (!type.customerCategories || !type.customerCategories.length) {
        result.push({
          label: type.name,
          value: type.code,
          typeId: type.id,
          typeCode: type.code,
        });
        return;
      }

      type.customerCategories.forEach((category: any) => {
        // Category has NO subcategories → Category is entity
        if (
          !category.customerSubcategories ||
          !category.customerSubcategories.length
        ) {
          result.push({
            label: category.name,
            value: category.code,
            typeId: type.id,
            typeCode: type.code,
            categoryId: category.id,
            categoryCode: category.code,
            code: category.code,
          });
          return;
        }

        // Subcategories exist → Subcategories are entities
        category.customerSubcategories.forEach((sub: any) => {
          result.push({
            label: sub.name,
            value: sub.code,
            typeId: type.id,
            typeCode: type.code,
            categoryId: category.id,
            categoryCode: category.code,
            subcategoryId: sub.id,
            subCategoryCode: sub.code,
            code: sub.code,
          });
        });
      });
    });

    return result;
  };

  useEffect(() => {
    if (getCustomerTypesApi.isSuccess) {
      const customerEntities = buildCustomerEntityOptions(getCustomerTypesApi?.data?.data?.customerType);
      setCustomerTypeEntities(customerEntities);
    } else if (getCustomerTypesApi.isError) {
      Toaster({
        type: "danger",
        title: "Something went Wrong!",
        description: "Failed to fetch form types. Please try again later.",
        duration: 10000,
      });
    }
  }, [getCustomerTypesApi])

  useEffect(() => {
    if (!form) return
    setMandatoryValues([]);
    const selectedEntity = customerTypeEntities.find((entity) => entity.value === form)
    setDisabledFormFields([]);
    fetchAttributesApi({
      ...selectedEntity,
      formId: formId
    })
  }, [form])

  useEffect(() => {
    if (fetchAttributesApiResponse.isSuccess && fetchAttributesApiResponse?.data?.data?.length) {
      const formData = fetchAttributesApiResponse.data.data.filter((x) => !x.readOnly);
      const disableformData = fetchAttributesApiResponse.data.data.filter((x) => x.readOnly);

      setFormFields(formData);
      setDisabledFormFields(disableformData?.map((x) => {
        return { ...x, disable: true }
      }));
    } else if (fetchAttributesApiResponse.isError) {
      Toaster({
        type: "danger",
        title: "Something went Wrong!",
        description: "Failed to fetch form fields. Please try again later.",
        duration: 10000,
      });
    }
  }, [fetchAttributesApiResponse])

  const resetModalState = () => {
    setpopup(false);
    setActiveModal(null);
    setForm(undefined);
    setFormId(null);
    setCustomerTypeEntities([]);
    setFormFields([]);
    setDisabledFormFields([]);
  };

  useEffect(() => {
    if (saveFormFieldValidationsApiResponse.isSuccess) {
      resetModalState();
      Toaster({
        type: "success",
        title: "Success",
        description: "Form field validations saved successfully.",
        duration: 10000,
      });
      createAttributeConfigCache()
    } else if (saveFormFieldValidationsApiResponse.isError) {
      resetModalState();
      Toaster({
        type: "danger",
        title: "Something went Wrong!",
        description: "Failed to save form field validations. Please try again later.",
        duration: 10000,
      });
    }
  }, [saveFormFieldValidationsApiResponse]);


  return (
    <div >
      <Header
        left={<div className='flex flex-row items-center gap-2'>
          <h1 className="text-xl font-semibold">Module Config</h1>
        </div>}
        notification={true}
        profile={true}
      />
      <div className="mt-2 p-2.5 bg-[#FFFFFF]">
        <h2 className="text-xl font-semibold mb-2 p-2">Workflow</h2>
        {
          listFormsResponse.isLoading ? (
            <TableShimmer columns={4} rows={20} />
          ) : (
            <DataTable
              data={formList}
              columns={columns}
            />
          )
        }
      </div>
      <SideBarModel
        isVisible={activeModal ? true : false}
        onClose={() => setActiveModal(null)}
        header={activeModal}
        customWith={"lg:w-[50%] xl:w-[40%] md:w-[50%] sm:w-[100%]"}
        content={
          <div className=" w-full p-6">
            <div className="w-full rounded-xl border p-5 ">
              <div className="flex gap-4">
                <div className="w-full">
                  <p className="text-lg font-semibold mb-1">Form Selection</p>
                  <AppDropDown
                    placeholder="Select"
                    value={form}
                    setValue={setForm}
                    searchEnable={false}
                    options={customerTypeEntities}
                  />
                </div>
              </div>
              <div className="overflow-y-auto mt-5">

                {
                  fetchAttributesApiResponse.isLoading ? (
                    <TableShimmer columns={3} rows={20} />
                  ) : !form ? <div
                    className="text-center py-30 font-bold text-lg text-disabledDark"
                  >
                    No Form Selected
                  </div> : formFields?.length > 0 ? (
                    <DataTable
                      data={formFields}
                      columns={formColumn}
                      showHeading={false}
                    />
                  ) : (<div
                    className="text-center py-30 font-bold text-lg text-disabledDark"
                  >No Data Found</div>)

                }
              </div>
            </div>
            {disabledFormFields?.length > 0 && <div className="w-full rounded-xl border p-5 mt-5">
              <div className="flex">
                <div className="w-full">
                  <p className="text-lg font-semibold mb-1">Read Only Fields</p>
                </div>
              </div>
              <div className="overflow-y-auto">
                <DataTable
                  data={disabledFormFields}
                  columns={formColumn}
                  showHeading={false}
                />
              </div>
            </div>}
          </div>
        }
        footer={
          <div className="px-4 mb-2">
            <Button className={`w-full  ${mandatoryValues.length > 0 ? "bg-[#F7941E]" : "bg-disabled"}`} disabled={mandatoryValues.length < 1} onClick={() => setpopup(true)}  >Save Changes</Button>
          </div>
        }
      />
      <PopupModal
        isOpen={popup}
        onClose={() => setpopup(false)}
        title=""
        description=""
        Icon={<Assets.ApproveModalIcon height={150} width={150} />}
      >
        <div className="w-full flex flex-col space-y-4 px-7">
          <p className="text-2xl font-bold text-center">
            Are you sure you want to Save these changes?
          </p>

          <div className="flex flex-row gap-3 text-sm justify-center mt-4">
            {/* NO BUTTON */}
            <Button
              variant="outline"
              className="gap-2 text-disabledDark font-bold w-[140px]"
              onClick={() => setpopup(false)}
            >
              No
            </Button>

            {/* YES BUTTON */}
            <Button
              variant="submit"
              className="gap-2 font-bold w-[140px]"
              onClick={() => {
                saveFormFieldValidationsApi(mandatoryValues);
                setActiveModal(null)
              }}
            >
              Yes
            </Button>
          </div>
        </div>
      </PopupModal>
    </div>
  );
}