
import { ApprovalAction } from "@app/lib/ENUM";
import z from "zod";

// ----------------------
export interface ApiErrorResponse {
  success?: false;
  message?: string;
  statusCode?: number;
  error?: string;
}

export const ApiErrorResponseSchema = z.object({
  success: z.literal(false).optional(),
  message: z.string().optional(),
  statusCode: z.number().optional(),
  error: z.string().optional(),
});

// ----------------------
// ✅ Generate Claim
// ----------------------
export interface GenerateClaimRequest {
  claimModeId: number;
  statusId: number;
  distributorId: number;
  customerId: number;
  orderIds: number[];
}

export interface GenerateClaimResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    claimId: number;
    claimNo: string;
    orderId: number;
  }[];
  timestamp?: string;
  requestId?: string;
}

// ----------------------
// ✅ Get Health Claims
// ----------------------
export interface GetHealthClaimsResponse {
  claims: Array<{
    id: number;
    claimCode: string;
    distributorName: string;
    customerName: string;
    status: string;
    claimValue: number;
    createdDate: string;
  }>;
  totalCount?: number;
}

// ----------------------
// ✅ Get Claims by Path
// ----------------------
export interface GetClaimsByPathRequest {
  path: string;
  [key: string]: any; // allows for query filters if needed
}

export interface GetClaimsByPathResponse {
  claims: Array<{
    id: number;
    claimCode: string;
    status: string;
    customer: string;
    distributor: string;
    orderCount: number;
    totalValue: number;
    createdDate: string;
  }>;
  totalCount?: number;
}

// ----------------------
// ✅ Upload Claim Documents
// ----------------------
export interface UploadClaimDocumentsRequest {
  claimId: number;
  orderId: number;
  docTypes: string[]; // e.g. ["CLAIM_FORM", "INVOICE"]
  files: File[]; // File objects
}

export interface UploadClaimDocumentsResponse {
  success: true;
  message: string; // "Documents uploaded successfully"
  uploadedCount?: number;
  uploadedDocs?: Array<{
    docType: string;
    fileName: string;
    url?: string;
  }>;
}

// ----------------------
// ✅ Download Claim Document
// ----------------------
export const DownloadClaimDocumentRequestSchema = z.object({
  fileName: z.string(),
  docType: z.string(),
  mode: z.string().optional()
});

export const DownloadClaimDocumentResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    mode: z.string(),
    signedUrl: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

// ----------------------
// ✅ Get Claim Batch List
// ----------------------
export interface GetClaimBatchListRequest {
  batchId?: number;
  search?: string;
  page?: number; // default 1
  limit?: number; // default 20
}

export interface GetClaimBatchListResponse {
  success?: boolean;
  message?: string;
  totalCount?: number;
  page?: number;
  limit?: number;
  data: Array<{
    batchId: number;
    batchCode: string;
    claimCount: number;
    createdDate: string;
    status: string;
  }>;
}

// ----------------------
// ✅ Get Claim by ID
// ----------------------
export interface GetClaimByIdResponse {
  id: number;
  claimCode: string;
  status: string;
  createdDate: string;
  distributorId: number;
  distributorName?: string;
  customerId: number;
  customerName?: string;
  claimModeId?: number;
  orderIds?: number[];
  totalValue?: number;
  documents?: Array<{
    docType: string;
    fileName: string;
    url?: string;
  }>;
  message?: string; // "Claim fetched successfully"
}
export interface UpdateClaimByIdRequest {
  id: number; // claim ID (path param)
  claimModeId?: number; // optional fields for partial update
  statusId?: number;
}

export interface UpdateClaimByIdResponse {
  message: string; // "Claim updated successfully"
}

export interface DownloadClaimDocRequest {
  fileName: string; // e.g. "invoice-12345.pdf"
  docType: "CLAIM_FORM" | "INVOICE" | "POD" | "HOSPITAL_ORDER" | "OTHER";
}

