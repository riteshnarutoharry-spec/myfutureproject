import { baseApi } from "@app/lib/rtk/baseApi";
import {
  CustomersListRequest,
  CreateCustomerApiRequest,
  CreateCustomerApiResponse,
  CustomerApiResponse,
  CustomerListResponse,
  LicenceResponse,
  LicenceRequest,
  UploadDocResponse,
  UploadDocRequest,
  CustomerGroupApiResponse,
  DownloadDocResponse,
  DownloadDocRequest,
  downloadDocRequestSchema,
  GetCustomerDetailsResponse,
  GetCustomerDetailsRequest,
  CustomerStatusSchema,
  CitiesResponse,
  CitiesRequest,
  StatesResponse,
  StatesRequest,
  DivisionResponse,
  DivisionRequest,
  DistributorResponse,
  DistributorRequest,
  DistributorByIdResponse,
  DistributorByIdRequest,
  GenerateOtpResponce,
  GenerateOtpRequest,
  ValidateOtpResponse,
  ValidateOtpRequest,
  DistributorByDivisionRequest,
  CustomerBlockUnblockRequest,
  CustomerBlockUnblockResponse,
  UpsertMarginRequest,
  RegisterCustomerResponse,
  RegisterCustomerRequest,
  DownloadS3FileRequest,
  DownloadS3FileResponse,
  GetPreferedDistributorsResponse,
  GetPreferedDistributorsRequest,
  LinkDistributorDivisionRequest,
  LinkDistributorDivisionResponse,
  UpdateDefaultDistributorMarginResponse,
  UpdateDefaultDistributorMarginRequest,
  DistributorSwitchRequest,
  DistributorSwitchResponse,
  CustomerStagedListResponse,
  CustomerStagedListRequest,
  DivisionListResponse,
  OpenedDivisionListResponse,
  OpenDivisionsListRequest,
  openDivisionsListRequestSchema,
  LinkCustomerDivisionsResponse,
  LinkCustomerDivisionsRequest,
  companyUserResponse,
  companyUserRequest,
  deleteCompanyUserResponse,
  deleteCompanyUserRequest,
  blockUnblockEmployeeResponse,
  blockUnblockEmployeeRequest,
  teamsResponse,
  cfaRequest,
  cfaResponse,
  teamsRequest,
  configRoleRequest,
  configRoleResponse,
  upsertMarginResponse,
  distributorByDivisionResponse,
  sendInviteResponse,
  sendInviteRequest,
  GetCustomerCountByStatusResponse,
  verifyPanGstNumberResponse,
  verifyPanGstNumberRequest,
  GetDistributorDivisionResponse,
  GetDistributorDivisionRequest,
  distributorListRequest,
  distributorListRequestSchema,
  getOcrFileDataFromFilePathRequest,
  getOcrFileDataFromFilePathResponse,
  modulesRequest,
  rootWFResponse,
  CityAndStateOnPincodeResponse,
  AreaOnPincodeResponse,
  PincodeStateAndCityRequest,
  createCityRequest,
  createCityResponse,
  fieldRequestSchema,
  divisionBlockUnblockRequest,
  divisionBlockUnblockResponse,
  DistributorBlockUnblockRequest,
  AttributeMasterResponse,
  AttributeMasterRequest,
  GetRolesAndModulesApiResponse,
  GetPermissionsByModuleResponse,
  GetPermissionsByModuleRequest,
  MappingCustomerRequest,
  MappingCustomerResponse,
  UpdatePermissionRequest,
  ResetPermissionsRequest,
  DistributorUploadRequest,
  DistributorUploadResponse,
  ValidateCustomerFormResponse,
  ExistingCustomerDraftResponse,
  ValidateStateStationCodeResponse,
  ValidateStateStationCodeRequest,
  DistributorFilterResponse,
} from "./apiTypes";
import { BackendServiceURL } from "@app/lib/ENUM";
import { updateCustomerTypes } from "../../reducers";

const PREFIX = BackendServiceURL.USER_MANAGEMENT;

const url: any = (endpoint: string) => {
  return PREFIX + endpoint;
};

