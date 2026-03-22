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
  DownloadDocResponse,
  DownloadDocRequest,
  downloadDocRequestSchema,
  GetCustomerDetailsResponse,
  GetCustomerDetailsRequest,
  CustomerStatusSchema,
  RegisterCustomerResponse,
  RegisterCustomerRequest,
  DownloadS3FileRequest,
  DownloadS3FileResponse,
  DeleteDraftResponse,
  DeleteDraftRequest,
  FormListResponse,
  FormSelection,
  FormAttributesResponse,
  AttributeUpdateResponse,
  AttributeUpdateRequest,
} from "./apiTypes";
import { updateCustomerTypes } from "../../reducers";

export const customerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    customerTypes: build.query<CustomerApiResponse, void>({
      query() {
        return {
          url: `/customer/customer-type`,
          method: "GET",
        };
      },
      async onQueryStarted(request, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateCustomerTypes(data?.data?.customerType ?? []));
        } catch (err) {}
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
          url: `/customer/licence-type`,
          method: "GET",
          params,
        };
      },
    }),
    customerListing: build.mutation<CustomerListResponse, CustomersListRequest>({
      query(body) {
        return {
          url: `/customer/customers-list`,
          method: "POST",
          body,
        };
      },
    }),
    createCustomer: build.mutation<CreateCustomerApiResponse, CreateCustomerApiRequest>({
      query(body) {
        return {
          url: `/customer/create`,
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["CustomerList"],
    }),
    uploadDoc: build.mutation<UploadDocResponse, UploadDocRequest>({
      query(body) {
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

        return {
          url: `/customer/upload-docs`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["UploadDoc"],
    }),
    downloadDoc: build.query<DownloadDocResponse, DownloadDocRequest>({
      query: (params) => {
        const parsedParams = downloadDocRequestSchema.parse(params);
        return {
          url: `/customer/download-doc`,
          method: "GET",
          params: parsedParams,
        };
      },
    }),
    getCustomerDetails: build.query<GetCustomerDetailsResponse, GetCustomerDetailsRequest>({
      query: ({ id, isStaging }) => ({
        url: `/customer/customer-by-id/${id}`,
        method: "GET",
        params: { isStaging },
      }),
    }),
    getCustomerStatus: build.query<CustomerStatusSchema, void>({
      query: () => ({
        url: `/customer/filter/customer-status`,
        method: "GET",
      }),
    }),
    registerCustomer: build.mutation<RegisterCustomerResponse, RegisterCustomerRequest>({
      query(body) {
        return {
          url: `/registration/customer`,
          method: "POST",
          body,
        };
      },
    }),
    downloadFileWithS3LinkApi: build.mutation<DownloadS3FileResponse, DownloadS3FileRequest>({
      query(body) {
        return {
          url: `/customer/download-doc?s3Path=${encodeURIComponent(body.s3FileLink ?? "")}`,
          method: "GET",
        };
      },
    }),
    updateCustomerGroup: build.mutation<any, any>({
      query(body) {
        return {
          url: `/user-management/customer/customer-group`,
          method: "PUT",
          body,
        };
      },
    }),
    deleteDraft: build.mutation<DeleteDraftResponse, DeleteDraftRequest>({
      query(body) {
        return {
          url: `/user-management/customer/draft-delete`,
          method: "PUT",
          body,
        };
      },
    }),
    listFormConfigs: build.mutation<FormListResponse, void>({
      query() {
        return {
          url: `/user-management/attribute-master/forms-list`,
          method: "GET",
        };
      },
    }),
    getAttributesList: build.mutation<FormAttributesResponse, FormSelection>({
      query(body) {
        const baseUrl = `/user-management/attribute-master/fetch-attributes/${body.formId}/attributes`;

        const params = new URLSearchParams();

        if (body.typeCode) params.append("type", body.typeCode);
        if (body.categoryCode) params.append("category", body.categoryCode);
        if (body.subCategoryCode) params.append("subCategory", body.subCategoryCode);

        const queryString = params.toString();
        const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;

        return {
          url,
          method: "GET",
        };
      },
    }),
    createAttributeConfigCache: build.mutation<any, void>({
      query(body) {
        return {
          url: `/user-management/customer/create-attribute-config-cache`,
          method: "GET",
        };
      },
    }),
    saveFormFieldValues: build.mutation<AttributeUpdateResponse, AttributeUpdateRequest>({
      query(body) {
        return {
          url: `/user-management/attribute-master/attributes-update`,
          method: "POST",
          body,
        };
      },
    }),
    rejectCustomert: build.mutation<any, any>({
      query(body) {
        return {
          url: `/user-management/customer/reject/${body?.id}`,
          method: "POST",
          body,
        };
      },
    }),
  }),
});

export const {
  useCustomerTypesQuery,
  useLicenseTypesQuery,
  useUploadDocMutation,
  useCreateCustomerMutation,
  useDownloadDocQuery,
  useLazyDownloadDocQuery,
  useCustomerListingMutation,
  useGetCustomerDetailsQuery,
  useLazyGetCustomerDetailsQuery,
  useGetCustomerStatusQuery,
  useRegisterCustomerMutation,
  useDownloadFileWithS3LinkApiMutation,
  useUpdateCustomerGroupMutation,
  useDeleteDraftMutation,
  useListFormConfigsMutation,
  useGetAttributesListMutation,
  useSaveFormFieldValuesMutation,
  useRejectCustomertMutation,
  useCreateAttributeConfigCacheMutation,
} = customerApi;