export interface DownloadClaimDocResponse {
  file: Blob; // Binary file data
}
// ---- /claims/claim/document-upload ----
export interface UploadClaimDocumentRequest {
  claimId: number;
  orderId: number;
  docTypes: string[]; // e.g. ["INVOICE", "POD"]
  files: File[]; // multiple files to upload
  claimModeId?: number;
}

export interface UploadClaimDocumentResponse {
  message?: string; // "Documents uploaded successfully"
  uploadedFiles?: string[]; // optional list of uploaded file names
}
// ---- /claims/claim/update-claim-details ----



export interface UpdateClaimDetailsResponse {
  message?: string; // "Claim detail updated successfully"
  updated?: boolean; // optional for success flag
}

// ---- /claims/claim/batch-list ----
export interface GetClaimBatchListRequest {
  batchId?: number;
  search?: string;
  page?: number; // Default: 1
  limit?: number; // Default: 20
}

export interface ClaimBatchItem {
  batchId: number;
  batchCode: string;
  totalClaims: number;
  totalAmount: number;
  createdDate: string;
  status: string;
}

export interface GetClaimBatchListResponse {
  records: ClaimBatchItem[];
  totalRecords: number;
  currentPage: number;
  totalPages: number;
}

export const AddClaimRemarkRequestSchema = z.object({
  id: z.number(), // Claim ID
  remarks: z.string().min(1, "Remark cannot be empty"),
  orderId: z.number().optional(),
  remarkType: z.string(),
  claimModeId: z.number(),
});

export const AddClaimRemarkResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    createdDate: z.string(),
    createdBy: z.number(),
    modifiedBy: z.number(),
    claimId: z.number(),
    remark: z.string(),
    remarkType: z.string(), //"CLAIM_REMARK"
    claimModeId: z.number(),
    id: z.string(),
    modifiedDate: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

// ---- /claims/claim/rc-details ----
export interface AddRCDetailsRequest {
  claimDetailsId: number;
  rcDetailsId: number;
  specialPrice: number;
  discount: number;
}

export interface AddRCDetailsResponse {
  message: string; // e.g., "RC detail added successfully"
}

// ---- /claims/claim/{claimDetailsId}/remarks ----
export const AddClaimDetailRemarkRequestSchema = z.object({
  claimDetailsId: z.number(), // Claim Details ID
  remark: z.string().min(1, "Remark cannot be empty"),
  // remarkType: z.string(),
  claimModeId: z.number(),
});

export const AddClaimDetailRemarkResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    claimDetailsId: z.number(),
    createdDate: z.string(),
    createdBy: z.number(),
    modifiedBy: z.number(),
    claimId: z.number(),
    remark: z.string(),
    remarkType: z.string(),
    claimModeId: z.number(),
    id: z.string(),
    modifiedDate: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const GetClaimsListRequestSchema = z.object({
  claimModeId: z.number().optional(),
  search: z.string().optional(),
  statusIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  customerIds: z.array(z.number()).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["ASC", "DESC"]).optional().default("DESC"),
  customerTypes: z.array(z.string()).optional(),
});

export const ClaimListItemSchema = z.object({
  claimId: z.string(),
  claimModeId: z.number(),
  claimNo: z.string(),
  createdDate: z.string(),
  status: z.string(),
  supplyMode: z.string(),

  customerDetails: z.object({
    customerId: z.string(),
    customerCode: z.string(),
    customerName: z.string(),
    email: z.string(),
    customerType: z.string(),
  }),
  distributorId: z.string(),
  orderCount: z.number(),
  orderId: z.string(),

  orders: z.array(
    z.object({
      orderId: z.string(),
      principalId: z.number(),
      orderNo: z.string(),
      orderValue: z.union([z.string(), z.number()]),
      distributorId: z.number(),
      divisionId: z.number(),
      customerId: z.number(),
      orderDate: z.string(),
      orderedBy: z.string().optional(),
      cfaId: z.number().optional(),
      productId: z.number().optional(),
      qty: z.number().optional(),
      totalPrice: z.union([z.string(), z.number()]).optional(),
      statusName: z.string().nullable().optional(),
      statusCode: z.string().nullable().optional(),
      poNumber: z.string().nullable().optional(),
      savings: z.string().nullable().optional(),
      tax: z.string().nullable().optional(),
      invoicedItem: z.number().nullable().optional(),
      invoicedValue: z.string().nullable().optional(),
      orderType: z.string().nullable().optional(),
      pendingActionBy: z.array(z.any()).optional(),
      customerDetails: z.array(z.any()).optional(),
      distributorDetails: z.array(z.any()).optional(),

      divisionDetails: z
        .object({
          divisions: z.array(z.any()).optional(),
          total: z.number().optional(),
        })
        .optional(),

      cfaDetails: z
        .object({
          cfas: z.array(z.any()).optional(),
        })
        .optional(),

      products: z.array(z.any()).optional(),
    })
  ),
});

