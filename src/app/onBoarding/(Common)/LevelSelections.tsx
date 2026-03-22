import { Control, UseFormSetValue, useWatch } from "react-hook-form";
import { AppSelection } from "@app/components";
import { RegistrationFormType } from "../page";
import { useCustomerTypesQuery } from "@app/lib/services/api";
import { useEffect, useState } from "react";
import Toaster from "@app/components/common/Toaster";
// import { onCustomerTypeFetch } from "@app/lib/services/reducers";
import { useAppDispatch } from "@app/lib/rtk/hooks";

// var types = [
//   { key: 1, label: "Pharmacy/Chemist/Medical store", value: "1" },
//   { key: 2, label: "Hospitals", value: "2" },
//   { key: 3, label: "Doctors", value: "3" },
// ];

// var hospitalCategories = [
//   { key: 1, label: "Private", value: "1" },
//   { key: 2, label: "Govt", value: "2" },
// ];

// var hospitalSubCategories = [
//   { key: 1, label: "Clinics", value: "1" },
//   { key: 2, label: "Individual Hospital", value: "2" },
//   { key: 3, label: "Group Hospital/CBU", value: "3" },
// ];

// var pharmacyCategories = [
//   { key: 1, label: "Only Retail", value: "1" },
//   { key: 2, label: "Only Wholesaler", value: "2" },
//   { key: 3, label: "Retail cum wholesaler", value: "3" },
// ];

export const LevelSelections = ({ control, setValue, isExisting=false}: { control: Control<RegistrationFormType>,setValue?: UseFormSetValue<any>, isExisting?:boolean}) => {
  const dispatch = useAppDispatch();
  const type = useWatch({ control, name: "typeId" });
  const category = useWatch({ control, name: "categoryId" });
  const subCategory = useWatch({ control, name: "subCategoryId" });
  const [types, setTypes] = useState<{ key: number; label: string; value: string }[]>([]);
  const [hospitalCategories, setHospitalCategories] = useState<{ key: number; label: string; value: string }[]>([]);
  const [hospitalSubCategories, setHospitalSubCategories] = useState<{ key: number; label: string; value: string }[]>([]);
  const [pharmacyCategories, setPharmacyCategories] = useState<{ key: number; label: string; value: string }[]>([]);

  let cat: { value: string; label: string }[] = [];
  let subCat: { value: string; label: string }[] = [];
  

  if (type == 1) {
    cat = pharmacyCategories;
  } else if (type == 2) {
    cat = hospitalCategories;
    if (category == 4) {
      subCat = hospitalSubCategories;
    }
  }
  // const { data:CustomerTypeData, isLoading, error:CustomerTypeError } = useCustomerTypesQuery();
  const CustomerTypeApi = useCustomerTypesQuery();
  useEffect(() => {
    if(CustomerTypeApi.isSuccess){

      if (CustomerTypeApi.data?.data?.customerType) {
        const customerTypes = CustomerTypeApi.data.data.customerType;
  
        // main types
        setTypes(
          customerTypes.map((type: any) => ({
            key: type.id,
            label: type.name,
            value: String(type.id),
            code: type.code
          }))
        );
  
        const pharmacy = customerTypes.find((t: any) => t.id === 1);
        setPharmacyCategories(
          (pharmacy?.customerCategories || [])
            .map((cat: any) => ({
              key: cat.id,
              label: cat.name,
              value: String(cat.id),
              code: cat.code,
            }))
            .sort((a, b) => Number(a.value) - Number(b.value))
        );
  
        const hospital = customerTypes.find((t: any) => t.id === 2);
        setHospitalCategories(
          (hospital?.customerCategories?.map((cat: any) => ({
            key: cat.id,
            label: cat.name,
            value: String(cat.id),
            code: cat.code
          })) || []).sort((a, b) => {
            // Sort Private (id: 4) before Govt (id: 5)
            if (a.key === 4) return -1;
            if (b.key === 4) return 1;
            return a.key - b.key;
          })
        );
  
        const privateCategory = hospital?.customerCategories.find(
          (c: any) => c.id === 4
        );
        setHospitalSubCategories(
          privateCategory?.customerSubcategories.map((sub: any) => ({
            key: sub.id,
            label: sub.name,
            value: String(sub.id),
            code: sub.code
          })) || []
        );
      }
      // dispatch(onCustomerTypeFetch(CustomerTypeApi.data.data.customerType));
    }
    else if(CustomerTypeApi.isError){
      const msg = (CustomerTypeApi.error as any)?.data?.message || "Something went wrong!";
      Toaster({
        type: "danger",
        title: "",
        description: msg,
        duration: 10000,
      });
    }    
  }, [CustomerTypeApi])
  useEffect(() => {
    //Pharmacy type
    if (type == 1) {
      setValue?.("subCategoryId", 0);
    }
    //hospital type 
    if (type == 2) {
      if (category == 5) {
        setValue?.("subCategoryId", 0);
      }
    }
    // Doctor Type
    if (type == 3) {
      setValue?.("categoryId", 0);
      setValue?.("subCategoryId", 0);
    }
  },[type])
  useEffect(() => {
    //Pharmacy type

    if (type == 1) {
      setValue?.("mapping.pharmacyIds", []);
      setValue?.("mapping.groupHospitalIds", []);
      setValue?.("generalDetails.specialist", "");
      setValue?.("generalDetails.clinicName", "");
    }
    //hospital type 
    if (type == 2) {
      if (category == 4) {
        if (subCategory == 1 || subCategory == 2) {
          setValue?.("mapping.hospitalIds", []);
        }
        if (subCategory == 3) {
          setValue?.("mapping.groupHospitalIds", []);
        }
      }
      if (category == 5) {
        setValue?.("mapping.groupHospitalIds", []);
      }
      setValue?.("mapping.doctorIds", []);
      setValue?.("generalDetails.specialist", "");
      setValue?.("generalDetails.clinicName", "");
    }
    // Doctor Type
    if (type == 3) {
      setValue?.("mapping.doctorIds", []);
      setValue?.("mapping.groupHospitalIds", []);
      setValue?.("generalDetails.shortName", "");
    }
  }, [type, category, subCategory]);

  return (
    <div className="space-y-6 px-6 py-6 text-md">
      {/* Type */}
      <div className="space-y-2">
        <div className="flex flex-row gap-1">

        <label className="block ml-1 text-md text-foreground font-semibold">Type</label> <p className="text-muted-foreground font-md">(Select Any One )</p>
        </div>
        <AppSelection options={types} control={control} name="typeId" />
        {/* <AppSelection options={types} control={control} name="typeId" disabled={isExisting}/> */}
      </div>

      {/* Category */}
      {cat.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-row gap-1">

          <label className="block ml-1 font-md text-foreground font-semibold">Category</label>  <p className="text-muted-foreground font-md">(Select Any One )</p>
          </div>
          <AppSelection options={cat} control={control} name="categoryId"/>
        </div>
      )}

      {/* Sub Category */}
      {subCat.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-row gap-1">
            <label className="block ml-1 text-md text-foreground font-semibold">Sub Category</label>  <p className="text-muted-foreground font-md">(Select Any One )</p>
          </div>
          <AppSelection options={subCat} control={control} name="subCategoryId"/>
        </div>
      )}
    </div>
  );
};
