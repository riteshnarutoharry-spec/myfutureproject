import { z } from "zod";

// Customer Subcategory Schema
const CustomerSubcategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string().nullable(),
});

// Customer Category Schema
const CustomerCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
  customerSubcategories: z.array(CustomerSubcategorySchema),
});

// Customer Type Schema
const CustomerTypeSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
  customerCategories: z.array(CustomerCategorySchema),
});

// Main Data Schema
const DataSchema = z.object({
  customerType: z.array(CustomerTypeSchema),
});

// Complete API Response Schema
const CustomerApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: DataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const CustomersListRequestSchema = z.object({
  typeId: z.number().optional(),
  typeCode: z.string().optional(),
  categoryId: z.number().optional(),
  categoryCode: z.string().optional(),
  subCategoryId: z.number().optional(),
  subCategoryCode: z.string().optional(),
  statusId: z.array(z.number()).optional(),
  excludedStatusIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  stateId: z.number().optional(),
  cityId: z.number().optional(),
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  searchText: z.string().optional(),
  page: z.number().optional().default(1),
  limit: z.number().optional().default(20),
  sortBy: z.string().optional().default("createdDate"),
  sortDirection: z.enum(["ASC", "DESC"]).optional().default("DESC"),
  stationCode: z.string().optional(),
  customerGroupId: z.number().optional(),
});

export const CustomerSchema = z.object({
  customerId: z.string(),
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
});

export const CustomerListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customers: z.array(CustomerSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const CreateCustomerApiRequestSchema = z.object({
  typeId: z.number().nullable(),
  categoryId: z.number().nullable(),
  subCategoryId: z.number().nullable(),
  licenceDetails: z
    .object({
      licence: z
        .array(
          z.object({
            licenceTypeId: z.number().nullable(),
            licenceNo: z.string().nullable(),
            licenceValidUpto: z.preprocess(
              (val) => (val instanceof Date ? val.toISOString() : val),
              z.string().datetime().nullable()
            ),
          })
        )
        .default([]),
      registrationDate: z.string().datetime().nullable(),
    })
    .nullable()
    .optional(),
  // customerId: z.number().nullable(),
  // customerDocIds: z.array(z.number().nullable()).nullable(),
  isBuyer: z.boolean().nullable(),
  customerGroupId: z.number().nullable(),
  generalDetails: z
    .object({
      name: z.string().nullable(),
      shortName: z.string().nullable(),
      address1: z.string().nullable(),
      address2: z.string().nullable(),
      address3: z.string().nullable(),
      address4: z.string().nullable(),
      pincode: z.number().nullable(),
      area: z.string().nullable(),
      cityId: z.number().nullable(),
      stateId: z.number().nullable(),
      ownerName: z.string().nullable(),
      clinicName: z.string().nullable(),
      specialist: z.string().nullable(),
    })
    .nullable(),
  securityDetails: z
    .object({
      mobile: z.string().nullable(),
      email: z.string().nullable(),
      panNumber: z.string().nullable(),
      gstNumber: z.string().nullable(),
    })
    .nullable(),
  mapping: z
    .object({
      hospitalIds: z.array(z.number().nullable()).nullable(),
      doctorIds: z.array(z.number().nullable()).nullable(),
      pharmacyIds: z.array(z.number().nullable()).nullable(),
      groupHospitalIds: z
        .array(
          z.object({
            hospitalId: z.number().nullable(),
            pharmacies: z
              .array(
                z.object({
                  pharmacyId: z.number().nullable(),
                })
              )
              .nullable(),
          })
        )
        .nullable(),
    })
    .nullable(),
  suggestedDistributors: z
    .array(
      z.object({
        distributorCode: z.string().nullable(),
        distributorName: z.string().nullable(),
        city: z.string().nullable(),
        customerId: z.number().nullable(),
      })
    )
    .nullable(),
});

const CreateCustomerApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  data: z.object({
    id: z.number(),
    message: z.string(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const licenceRequestSchema = z.object({
  typeId: z.number(),
  categoryId: z.number().nullable(),
  subCategoryId: z.number().nullable(),
});

const docTypeSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
});

const licenceDataSchema = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
  docTypeId: z.number(),
  docType: z.array(docTypeSchema),
});

const licenceResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(licenceDataSchema),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