export const GetClaimsListResponsechema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    claims: z.array(ClaimListItemSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

// Chargeback list
export const ClaimsCustomerDetailsSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  cityName: z.string(),
});

export const ClaimsDistributorDetailsSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  cityName: z.string(),
});

export const ClaimsOrderSchema = z.object({
  orderId: z.number(),
  orderNo: z.string(),
  podCount: z.number().optional(),
  allPodCount: z.number().optional(),
  invoiceCount: z.number().optional(),
  allInvoiceCount: z.number().optional(),
  organizationCode: z.string().optional()
});

export const ClaimsListItemSchema = z.object({
  id: z.string(),
  claimNo: z.string(),
  claimDate: z.string().datetime(),
  distributorId: z.string(),
  customerId: z.string(),
  statusName: z.string(),
  statusCode: z.string(),
  statusId: z.string(),
  claimValue: z.string(),
  shortSupplyCount: z.string(),
  orders: z.array(ClaimsOrderSchema).nullable(), // some records have null
  instanceId: z.string().nullable(),
  customerDetails: ClaimsCustomerDetailsSchema,
  distributorDetails: ClaimsDistributorDetailsSchema,
  isDocumentUploaded: z.boolean().default(false),
  currentDocUploaded: z.boolean().default(false),
  allDocUploaded: z.boolean().default(false),
});

export const GetChargebackClaimsListRequestSchema = z.object({
  claimModeId: z.number().optional(),
  pageType: z.number(),
  status: z.array(z.number()).optional(),
  excluteStatus: z.array(z.number()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  search: z.string().optional(),
  customerTypes: z.array(z.string()).optional(),
  orgCode: z.string().optional(),
  claimType: z.string().optional(),
  subType: z.string().optional(),
  filters: z.any().optional()
});

export const GetChargebackClaimsListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    details: z.array(ClaimsListItemSchema),
    filters: z.array(z.any()),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
// ---- /claims/claim/{claimTypeId}/remarks ----
export type RemarkType = "CLAIM_REMARK" | "CLAIM_DETAIL_REMARK";

export interface ClaimRemarkItem {
  id: number;
  remark: string;
  createdBy: string;
  createdDate: string;
  type: RemarkType;
}

export const GetClaimRemarksRequestSchema = z.object({
  claimTypeId: z.number(),
  orderId: z.number().optional(),
  type: z.string(),
  claimModeId: z.number().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const ClaimRemarkSchema = z.object({
  claimId: z.string(),
  remark: z.string(),
  claimModeId: z.string(),
  createdAt: z.string(),
  createdBy: z.number(),
  createdByUser: z.string(),
});

export const GetClaimRemarksResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    remarks: z.array(ClaimRemarkSchema),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

// 🆕 Get Claim Details
export interface GetClaimDetailsRequest {
  claimId: number;
}

export interface GetClaimDetailsResponse {
  claimId: number;
  claimNo: string;
  claimModeId?: number;
  createdDate?: string;
  details: {
    orderId: number;
    orderNo: string;
    docTypes: string[];
    uploadedFiles: {
      fileName: string;
      docType: string;
      uploadedAt: string;
      uploadedBy?: string;
      fileUrl?: string;
    }[];
  }[];
}

export const ClaimDocumentItemSchema = z.object({
  id: z.string(),
  claimId: z.string(),
  orderId: z.string().nullable(),
  documentType: z.string(),
  fileName: z.string(),
  filePath: z.string().url(),
  supplyMode: z.string(),
  supplyModeCode: z.string(),
});

export const ClaimDocumentListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  // data: z.array(ClaimDocumentItemSchema),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    details: z.array(ClaimDocumentItemSchema),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const ClaimDocumentListRequestSchema = z.object({
  claimId: z.number().optional(),
  claimModeId: z.number().optional(),
  orderId: z.number().optional(),
});

export const DivisionSchema = z.object({
  divisonId: z.number(),
  divisonName: z.string(),
});

export const OrderItemSchema = z.object({
  id: z.string(),
  orderNo: z.string(),
  divisons: z.array(DivisionSchema),
  podcount: z.string(),
  invoicecount: z.string(),
  statusName: z.string(),
  customerId: z.string(),
  distributorId: z.string(),
  statusId: z.string(),
  shortsupplycount: z.string(),
});

export const GetCustomerOrderListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(OrderItemSchema),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});


