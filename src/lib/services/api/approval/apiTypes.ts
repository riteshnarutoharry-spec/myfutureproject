import { z } from "zod";


export const workflowActionsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const workflowActionsRequestSchema = z.object({
  instanceId: z.number(),
  action: z.string(),
  parallelGroup: z.number(),
  comments: z.string().optional(),
  stepOrder: z.number(),
  actorId: z.number(),
  dataChanges: z.object({}).optional()
});

export const saveDraftRequestSchema = z.object({
  instanceId: z.number(),
  parallelGroup: z.number(),
  comments: z.string().optional(),
  stepOrder: z.number(),
  actorId: z.number(),
  dataChanges: z.object({}).optional()
});

export const ChangeOrderQuantityRequestSchema = z.object({
  orderId: z.number(),
  orderLineId: z.number(),
  productId: z.number(),
  cfaId: z.number(),
  divisionId: z.number(),
  qty: z.number().optional(),
  productCode: z.string(),
  isNew: z.boolean(),
  isDeleted: z.boolean()
});

export const ReassignRequestSchema = z.object({
  stepOrder: z.number(),
  parallelGroup: z.number(),
  actorId: z.number(),
  reason: z.string(),
  dataChanges: z.record(z.any()),
  instanceId: z.number(),
});

export const SystemRejectSchema = z.object({
  moduleRecordId: z.number(), // required (no default)
  rejectionReason: z.string().default("Child Customer Linkage Rejected").optional(),
  rejectedBySystem: z.boolean().default(false).optional(),
  customerWorkflow: z.boolean().default(true).optional(),
  orderWorkflow: z.boolean().default(false).optional(),
  claimsWorkflow: z.boolean().default(false).optional(),
  pricingWorkflow: z.boolean().default(false).optional(),
});

export type SystemRejectPayload = z.infer<typeof SystemRejectSchema>;
export type reassignRequest = z.infer<typeof ReassignRequestSchema>;
export type workFlowActionsResponse = z.infer<typeof workflowActionsResponseSchema>;
export type workFlowActionsRequest = z.infer<typeof workflowActionsRequestSchema>;
export type saveDraftRequest = z.infer<typeof saveDraftRequestSchema>
export type ChangeOrderQuantityRequest = z.infer<typeof ChangeOrderQuantityRequestSchema>


