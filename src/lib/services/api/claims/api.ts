import { baseApi } from "@app/lib/rtk/baseApi";
import { BackendServiceURL, DOCUMENTTYPE } from "@app/lib/ENUM";
import {
  GenerateClaimRequest,
  GenerateClaimResponse,
  GetHealthClaimsResponse,
  GetClaimsByPathRequest,
  GetClaimsByPathResponse,
  UpdateClaimByIdRequest,
  UpdateClaimByIdResponse,
  UpdateClaimDetailsRequest,
  UpdateClaimDetailsResponse,
  AddClaimRemarkResponse,
  AddClaimRemarkRequest,
  UploadClaimDocumentRequest,
  UploadClaimDocumentResponse,
  GetClaimBatchListResponse,
  GetClaimBatchListRequest,
  AddRCDetailsResponse,
  AddRCDetailsRequest,
  AddClaimDetailRemarkResponse,
  AddClaimDetailRemarkRequest,
  GetClaimsListResponse,
  GetClaimsListRequest,
  GetClaimRemarksResponse,
  GetClaimRemarksRequest,
  DownloadClaimDocumentRequest,
  DownloadClaimDocumentResponse,
  GetClaimDetailsRequest,
  GetClaimDetailsResponse,
  ClaimPodInvoiceResponse,
  ClaimPodInvoiceRequest,
  ClaimDocumentListResponse,
  ClaimDocumentListRequest,
  GetCustomerOrderListResponse,
  ClaimsPendingListResponse,
  LatestWorkflowDraftRequest,
  ClaimsPendingListRequest,
  ChargebackListRequest,
  WorkflowActionRequest,
  GetChargebackClaimsListResponse,
  GetChargebackClaimsListRequest,
  GetClaimsDetailsResponse,
  GetClaimsDetailsRequest,
  GetDocumentDetailsResponse,
  GetDocumentsLineRequest,
  GetDocumentsLineResponse,
  UpdateInvoicePodDetailsRequest,
  UpdateDocumentsDetailsRequest,
  PodApprovalPendingListRequest,
  PodApprovalPendingListResponse,
  PodExemptionResponse,
  CommonAPIResponse,
  PodExemptionRequest,
  InvoiceDetailsResponse,
} from "./apiTypes";
import { setOcrTimer } from "../../reducers";

const PREFIX = BackendServiceURL.CLAIMS;
const url = (endpoint: string) => PREFIX + endpoint;

