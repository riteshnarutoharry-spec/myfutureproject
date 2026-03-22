import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import z, { string } from "zod";
import { CustomerTypeSchema } from "../../api/userManagement/apiTypes";


export interface CommonState {
  parentWidths: Record<string, number>;
  attributeDetails: Record<string, any>;
  attributeMandatoryField: Record<string, boolean>;
  parantAttributeMandatoryField: Record<string, boolean>;
  licenseTypeIds: Record<string, number>;
  parentLicenseTypeIds: Record<string, number>;
  removeDraftMappingModel: {
    show: boolean,
    ids: number[],
    name: string,
    subName?: string,
    isRemove?: boolean
  };
}

const initialState: CommonState = {
  parentWidths: {},
  attributeDetails: {},
  attributeMandatoryField: {},
  parantAttributeMandatoryField: {},
  licenseTypeIds: {},
  parentLicenseTypeIds: {},
  removeDraftMappingModel: {
    show: false,
    ids:[],
    name: "",
  }
};

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    setParrenTableWidth: (
      state,
      action: PayloadAction<Record<string, number>>
    ) => {
      state.parentWidths = action.payload;
    },
    setAttributeDetails: (
      state,
      action: PayloadAction<{ key: string; value: any }>
    ) => {
      const { key, value } = action.payload;
      state.attributeDetails = {
        ...state.attributeDetails,
        [key]: value,
      };
    },
    clearAttributeDetails: (
      state,
    ) => {
      state.attributeDetails = {};
    },
    setAttributeMandatoryField: (
      state,
      action: PayloadAction<Record<string, boolean>>
    ) => {
      state.attributeMandatoryField = action.payload;
    },
    setLicenceTypeIds: (
      state,
      action: PayloadAction<Record<string, number>>
    ) => {
      state.licenseTypeIds = action.payload;
    },
    preventParentData: (
      state,
    ) => {
      state.parantAttributeMandatoryField = { ...state.attributeMandatoryField };
      state.parentLicenseTypeIds = { ...state.licenseTypeIds };
    },
    reUpdateParantData: (
      state
    ) => {
      state.attributeMandatoryField = { ...state.parantAttributeMandatoryField };
      state.licenseTypeIds = { ...state.parentLicenseTypeIds };
    },
    setRemoveDraftMappingModel: (
      state,
      action: PayloadAction<any>
    ) => {
      state.removeDraftMappingModel = action.payload;
    },
  },
});

export const {
  setParrenTableWidth,
  setAttributeDetails,
  clearAttributeDetails,
  setAttributeMandatoryField,
  preventParentData,
  setLicenceTypeIds,
  reUpdateParantData,
  setRemoveDraftMappingModel
} = commonSlice.actions;

export default commonSlice.reducer;
