import { baseApi } from "@app/lib/rtk/baseApi";
import { BackendServiceURL } from "@app/lib/ENUM";
import { AddProductQuantityToCartRequest, AddProductQuantityToCartResponse, AddProductToCartRequest, AddProductToCartResponse, ChangeOrderRemarkRequest, ChangeOrderRemarkResponse, ChangeOrderStatusRequest, ChangeOrderStatusResponse, CreateOrderRequest, CreateOrderResponse, DeleteOrderLineRequest, DeleteOrderLineResponse, DeleteProductFromCartRequest, DeleteProductFromCartResponse, GetCartProductsResponse, GetOrderDetailsRequest, GetOrderDetailsResponse, GetOrderDocumentsRequest, GetOrderDocumentsResponse, GetOrdersListRequest, GetOrdersListResponse, GetOrdersRemarkRequest, GetOrdersRemarkResponse, GetOrderStatusListResponse, stgOrdersResponse, UploadOrderProductMappingRequest, UploadOrderProductmappingResponse, UploadOrderRequest, UploadOrderResponse } from "./apiTypes";
import { ChangeOrderQuantityRequest, saveDraftRequest } from "../approval/apiTypes";
import { DownloadS3FileRequest, DownloadS3FileResponse } from "../userManagement/apiTypes";

const PREFIX = BackendServiceURL.ORDERS

