import { z } from "zod";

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
  assignedUserId: z.string(),
  claimedAt: z.string(),
  completedAt: z.string(),
  approverValue: z.string(),
  instanceStatus: z.string(),
  approverType: z.string().nullable(),
});

export const DivisionSchema = z.object({
  divisionId: z.number(),
  divisionName: z.string(),
  divisionCode: z.string(),
  cfaId: z.string().nullable(),
  cfaCode: z.string().nullable(),
  cfaName: z.string().nullable(),
  distributorId: z.number(),
  organizationCode: z.string(),
  customerId: z.number(),
  id: z.string(),
  isActive: z.boolean(),
  supplyModeId: z.number(),
});

export const DistributorSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  stateId: z.number().nullable(),
  email: z.string().nullable(),
  mobile1: z.string().nullable(),
  mobile2: z.string().nullable(),
  address1: z.string().nullable(),
  address2: z.string().nullable(),
  gstNumber: z.string().nullable(),
  panNumber: z.string().nullable(),
  stateName: z.string().nullable(),
  cityId: z.number().nullable(),
  cityName: z.string().nullable(),
  doctorSupplyMargin: z.string().nullable(),
  hospitalSupplyMargin: z.string().nullable(),
  licence20BNo: z.string().nullable(),
  licence21BNo: z.string().nullable(),
  expiryDate21B: z.string().nullable(),
  expiryDate20B: z.string().nullable(),
  inviteStatusName: z.string().nullable(),
  inviteStatusId: z.number(),
  distributorType: z.string(),
  typeId: z.number(),
  isActive: z.boolean(),
  divisions: z.array(DivisionSchema),
  divisionCount: z.number(),
  customerId: z.number(),
  supplyModeId: z.number(),
  organizationCodes: z.array(z.string()),
  mappedDivisionCount: z.number(),
});

export const customerSchema = z.object({
  customerId: z.string(),
  stgCustomerId: z.string().optional(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  email: z.string(),
  mobile: z.string(),
  cityId: z.number(),
  cityName: z.string(),
  stateId: z.number(),
  stateName: z.string(),
  typeId: z.number(),
  customerType: z.string(),
  customerTypeCode: z.string(),
  categoryId: z.number(),
  customerCategory: z.string().nullable(),
  customerCategoryCode: z.string().nullable(),
  subCategoryId: z.number(),
  customerSubcategory: z.string().nullable(),
  customerSubcategoryCode: z.string().nullable(),
  statusId: z.string(),
  statusName: z.string(),
  customerGroupId: z.number(),
  groupName: z.string(),
  groupCode: z.string(),
  action: z.string().optional(),
  instaceId: z.string().optional(),
  worfkFlowInstace: z.any(),
  stageId: z.array(z.number()).optional(),
  childStageId: z.array(z.string()).optional(),
  linkageCount: z.number().optional(),
  instance: z
    .object({
      workflowInstance: WorkflowInstanceSchema,
      stepInstances: z.array(StepInstanceSchema),
    })
    .optional(),
  distributor: DistributorSchema.optional(),
  isNew: z.boolean().optional(),
  isStaging: z.boolean().optional(),
});

export const filterSchema = z.object({
  key: z.string(),
  label: z.string(),
  type: z.enum(["single", "multiple"]),
  options: z.array(z.string()),
  default: z.any().optional(),
  searchValue: z.string().optional(),
  searchable: z.boolean().optional(),
  emptyMessage: z.string().optional(),
});

export const tabSchema = z.object({
  key: z.string(),
  value: z.string(),
  permission: z.union([z.string(), z.array(z.string())]).optional(),
});

export const StatusTypeSchema = z.object({
  key: z.number(),
  label: z.string(),
  value: z.string(),
});

export const SubCategorySchema = z.object({
  key: z.number(),
  label: z.string(),
  value: z.string(),
  code: z.string(),
  typeLabel: z.string(),
  typeId: z.number(),
  categoryId: z.number(),
  categoryLabel: z.string(),
});

export const typeSchema = z.object({
  key: z.number(),
  label: z.string(),
  value: z.string(),
  code: z.string(),
});

export const CategorySchema = z.object({
  key: z.number(),
  label: z.string(),
  value: z.string(),
  code: z.string(),
  typeLabel: z.string(),
  typeId: z.number(),
});

// Division Schema
const CompanyDivisionSchema = z.object({
  divisionCode: z.string(),
  divisionName: z.string(),
  divisionId: z.string(),
});

// Company User Schema
export const CompanyUserSchema = z.object({
  id: z.number(),
  divisionId: z.number(),
  userCode: z.string(),
  userName: z.string(),
  address: z.string().nullable(),
  email: z.string().email(),
  mobile: z.string(),
  designation: z.string().nullable(),
  designationCode: z.string().nullable(),
  stationCode: z.string().nullable(),
  isBlocked: z.boolean(),
  stateCode: z.string().nullable(),
  cityCode: z.string().nullable(),
  stateName: z.string().nullable(),
  cityName: z.string().nullable(),
  divisions: z.array(CompanyDivisionSchema),
});

export type State = {
  id: string;
  stateName: string;
};

export type City = {
  id: string;
  cityName: string;
};

const selectedCustomer = z.object({
  id: z.string(),
  customerId: z.string(),
  stgCustomerId: z.string().optional(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  cityId: z.number(),
  cityName: z.string(),
  stateId: z.number(),
  stateName: z.string(),
});

const selectedDistributor = z.object({
  id: z.number(),
  name: z.string(),
  distributorId: z.number().optional(),
  code: z.string().nullable(),
  cityName: z.string().optional(),
});

export type CompanyUser = z.infer<typeof CompanyUserSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type TypeSchema = z.infer<typeof typeSchema>;
export type SubCategory = z.infer<typeof SubCategorySchema>;
export type StatusType = z.infer<typeof StatusTypeSchema>;
export const filtersSchema = z.array(filterSchema);
export const tabsSchema = z.array(tabSchema);
export type Filter = z.infer<typeof filterSchema>;
export type CustomerSchema = z.infer<typeof customerSchema>;
export type Tab = z.infer<typeof tabSchema>;
export type SelectedCustomer = z.infer<typeof selectedCustomer>;
export type SelectedDistributor = z.infer<typeof selectedDistributor>;