const ClaimItemSchema = z.object({
  claimId: z.number(),
  claimNo: z.string(),
});

const ClaimDetailsSchema = z.object({
  customerId: z.string(),
  claims: z.array(ClaimItemSchema),
  claimedamount: z.string(),
  podcount: z.string(),
  invoicecount: z.string(),
});

export const PendingCustomerSchema = z.object({
  customer_code: z.string(),
  customer_id: z.string(),
  customer_name: z.string(),
  customer_type_id: z.string(),
  customer_type_code: z.string(),
  customer_type_name: z.string(),
  order_count: z.string(),
  order_value: z.string().optional(),
  claim: ClaimDetailsSchema,
});

export const ClaimsPendingListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customers: z.array(PendingCustomerSchema),
    total: z.number().nullable(),
    page: z.number(),
    pageSize: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const LatestWorkflowDraftRequestSchema = z.object({
  actionId: z.number(),
  draftId: z.number(),
});

export const ClaimsPendingListRequestSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  orgCode: z.string(),
  customerId: z.string().optional(),
  search: z.string().optional(),
  claimId: z.number().optional(),
  subType: z.string().optional(),
});

export const ChargebackListRequestSchema = z.object({
  distributorId: z.number(),
  page: z.number(),
  limit: z.number(),
  pageType: z.number(),
  status: z.array(z.number()),
});
export const WorkflowActionRequestSchema = z.object({
  stepOrder: z.number(),
  parallelGroup: z.number(),
  action: z.enum(Object.values(ApprovalAction) as [string, ...string[]]),
  actorId: z.number(),
  comments: z.string().optional().nullable(),
  dataChanges: z.record(z.any()),
});

export const BulkActionDetailsSchema = z.object({
  instanceId: z.number(),
  action: WorkflowActionRequestSchema,
});

export const BulkActionRequestSchema = z.object({
  actions: z.array(BulkActionDetailsSchema),
});

export const AuditLogRequestSchema = z.object({
  moduleRecordIds: z.array(z.number().int()).nonempty(),
  moduleName: z.array(z.string()).nonempty(),

});

