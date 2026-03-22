import { baseApi } from "@app/lib/rtk/baseApi";
import { productMarginRequest, productMarginResponse, ProductRequest, ProductsResponse } from "./apiTypes";
import { BackendServiceURL } from "@app/lib/ENUM";

const PREFIX = BackendServiceURL.CATALOG

const url = (endpoint: string) => {
  return PREFIX + endpoint
}

export const productApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    productTypes: build.query<ProductsResponse, ProductRequest>({
      query(body) {
        return {
          url: url(`/products/search`),
          method: "POST",
          body
        };
      },
      keepUnusedDataFor: 0,
    }),
    updateProductMargin: build.mutation<productMarginResponse, productMarginRequest>({
      query: (body) => {
        return {
          url: url(`/products/margin`),
          method: "PATCH",
          body: body,
        };
      },
    }),
  }),
});

export const { useProductTypesQuery, useLazyProductTypesQuery, useUpdateProductMarginMutation } = productApi;