const uploadDocRequestSchema = z.object({
  docTypes: z.array(z.coerce.number()),
  files: z.instanceof(File).nullable(),
  typeId: z.coerce.number().optional(),
  categoryId: z.coerce.number().optional(),
  subCategoryId: z.coerce.number().optional(),
  customerId: z.coerce.number().optional(),
})
// const uploadDocDataSchema = z.object({
//   s3Path: z.string().url(),
//   docTypeId: z.number(),
//   fileName: z.string(),
//   customerId: z.number(),
//   id: z.number(),
//   createdDate: z.string().datetime(),
//   createdBy: z.string().nullable(),
//   modifiedDate: z.string().datetime(),
//   modifiedBy: z.string().nullable(),
//   isActive: z.boolean(),
// });
const uploadDocResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  // data: z.array(uploadDocDataSchema),
  data: z.array(z.any()),
  error: z.string(),
  path: z.string(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

const CustomerGroupSchema = z.object({
  customerGroupId: z.number(),
  customerGroupCode: z.string(),
  customerGroupName: z.string(),
});

const CustomerGroupApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(CustomerGroupSchema),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const downloadDocRequestSchema = z.object({
  s3Path: z.string().min(1, "s3Path is required"),
});

export const downloadDocResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const getCustomerDetailsRequestSchema = z.object({
  id: z.number(),
  isStaging: z.boolean().optional(),
});

const SecurityDetailsSchema = z.object({
  email: z.string().email(),
  mobile: z.string(),
  panNumber: z.string(),
  gstNumber: z.string(),
});

const GroupDetailsSchema = z.object({
  customerGroupId: z.number(),
  customerGroupName: z.string(),
});

const GeneralDetailsSchema = z.object({
  customerName: z.string(),
  shortName: z.string(),
  address1: z.string(),
  address2: z.string(),
  address3: z.string(),
  address4: z.string(),
  pincode: z.number(),
  area: z.string(),
  cityId: z.number(),
  cityName: z.string(),
  stateId: z.number(),
  stateName: z.string(),
  ownerName: z.string(),
  clinicName: z.string(),
  specialist: z.string(),
});

const LicenceSchema = z.object({
  licenceTypeId: z.number(),
  licenceNo: z.string(),
  licenceValidUpto: z.string(), // ISO datetime string
  licenceTypeName: z.string(),
  licenceTypeCode: z.string(),
  docTypeId: z.number(),
});

const LicenceDetailsSchema = z.object({
  licence: z.array(LicenceSchema),
  registrationDate: z.string(),
});

const DocTypeSchema = z.object({
  s3Path: z.string().url(),
  doctypeId: z.string(),
  doctypeName: z.string(),
  fileName: z.string(),
  docId: z.string(),
});

const SuggestedDistributorSchema = z.object({
  customerId: z.string(),
  distributorCode: z.string(),
  distributorName: z.string(),
  city: z.string(),
});

const MappingItemSchema = z.object({
  id: z.string(),
  typeId: z.number(),
  categoryId: z.number(),
  subCategoryId: z.number(),
  customerCode: z.string().nullable(),
  stationCode: z.string(),
  customerName: z.string(),
});

const MappingSchema = z.object({
  hospitals: z.array(z.unknown()),
  doctors: z.array(z.unknown()),
  pharmacy: z.array(z.unknown()),
  groupHospitals: z.array(MappingItemSchema),
});

const CustomerDetailsSchema = z.object({
  id: z.string(),
  typeId: z.number(),
  customerType: z.string(),
  customerTypeCode: z.string(),
  categoryId: z.number(),
  customerCategory: z.string(),
  customerCategoryCode: z.string(),
  subCategoryId: z.number(),
  customerSubcategory: z.string(),
  customerSubcategoryCode: z.string(),
  customerCode: z.string().nullable(),
  isBuyer: z.boolean(),
  isEmailVerified: z.boolean(),
  isMobileVerified: z.boolean(),
  stationCode: z.string().nullable(),
  isExisting: z.boolean(),
  securityDetails: SecurityDetailsSchema,
  groupDetails: GroupDetailsSchema,
  generalDetails: GeneralDetailsSchema,
  licenceDetails: LicenceDetailsSchema,
  docType: z.array(DocTypeSchema),
  suggestedDistributors: z.array(SuggestedDistributorSchema),
  mapping: MappingSchema,
});

const getCustomerDetailsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: CustomerDetailsSchema,
  timestamp: z.string(),
  requestId: z.string(),
});

const customerStatusResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(z.object({
    code: z.string(),
    id: z.number(),
    name: z.string()
  })),
  timestamp: z.string(),
  requestId: z.string(),
});

const RegisterCustomerResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const RegisterCustomerRequestSchema = z.object({
  customerId: z.number(),
  isRegister: z.boolean(),
  isExisting: z.boolean()
});

const DownloadS3FileRequestSchema = z.object({
  s3FileLink: z.string()
});

const DownloadS3FileResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const DeleteDraftRequestSchema = z.object({
  customerId: z.number()
});

const DeleteDraftResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    message: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const FormDataSchema = z.object({
  id: z.number(),
  createdDate: z.string(),
  createdBy: z.number(),
  modifiedDate: z.string(),
  latestModifiedDate: z.string().optional(),
  modifiedBy: z.number(),
  formName: z.string(),
  moduleName: z.string(),
  description: z.string(),
  isActive: z.boolean(),
  activeSettings: z.any().nullable(),
  action: z.any().nullable()
});

export const formListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(FormDataSchema),
  timestamp: z.string(),
  requestId: z.string(),
});

export const formSelectionSchema = z.object({
  label: z.string(),
  value: z.string(),
  typeId: z.number(),
  typeCode: z.string(),
  formId: z.number(),
  categoryId: z.number().optional(),
  categoryCode: z.string().optional(),
  subcategoryId: z.number().optional(),
  subCategoryCode: z.string().optional(),
  code: z.string().optional(),
});

