import { USERROLES } from "@app/lib/ENUM";

import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import z from "zod";
import { RootState } from "../../../../lib/rtk/store";

// Define Zod schemas for TypeScript type inference only
const usernameSchema = z.string();
const userRoleSchema = z.enum(Object.values(USERROLES) as [string]);

const AuthStateSchema = z.object({
  isAuthenticated: z.boolean(),
  isVerifyFlow: z.boolean(),
  user: z.any().nullable(),
  email: z.any().nullable(),
  userId: z.any().nullable(),
  accessToken: z.string().nullable(),
  refreshToken: z.string().nullable(),
  permissions: z.array(z.string()).default([]),
  username: z.string().nullable(),
  userRole: z.enum(Object.values(USERROLES) as [string]).nullable(),
  customerId: z.any().nullable(),
  distributorId: z.any().nullable(),
  authChannel: z.string().nullable(),
  otp: z.number().nullable(),
  uploadCustomerDocs: z.boolean().nullable(),
  roleId: z.number().nullable(),
  subroleId: z.number().nullable(),
  subrolename: z.string().nullable(),
  stationCode: z.any().nullable(),
  stationCodes: z.any().nullable(),
  doctorSupplyId: z.any().nullable(),
  mobile: z.string().nullable(),
  lastLoginDate: z.string().nullable(),
  name: z.string().nullable(),
  divisions: z.any().nullable(),
  city: z.string().nullable(),
  hqName: z.string().nullable(),
  state: z.string().nullable(),
  cityName: z.any().nullable(),
  stateName: z.any().nullable(),
  cfaNames: z.any().nullable(),
  address: z.any().nullable(),
  reportToName: z.any().nullable(),
  reportToCode: z.any().nullable(),
  divisionNames: z.any().nullable(),
  profilestationCodes: z.any().nullable(),
  divisionIds: z.any().nullable(),
  sideBarWidth: z.any().nullable(),
  currentId: z.number().nullable(),
  fullResponse: z.any().nullable(),
  stgCustomerId: z.any().nullable(),
  clinicName: z.string().nullable(),
});

type AuthState = z.infer<typeof AuthStateSchema>;