export type WorkflowActionRequest = z.infer<typeof WorkflowActionRequestSchema>;
export type ClaimListItem = z.infer<typeof ClaimListItemSchema>;
export type GetClaimsListRequest = z.infer<typeof GetClaimsListRequestSchema>;
export type GetClaimsListResponse = z.infer<typeof GetClaimsListResponsechema>;
export type GetChargebackClaimsListRequest = z.infer<typeof GetChargebackClaimsListRequestSchema>;
export type GetChargebackClaimsListResponse = z.infer<typeof GetChargebackClaimsListResponseSchema>;
export type AddClaimRemarkRequest = z.infer<typeof AddClaimRemarkRequestSchema>;
export type AddClaimRemarkResponse = z.infer<typeof AddClaimRemarkResponseSchema>;
export type GetClaimRemarksRequest = z.infer<typeof GetClaimRemarksRequestSchema>;
export type GetClaimRemarksResponse = z.infer<typeof GetClaimRemarksResponseSchema>;
export type ClaimDocumentItem = z.infer<typeof ClaimDocumentItemSchema>;
export type ClaimDocumentListResponse = z.infer<typeof ClaimDocumentListResponseSchema>;
export type ClaimDocumentListRequest = z.infer<typeof ClaimDocumentListRequestSchema>;
export type DownloadClaimDocumentRequest = z.infer<typeof DownloadClaimDocumentRequestSchema>;
export type DownloadClaimDocumentResponse = z.infer<typeof DownloadClaimDocumentResponseSchema>;
export type AddClaimDetailRemarkRequest = z.infer<typeof AddClaimDetailRemarkRequestSchema>;
export type AddClaimDetailRemarkResponse = z.infer<typeof AddClaimDetailRemarkResponseSchema>;
export type GetCustomerOrderListResponse = z.infer<typeof GetCustomerOrderListResponseSchema>;
export type ClaimsPendingListResponse = z.infer<typeof ClaimsPendingListResponseSchema>;
export type LatestWorkflowDraftRequest = z.infer<typeof LatestWorkflowDraftRequestSchema>;
export type ClaimsPendingListRequest = z.infer<typeof ClaimsPendingListRequestSchema>;
export type ChargebackListRequest = z.infer<typeof ChargebackListRequestSchema>;
export type BulkActionRequest = z.infer<typeof BulkActionRequestSchema>;
export type AuditLogRequest = z.infer<typeof AuditLogRequestSchema>;


export const ClaimPodInvoiceRequestSchema = z.object({
  orderId: z.number(),
  productId: z.number(),
  documentType: z.array(z.enum(["POD", "INVOICE"]))
});

export const ClaimPodInvoiceResponseSchema = z.object({
  pts: z.string(),
  invoiceNumber: z.string(),
  invoicedQty: z.number(),
  productCode: z.string(),
  productId: z.string(),
  orderId: z.string(),
  distributorSupplyRate: z.string(),
  batchNumber: z.string(),
  batchNo: z.string().nullable(),
  claimedAmount: z.string(),
  documentType: z.string(),
  invoiceTime: z.string(),
  createdDate: z.string(),
  updatedDate: z.string(),
  modifiedQty: z.number().nullable(),
  modifiedSupplyRate: z.string().nullable(),
  id: z.number(),
});


export const ClaimProductSchema = z.object({
  claimedQty: z.number().nullable(),
  distributorSupplyRate: z.number().nullable(),
});

export const ClaimDetailItemSchema = z.object({
  claimId: z.number().nullable(),
  claimDetailId: z.number().nullable(),
  orderId: z.number().nullable(),
  batchCode: z.string(),
  // statusId: z.number().nullable(),
  claimedQty: z.number().nullable(),
  productId: z.number().nullable(),
  distributorSupplyRate: z.number().nullable(),

  // products: z.array(ClaimProductSchema).nullable().optional(),
});

export const UpdateClaimDetailsSchema = z.object({
  claimDetails: z.array(ClaimDetailItemSchema),
  status: z.any().nullable()
});

export const GetClaimsDetailsRequestSchema = z.object({
  claimId: z.number().nullable(),
  claimModeId: z.number(),
  page: z.number(),
  limit: z.number(),
  pageType: z.number(),
  orderIds: z.array(z.number()).nullable().optional(),
});

export const ClaimsDivisionSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  headerDivisionCode: z.string(),
  headerDivisionNamme: z.string(),
  totalDistributors: z.number(),
  organizationCode: z.string(),
});

export const ProductSchema = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  isActive: z.boolean(),
  divisionId: z.number(),
  division: ClaimsDivisionSchema,
});

export const PrimaryInvoiceDetailSchema = z.object({
  claimDetailId: z.string(),
  claimId: z.string(),
  invoiceId: z.string(),
  invoiceItemId: z.string(),
  batchNo: z.string(),
  invoiceNumber: z.string(),
  invoiceStatus: z.string(),
  invoiceDate: z.string(), // ISO string
  claimedQty: z.number(),
  invoiceQty: z.number(),
  remainingQty: z.number(),
  processedQty: z.number(),
  inProcessQty: z.number(),
  pickQty: z.number(),
  balanceQty: z.number(),
  returnQty: z.number(),
});