export const validationRuleSchema = z.object({
  ruleId: z.number(),
  ruleType: z.string(),
  ruleValue: z.string().optional(),
  errorMessage: z.string(),
  ruleOrder: z.number(),
});

export const visibilityConditionSchema = z.object({
  type: z.array(z.string()),
  category: z.array(z.string()),
  subCategory: z.array(z.string()),
});

export const formAttributeSchema = z.object({
  attributeId: z.number(),
  attributeFormId: z.number(),
  attributeKey: z.string(),
  attributeName: z.string(),
  attributeType: z.string(),
  section: z.string(),
  isMandatory: z.boolean(),
  isEnabled: z.boolean(),
  displayOrder: z.number(),
  visibilityCondition: visibilityConditionSchema,
  fieldAttributeKey: z.number().nullable(),
  validationRules: z.array(validationRuleSchema),
  disable: z.boolean().nullable(),
  readOnly: z.boolean().nullable(),
});

export const formAttributesResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(formAttributeSchema),
  timestamp: z.string(),
  requestId: z.string(),
});

export const attributeUpdateItemSchema = z.object({
  id: z.number(),
  isMandatory: z.boolean(),
});

export const attributeUpdateRequestSchema = z.array(attributeUpdateItemSchema);

export const attributeUpdateResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    message: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

// Type exports for TypeScript usage
export type CustomerSubcategory = z.infer<typeof CustomerSubcategorySchema>;
export type CustomerCategory = z.infer<typeof CustomerCategorySchema>;
export type CustomerType = z.infer<typeof CustomerTypeSchema>;
export type CustomerApiData = z.infer<typeof DataSchema>;
export type CustomerApiResponse = z.infer<typeof CustomerApiResponseSchema>;
export type CustomersListRequest = z.input<typeof CustomersListRequestSchema>;
export type CustomerListResponse = z.infer<typeof CustomerListResponseSchema>;
export type CreateCustomerApiRequest = z.infer<typeof CreateCustomerApiRequestSchema>;
export type CreateCustomerApiResponse = z.infer<typeof CreateCustomerApiResponseSchema>;
export type LicenceRequest = z.input<typeof licenceRequestSchema>;
export type LicenceResponse = z.infer<typeof licenceResponseSchema>;
export type LicenceData = z.infer<typeof licenceDataSchema>;
export type DocType = z.infer<typeof docTypeSchema>;
export type UploadDocRequest = z.infer<typeof uploadDocRequestSchema>;
export type UploadDocResponse = z.infer<typeof uploadDocResponseSchema>;

export type CustomerGroup = z.infer<typeof CustomerGroupSchema>;
export type CustomerGroupApiResponse = z.infer<typeof CustomerGroupApiResponseSchema>;
export type DownloadDocRequest = z.infer<typeof downloadDocRequestSchema>;
export type DownloadDocResponse = z.infer<typeof downloadDocResponseSchema>;
export type GetCustomerDetailsRequest = z.infer<typeof getCustomerDetailsRequestSchema>;
export type GetCustomerDetailsResponse = z.infer<typeof getCustomerDetailsResponseSchema>;
export type CustomerDetailsSchemaType = z.infer<typeof CustomerDetailsSchema>;
export type CustomerStatusSchema = z.infer<typeof customerStatusResponseSchema>;

export type RegisterCustomerRequest = z.infer<typeof RegisterCustomerRequestSchema>;
export type RegisterCustomerResponse = z.infer<typeof RegisterCustomerResponseSchema>;
export type DownloadS3FileRequest = z.infer<typeof DownloadS3FileRequestSchema>;
export type DownloadS3FileResponse = z.infer<typeof DownloadS3FileResponseSchema>;
export type DeleteDraftRequest = z.infer<typeof DeleteDraftRequestSchema>;
export type DeleteDraftResponse = z.infer<typeof DeleteDraftResponseSchema>;
export type FormListResponse = z.infer<typeof formListResponseSchema>;
export type FormSelection = z.infer<typeof formSelectionSchema>;
export type FormAttributesResponse = z.infer<typeof formAttributesResponseSchema>;
export type FormAttributes = z.infer<typeof formAttributeSchema>;
export type AttributeUpdateResponse = z.infer<typeof attributeUpdateResponseSchema>;
export type AttributeUpdateRequest = z.infer<typeof attributeUpdateRequestSchema>;

export {
  CustomerSubcategorySchema,
  CustomerCategorySchema,
  CustomerTypeSchema,
  DataSchema,
  CustomerApiResponseSchema,
  licenceRequestSchema,
  licenceResponseSchema,
  licenceDataSchema,
  docTypeSchema,
  uploadDocRequestSchema,
  uploadDocResponseSchema,
  CustomerGroupSchema,
  CustomerGroupApiResponseSchema,
  customerStatusResponseSchema,
  DeleteDraftResponseSchema
};