export const claimsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    // 1️⃣ Get Health Claims
    getHealthClaims: build.query<GetHealthClaimsResponse, void>({
      query: () => ({
        url: url(`/health`),
        method: "GET",
      }),
    }),

    // 2️⃣ Get Claims by Path
    getClaimsByPath: build.query<GetClaimsByPathResponse, GetClaimsByPathRequest>({
      query: ({ path }) => ({
        url: url(`/${path}`),
        method: "GET",
      }),
    }),

    // 3️⃣ Generate Claim
    generateClaim: build.mutation<GenerateClaimResponse, GenerateClaimRequest>({
      query: (body) => ({
        url: url(`/claim/generate`),
        method: "POST",
        body,
      }),
    }),

    // 4️⃣ Update Claim by ID
    updateClaimById: build.mutation<UpdateClaimByIdResponse, UpdateClaimByIdRequest>({
      query: ({ id, ...body }) => ({
        url: url(`/claim/${id}`),
        method: "PATCH",
        body,
      }),
    }),

    // 5️⃣ Update Claim Details
    updateClaimDetails: build.mutation<UpdateClaimDetailsResponse, UpdateClaimDetailsRequest>({
      query: (body) => ({
        url: url(`/claim/update-claim-details`),
        method: "PATCH",
        body,
      }),
    }),

    getClaimDetails: build.query({
      query: ({
        claimId,
        orderId,
        claimModeId,
        page = 1,
        limit = 20,
      }: {
        claimId: any;
        orderId?: any;
        claimModeId?: any;
        page?: any;
        limit?: any;
      }) => {
        const params = new URLSearchParams();

        if (orderId) params.append("orderId", orderId.toString());
        if (claimModeId) params.append("claimModeId", claimModeId.toString());
        params.append("page", page.toString());
        params.append("limit", limit.toString());

        return {
          url: `${PREFIX}/claim/${claimId}/claim-details?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    // 6️⃣ Get Claims List (with filters)
    getClaimsList: build.mutation<GetClaimsListResponse, GetClaimsListRequest>({
      query: (body) => ({
        url: url(`/claim/list`),
        method: "POST",
        body,
      }),
    }),

    // Get  Chargeback Claims List (with filters)
    getChargebackClaimsList: build.mutation<GetChargebackClaimsListResponse, GetChargebackClaimsListRequest>({
      query: (body) => ({
        url: url(`/claim/chargeback-list`),
        method: "POST",
        body,
      }),
    }),

    // 7️⃣ Get Claim Batch List
    getClaimBatchList: build.query<GetClaimBatchListResponse, GetClaimBatchListRequest>({
      query: (params) => ({
        url: url(`/claim/batch-list`),
        method: "GET",
        params,
      }),
    }),

    // 8️⃣ Add Remark to Claim
    addClaimRemark: build.mutation<AddClaimRemarkResponse, AddClaimRemarkRequest>({
      query: ({ id, ...body }) => ({
        url: url(`/claim/${id}/add-remarks`),
        method: "POST",
        body: body,
      }),
    }),

    // 9️⃣ Add Claim Detail Remark
    addClaimDetailRemark: build.mutation<AddClaimDetailRemarkResponse, AddClaimDetailRemarkRequest>(
      {
        query: ({ claimDetailsId, ...body }) => ({
          url: url(`/claim/${claimDetailsId}/remarks`),
          method: "POST",
          body: body,
        }),
      }
    ),

    // 🔟 Add RC Details
    addRCDetails: build.mutation<AddRCDetailsResponse, AddRCDetailsRequest>({
      query: (body) => ({
        url: url(`/claim/rc-details`),
        method: "POST",
        body,
      }),
    }),

    // 11️⃣ Get Claim Remarks
    getClaimRemarks: build.query<GetClaimRemarksResponse, GetClaimRemarksRequest>({
      query: ({ claimTypeId, ...params }) => ({
        url: url(`/claim/${claimTypeId}/remarks`),
        method: "GET",
        params,
      }),
    }),

    // 12️⃣ Upload Claim Documents
    // uploadClaimDocument: build.mutation<UploadClaimDocumentResponse, UploadClaimDocumentRequest>({
    //   query: (body) => {
    //     const formData = new FormData();
    //     formData.append("claimId", body.claimId.toString());
    //     formData.append("orderId", body.orderId.toString());
    //     body.docTypes.forEach((type) => formData.append("docTypes", type));
    //     body.files.forEach((file) => formData.append("files", file));

    //     return {
    //       url: url(`/claim/document-upload`),
    //       method: "POST",
    //       body: formData,
    //     };
    //   },
    // }),
    uploadClaimDocument: build.mutation<any, FormData>({
      query: (formData) => ({
        url: url(`/claim/document-uploads`),
        method: "POST",
        body: formData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        let seconds = 0;

        const formatTime = (t: number) =>
          `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

        const interval = setInterval(() => {
          seconds += 1;
          dispatch(setOcrTimer(formatTime(seconds)));
        }, 1000);

        try {
          await queryFulfilled;
        } finally {
          clearInterval(interval);
        }
      }

    }),

    // 13️⃣ Download Claim Document
    downloadClaimDocument: build.query<DownloadClaimDocumentResponse, DownloadClaimDocumentRequest>(
      {
        query: ({ fileName, docType, mode }) => ({
          url: url(`/claim/download/signed-url`),
          method: "GET",
          params: { fileName, docType, mode },
        }),
      }
    ),

    getClaimPodInvoice: build.mutation<
      ClaimPodInvoiceResponse,
      ClaimPodInvoiceRequest
    >({
      query: (body) => ({
        url: `/claims/claim/pod/invoice`,
        method: "POST",
        body,
      }),
    }),


    // Download document list
    getClaimDocumentList: build.query<ClaimDocumentListResponse, ClaimDocumentListRequest>({
      query: (params) => ({
        url: url(`/claim/document-list`),
        method: "GET",
        params,
      }),
    }),
    getCustomerOrderList: build.mutation<GetCustomerOrderListResponse, { customerId?: number; orgCode?: string; claimId?: number | string, includeAll?: boolean, subType?: string }>({
      query: ({ customerId, orgCode, claimId, includeAll, subType }) => {
        const params = new URLSearchParams();

        if (claimId !== undefined) params.append("claimId", String(claimId));
        if (customerId !== undefined) params.append("customerId", String(customerId));
        if (orgCode !== undefined) params.append("orgCode", orgCode);
        if (includeAll !== undefined) params.append("includeAll", String(includeAll));
        if (subType) params.append("subType", subType);
        return {
          url: `/claims/claim/customer-order-list?${params.toString()}`,
          method: "GET",
        };
      },
    }),
    getLatestWorkflowDraft: build.mutation<
      any,
      LatestWorkflowDraftRequest
    >({
      query: ({ actionId, draftId }) => ({
        url: `/approval/workflow-actions/${actionId}/latest-draft/${draftId}`,
        method: "GET",
      }),
    }),
    getPendingClaimsList: build.mutation<
      ClaimsPendingListResponse,
      ClaimsPendingListRequest
    >({
      query: ({ page, pageSize, orgCode, customerId, claimId, subType, search }) => {
        const params = new URLSearchParams();
        params.append("page", page.toString());
        params.append("limit", pageSize.toString());
        params.append("orgCode", orgCode);
        if (customerId) params.append("customerId", customerId.toString());
        if (subType) params.append("subType", subType);
        if (claimId) params.append("claimId", claimId.toString());
        if (search) params.append("search", search?.toString());

        return {
          url: `/claims/claim/customer-list?${params.toString()}`,
          method: "GET",
        }
      },
    }),
    workflowAction: build.mutation<
      any,
      { actionId: number; payload: WorkflowActionRequest }
    >({
      query: ({ actionId, payload }) => ({
        url: `/approval/workflow-actions/${actionId}`,
        method: "POST",
        body: payload,
      }),
    }),
    getClaimsDetails: build.mutation<GetClaimsDetailsResponse, GetClaimsDetailsRequest>({
      query: (body) => ({
        url: url(`/claim/claim-details`),
        method: "POST",
        body,
      }),
    }),
    getDocumentsDetails: build.mutation<GetDocumentDetailsResponse, { orderIds: number[], instance?: boolean }>({
      query: (body) => ({
        url: "/claims/claim/get-documents-details",
        method: "POST",
        body,
      }),
    }),
    generateClaims: build.mutation<any, { orderIds: number[]; claimModeId: number }>({
      query: (body) => ({
        url: "/claims/claim/generate-claims",
        method: "POST",
        body,
      }),
    }),
    syncPODClaimsDetails: build.mutation<any, { orderIds?: number[]; claimIds?: number[], docType?: DOCUMENTTYPE }>({
      query: (body) => ({
        url: "/claims/claim/sync-pod-claims",
        method: "POST",
        body,
      }),
    }),
    documentsLineDetails: build.mutation<GetDocumentsLineResponse, GetDocumentsLineRequest>({
      query: (body) => ({
        url: "/claims/claim/documents-line-details",
        method: "POST",
        body,
      }),
    }),
    updateInvoicePodDetails: build.mutation<any, UpdateInvoicePodDetailsRequest>({
      query: (body) => ({
        url: "/claims/claim/update-invoice-pod-details",
        method: "POST",
        body,
      }),
    }),
    updateDocumentsDetails: build.mutation<any, UpdateDocumentsDetailsRequest>({
      query: (body) => ({
        url: "/claims/claim/update-documents-details",
        method: "POST",
        body,
      }),
    }),
    addMoreOrders: build.mutation<any, { orderIds: number[]; claimId: number }>({
      query: (body) => ({
        url: "/claims/claim/add-more-orders",
        method: "POST",
        body,
      }),
    }),
    podApprovalPendingList: build.mutation<PodApprovalPendingListResponse, PodApprovalPendingListRequest>({
      query: (body) => ({
        url: "/claims/claim/pod-approval-pending/list",
        method: "POST",
        body,
      }),
    }),
    removeDocument: build.mutation<any, { orderId: number; documentId: number, docType: string }>({
      query: (body) => ({
        url: "/claims/claim/remove-document",
        method: "POST",
        body,
      }),
    }),
    podExemptionList: build.mutation<PodExemptionResponse, { isMap: boolean }>({
      query: (query) => ({
        url: `/claims/claim/pod-exemption/list?isMap=${query?.isMap ?? false}`,
        method: "GET",
      }),
    }),
    podExemptionCreate: build.mutation<CommonAPIResponse, PodExemptionRequest>({
      query: (body) => ({
        url: `/claims/claim/pod-exemption/create`,
        method: "POST",
        body: body,
      }),
    }),
    invoiceDetailsByClaimDetailsId: build.mutation<InvoiceDetailsResponse, { id: number }>({
      query: (body) => ({
        url: `/claims/claim/invoice-details-by-claim-details-id/${body.id}`,
        method: "GET",
      }),
    }),
  }),
});