export const ClaimLineSchema = z.object({
  orderId: z.string(),
  orderDate: z.string(),
  orderNo: z.string(),
  claimDetailId: z.string(),
  batchCode: z.string(),
  claimedQty: z.number(),
  alreadyClaimedQty: z.number(),
  claimedAmount: z.number(),
  distributorSupplyRate: z.string(),
  productId: z.string(),
  orderlineId: z.string(),
  orderQty: z.number(),
  currentQty: z.number(),
  balanceQty: z.number(),
  freeQty: z.number(),
  tax: z.number(),
  approvedRate: z.number(),
  invoicedQty: z.number().optional(),
  pts: z.number().optional(),
  product: ProductSchema,
  isVerified: z.number().optional(),
  primaryInvoiceDetails: z.array(PrimaryInvoiceDetailSchema).optional(),
});


export const CustomerSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  cityName: z.string(),
});

export const DistributorSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  cityName: z.string(),
});

export const OrderSchema = z.object({
  orderId: z.string(),
  orderDate: z.string(),
  orderNo: z.string(),
  specialPrice: z.number().nullable(),
  discount: z.number().nullable(),
  supplyMode: z.string(),
  supplyModeCode: z.string(),
  claimedValue: z.number(),
  poNumber: z.string(),
  batchCount: z.number(),
  ocrDetails: z.object({
    POD: z.array(z.string()).optional(),
    INVOICE: z.array(z.string()).optional()
  }).optional(),
  podCount: z.number(),
  invoiceCount: z.number(),
  customer: CustomerSchema,
  distributor: DistributorSchema,
  claimLines: z.array(ClaimLineSchema),
});

export const WorkflowInstanceSchema = z.object({
  id: z.string(),
  moduleName: z.string(),
  moduleRecordId: z.string(),
  status: z.string(),
});

export const StepInstanceSchema = z.object({
  id: z.string(),
  instanceId: z.string(),
  parallelGroup: z.number(),
  stepOrder: z.number(),
  status: z.string(),
  stepInstanceStatus: z.string(),
  approverType: z.string(),
  assignedUserId: z.string(),
  claimedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  approverValue: z.string(),
  instanceStatus: z.string(),
  isFinal: z.boolean(),
});

export const ClaimDetailsListSchema = z.object({
  claimId: z.string(),
  claimNo: z.string(),
  parentClaimId: z.number().optional(),
  createdDate: z.string(),
  updatedDate: z.string(),
  customerId: z.string(),
  distributorId: z.string(),
  orderId: z.string(),
  orderNo: z.string(),
  orderDate: z.string(),
  rcDetailsId: z.any().nullable(),
  totalOrderValue: z.number(),
  ordersCount: z.number(),
  statusId: z.string().nullable(),
  statusName: z.string().nullable(),
  statusCode: z.string().nullable(),
  isMissed: z.boolean().nullable(),
  isDispute: z.boolean().nullable(),
  instance: z.object({
    workflowInstance: WorkflowInstanceSchema,
    stepInstances: z.array(StepInstanceSchema),
  }).nullable(),
  orders: z.array(OrderSchema),
  latestDraftData: z.any().array(),
  organizationCode: z.string(),
});

export const GetClaimsDetailsResponseSchema = z.object({
  data: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    details: ClaimDetailsListSchema,
  })
});

export const OcrDetailsSchema = z.object({
  IRNNumber: z.string(),
  CustomerName: z.string(),
  BuyerGSTOrPAN: z.string(),
  DTInvoiceDate: z.string(),
  DTInvoiceNumber: z.string(),
});

const StepSchema = z.object({
  id: z.string(),
  instanceId: z.string(),
  parallelGroup: z.number(),
  stepOrder: z.number(),
  status: z.string(),
  stepInstanceStatus: z.string(),
  assignedUserId: z.string(),
  claimedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  approverType: z.string(),
  approverValue: z.string(),
  instanceStatus: z.string(),
  isFinal: z.boolean()
});

