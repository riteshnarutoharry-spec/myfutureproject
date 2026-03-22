import { BackendServiceURL } from "@app/lib/ENUM";
import { baseApi } from "@app/lib/rtk/baseApi";
import { updateCustomerTypes } from "../../reducers";
import {
  ConfigCreateResponse,
  ConfigFormResponse,
  ConfigSettingListResponse,
} from "./apiTypes";

const PREFIX = BackendServiceURL.USER_MANAGEMENT;

const url: any = (endpoint: string) => {
  return PREFIX + endpoint;
};

export const configSettingsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    configList: build.mutation<ConfigSettingListResponse, void>({
      query() {
        return {
          url: url(`/config-settings/list`),
          method: "GET",
        };
      },
    }),
    configByModule: build.mutation<ConfigFormResponse, { module: string }>({
      query(query) {
        return {
          url: url(`/config-settings/fields/by-module/${query?.module}`),
          method: "GET",
        };
      },
    }),
    configCreate: build.mutation<ConfigCreateResponse, { module: string, config: any }>({
      query(body) {
        return {
          url: url(`/config-settings/create`),
          method: "POST",
          body: body,
        };
      },
    }),
  }),
});

export const { useConfigListMutation, useConfigByModuleMutation, useConfigCreateMutation } = configSettingsApi;
