import { baseApi } from "@app/lib/rtk/baseApi";
import { BackendServiceURL } from "@app/lib/ENUM";
import { reassignRequest, saveDraftRequest, SystemRejectPayload, workFlowActionsRequest, workFlowActionsResponse } from "./apiTypes";
import { AuditLogRequest, BulkActionRequest } from "../claims/apiTypes";

const PREFIX = BackendServiceURL.APPROVAL

const url = (endpoint: string) => {
  return PREFIX + endpoint
}

export const approvalApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    workflowActions: build.mutation<workFlowActionsResponse, workFlowActionsRequest>({
      query({ instanceId, ...body }) {
        return {
          url: url(`/workflow-actions/${instanceId}`),
          method: "POST",
          body
        };
      },
    }),
    saveDraft: build.mutation<any, saveDraftRequest>({
      query(body) {
        return {
          url: url(`/workflow-actions/${body.instanceId}/draft-edit`),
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
    getDraft: build.query<any, any>({
      query({ id, userId }) {
        return {
          url: url(`/workflow-actions/${id}/latest-draft/${userId}`),
          method: "GET",
        };
      },
    }),
    getAuditComments: build.query<any, any>({
      query({ id, userId }) {
        return {
          url: url(`/workflow-actions/${id}/user-wise-audit`),
          method: "GET",
        };
      },
      keepUnusedDataFor: 0,
    }),
    getBulkComments: build.mutation<any, any>({
      query(body) {
        return {
          url: url(`/workflow-actions/bulk/customer/user-wise-audit`),
          method: "POST",
          body: {
            moduleRecordIds: body.moduleRecordIds,
            moduleName: body.moduleName,
          },
        };
      },
    }),
    reassign: build.mutation<any, reassignRequest>({
      query: ({ instanceId, ...body }) => ({
        url: `/approval/workflow-actions/${instanceId}/reassign`,
        method: "POST",
        body,
      }),
    }),
    systemReject: build.mutation<any, SystemRejectPayload>({
      query(body) {
        return {
          url: `/approval/workflow-instances/system-reject`,
          method: "POST",
          body: body,
        };
      },
    }),
    bulkSubmit: build.mutation<any, BulkActionRequest>({
      query(body) {
        return {
          url: `/approval/workflow-actions/bulk/submit`,
          method: "POST",
          body: body,
        };
      },
    }),
    auditLog : build.mutation <any,AuditLogRequest>({
      query(body){
        return {
          url:`/approval/customer-audit-log/bulk`,
          method:"POST",
          body:body,
        };
      },
    }),
  }),
});

export const { useWorkflowActionsMutation, useSaveDraftMutation, useGetDraftQuery, useGetAuditCommentsQuery, useLazyGetAuditCommentsQuery, useGetBulkCommentsMutation, useReassignMutation, useSystemRejectMutation,useBulkSubmitMutation,useAuditLogMutation } = approvalApi;