const WorkflowDetails = z.object({
  stepOrder: z.string(),
  stepName: z.string(),
  headerName: z.number(),
  approverType: z.number(),
  status: z.string(),
  comments: z.string(),
  actedAt: z.string(),
  actions: z.array(z.any()),
});

export const DocumentItemSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  claimId: z.number().optional(),
  documentType: z.string(),
  fileName: z.string(),
  invoiceNumber: z.string(),
  invoiceDate: z.string(),
  invNumberModifed: z.boolean(),
  invDateModifed: z.boolean(),
  filePath: z.string(),
  ocrDetails: OcrDetailsSchema,
  statusId: z.number(),
  submittedTime: z.string(),
  statusCode: z.string(),
  statusName: z.string(),
  instance: z.array(StepSchema),
  workflowDetails: WorkflowDetails,
});

export const DocumentsSchema = z.object({
  POD: z.array(DocumentItemSchema).optional(),
  INVOICE: z.array(DocumentItemSchema).optional(),
});

export const DocumentDetailsItemSchema = z.object({
  id: z.string(),
  orderNo: z.string(),
  distributorId: z.number(),
  customerId: z.number(),
  claimId: z.any().optional().nullable(),
  createdDate: z.string(),
  documents: DocumentsSchema,
  orderType: z.string().optional(),
  originalFile: z.string().optional(),
  orderFilePath: z.string().optional(),
  s3Path: z.string().optional(),
  podExemption: z.object({
    distributorId: z.number(),
    isChargeBack: z.boolean(),
    isNetRate: z.boolean(),
  })
});

export const GetDocumentDetailsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(DocumentDetailsItemSchema),
  timestamp: z.string(),
  requestId: z.string(),
});

export const PodDetailsItemSchema = z.object({
  id: z.number(),
  pts: z.string(),
  invoiceNumber: z.string(),
  invoicedQty: z.number(),
  productCode: z.string(),
  productId: z.number(),
  orderId: z.number(),
  claimDocumentId: z.number(),
  distributorSupplyRate: z.string(),
  batchNumber: z.string(),
  createdBy: z.number(),
  updatedBy: z.number(),
  modifiedQty: z.number().optional(),
  modifiedSupplyRate: z.union([z.string(), z.number()]).optional(),
});

export const InvoiceDetailsItemSchema = z.object({
  id: z.number(),
  pts: z.string(),
  invoiceNumber: z.string(),
  invoicedQty: z.number(),
  productCode: z.string(),
  productId: z.number(),
  orderId: z.number(),
  claimId: z.number().nullable(),
  claimDocumentId: z.number(),
  distributorSupplyRate: z.string(),
  batchNumber: z.string(),
  createdBy: z.number(),
  updatedBy: z.number(),
  modifiedQty: z.number().optional(),
  modifiedSupplyRate: z.union([z.string(), z.number()]).optional(),
});

export const DocumentsLineDataSchema = z.object({
  podDetails: z.array(PodDetailsItemSchema),
  invoiceDetails: z.array(InvoiceDetailsItemSchema),
});

export const GetDocumentsLineResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: DocumentsLineDataSchema,
  timestamp: z.string(),
  requestId: z.string(),
});

export const GetDocumentsLineRequestSchema = z.object({
  orderId: z.number(),
  claimId: z.number().optional(),
  productId: z.number(),
  documentType: z.array(z.enum(["POD", "INVOICE"])),
});

export const UpdateInvoicePodDetailsSchema = z.object({
  orderId: z.number(),
  claimId: z.number(),
  docType: z.enum(["POD", "INVOICE"]),
  directUpdate: z.boolean().optional(),
  data: z.array(
    z.object({
      id: z.number(),
      modifiedQty: z.number(),
      modifiedSupplyRate: z.union([z.string(), z.number()]),
      orderId: z.number().optional(),
      batchNo: z.string().optional(),
      productCode: z.string().optional(),
      type: z.string().optional()
    })
  )
});