export const {
  useGetHealthClaimsQuery,
  useGetClaimsByPathQuery,
  useGenerateClaimMutation,
  useUpdateClaimByIdMutation,
  useUpdateClaimDetailsMutation,
  useGetClaimDetailsQuery,
  useGetClaimsListMutation,
  useGetClaimBatchListQuery,
  useAddClaimRemarkMutation,
  useAddClaimDetailRemarkMutation,
  useAddRCDetailsMutation,
  useGetClaimRemarksQuery,
  useUploadClaimDocumentMutation,
  useLazyDownloadClaimDocumentQuery,
  useGetClaimPodInvoiceMutation,
  useGetClaimDocumentListQuery,
  useGetCustomerOrderListMutation,
  useGetLatestWorkflowDraftMutation,
  useGetPendingClaimsListMutation,
  useWorkflowActionMutation,
  useGetChargebackClaimsListMutation,
  useGetClaimsDetailsMutation,
  useGetDocumentsDetailsMutation,
  useGenerateClaimsMutation,
  useSyncPODClaimsDetailsMutation,
  useDocumentsLineDetailsMutation,
  useUpdateInvoicePodDetailsMutation,
  useUpdateDocumentsDetailsMutation,
  useAddMoreOrdersMutation,
  usePodApprovalPendingListMutation,
  useRemoveDocumentMutation,
  usePodExemptionListMutation,
  usePodExemptionCreateMutation,
  useInvoiceDetailsByClaimDetailsIdMutation,
} = claimsApi;