export const customerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    customerTypes: build.query<CustomerApiResponse, void>({
      query() {
        return {
          url: url(`/customer/customer-type`),
          method: "GET",
        };
      },
      async onQueryStarted(request, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateCustomerTypes(data?.data?.customerType ?? []));
        } catch (err) { }
      },
    }),
    licenseTypes: build.query<LicenceResponse, LicenceRequest>({
      query: ({ typeId, categoryId, subCategoryId }) => {
        const params: Record<string, string | number> = { typeId };
        if (categoryId && categoryId !== 0) {
          params.categoryId = categoryId;
        }
        if (subCategoryId && subCategoryId !== 0) {
          params.subCategoryId = subCategoryId;
        }
        return {
          url: url(`/customer/licence-type`),
          method: "GET",
          params,
        };
      },
    }),
    customerListing: build.mutation<CustomerListResponse, CustomersListRequest>({
      query(body) {
        return {
          url: url(`/customer/customers-list`),
          method: "POST",
          body,
        };
      },
    }),
    mappingCustomerListing: build.mutation<CustomerListResponse, CustomersListRequest>({
      query(body) {
        return {
          url: url(`/customer/mapping-customer-list`),
          method: "POST",
          body,
        };
      },
    }),
    createCustomer: build.mutation<CreateCustomerApiResponse, CreateCustomerApiRequest>({
      query(body) {
        return {
          url: url(`/customer/create`),
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["CustomerList"],
    }),
    uploadDoc: build.mutation<UploadDocResponse, UploadDocRequest>({
      query: ({ isStaging, isOcrRequired, ...body }) => {
        const formData = new FormData();
        if (body.files) {
          formData.append("files", body.files);
        }
        body.docTypes.forEach((dt) => {
          formData.append("docTypes", dt.toString());
        });
        if (body.typeId) {
          formData.append("typeId", body.typeId.toString());
        }
        if (body.categoryId) {
          formData.append("categoryId", body.categoryId.toString());
        }
        if (body.subCategoryId) {
          formData.append("subCategoryId", body.subCategoryId.toString());
        }
        if (body.customerId) {
          formData.append("customerId", body.customerId.toString());
        }
        if (body.selectedType) {
          formData.append("selectedType", body.selectedType.toString());
        }
        if (body.customerTypeId) {
          formData.append("customerTypeId", body.customerTypeId.toString());
        }
        const queryParam =
          isStaging !== undefined ? `?isStaging=${isStaging}&isOcrRequired=${isOcrRequired}` : "";
        return {
          url: url(`/customer/upload-docs${queryParam}`),
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["UploadDoc"],
    }),

    customerGroup: build.query<CustomerGroupApiResponse, void>({
      query() {
        return {
          url: url(`/customer/group`),
          method: "GET",
        };
      },
    }),
    downloadDoc: build.query<DownloadDocResponse, DownloadDocRequest>({
      query: (params) => {
        const parsedParams = downloadDocRequestSchema.parse(params);
        return {
          url: url(`/customer/download-doc`),
          method: "GET",
          params: parsedParams,
        };
      },
    }),
    getCustomerDetails: build.query<GetCustomerDetailsResponse, GetCustomerDetailsRequest>({
      query: (params) => ({
        url: url(`/customer/customer-by-id/${params.id}`),
        method: "GET",
        params: { isStaging: params.isStaging, checkWorkflow: params.isCheckWorkflow },
        keepUnusedDataFor: 0,
      }),
    }),
    getCustomerStatus: build.query<CustomerStatusSchema, void>({
      query: () => ({
        url: url(`/customer/filter/customer-status`),
        method: "GET",
      }),
    }),
    getOnboardingCustomerStatus: build.query<CustomerStatusSchema, void>({
      query: () => ({
        url: url(`/customer/customer-status`),
        method: "GET",
      }),
    }),
    registerCustomer: build.mutation<RegisterCustomerResponse, RegisterCustomerRequest>({
      query(body) {
        return {
          url: url(`/registration/customer`),
          method: "POST",
          body,
        };
      },
    }),
    downloadFileWithS3LinkApi: build.mutation<DownloadS3FileResponse, DownloadS3FileRequest>({
      query(body) {
        return {
          url: url(`/customer/download-doc?s3Path=${encodeURIComponent(body.s3FileLink ?? "")}`),
          method: "GET",
        };
      },
    }),
    cityTypes: build.query<CitiesResponse, CitiesRequest>({
      query(body) {
        return {
          url: url(`/cities`),
          method: "GET",
          params: body,
        };
      },
    }),
    createNewCity: build.mutation<createCityResponse, createCityRequest>({
      query(body) {
        return {
          url: url(`/cities/create`),
          method: "POST",
          body,
        };
      },
    }),
    getCityStateOnPincode: build.query<CityAndStateOnPincodeResponse, PincodeStateAndCityRequest>({
      query(body) {
        return {
          url: url(`/customer/city-by-pin`),
          method: "GET",
          params: body,
        };
      },
    }),
    divisionTypes: build.query<DivisionResponse, DivisionRequest>({
      query(params) {
        return {
          url: url(`/divisions/list`),
          method: "GET",
          params: params,
        };
      },
    }),
    stateTypes: build.query<StatesResponse, StatesRequest>({
      query(body) {
        return {
          url: url(`/states`),
          method: "GET",
          params: body,
        };
      },
    }),
    distributorList: build.query<DistributorResponse, DistributorRequest>({
      query(params) {
        const bodyParams = new URLSearchParams();
        bodyParams.set("page", String(params.page));
        bodyParams.set("limit", String(params.limit));
        if (params.search) {
          bodyParams.set("search", String(params.search));
        }
        if (params.stateIds) {
          params.stateIds.forEach((id) => bodyParams.append("stateIds", String(id)));
        }
        if (params.cityIds) {
          params.cityIds.forEach((id) => bodyParams.append("cityIds", String(id)));
        }
        if (params.type) {
          bodyParams.append("type", params.type);
        }
        if (params?.types?.length) {
          params.types.forEach((code) => bodyParams.append("types", String(code)));
        }
        if (params.stationCode) {
          bodyParams.set("stationCode", String(params.stationCode));
        }
        if (params.userId) {
          bodyParams.set("userId", String(params.userId));
        }
        params.distributorIds?.forEach((id) => bodyParams.append("distributorIds", String(id)));
        params?.divisionIds?.forEach((id) => bodyParams.append("divisionIds", String(id)));
        return {
          url: url(`/distributor/list`),
          method: "GET",
          params: bodyParams,
        };
      },
    }),
    distributorListById: build.query<DistributorByIdResponse, DistributorByIdRequest>({
      query(params) {
        const bodyParams = new URLSearchParams();
        bodyParams.set("distributorId", String(params.distributorIds));
        return {
          url: url(`/distributor/distributor-docs-by-id`),
          method: "GET",
          params: bodyParams,
        };
      },
    }),
    distributoruploaddocument: build.mutation<DistributorUploadResponse, DistributorUploadRequest>({
      query(args) {
        return {
          url: url(`/distributor/list`),
          method: "POST",
          body: args,
        };
      },
    }),
    distributorListByDivision: build.query<
      distributorByDivisionResponse,
      DistributorByDivisionRequest
    >({
      query(params) {
        return {
          url: url(`/distributor/by-division`),
          method: "GET",
          params: params,
        };
      },
    }),
    generateOtp: build.mutation<GenerateOtpResponce, GenerateOtpRequest>({
      query(args) {
        return {
          url: url(`/verification/generate-otp`),
          method: "POST",
          body: args,
        };
      },
    }),
    validateOtp: build.mutation<ValidateOtpResponse, ValidateOtpRequest>({
      query({ otp, ...body }) {
        return {
          url: url(`/verification/validate-otp/${otp}`),
          method: "POST",
          body,
        };
      },
    }),
    customerBlockUnblock: build.mutation<CustomerBlockUnblockResponse, CustomerBlockUnblockRequest>(
      {
        query(body) {
          return {
            url: url(`/customer/block-unblock`),
            method: "PATCH",
            body,
          };
        },
      }
    ),
    upsertMargin: build.mutation<upsertMarginResponse, UpsertMarginRequest>({
      query(args) {
        return {
          url: url(`/divisions/upsert-margin`),
          method: "POST",
          body: args,
        };
      },
    }),
    getPreferedDistributors: build.query<
      GetPreferedDistributorsResponse,
      GetPreferedDistributorsRequest
    >({
      query: ({ id }) => ({
        url: url(`/customer/linked-distributor-division/${id}`),
        method: "GET",
      }),
    }),
    linkDistributorDivision: build.mutation<
      LinkDistributorDivisionResponse,
      LinkDistributorDivisionRequest
    >({
      query({ userId, ...rest }) {
        return {
          url: url(`/customer/link-distributor-division/${userId}`),
          method: "PUT",
          body: rest,
        };
      },
    }),
    updateDefaultDistributorMargin: build.mutation<
      UpdateDefaultDistributorMarginResponse,
      UpdateDefaultDistributorMarginRequest
    >({
      query(body) {
        return {
          url: url(`/distributor/default-margin`),
          method: "POST",
          body: body,
        };
      },
    }),
    switchDistributors: build.mutation<DistributorSwitchResponse, DistributorSwitchRequest>({
      query(body) {
        return {
          url: url(`/customer/replace-distributor-old-to-new`),
          method: "POST",
          body,
        };
      },
    }),
    companyUserList: build.query<companyUserResponse, companyUserRequest>({
      query(params) {
        return {
          url: url(`/company-user/list`),
          method: "GET",
          params: params,
        };
      },
    }),
    fieldList: build.mutation<companyUserResponse, fieldRequestSchema>({
      query(body) {
        return {
          url: url(`/company-user/field-list`),
          method: "POST",
          body,
        };
      },
    }),
    customerListStaging: build.mutation<CustomerStagedListResponse, CustomerStagedListRequest>({
      query(body) {
        return {
          url: url(`/customer/customers-list/staging`),
          method: "POST",
          body,
        };
      },
    }),
    divisionsList: build.query<DivisionListResponse, { limit?: number; search?: string }>({
      query(params) {
        return {
          url: url(`/divisions/list`),
          method: "GET",
          params: params,
        };
      },
    }),
    openDivisionsList: build.query<OpenedDivisionListResponse, OpenDivisionsListRequest>({
      query: (params) => {
        const parsedParams = openDivisionsListRequestSchema.parse(params);
        return {
          url: url(`/customer/divisions`),
          method: "GET",
          params: parsedParams,
        };
      },
    }),
    linkCustomerDivisions: build.mutation<
      LinkCustomerDivisionsResponse,
      LinkCustomerDivisionsRequest
    >({
      query({ customerId, ...body }) {
        return {
          url: url(`/customer/link-divisions/${customerId}`),
          method: "PUT",
          body,
        };
      },
    }),
    getDistributorDivision: build.query<
      GetDistributorDivisionResponse,
      GetDistributorDivisionRequest
    >({
      query: ({ id }) => ({
        url: url(`/customer/linked-distributor-division/${id}`),
        method: "GET",
      }),
    }),
    getAllDistributorList: build.query<any, distributorListRequest>({
      query: (params) => {
        const parsedParams = distributorListRequestSchema.parse(params);
        return {
          url: url(`/distributor/list`),
          method: "GET",
          params: parsedParams,
        };
      },
    }),
    distributorListDefaultMargin: build.query<DistributorResponse, DistributorRequest>({
      query(params) {
        const bodyParams = new URLSearchParams();
        bodyParams.set("page", String(params.page));
        bodyParams.set("limit", String(params.limit));
        if (params.search) {
          bodyParams.set("search", String(params.search));
        }
        params.distributorIds?.forEach((id) => bodyParams.append("distributorIds", String(id)));
        return {
          url: url(`/distributor/default-margin`),
          method: "GET",
          params: bodyParams,
        };
      },
    }),
    deleteCompanyUser: build.mutation<deleteCompanyUserResponse, deleteCompanyUserRequest>({
      query: ({ companyUserId }) => ({
        url: url(`/company-user/${companyUserId}`),
        method: "DELETE",
      }),
    }),
    blockUnblockEmployee: build.mutation<blockUnblockEmployeeResponse, blockUnblockEmployeeRequest>(
      {
        query(body) {
          return {
            url: url(`/company-user/block-unblock`),
            method: "PATCH",
            body: body,
          };
        },
      }
    ),
    teamsList: build.mutation<teamsResponse, teamsRequest>({
      query(params) {
        return {
          url: url(`/company-user/teams`),
          method: "GET",
          params,
        };
      },
    }),
    cfaList: build.query<cfaResponse, cfaRequest>({
      query() {
        return {
          url: url(`/cfa-master`),
          method: "GET",
        };
      },
    }),
    updateConfigRole: build.mutation<configRoleResponse, configRoleRequest>({
      query: ({ companyUserId, stateIds = [], divisionIds = [], ...rest }) => ({
        url: url(`/company-user/config-role/${companyUserId}`),
        method: "PATCH",
        body: {
          ...rest,
          stateIds,
          divisionIds,
        },
      }),
    }),
    sendInvite: build.mutation<sendInviteResponse, sendInviteRequest>({
      query: (body) => {
        return {
          url: url(`/invite/send`),
          method: "POST",
          body: body,
        };
      },
    }),
    getCustomerCountByStatus: build.query<GetCustomerCountByStatusResponse, void>({
      query() {
        return {
          url: url(`/customer/customers-list-count`),
          method: "GET",
        };
      },
      keepUnusedDataFor: 0,
    }),
    getApprover: build.query<any, any>({
      query({ instanceId }) {
        return {
          url: `approval/workflow-instances/${instanceId}/approver-progression`,
          method: "GET",
        };
      },
    }),

    getApproverAllTypes: build.mutation<rootWFResponse, modulesRequest>({
      query: (body) => {
        return {
          url: `approval/workflow-instances/batch/approver-progression`,
          method: "POST",
          body: body,
        };
      },
    }),
    verifyPANGSTNumber: build.mutation<verifyPanGstNumberResponse, verifyPanGstNumberRequest>({
      query: (body) => {
        return {
          url: url(`/document-validator/verify`),
          method: "POST",
          body: body,
        };
      },
    }),
    getOCRDataFromFilePath: build.mutation<
      getOcrFileDataFromFilePathRequest,
      getOcrFileDataFromFilePathResponse
    >({
      query(body) {
        return {
          url: url(`/ocr/extract`),
          method: "POST",
          body,
        };
      },
    }),
    getAllDocumentList: build.query<any, { id: string | number; isStaging?: boolean }>({
      query: ({ id, isStaging = false }) => ({
        url: url(`/customer/document-list/${id}?isStaging=${isStaging}`),
        method: "GET",
      }),
    }),
    updateDivisionMappingRequest: build.mutation<
      any,
      { customerId: string | number; isStaging?: boolean }
    >({
      query: ({ customerId, isStaging }) => ({
        url: url(`/customer/division-mapping-request/${customerId}?isStaging=${isStaging}`),
        method: "PUT",
      }),
    }),
    createCustomerDraft: build.mutation<any, CreateCustomerApiRequest>({
      query(body) {
        return {
          url: url(`/customer/draft`),
          method: "POST",
          body,
        };
      },
    }),
    divisionBlockUnblock: build.mutation<divisionBlockUnblockResponse, divisionBlockUnblockRequest>(
      {
        query(body) {
          return {
            url: url(`/customer/division/block-unblock`),
            method: "PATCH",
            body,
          };
        },
      }
    ),
    getAreasOnPincode: build.query<AreaOnPincodeResponse, PincodeStateAndCityRequest>({
      query(body) {
        return {
          url: url(`/customer/area-by-pin`),
          method: "GET",
          params: body,
        };
      },
    }),
    stgCustomerById: build.mutation<CustomerListResponse, { ids: any[] }>({
      query(body) {
        return {
          url: url(`/customer/stg-customer-by-id`),
          method: "POST",
          body,
        };
      },
    }),
    distributorBlockUnblock: build.mutation<
      CustomerBlockUnblockResponse,
      DistributorBlockUnblockRequest
    >({
      query(body) {
        return {
          url: url(`/customer/distributor/block-unblock`),
          method: "PATCH",
          body,
        };
      },
    }),
    validateLicense: build.mutation<
      UploadDocResponse,
      { customerId?: number; licenseNumber: string; selectedType?: string }
    >({
      query(body) {
        return {
          url: url(`/customer/validate-license`),
          method: "POST",
          body,
        };
      },
    }),
    attributeMaster: build.mutation<AttributeMasterResponse, AttributeMasterRequest>({
      query(body) {
        return {
          url: url(`/attribute-master/forms/${body.formId}/attributes`),
          method: "GET",
          params: body.params || {},
        };
      },
    }),
    getRolesAndModules: build.mutation<GetRolesAndModulesApiResponse, void>({
      query() {
        return {
          url: url(`/permissions/getRolesAndModules`),
          method: "GET",
        };
      },
    }),
    getPermissionsByModule: build.mutation<
      GetPermissionsByModuleResponse,
      GetPermissionsByModuleRequest
    >({
      query(body) {
        return {
          url: url(`/permissions/getPermissionsByModule`),
          method: "GET",
          params: body.params || {},
        };
      },
    }),
    getUserDetails: build.query<any, any>({
      query() {
        return {
          url: url(`/users/details`),
          method: "GET",
        };
      },
    }),
    mappingCustomerDetails: build.query<MappingCustomerResponse, MappingCustomerRequest>({
      query(body) {
        return {
          url: url(`/customer/mapping-customer`),
          method: "POST",
          body: body,
        };
      },
    }),
    createMappingCustomer: build.mutation<MappingCustomerResponse, { id?: number; data: any }>({
      query(body) {
        let endPoint = `/customer/mapping-customer/create`;
        if (body?.id) {
          endPoint = `/customer/mapping-customer/create?id=${body?.id}`;
        }
        return {
          url: url(endPoint),
          method: "POST",
          body: body?.data,
        };
      },
    }),
    removeMappingCustomer: build.mutation<any, { ids: number[] }>({
      query(body) {
        return {
          url: url(`/customer/mapping-customer/remove`),
          method: "POST",
          body: body,
        };
      },
    }),
    updatePermissions: build.mutation<any, UpdatePermissionRequest>({
      query(body) {
        return {
          url: url(`/permissions/updatePermissions`),
          method: "POST",
          body: body,
        };
      },
    }),
    resetPermissions: build.mutation<any, ResetPermissionsRequest>({
      query(body) {
        return {
          url: url(`/permissions/resetPermissions`),
          method: "POST",
          body: body,
        };
      },
    }),
    validateCustomerForm: build.mutation<ValidateCustomerFormResponse, any>({
      query(body) {
        return {
          url: url(`/customer/validate/form`),
          method: "POST",
          body: body,
        };
      },
    }),
    existingCustomerDraft: build.mutation<ExistingCustomerDraftResponse, any>({
      query(body) {
        return {
          url: url(`/customer/existing-customer/draft`),
          method: "POST",
          body: body,
        };
      },
    }),
    getExistingCustomerDraft: build.mutation<ExistingCustomerDraftResponse, { customerId: string }>(
      {
        query(body) {
          return {
            url: url(`/customer/get-existing-customer`),
            method: "GET",
            params: body,
          };
        },
      }
    ),
    getLinkedChildCustomerDetails: build.mutation<
      ExistingCustomerDraftResponse,
      { instanceId: string }
    >({
      query(body) {
        return {
          url: url(`/customer/linked-child-by-parent-id?customerId=${body.instanceId}`),
          method: "GET",
        };
      },
    }),
    validateStateStationCode: build.mutation<
      ValidateStateStationCodeResponse,
      ValidateStateStationCodeRequest
    >({
      query(body) {
        return {
          url: url(`/customer/validate-state-station-code`),
          method: "POST",
          body: body,
        };
      },
    }),
    getDistributorList: build.mutation<DistributorResponse, DistributorRequest>({
      query(params) {
        const bodyParams = new URLSearchParams();
        bodyParams.set("page", String(params.page));
        bodyParams.set("limit", String(params.limit));
        if (params.search) {
          bodyParams.set("search", String(params.search));
        }
        if (params.stateIds) {
          params.stateIds.forEach((id) => bodyParams.append("stateIds", String(id)));
        }
        if (params.cityIds) {
          params.cityIds.forEach((id) => bodyParams.append("cityIds", String(id)));
        }
        if (params.type) {
          bodyParams.append("type", params.type);
        }
        if (params?.types?.length) {
          params.types.forEach((code) => bodyParams.append("types", String(code)));
        }
        if (params.stationCode) {
          bodyParams.set("stationCode", String(params.stationCode));
        }
        if (params.userId) {
          bodyParams.set("userId", String(params.userId));
        }
        params.distributorIds?.forEach((id) => bodyParams.append("distributorIds", String(id)));
        params?.divisionIds?.forEach((id) => bodyParams.append("divisionIds", String(id)));
        return {
          url: url(`/distributor/list`),
          method: "GET",
          params: bodyParams,
        };
      },
    }),
    getDistributorListsFilters: build.mutation<DistributorFilterResponse, void>({
      query: (body) => {
        return {
          url: url(`/distributor/lists/filters`),
          method: "GET",
        };
      },
    }),
    getTeamDetails: build.mutation<any, { userId: string }>({
      query: ({ userId }) => ({
        url: url(`/company-user/team-details/${userId}`),
        method: "GET",
      }),
    }),
  }),
});

