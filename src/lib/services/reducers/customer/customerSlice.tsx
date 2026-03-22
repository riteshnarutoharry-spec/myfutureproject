import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import z from "zod";
import { CustomerTypeSchema } from "../../api/userManagement/apiTypes";
import { customerApi } from "../../api";

export interface CustomerUploadedDocState {
  docURL: string | Blob;
  filename: string;
}

type CustomerTypes = z.infer<typeof CustomerTypeSchema>;
export interface CustomerState {
  isPreview: boolean;
  customerUploadedDoc: CustomerUploadedDocState | null;
  isCustomerCreateFlow: boolean,
  progressPopUpExpandId: string | number | null,
  isExistDL: boolean | null,
  existDLCustomerId: string | null,
  existDLCustomerIsStaging: boolean | null,
  customerHrhyActiveTab: string,
  customerHrhyGRPHSPActiveTab: string,
  customerTypes: CustomerTypes[],
  customerTypesObj: Record<string, CustomerTypes>,
  existDLName: string,
  existingCustomerId: string | null,
  existingPopup: boolean,
  mappingDraftId: number | null,
  existCustomerStaging:boolean | null,
  existingCustomerName:string,
  customerDivisionIds:number[]
}

const initialState: CustomerState = {
  isPreview: false,
  customerUploadedDoc: null,
  isCustomerCreateFlow: false,
  progressPopUpExpandId: null,
  isExistDL: null,
  existDLCustomerId: null,
  existDLCustomerIsStaging: null,
  customerHrhyActiveTab: "",
  customerHrhyGRPHSPActiveTab: "",
  customerTypes: [],
  customerTypesObj: {},
  existDLName: "",
  existingCustomerId: null,
  existingPopup: false,
  mappingDraftId: null,
  existCustomerStaging:null,
  existingCustomerName:"",
  customerDivisionIds:[]
};

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    setCustomerUploadedDoc: (
      state,
      action: PayloadAction<CustomerUploadedDocState>
    ) => {
      state.customerUploadedDoc = action.payload;
      state.isPreview = true;
    },

    clearCustomerUploadedDoc: (state) => {
      state.customerUploadedDoc = null;
      state.isPreview = false;
    },

    toggleDocPreview: (state, action: PayloadAction<boolean>) => {
      state.isPreview = action.payload;
    },

    changeCustomerDocFlow: (state, action: PayloadAction<boolean>) => {
      state.isCustomerCreateFlow = action.payload;
    },
    setProgressPopUpExpandId: (state, action: PayloadAction<string | number | null>) => {
      state.progressPopUpExpandId = action.payload;
    },
    setIsExistDL: (state, action: PayloadAction<any>) => {
      state.isExistDL = action.payload?.isExistDL;
      state.existDLCustomerId = action.payload?.existDLCustomerId;
      state.existDLCustomerIsStaging = action.payload?.existDLCustomerIsStaging;
      state.existDLName = action.payload?.existDLName;
      state.existingPopup = action.payload?.existingPopup;
    },
    resetIsExistDL: (state) => {
      state.isExistDL = null;
      state.existDLCustomerId = null;
      state.existDLCustomerIsStaging = null;
      state.existDLName = "";
      state.existingPopup = false;
    },
    updateCustomerHrhyActiveTab: (state, action: PayloadAction<any>) => {
      state.customerHrhyActiveTab = action.payload;
    },
    updateCustomerHrhyGRPHSPActiveTab: (state, action: PayloadAction<any>) => {
      state.customerHrhyGRPHSPActiveTab = action.payload;
    },
    updateCustomerTypes: (state, action: PayloadAction<CustomerTypes[]>) => {
      {
        const customerTypes: CustomerTypes[] = action?.payload ?? [];
        state.customerTypes = customerTypes;

        const customerObj: Record<string, any> = {};

        const uiTypeMap: Record<string, string> = {
          "PHARMACY/CHEMIST/MEDICAL STORE": "Pharmacy",
          "DOCTOR/CLINIC": "Doctor/Clinic",
        };

        customerTypes.forEach((x) => {
          const key = uiTypeMap[x.name?.toUpperCase()];
          if (key) {
            customerObj[key] = x;
          }
        });

        // Hospital logic
        const grpHospital = customerTypes.find((x) => x.code === "HOSP");

        if (grpHospital?.customerCategories?.length) {
          const category = grpHospital.customerCategories.find(
            (x) => x.code === "PRI"
          );

          if (category?.customerSubcategories?.length) {
            const found = category.customerSubcategories.find(
              (x) => x.code === "PGH"
            );

            const groupHospitalCategory = {
              ...category,
              customerSubcategories: found ? [found] : [],
            };

            customerObj["Hospital"] = {
              ...grpHospital,
              customerCategories: [category],
            };

            customerObj["GroupHospital"] = {
              ...grpHospital,
              customerCategories: [groupHospitalCategory],
            };
          }
        }
        state.customerTypesObj = customerObj;
      }
    },
    setExistCustomer: (state, action: PayloadAction<any>) => {
      state.existingCustomerId = action.payload?.existingCustomerId;
      state.existCustomerStaging = action.payload?.existCustomerStaging;
      state.existingCustomerName = action.payload?.existingCustomerName;
    },
    setMappingDraftId: (state, action: PayloadAction<number | null>) => {
      state.mappingDraftId = action.payload;
    },
    setCustomerDivisionIds: (state, action: PayloadAction<any>) => {
      state.customerDivisionIds = action.payload;
    }
  },
});

export const {
  setCustomerUploadedDoc,
  clearCustomerUploadedDoc,
  toggleDocPreview,
  changeCustomerDocFlow,
  setProgressPopUpExpandId,
  setIsExistDL,
  resetIsExistDL,
  updateCustomerHrhyActiveTab,
  updateCustomerHrhyGRPHSPActiveTab,
  updateCustomerTypes,
  setExistCustomer,
  setMappingDraftId,
  setCustomerDivisionIds
} = customerSlice.actions;

export default customerSlice.reducer;