export const UpdateDocumentsDetailsSchema = z.object({
  documentId: z.number(),
  invNumber: z.string(),
  invDate: z.string()
});

export const PodApprovalPendingListRequestSchema = z.object({
  page: z.number(),
  limit: z.number(),
  datefilter: z.string()
});

const PodsSchema = z.record(
  z.string(),
  z.array(StepSchema)
);

export const PodApprovalDetailSchema = z.object({
  orderId: z.string(),
  orderNo: z.string(),
  podIds: z.array(z.number()),
  pods: PodsSchema
});

const FilterSchema = z.object({
  key: z.string(),
  value: z.string(),
  label: z.string()
});

const CountInfoSchema = z.record(
  z.string(),
  z.number()
);

const PodApprovalPendingListDataSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  details: z.array(PodApprovalDetailSchema),
  filter: z.array(FilterSchema),
  countInfo: CountInfoSchema
});

export const PodApprovalPendingListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: PodApprovalPendingListDataSchema,
  timestamp: z.string(),
  requestId: z.string()
});

const PodExemptionSchema = z.object({
  distributorId: z.number(),
  isChargeBack: z.boolean(),
  isNetRate: z.boolean(),
});

const PodExemptionDataSchema = z.union([
  z.array(PodExemptionSchema),
  z.record(PodExemptionSchema),
]);

const PodExemptionResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: PodExemptionDataSchema,
  timestamp: z.string(),
  requestId: z.string(),
});

const CommonAPIResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const InvoiceDetailsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(PrimaryInvoiceDetailSchema),
  timestamp: z.string(),
  requestId: z.string(),
});

export const PodExemptionItemSchema = z.object({
  distributorId: z.number(),
  isChargeBack: z.boolean().optional(),
  isNetRate: z.boolean().optional(),
});

export const PodExemptionRequestSchema = z.object({
  data: z.array(PodExemptionItemSchema),
});

// infer types
export type ClaimProductItem = z.infer<typeof ClaimProductSchema>;
export type ClaimDetailItem = z.infer<typeof ClaimDetailItemSchema>;
export type UpdateClaimDetailsRequest = z.infer<typeof UpdateClaimDetailsSchema>;
export type ClaimPodInvoiceRequest = z.infer<typeof ClaimPodInvoiceRequestSchema>;
export type ClaimPodInvoiceResponse = z.infer<typeof ClaimPodInvoiceResponseSchema>;
export type GetClaimsDetailsRequest = z.infer<typeof GetClaimsDetailsRequestSchema>;
export type GetClaimsDetailsResponse = z.infer<typeof GetClaimsDetailsResponseSchema>;
export type GetDocumentDetailsResponse = z.infer<typeof GetDocumentDetailsResponseSchema>;
export type GetDocumentsLineResponse = z.infer<typeof GetDocumentsLineResponseSchema>;
export type GetDocumentsLineRequest = z.infer<typeof GetDocumentsLineRequestSchema>;
export type UpdateInvoicePodDetailsRequest = z.infer<typeof UpdateInvoicePodDetailsSchema>;
export type UpdateDocumentsDetailsRequest = z.infer<typeof UpdateDocumentsDetailsSchema>;
export type PrimaryInvoiceDetails = z.infer<typeof PrimaryInvoiceDetailSchema>;
export type PodApprovalPendingListRequest = z.infer<typeof PodApprovalPendingListRequestSchema>;
export type PodApprovalPendingListResponse = z.infer<typeof PodApprovalPendingListResponseSchema>;
export type PodApprovalDetails = z.infer<typeof PodApprovalDetailSchema>;
export type PodExemptionResponse = z.infer<typeof PodExemptionResponseSchema>;
export type CommonAPIResponse = z.infer<typeof CommonAPIResponseSchema>;
export type PodExemptionRequest = z.infer<typeof PodExemptionRequestSchema>;
export type InvoiceDetailsResponse = z.infer<typeof InvoiceDetailsResponseSchema>;


