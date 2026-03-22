import { combineReducers } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";
import curdTodoSlice from "@app/app/todo/curdTodoSlice";
import authSlice from "@app/lib/services/reducers/auth/authSlice";
import customerSlice from "@app/lib/services/reducers/customer/customerSlice";
import dashboardSlice from "@app/lib/services/reducers/dashboard/dashboardSlice";
import claimSlice from "@app/lib/services/reducers/claims/claimSlice";
import commonSlice from "../services/reducers/common/commonSlice";
import { persistReducer } from "redux-persist";
import encryptedStorage from "./encryptedStorage";

const authPersistConfig = {
  key: "auth",
  storage: encryptedStorage,
  blacklist: ["accessToken", "refreshToken"],
};

//register reducers here
const appReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  todo: curdTodoSlice,
  auth: persistReducer(authPersistConfig, authSlice),
  customer: customerSlice,
  dashboard: dashboardSlice,
  claims: claimSlice,
  common: commonSlice,
});

export default appReducer;
