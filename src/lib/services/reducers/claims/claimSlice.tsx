import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import z from "zod";
import { RootState } from "../../../../lib/rtk/store";


const claimsStateSchema = z.object({
  claimsDetailsEditData: z.any(),
  editedInvoiceRows: z.any(),
  cdExpandedId: z.any(),
  claimDetailsValues: z.object({
    claimedAmount: z.number().optional(),
    ordersAmount: z.number().optional(),
    totalOrderValue: z.number().optional(),
  }),
  ocrTimer: z.string().optional().nullable(),
  disableEdit: z.boolean(),
  addMoreOrdersData: z.array(z.any()).optional().nullable()
});

type claimsState = z.infer<typeof claimsStateSchema>;

const initialState: claimsState = {
  claimsDetailsEditData: {},
  cdExpandedId: 0,
  claimDetailsValues: {
    claimedAmount: 0,
    ordersAmount: 0,
    totalOrderValue: 0,
  },
  ocrTimer: null,
  editedInvoiceRows: {},
  disableEdit: true,
  addMoreOrdersData: []
};

const claimSlice = createSlice({
  name: "claims",
  initialState,
  reducers: {
    updateClaimsDetailsEditData(
      state,
      action: PayloadAction<Record<string, any>>
    ) {
      state.claimsDetailsEditData = {
        ...state.claimsDetailsEditData,
        ...action.payload,
      };
    },
    updateCdExpandedId(
      state,
      action: PayloadAction<any>
    ) {
      state.cdExpandedId = action.payload;
    },
    updateClaimDetailsValues(
      state,
      action: PayloadAction<any>
    ) {
      state.claimDetailsValues = action.payload;
    },
    setOcrTimer(state,
      action: PayloadAction<any>) {
      state.ocrTimer = action.payload;
    },
    resetClaimsEditData(state) {
      state.claimsDetailsEditData = {};
    },
    setEditedInvoiceRows: (
      state,
      action: PayloadAction<Record<number, any>>
    ) => {
      state.editedInvoiceRows = action.payload;
    },
    setDisableEdit: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.disableEdit = action.payload;
    },
    setAddMoreOrdersData: (
      state,
      action: PayloadAction<any[]>
    ) => {
      state.addMoreOrdersData = action.payload;
    }
  },
});


export default claimSlice.reducer;

export const {
  updateClaimsDetailsEditData, setEditedInvoiceRows, resetClaimsEditData, updateCdExpandedId, updateClaimDetailsValues, setOcrTimer,
  setDisableEdit, setAddMoreOrdersData
} = claimSlice.actions;

export const getClaimsState = (
  rootState: RootState & { claims: claimsState }
): claimsState => rootState.claims;


export const getClaimsDetailsEditData = createSelector(
  getClaimsState,
  (state) => {
    return state?.claimsDetailsEditData || {}
  }
);

export const getCdExpandedId = createSelector(
  getClaimsState,
  (state) => {
    return state?.cdExpandedId || 0;
  }
);

export const getClaimDetailsValues = createSelector(
  getClaimsState,
  (state) => {
    return state?.claimDetailsValues;
  }
);

export const getOcrTimer = createSelector(
  getClaimsState,
  (state) => {
    return state?.ocrTimer;
  }
);

export const getEditedInvoiceRows = createSelector(
  getClaimsState,
  (state) => {
    return state?.editedInvoiceRows || {}
  }
);

export const getDisableEdit = createSelector(
  getClaimsState,
  (state) => {
    return state?.disableEdit
  }
);
export const getShowUpdateBtn = createSelector(
  getClaimsState,
  (state) => {
    return state?.disableEdit == false
  }
);
export const getAddMoreOrdersData = createSelector(
  getClaimsState,
  (state) => {
    return state?.addMoreOrdersData || []
  }
);