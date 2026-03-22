import { baseApi } from "@app/lib/rtk/baseApi";
import {
  CopyRcRequest,
  CopyRcResponse,
  DeleteProductRcRequest,
  DeleteProductRcResponse,
  GetCustomerRcRequest,
  GetCustomerRcResponse,
  GetRcDetailsRequest,
  GetRcDetailsResponse,
  ProductRcRequest,
  ProductRcResponse,
  ProductRcStatusCountResponse,
  RcSummaryRequest,
  RcSummaryResponse,
  UpdateRcStatusRequest,
  UpdateRcStatusResponse,
  UploadProductRcRequest,
  UploadProductRcResponse,
  DiscountResponse,
  DownloadRequst,
  DownloadResponse,
  ExtendsRequest,
  ExtendsResponse,
  RcbyDistributorIdResponse,
  SupplyModeRequest,
  SupplyModeResponse,
  FilterResponse,
  RcListResponse,
  ProductsbydistributorandcustomerRequest,
  DiscountRequest,
  CustomerByProduct,
  CustomerByIdResponse,
  RenewRequest,
  RenewResponse,
  ProductsByCustomerListRequest,
  upsertMarginRequest,
  upsertMarginResponse,
  BulkUpdateRcRequest,
  DraftAddProduct,
  GetRCCustomerLinkage,
  RcCustomersResponse,
  RcCustomersRequest,
} from "./apiTypes";
import { BackendServiceURL } from "@app/lib/ENUM";

const PREFIX = BackendServiceURL.RATE_CONTRACT;

const url = (endpoint: string) => {
  return PREFIX + endpoint;
};