const initialState: AuthState = {
  isAuthenticated: false,
  isVerifyFlow: false,
  user: null,
  userId: null,
  accessToken: null,
  refreshToken: null,
  permissions: [],
  username: null,
  userRole: null,
  authChannel: null,
  otp: null,
  uploadCustomerDocs: false,
  roleId: null,
  subroleId: null,
  subrolename: null,
  doctorSupplyId: null,
  mobile: null,
  name: null,
  divisions: [],
  city: null,
  hqName: null,
  state: null,
  cityName: null,
  stateName: null,
  cfaNames: null,
  address: null,
  reportToName: null,
  reportToCode: null,
  divisionNames: null,
  profilestationCodes: null,
  divisionIds: null,
  sideBarWidth: null,
  currentId: null,
  fullResponse: null,
  email: null,
  lastLoginDate: null,
  stgCustomerId: null,
  clinicName: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    onLogin(
      state,
      action: PayloadAction<{
        user: any;
        email?: any;
        userId: any;
        accessToken: string;
        refreshToken: string;
        username?: string;
        permissions?: any;
        userRole?: z.infer<typeof userRoleSchema>;
        roleId?: number;
        subroleId?: number;
        subrolename?: string;
        authChannel?: string;
        otp?: number;
        uploadCustomerDocs?: boolean;
        stgCustomerId?: any;
        isVerifyFlow?: boolean;
        stationCode?: any;
        stationCodes?: any;
        mobile?: string;
        name?: string;
        divisions?: any;
        city?: string;
        cityName?: any;
        cfaNames?: any;
        address?: any;
        reportToName?: any;
        reportToCode?: any;
        divisionNames?: any;
        profilestationCodes?: any;
        divisionIds?: any;
        state?: any;
        stateName?: any;
        isAuthenticated?: boolean;
        currentId?: number;
        lastLoginDate?: string;
        clinicName?: string;
      }>
    ) {
      state.isAuthenticated = action.payload.isAuthenticated ?? true;
      state.isVerifyFlow = action.payload.isVerifyFlow || false;
      state.user = action.payload.user;
      state.email = action.payload.email;
      state.userId = action.payload.userId;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.uploadCustomerDocs = action.payload.uploadCustomerDocs || false;
      state.stationCode = action.payload.stationCode || null;
      state.stationCodes = action.payload.stationCodes || "";

      if (action.payload.username) {
        state.username = action.payload.username;
        state.authChannel = action.payload.authChannel || "email";
        state.otp = action.payload.otp || null;
      }
      if (action.payload.permissions) {
        state.permissions = action.payload.permissions;
      }
      if (action.payload.userRole) {
        state.userRole = action.payload.userRole;
      }
      if (action.payload.roleId) {
        state.roleId = action.payload.roleId;
      }
      if (action.payload.subroleId) {
        state.subroleId = action.payload.subroleId;
      }
      if (action.payload.subrolename) {
        state.subrolename = action.payload.subrolename;
      }
      if (action.payload.stationCode) {
        state.stationCode = action.payload.stationCode;
      }
      if (action.payload.mobile) {
        state.mobile = action.payload.mobile;
      }
      if (action.payload.name) {
        state.name = action.payload.name;
      }
      if (action.payload.divisions) {
        state.divisions = action.payload.divisions;
      }
      if (action.payload.city) {
        state.city = action.payload.city;
      }
      if (action.payload.state) {
        state.state = action.payload.state;
      }
      if (action.payload.cityName) {
        state.cityName = action.payload.cityName;
      }
      if (action.payload.stateName) {
        state.stateName = action.payload.stateName;
      }
      if (action.payload.cfaNames) {
        state.cfaNames = action.payload.cfaNames;
      }
      if (action.payload.address) {
        state.address = action.payload.address;
      }
      if (action.payload.reportToName) {
        state.reportToName = action.payload.reportToName;
      }
      if (action.payload.reportToCode) {
        state.reportToCode = action.payload.reportToCode;
      }
      if (action.payload.divisionNames) {
        state.divisionNames = action.payload.divisionNames;
      }
      if (action.payload.profilestationCodes) {
        state.profilestationCodes = action.payload.profilestationCodes;
      }
      if (action.payload.divisionIds) {
        state.divisionIds = action.payload.divisionIds;
      }
      if (action.payload.currentId) {
        state.currentId = action.payload.currentId;
      }
      if (action.payload.lastLoginDate) {
        state.lastLoginDate = action.payload.lastLoginDate;
      }
      if (action.payload.stgCustomerId) {
        state.stgCustomerId = action.payload.stgCustomerId;
      }
      if (action.payload.clinicName) {
        state.clinicName = action.payload.clinicName;
      }
    },
    onLogout() {
      return initialState;
    },
    updateAccessToken(
      state,
      action: PayloadAction<{
        user: any;
        accessToken: string;
        refreshToken: string;
      }>
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    setCredentials(
      state,
      action: PayloadAction<{
        username: z.infer<typeof usernameSchema>;
        userRole: z.infer<typeof userRoleSchema>;
      }>
    ) {
      state.username = action.payload.username;
      state.userRole = action.payload.userRole;
    },
    setDoctorSupplyId(state, action: PayloadAction<any>) {
      state.doctorSupplyId = action.payload;
    },
    setSideBarWidth(state, action: PayloadAction<any>) {
      state.sideBarWidth = action.payload;
    },
    setPermissions(state, action: PayloadAction<string[]>) {
      state.permissions = action.payload;
    },
    updateUser(state, action: PayloadAction<any>) {
      state.user = {
        ...state.user,
        ...action.payload,
      };
    },
    updateAuthFields(state, action: PayloadAction<Partial<AuthState>>) {
      Object.assign(state, action.payload);
    },
    verifyOtpResponse(state, action: any) {
      state.fullResponse = action.payload;
    },
    updateUploadDocs(state, action: PayloadAction<boolean>) {
      state.uploadCustomerDocs = action.payload;
    },
  },
});

export const {
  onLogin,
  onLogout,
  updateAccessToken,
  setCredentials,
  setDoctorSupplyId,
  setSideBarWidth,
  setPermissions,
  updateUser,
  updateAuthFields,
  verifyOtpResponse,
  updateUploadDocs,
} = authSlice.actions;
export default authSlice.reducer;

export const getAuthState = (rootState: RootState & { auth: AuthState }): AuthState =>
  rootState.auth;

export const getUserRole = createSelector(getAuthState, (state) => {
  return state?.userRole || null;
});
export const getSubRole = createSelector(getAuthState, (state) => {
  return state?.subrolename || null;
});

export const getUserPermissons = createSelector(getAuthState, (state) => {
  return state?.permissions || null;
});

export const getStationCodes = createSelector(getAuthState, (state) => {
  return state?.stationCodes || "";
});

export const getProfileStationCode = createSelector(getAuthState, (state) => {
  return state?.stationCode || null;
});

export const getFullResponse = createSelector(getAuthState, (state) => {
  return state?.fullResponse || null;
});