const url = (endpoint: string) => {
  return PREFIX + endpoint
}

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createOrder: build.mutation<CreateOrderResponse, CreateOrderRequest>({
      query(body) {
        return {
          url: url(`/order/create`),
          method: "POST",
          body
        };
      },
    }),
    createStagingOrder: build.mutation<CreateOrderResponse, CreateOrderRequest>({
      query(body) {
        return {
          url: url(`/order/staging-create`),
          method: "POST",
          body
        };
      },
    }),
    changeOrderStatus: build.mutation<ChangeOrderStatusResponse, ChangeOrderStatusRequest>({
      query(body) {
        return {
          url: url(`/order/status`),
          method: "PATCH",
          body
        };
      },
    }),
    getOrderStatusList: build.query<GetOrderStatusListResponse, null>({
      query() {
        return {
          url: url(`/order/status`),
          method: "GET"
        };
      },
    }),
    deleteOrderLine: build.mutation<DeleteOrderLineResponse, DeleteOrderLineRequest>({
      query(params) {
        return {
          url: url(`/order/line`),
          method: "DELETE",
          params: params
        };
      },
    }),
    changeOrderRemark: build.mutation<ChangeOrderRemarkResponse, ChangeOrderRemarkRequest>({
      query(body) {
        return {
          url: url(`/order/remark`),
          method: "PUT",
          body
        };
      },
    }),
    getOrdersRemark: build.query<GetOrdersRemarkResponse, GetOrdersRemarkRequest>({
      query(params) {
        return {
          url: url(`/order/remarks`),
          method: "GET",
          params: params
        };
      },
    }),
    getOrdersList: build.query<GetOrdersListResponse, GetOrdersListRequest>({
      query(params) {
        return {
          url: url(`/order/order-list`),
          method: "GET",
          params: params
        };
      },
    }),
    getOrderDetails: build.query<GetOrderDetailsResponse, GetOrderDetailsRequest>({
      query({ id }) {
        return {
          url: url(`/order/order-details/${id}`),
          method: "GET",
        };
      },
    }),
    getStagingOrderDetails: build.query<stgOrdersResponse, GetOrderDetailsRequest & { divisionIds?: number[] }>({
      query({ id, divisionIds }) {
        return {
          url: url(`/order/staging-order-details/${id}`),
          method: "GET",
          params: divisionIds && divisionIds.length > 0 ? { divisionIds } : undefined
        };
      },
    }),
    addProductToCart: build.mutation<AddProductToCartResponse, AddProductToCartRequest>({
      query(body) {
        return {
          url: url(`/cart/add/product`),
          method: "POST",
          body
        };
      },
    }),
    getCartProducts: build.query<
      GetCartProductsResponse,
      { includeDtDetails?: boolean; includeCustomerDetails?: boolean } | void
    >({
      query(params) {
        return {
          url: url(`/cart/products`),
          method: "GET",
          params: {
            includeDtDetails: params?.includeDtDetails,
            includeCustomerDetails: params?.includeCustomerDetails,
          },
        };
      },
    }),
    deleteProductFromCart: build.mutation<DeleteProductFromCartResponse, DeleteProductFromCartRequest>({
      query(body) {
        return {
          url: url(`/cart/product`),
          method: "DELETE",
          body
        };
      },
    }),
    updateProductQuantityToCart: build.mutation<AddProductQuantityToCartResponse, AddProductQuantityToCartRequest>({
      query(body) {
        return {
          url: url(`/cart/product-qty`),
          method: "PUT",
          body
        };
      },
    }),

    uploadOrder: build.mutation<UploadOrderResponse, UploadOrderRequest>({
      query(body) {
        const formData = new FormData();
        if (body.templateFile) {
          formData.append("templateFile", body.templateFile);
        }
        if (body.orderFile) {
          formData.append("orderFile", body.orderFile);
        }
        if (body.customerId) {
          formData.append("customerId", body.customerId.toString());
        }
        if (body.distributorId) {
          formData.append("distributorId", body.distributorId.toString());
        }
        if (body.orderType) {
          formData.append("orderType", body.orderType.toString());
        }
        formData.append("isOcr", body.isOcr ? 'true' : 'false');

        return {
          url: url(`/upload-order`),
          method: "POST",
          body: formData,
        };
      }
    }),

    uploadOrderProductMapping: build.mutation<UploadOrderProductmappingResponse, UploadOrderProductMappingRequest>({
      query(body) {

        return {
          url: url(`/upload-order/map-product`),
          method: "PUT",
          body: body,
        };
      }
    }),
    downloadTemplateApi: build.mutation<any, any>({
      query({customerId,distributorId}) {
        return {
          url: url(`/upload-order/template`),
          method: "GET",
          params: {
            customerId: customerId,
            distributorId:distributorId,
          },
          responseHandler: (response: Response) => response.blob(),
        };
      },
    }),
    quantityModifyAPI: build.mutation<any, saveDraftRequest>({
      query(body) {
        return {
          url: `approval/workflow-actions/${body.instanceId}/draft-edit`,
          method: "POST",
          body: {
            stepOrder: body?.stepOrder,
            parallelGroup: body?.parallelGroup,
            comments: body?.comments,
            actorId: body?.actorId,
            dataChanges: body?.dataChanges
          }
        }
      }
    }),
    getActionsHistory: build.query<any, any>({
      query({ id, userId }) {
        return {
          url: `approval/workflow-actions/${id}/latest-draft/${userId}`,
          method: "GET",
        };
      },
    }),
    changeOrderQuantity: build.mutation<any, ChangeOrderQuantityRequest>({
      query(body) {
        return {
          url: url(`/order/update-order-stg`),
          method: "PUT",
          body
        };
      },
    }),
    getApproverComments: build.query<any, any>({
      query({ id }) {
        return {
          url: `approval/workflow-actions/${id}/approver-actions`,
          method: "GET",
        };
      },
    }),
    getOrderDocuments: build.mutation<GetOrderDocumentsResponse, GetOrderDocumentsRequest>({
      query(orderId) {
        return {
          url: url(`/order/order-documents/${orderId}`),
          method: "GET",
        };
      },
    }),
    getSignedUrl: build.mutation<DownloadS3FileResponse, DownloadS3FileRequest>({
      query(body) {
        return {
          url: url(`/order/download-doc?s3Path=${encodeURIComponent(body.s3FileLink ?? "")}`),
          method: "GET",
        };
      },
    }),
    downloadOrderZip: build.mutation<Blob, number>({
      query: (orderId) => ({
        url: `/orders/order/download-doc-zip/${orderId}`,
        method: "GET",
    }),
}),
  }),
})

export const {
  useCreateOrderMutation,
  useChangeOrderStatusMutation,
  useGetOrderStatusListQuery,
  useDeleteOrderLineMutation,
  useChangeOrderRemarkMutation,
  useGetOrdersRemarkQuery,
  useGetOrdersListQuery,
  useGetOrderDetailsQuery,
  useGetStagingOrderDetailsQuery,
  useAddProductToCartMutation,
  useGetCartProductsQuery,
  useDeleteProductFromCartMutation,
  useUpdateProductQuantityToCartMutation,
  useUploadOrderMutation,
  useUploadOrderProductMappingMutation,
  useDownloadTemplateApiMutation,
  useQuantityModifyAPIMutation,
  useGetActionsHistoryQuery,
  useChangeOrderQuantityMutation,
  useGetApproverCommentsQuery,
  useGetOrderDocumentsMutation,
  useGetSignedUrlMutation,
  useCreateStagingOrderMutation,
} = ordersApi;