export const rcApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    productRc: build.mutation<ProductRcResponse, ProductRcRequest>({
      query(body) {
        return {
          url: url(`/rc/product-rc`),
          method: "POST",
          body,
        };
      },
    }),
    updateRcStatus: build.mutation<UpdateRcStatusResponse, UpdateRcStatusRequest>({
      query(body) {
        return {
          url: url(`/rc/update-status`),
          method: "PUT",
          body,
        };
      },
    }),
    uploadProductRc: build.mutation<UploadProductRcResponse, UploadProductRcRequest>({
      query(body) {
        const formData = new FormData();
        if (body.files) {
          formData.append("files", body.files);
        }
        if (body.productId) {
          formData.append("productId", body.productId.toString());
        }
        return {
          url: url(`/rc/upload-product-rc`),
          method: "POST",
          body: formData,
        };
      },
    }),
    deleteProductRc: build.mutation<DeleteProductRcResponse, DeleteProductRcRequest>({
      query: ({ prcId }) => ({
        url: url(`/rc/product-rc/${prcId}`),
        method: "DELETE",
      }),
    }),
    getRcStatusCount: build.query<ProductRcStatusCountResponse, RcSummaryRequest | void>({
      query: (body) => ({
        url: url(`/rc/status/count`),
        method: "POST",
        body: body && Object.keys(body).length > 0 ? body : {},
      }),
    }),
    getRcSummary: build.query<RcSummaryResponse, RcSummaryRequest>({
      query: (body) => ({
        url: url(`/rc/summary`),
        method: "POST",
        body,
      }),
    }),
    getRcDetails: build.query<GetRcDetailsResponse, GetRcDetailsRequest>({
      query: ({ rateContractId, isStaging, ...body }) => ({
        url: url(`/rc/details/${rateContractId}/${isStaging}`),
        method: "POST",
        body: body,
      }),
    }),
    getRcDetailsPost: build.mutation<GetRcDetailsResponse, GetRcDetailsRequest>({
      query: ({ rateContractId, isStaging, ...body }) => ({
        url: url(`/rc/details/${rateContractId}/${isStaging}`),
        method: "POST",
        body: body,
      }),
    }),
    //why post method
    getCustomerRc: build.query<GetCustomerRcResponse, GetCustomerRcRequest>({
      query: ({ customerId }) => ({
        url: url(`/rc/customer/${customerId}`),
        method: "POST",
      }),
    }),
    downloadRateContract: build.query<Blob, DownloadRequst>({
      query({ rateContractId }) {
        return {
          url: url(`/rc/download/${rateContractId}`),
          method: "GET",
          responseHandler: (response: any) => response.blob(),
        };
      },
      keepUnusedDataFor: 0,
    }),
    supplyMode: build.mutation<SupplyModeResponse, SupplyModeRequest>({
      query(body) {
        return {
          url: url(`/rc/supplymode`),
          method: "PUT",
          body,
        };
      },
    }),
    margin: build.mutation<SupplyModeResponse, SupplyModeRequest>({
      query(body) {
        return {
          url: url(`/rc/margin`),
          method: "PUT",
          body,
        };
      },
    }),
    discount: build.mutation<DiscountResponse, DiscountRequest>({
      query(body) {
        return {
          url: url(`/rc/discount`),
          method: "PUT",
          body,
        };
      },
    }),
    addnewproduct: build.mutation<ProductRcResponse, ProductRcRequest>({
      query(body) {
        return {
          url: url(`/rc/add-new-product`),
          method: "PUT",
          body,
        };
      },
    }),
    extends: build.mutation<ExtendsResponse, ExtendsRequest>({
      query({ rateContractId, ...body }) {
        return {
          url: url(`/rc/extends/${rateContractId}`),
          method: "PUT",
          body,
        };
      },
    }),
    upsertRCMargin: build.mutation<upsertMarginResponse, upsertMarginRequest>({
      query(body) {
        return {
          url: url(`/rc/margin`),
          method: "PUT",
          body,
        };
      },
    }),
    renew: build.mutation<RenewResponse, RenewRequest>({
      query({ rateContractId }) {
        return {
          url: url(`/rc/renew/${rateContractId}`),
          method: "POST",
        };
      },
    }),
    linkProductbyDivision: build.query<DownloadResponse, DownloadRequst>({
      query({ rateContractId }) {
        return {
          url: url(`/rc/link-product-by-division/${rateContractId}`),
          method: "GET",
        };
      },
    }),
    rcbyDistributorId: build.query<RcbyDistributorIdResponse, void>({
      query() {
        return {
          url: url(`/rc/rc-by-distributor-id`),
          method: "GET",
        };
      },
    }),
    productsbydistributorandcustomer: build.query<
      RcListResponse,
      ProductsbydistributorandcustomerRequest
    >({
      query(args) {
        return {
          url: url(`/rc/products-by-distributor-and-customer`),
          method: "POST",
          body: args,
        };
      },
    }),

    customerListByProduct: build.query<any, ProductsByCustomerListRequest>({
      query: ({ productIds, ...params }) => ({
        url: url(`/rc/customer-by-product`),
        method: "POST",
        body: { ...params, productIds },
      }),
    }),
    getRcFilters: build.query<FilterResponse, void>({
      query() {
        return {
          url: url(`/rc/filter`),
          method: "get",
        };
      },
    }),
    getCustomerByProduct: build.query<CustomerByIdResponse, CustomerByProduct>({
      query: (body) => ({
        url: url(`/rc/customer-by-product`),
        method: "POST",
        body,
      }),
    }),
    copyProductRc: build.mutation<CopyRcResponse, CopyRcRequest>({
      query(body) {
        return {
          url: url(`/rc/copy`),
          method: "POST",
          body,
        };
      },
    }),
    bulkupdate: build.mutation<any, BulkUpdateRcRequest>({
      query({ stgRCId, ...body }) {
        return {
          url: url(`/rc/bulkupdate/${stgRCId}`),
          method: "PUT",
          body,
        };
      },
    }),
    draftAndAddProduct: build.mutation<any, DraftAddProduct>({
      query({ customerId, ...body }) {
        return {
          url: url(`/rc/draft/add-new-product/${customerId}`),
          method: "PUT",
          body,
        };
      },
    }),
    getRcCustomersLinakge: build.mutation<any, GetRCCustomerLinkage>({
      query(body) {
        return {
          url: url(`/rc/customer-linkages`),
          method: "POST",
          body,
        };
      },
    }),
    getRcCustomersPharmacy: build.mutation<any, GetRCCustomerLinkage>({
      query(body) {
        return {
          url: url(`/rc/pharmacy-linkages`),
          method: "POST",
          body,
        };
      },
    }),
    rcCustomerListing: build.mutation<RcCustomersResponse, RcCustomersRequest>({
      query(body) {
        return {
          url: url(`/rc/customers-with-active-rc`),
          method: "POST",
          body,
        };
      },
    }),
  }),
});

export const {
  useProductRcMutation,
  useUpdateRcStatusMutation,
  useUploadProductRcMutation,
  useDeleteProductRcMutation,
  useGetRcStatusCountQuery,
  useGetRcSummaryQuery,
  useGetRcDetailsQuery,
  useGetRcDetailsPostMutation,
  useGetCustomerRcQuery,
  useCopyProductRcMutation,
  useLazyDownloadRateContractQuery,
  useSupplyModeMutation,
  useMarginMutation,
  useDiscountMutation,
  useAddnewproductMutation,
  useExtendsMutation,
  useLinkProductbyDivisionQuery,
  useProductsbydistributorandcustomerQuery,
  useRcbyDistributorIdQuery,
  useGetRcFiltersQuery,
  useGetCustomerByProductQuery,
  useRenewMutation,
  useCustomerListByProductQuery,
  useUpsertRCMarginMutation,
  useBulkupdateMutation,
  useDraftAndAddProductMutation,
  useGetRcCustomersLinakgeMutation,
  useGetRcCustomersPharmacyMutation,
  useRcCustomerListingMutation,
} = rcApi;
