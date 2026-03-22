import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQueryWithReauth";
import { dedupeBaseQuery } from "./dedupeBaseQuery";

export const baseApi = createApi({
  reducerPath: "baseAPI",
  baseQuery: dedupeBaseQuery(baseQueryWithReauth),
  endpoints: () => ({}),
  keepUnusedDataFor:0,
  tagTypes: ["UploadDoc", "CustomerList"],
});