export const {
  useCustomerTypesQuery,
  useLicenseTypesQuery,
  useUploadDocMutation,
  useCreateCustomerMutation,
  useCustomerGroupQuery,
  useDownloadDocQuery,
  useLazyDownloadDocQuery,
  useCustomerListingMutation,
  useMappingCustomerListingMutation,
  useGetCustomerDetailsQuery,
  useLazyGetCustomerDetailsQuery,
  useGetCustomerStatusQuery,
  useRegisterCustomerMutation,
  useDownloadFileWithS3LinkApiMutation,
  useCityTypesQuery,
  useStateTypesQuery,
  useDivisionTypesQuery,
  useDistributorListQuery,
  useDistributorListByIdQuery,
  useLazyDistributorListQuery,
  useGenerateOtpMutation,
  useValidateOtpMutation,
  useDistributorListByDivisionQuery,
  useLazyDistributorListByDivisionQuery,
  useCustomerBlockUnblockMutation,
  useUpsertMarginMutation,
  useSwitchDistributorsMutation,
  useGetPreferedDistributorsQuery,
  useLazyGetPreferedDistributorsQuery,
  useLinkDistributorDivisionMutation,
  useUpdateDefaultDistributorMarginMutation,
  useCompanyUserListQuery,
  useCustomerListStagingMutation,
  useDivisionsListQuery,
  useLazyOpenDivisionsListQuery,
  useLinkCustomerDivisionsMutation,
  useGetApproverQuery,
  useBlockUnblockEmployeeMutation,
  useDeleteCompanyUserMutation,
  useTeamsListMutation,
  useCfaListQuery,
  useUpdateConfigRoleMutation,
  useSendInviteMutation,
  useVerifyPANGSTNumberMutation,
  useGetCustomerCountByStatusQuery,
  useDistributorListDefaultMarginQuery,
  useGetOCRDataFromFilePathMutation,
  useGetDistributorDivisionQuery,
  useGetAllDistributorListQuery,
  useLazyGetAllDistributorListQuery,
  useGetApproverAllTypesMutation,
  useLazyGetCityStateOnPincodeQuery,
  useGetAllDocumentListQuery,
  useGetUserDetailsQuery,
  useLazyGetUserDetailsQuery,
  useUpdateDivisionMappingRequestMutation,
  useCreateCustomerDraftMutation,
  useCreateNewCityMutation,
  useFieldListMutation,
  useDivisionBlockUnblockMutation,
  useLazyGetAreasOnPincodeQuery,
  useStgCustomerByIdMutation,
  useValidateLicenseMutation,
  useDistributorBlockUnblockMutation,
  useAttributeMasterMutation,
  useGetRolesAndModulesMutation,
  useGetPermissionsByModuleMutation,
  useMappingCustomerDetailsQuery,
  useCreateMappingCustomerMutation,
  useRemoveMappingCustomerMutation,
  useGetOnboardingCustomerStatusQuery,
  useUpdatePermissionsMutation,
  useResetPermissionsMutation,
  useValidateCustomerFormMutation,
  useExistingCustomerDraftMutation,
  useGetExistingCustomerDraftMutation,
  useGetLinkedChildCustomerDetailsMutation,
  useValidateStateStationCodeMutation,
  useGetDistributorListMutation,
  useGetDistributorListsFiltersMutation,
  useGetTeamDetailsMutation,
} = customerApi;
