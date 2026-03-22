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
  typeCode: z.array(z.string()).optional(),
  categoryId: z.number().optional(),
  categoryCode: z.array(z.string()).optional(),
  subCategoryId: z.number().optional(),
  subCategoryCode: z.array(z.string()).optional(),
  statusId: z.array(z.number()).optional(),
  excludedStatusIds: z.array(z.number()).optional(),
  statusIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  customerIds: z.array(z.number()).optional(),
  stateId: z.number().optional(),
  cityId: z.number().optional(),
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  searchText: z.string().optional(),
  customerGroupId: z.number().optional(),
  customerGroupIds: z.array(z.number()).optional(),
  page: z.number().optional().default(1),
  limit: z.number().optional().default(20),
  sortBy: z.string().optional().default("createdDate"),
  sortDirection: z.enum(["ASC", "DESC"]).optional().default("DESC"),
  stationCode: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  mappingFor: z.string().optional(),
  stationCodes: z.array(z.string()).optional(),
  isStaging: z.boolean().optional(),
});

export const CustomerStagedListRequestSchema = z.object({
  typeId: z.number().optional(),
  typeCode: z.array(z.string()).optional(),
  categoryId: z.number().optional(),
  categoryCode: z.array(z.string()).optional(),
  subCategoryId: z.number().optional(),
  subCategoryCode: z.array(z.string()).optional(),
  statusIds: z.array(z.number()).optional(),
  excludedStatusIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  searchText: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sortBy: z.string().optional().default("createdDate"),
  sortDirection: z.enum(["ASC", "DESC"]).optional().default("DESC"),
  stationCode: z.string().optional(),
  filter: z.string().optional(),
  customerGroupId: z.number().optional(),
  customerGroupIds: z.array(z.number()).optional(),
  customerIds: z.array(z.number()).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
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
  assignedUserId: z.string(),
  claimedAt: z.string(),
  completedAt: z.string(),
  approverValue: z.string(),
  instanceStatus: z.string(),
  approverType: z.string().nullable(),
});

export const instance = z.object({
  workflowInstance: WorkflowInstanceSchema,
  stepInstances: z.array(StepInstanceSchema),
});

export const CustomerSchema = z.object({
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
  isNew: z.boolean(),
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
  stageId: z.array(z.number()).optional(),
  childStageId: z.array(z.string()).optional(),
  showRowMark: z.boolean().optional(),
  instance: z
    .object({
      workflowInstance: WorkflowInstanceSchema,
      stepInstances: z.array(StepInstanceSchema),
    })
    .optional(),
  pharmacy: z.array(z.any()).optional(),
  allMandatoryDocsUploaded: z.boolean()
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

export const CustomerStagedListResponseSchema = z.object({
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
  customerId: z.number().nullable(),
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
    name: z.string(),
    generalDetails: z.any().optional(),
    message: z.string(),
    customerId: z.number(),
    isExisting: z.boolean(),
    isNew: z.boolean(),
    isStagingCustomer: z.boolean(),
    stgCustomerId: z.any().optional(),
    data: z.any().optional(),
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
  files: z.any().nullable(),
  typeId: z.coerce.number().optional(),
  categoryId: z.coerce.number().optional(),
  subCategoryId: z.coerce.number().optional(),
  customerId: z.coerce.number().optional(),
  isStaging: z.boolean(),
  isOcrRequired: z.boolean().default(true).optional(),
  selectedType: z.string().optional(),
  customerTypeId: z.number().optional(),
});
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
  statusCode: z.number().optional(),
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
  isCheckWorkflow: z.boolean().optional(),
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
  areaId: z.number(),
  cityId: z.number(),
  cityName: z.string(),
  stateId: z.number(),
  stateName: z.string(),
  ownerName: z.string(),
  clinicName: z.string(),
  specialist: z.string(),
  name: z.string().optional(),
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
  customerId: z.string(),
});

const SuggestedDistributorSchema = z.object({
  customerId: z.string(),
  distributorCode: z.string(),
  distributorName: z.string(),
  city: z.string(),
});
const DivitionSchema = z.object({
  divisionId: z.string(),
  divisionCode: z.string(),
  divisionName: z.string(),
});

const MappingItemSchema = z.object({
  id: z.string(),
  typeId: z.number(),
  categoryId: z.number(),
  subCategoryId: z.number(),
  customerCode: z.string().nullable(),
  stationCode: z.string(),
  customerName: z.string(),
  action: z.string().optional(),
  isApproved: z.boolean().optional(),
  isNew: z.boolean(),
  statusName: z.string().optional(),
  stageId: z.any(),
});

const pharmacySchema = z.object({
  customerId: z.string(),
  cityId: z.number(),
  typeId: z.number(),
  stateId: z.number(),
  cityName: z.string(),
  stateName: z.string(),
  categoryId: z.number(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  subCategoryId: z.number(),
  stationCode: z.string().nullable(),
  isActive: z.boolean(),
  isApproved: z.boolean(),
  action: z.string().optional(),
  isNew: z.boolean(),
  statusName: z.string().optional(),
  stageId: z.any()
});

const linkedDoctorSchema = z.object({
  customerId: z.string(),
  id: z.string(),
  cityId: z.number(),
  typeId: z.number(),
  stateId: z.number(),
  cityName: z.string(),
  stateName: z.string(),
  categoryId: z.number(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  subCategoryId: z.number(),
  stationCode: z.string().nullable(),
  isActive: z.boolean(),
  action: z.string().optional(),
  isApproved: z.boolean().optional(),
  isNew: z.boolean(),
  statusName: z.string().optional(),
  stageId: z.any()
});

const linkedPharmacySchema = z.object({
  customerId: z.string(),
  id: z.number().optional(),
  cityId: z.number(),
  typeId: z.number(),
  stateId: z.number(),
  cityName: z.string(),
  stateName: z.string(),
  categoryId: z.number(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  subCategoryId: z.number(),
  stationCode: z.string().nullable(),
  isActive: z.boolean(),
  pharmacy: z.array(pharmacySchema).optional(),
  action: z.string().optional(),
  isApproved: z.boolean().optional(),
  isNew: z.boolean(),
  statusName: z.string().optional(),
  stageId: z.any()
});

const MappingSchema = z.object({
  hospitals: z.array(linkedPharmacySchema),
  doctors: z.array(linkedDoctorSchema),
  // doctors: z.array(z.unknown()),
  pharmacy: z.array(pharmacySchema),
  groupHospitals: z.array(MappingItemSchema),
});

export const CustomerDetailsSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  typeId: z.number(),
  customerType: z.string(),
  customerTypeCode: z.string(),
  categoryId: z.number(),
  customerCategory: z.string(),
  customerCategoryCode: z.string(),
  createdBy: z.number(),
  subCategoryId: z.number(),
  customerSubcategory: z.string(),
  customerSubcategoryCode: z.string(),
  customerCode: z.string().nullable(),
  isBuyer: z.boolean(),
  isEmailVerified: z.boolean(),
  isMobileVerified: z.boolean(),
  isPanVerified: z.boolean().optional(),
  stationCode: z.string().nullable(),
  stationName: z.string().nullable(),
  isExisting: z.boolean(),
  securityDetails: SecurityDetailsSchema,
  groupDetails: GroupDetailsSchema,
  generalDetails: GeneralDetailsSchema,
  licenceDetails: LicenceDetailsSchema,
  docType: z.array(DocTypeSchema),
  suggestedDistributors: z.array(SuggestedDistributorSchema),
  divisions: z.array(DivitionSchema),
  distributors: z.any(),
  mapping: MappingSchema,
  action: z.string().optional(),
  statusId: z.string().optional(),
  customerGroupId: z.number().optional(),
  statusName: z.string().optional(),
  instance: z
    .object({
      workflowInstance: WorkflowInstanceSchema,
      stepInstances: z.array(StepInstanceSchema),
    })
    .optional(),
  isNew: z.boolean().optional(),
});

const DistributorDetailsSchema = z.object({
  id: z.number(),
  name: z.string(),
  principalId: z.number(),
  email: z.string(),
  mobile1: z.string(),
  mobile2: z.string(),
  cityId: z.number().nullable(),
  pinCode: z.string().nullable(),
  isActive: z.boolean(),
  cstNumber: z.string().nullable(),
  gstNumber: z.string().nullable(),
  code: z.string(),
  margin: z.string().nullable(),
  city: z.string().nullable(),
  cityName: z.string(),
  distributorId: z.number(),
  supplyModeId: z.number(),
  customerDistributorDivisionMargin: z.number(),
  divisionDetails: z.array(
    z.object({
      id: z.number(),
      divisionCode: z.string(),
      divisionName: z.string(),
      isActive: z.boolean(),
    })
  ),
});

const DistributorDivisionSchema = z.object({
  id: z.number(),
  code: z.string(),
  email: z.string(),
  mobile: z.string(),
  isActive: z.boolean(),
  distributorDetails: z.array(DistributorDetailsSchema),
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
  data: z.array(
    z.object({
      code: z.string(),
      id: z.number(),
      name: z.string(),
    })
  ),
  timestamp: z.string(),
  requestId: z.string(),
});

const citySchema = z.object({
  id: z.string(),
  cityName: z.string(),
});

const citiesDataSchema = z.object({
  cities: z.array(citySchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
});

const citiesResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: citiesDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const AreaSchema = z.object({
  label: z.string(),
  value: z.number(),
});

export const CitySchema = z.object({
  area: z.array(AreaSchema),
  label: z.string(),
  value: z.number(),
});

export const StateSchema = z.object({
  label: z.string(),
  value: z.number(),
  gstCode: z.string().optional(), // present in your sample, but may be absent elsewhere
});

export const cityStateOnPincodeDataSchema = z.object({
  cities: z.array(CitySchema),
  states: z.array(StateSchema),
});

export const cityAndStateOnPincodeResSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: cityStateOnPincodeDataSchema,
  timestamp: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid ISO timestamp",
  }),
  requestId: z.string(),
});

const citiesRequestseSchema = z.object({
  ids: z.string().optional(),
  stateIds: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  isActive: z.boolean().default(true).optional(),
});

const pincodeStateAndCitySchema = z.object({
  pinCode: z.number().optional(),
  cityId: z.number().optional(),
});

export const areaOnPincodeDataSchema = z.object({
  areas: z.array(AreaSchema),
});

const areasResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: areaOnPincodeDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const divisionSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  headerDivisionCode: z.string(),
  headerDivisionNamme: z.string(),
  totalDistributors: z.number(),

  ceoMargin: z.object({
    hospitalMargin: z.number(),
    doctorMargin: z.number(),
    id: z.string(),
  }),

  divisionMargin: z.object({
    hospitalMargin: z.number(),
    doctorMargin: z.number(),
    id: z.string(),
  }),
  principleId: z.number(),
  isActive: z.boolean(),
  ceoHospitalMargin: z.number(),
  ceoDoctorMargin: z.number(),
  ceoMarginId: z.string(),
  divHospitalMargin: z.number(),
  divDoctorMargin: z.number(),
  divMarginId: z.string(),
});

const divisionResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  // data: z.array(divisionSchema),
  data: z.object({
    divisions: z.array(divisionSchema),
    total: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const divisionRequestseSchema = z.object({
  ids: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  isActive: z.boolean().optional(),
});

const stateSchema = z.object({
  id: z.string(),
  stateName: z.string(),
});

const statesDataSchema = z.object({
  states: z.array(stateSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
});

const stateResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: statesDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const statesRequestseSchema = z.object({
  ids: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  isActive: z.boolean().optional(),
});

const divisions = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  cfaId: z.string(),
  cfaCode: z.string(),
  cfaName: z.string().nullable(),
  distributorId: z.number(),
  organizationCode: z.string().nullable(),
});

const distributorSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  stateId: z.number().nullable(),
  stateName: z.string().nullable(),
  cityId: z.number().nullable(),
  cityName: z.string().nullable(),
  email: z.string(),
  mobile1: z.string(),
  mobile2: z.string(),
  address1: z.string().nullable(),
  address2: z.string().nullable(),
  gstNumber: z.string().nullable(),
  panNumber: z.string().nullable(),
  pinCode: z.string().nullable(),
  doctorSupplyMargin: z.string().nullable(),
  hospitalSupplyMargin: z.string().nullable(),
  licence20BNo: z.string().nullable(),
  licence21BNo: z.string().nullable(),
  expiryDate20B: z.string().nullable(),
  expiryDate21B: z.string().nullable(),
  inviteStatusName: z.string(),
  inviteStatusId: z.number(),
  distributorType: z.string().nullable(),
  typeId: z.number(),
  type: z.number().optional(),
  isActive: z.boolean().nullable(),
  divisions: z.array(divisions),
  divisionCount: z.number(),
  actions: z.any().nullable(),
});
const distributordataSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  stateId: z.number().nullable(),
  stateName: z.string().nullable(),
  cityId: z.number().nullable(),
  cityName: z.string().nullable(),
  email: z.string(),
  mobile1: z.string(),
  mobile2: z.string(),
  address1: z.string().nullable(),
  address2: z.string().nullable(),
  gstNumber: z.string().nullable(),
  panNumber: z.string().nullable(),
  pinCode: z.string().nullable(),
  doctorSupplyMargin: z.string().nullable(),
  hospitalSupplyMargin: z.string().nullable(),
  licence20BNo: z.string().nullable(),
  licence21BNo: z.string().nullable(),
  expiryDate20B: z.string().nullable(),
  expiryDate21B: z.string().nullable(),
  s3Path20B: z.string().nullable(),
  s3Path21B: z.string().nullable(),
  undertakingS3Path: z.string().nullable(),
  inviteStatusName: z.string(),
  inviteStatusId: z.number(),
  distributorType: z.string().nullable(),
  typeId: z.number(),
  type: z.number().optional(),
  isActive: z.boolean().nullable(),
  divisions: z.array(divisions),
  divisionCount: z.number(),
});
const distributorsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    distributors: z.array(distributordataSchema),
    defaultDistributors: z.array(distributorSchema),
    total: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
const distributorsByIdResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    name: z.string(),
    distributorDocs: z.array(distributordataSchema),
    defaultDistributors: z.array(distributorSchema),
    total: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
const distributorsUploadResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    distributors: z.array(distributorSchema),
    defaultDistributors: z.array(distributorSchema),
    total: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
const distributorByDivisionsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(distributorSchema),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
const disributorByIdRequestseSchema = z.object({
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  type: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  stationCode: z.any().optional(),
});
const disributorRequestseSchema = z.object({
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  types: z.array(z.string()).optional(),
  cityIds: z.array(z.number()).optional(),
  type: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  stationCode: z.any().optional(),
  userId: z.number().optional(),
});

const disributorUploadRequestseSchema = z.object({
  divisionIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  stateIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  type: z.string().optional(),
  search: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  stationCode: z.any().optional(),
});

const disributorByDivisionRequestseSchema = z.object({
  divisionId: z.number().optional(),
  divisionCode: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

const generateOtpRequestSchema = z.object({
  customerId: z.number().optional(),
  mobile: z.string().optional(),
  email: z.string().optional(),
  typeId: z.number().optional()
});

const upsertMarginRequestSchema = z.object({
  margin: z.array(
    z.object({
      divisionId: z.number(),
      hospitalMargin: z.number().optional(),
      doctorMargin: z.number().optional(),
      divMarginId: z.number().optional(),
      ceoMarginId: z.number().optional(),
    })
  ),
  type: z.string(),
});

const validateOtpRequestSchema = z.object({
  otp: z.number(),
  customerId: z.number().optional(),
  mobile: z.string().optional(),
  email: z.string().optional(),
});

const customerBlockUnblockRequestSchema = z.object({
  customerId: z.array(z.number()),
  distributorId: z.number().optional(),
  isActive: z.boolean(),
});

const customerBlockUnblockResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

const generateOtpResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    id: z.number(),
    otp: z.number(),
    customerId: z.number().optional(),
    mobile: z.string(),
    email: z.string().nullable(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const otpValidationResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.boolean(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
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
  stgcustomerId: z.number().optional(),
  isRegister: z.boolean().optional(),
  isExisting: z.boolean(),
});

const DownloadS3FileRequestSchema = z.object({
  s3FileLink: z.string(),
});

const createCityScheme = z.object({
  stateId: z.any().optional(),
  name: z.any().optional(),
  area: z.any().optional(),
  pincode: z.any().optional(),
});

const createCityresScheme = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const DownloadS3FileResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const GetDistributorDivisionRequestSchema = z.object({
  id: z.string(),
});

const GetDistributorDivisionResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customer: DistributorDivisionSchema,
  }),
});

const getPreferedDistributorsRequestSchema = z.object({
  id: z.number(),
});

const PreferedDistributorsDetailsSchema = z.object({
  id: z.number(),
  name: z.string(),
  principalId: z.number(),
  email: z.string().email(),
  mobile1: z.string(),
  mobile2: z.string(),
  pincode: z.string(),
  cityName: z.string(),
  isActive: z.boolean(),
  cstNumber: z.string().nullable(),
  gstNumber: z.string().nullable(),
  code: z.string(),
  margin: z.string(),
  distributorId: z.number(),
  supplyModeId: z.number(),
  customerDistributorDivisionMargin: z.number(),
  organizationCode: z.string().optional(),
  divisionDetails: z.array(
    z.object({
      id: z.number(),
      divisionCode: z.string(),
      divisionName: z.string(),
      isActive: z.boolean(),
    })
  ),
});

const getPreferedDistributorsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customer: z.object({
      id: z.number(),
      code: z.string(),
      email: z.string().email(),
      mobile: z.string(),
      isActive: z.boolean(),
      distributorDetails: z.array(PreferedDistributorsDetailsSchema),
    }),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const distributorListRequestSchema = z.object({
  distributorIds: z.array(z.number()).optional(),
  stateId: z.number().optional(),
  cityId: z.number().optional(),
  type: z.string().optional(),
  search: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  includeAll: z.boolean().optional(),
  divisionIds: z.array(z.number()).optional(),
  stationCode: z.string().optional(),
});

const linkDistributorDivisionRequestSchema = z.object({
  userId: z.number(),
  mappings: z
    .array(
      z.object({
        distributorId: z.number(),
        divisions: z
          .array(
            z.object({
              id: z.number(),
              isActive: z.boolean(),
            })
          )
          .optional(),
        supplyModeId: z.number().optional(),
        margin: z.number().optional(),
      })
    )
    .optional(),
  customerGroupId: z.number().optional(),
});
const distributorDivisionItemSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  cfaId: z.string(),
  cfaCode: z.string(),
  cfaName: z.string().nullable(),
  distributorId: z.number(),
  organizationCode: z.string(),
});

export const distributorItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  stateId: z.number(),
  email: z.string().nullable(),
  mobile1: z.string().nullable(),
  mobile2: z.string().nullable(),
  address1: z.string().nullable(),
  address2: z.string().nullable(),
  gstNumber: z.string().nullable(),
  panNumber: z.string().nullable(),
  stateName: z.string(),
  cityId: z.number(),
  cityName: z.string(),
  doctorSupplyMargin: z.string().nullable(),
  hospitalSupplyMargin: z.string().nullable(),
  licence20BNo: z.string().nullable(),
  licence21BNo: z.string().nullable(),
  expiryDate21B: z.string().datetime().nullable(),
  expiryDate20B: z.string().datetime().nullable(),
  inviteStatusName: z.string(),
  inviteStatusId: z.number(),
  distributorType: z.string(),
  typeId: z.number(),
  isActive: z.boolean(),
  divisions: z.array(distributorDivisionItemSchema),
});

export const distributorListApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    distributors: z.array(distributorItemSchema),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const DivisionSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
});

const OpenedDivisionSchema = z.object({
  customerId: z.string(),
  divisionId: z.number(),
  divisionName: z.string(),
  divisionCode: z.string(),
});

export const openDivisionsListRequestSchema = z.object({
  customerId: z.number(),
  includeIsActive: z.boolean().optional(),
});

export const DivisionListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    divisions: z.array(DivisionSchema),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const OpenedDivisionListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(OpenedDivisionSchema),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const divisionItemSchema = z.object({
  divisionId: z.number(),
  isActive: z.boolean(),
});

export const linkCustomerDivisionsRequestSchema = z.object({
  customerId: z.number(),
  divisions: z.array(divisionItemSchema),
});

export const linkCustomerDivisionsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string().optional(),
  timestamp: z.string().datetime(),
  requestId: z.string().optional(),
});

const linkDistributorDivisionResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

const updateDefaultDistributorMarginRequestSchema = z.object({
  defaultMargin: z.array(
    z.object({
      distributorTypeId: z.number(),
      doctorSupplyMargin: z.number(),
      hospitalSupplyMargin: z.number(),
    })
  ),
});
const updateDefaultDistributorMarginResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

export const distributorSwitchSchema = z.object({
  customerIds: z.array(z.number()).optional(),
  oldDistributorid: z.number(),
  newDistributorid: z.number(),
  isAllCustomers: z.boolean(),
});

export const distributorSwitchResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string(),
  path: z.string(),
  requestId: z.string(),
});

// Division Schema
const CompanyDivisionSchema = z.object({
  divisionCode: z.string(),
  divisionName: z.string(),
  divisionId: z.string(),
});

export const companyUserRequestSchema = z.object({
  companyUserId: z.number().optional(),
  distributorId: z.number().optional(),
  divisionIds: z.array(z.number()).optional(),
  stationCode: z.string().optional(),
  search: z.string().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  isPermissionAssignment: z.boolean().optional(),
});

export const fieldRequestSchema = z.object({
  companyUserId: z.number().optional(),
  distributorId: z.number().optional(),
  divisionIds: z.array(z.number()).optional(),
  stationCode: z.string().optional(),
  search: z.string().optional(),
  page: z.number().default(1),
  limit: z.number().default(20),
  customerId: z.number().optional(),
  isStaging: z.boolean().optional(),
  userId: z.number().optional(),
});

export const companyUserSchema = z.object({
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
  role: z.string().optional(),
  cfaId: z.string().optional(),
  cfaName: z.string().optional(),
  stateId: z.string().optional(),
  teamId: z.number().optional(),
  teamName: z.string().optional(),
  isAssigenPermission: z.boolean().optional(),
  userId: z.string().optional(),
});

// Data Schema
const CompanyDataSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  companyUsers: z.array(companyUserSchema),
});

// Main API Response Schema
export const CompanyUserResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: CompanyDataSchema,
  email: z.string(),
  mobile: z.string(),
  designation: z.string(),
  designationCode: z.string().nullable(),
  stationCode: z.string(),
  isBlocked: z.boolean(),
  role: z.string(),
  cfaId: z.string(),
  cfaName: z.string(),
  stateId: z.string(),
  stateName: z.string().nullable(),
  teamId: z.number(),
  teamName: z.string(),
  divisions: z.array(
    z.object({
      divisionCode: z.string(),
      divisionName: z.string(),
      divisionId: z.string(),
    })
  ),
});

export const companyUserResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    companyUsers: z.array(companyUserSchema),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

const CompanyUserRequestScheme = z.object({
  search: z.string().optional(),
  page: z.number().optional().default(1),
  limit: z.number().optional().default(20),
});

export const deleteCompanyUserRequestSchema = z.object({
  companyUserId: z.number(),
});

export const deleteCompanyUserResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    success: z.boolean(),
    message: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const companyUserBlockUnBlockRequestSchema = z.object({
  companyUserId: z.number(),
  isBlocked: z.boolean(),
});

export const companyUserBlockUnBlockResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
  requestId: z.string(),
});

export const teamRequest = z.object({
  id: z.number().optional(),
  isRole: z.boolean().optional()
});

export const roleSchema = z.object({
  roleId: z.number(),
  subroleId: z.number(),
  subRolename: z.string(),
});

export const teamSchema = z.object({
  id: z.number(),
  teamName: z.string(),
  teamCode: z.string(),
  roles: z.array(roleSchema),
});

export const companyTeamsDataSchema = z.object({
  companyTeams: z.array(teamSchema),

});

export const getTeamsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: companyTeamsDataSchema,
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

export const getCfaRequest = z.object({
  id: z.number().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const cfaItemSchema = z.object({
  id: z.string(),
  cfaCode: z.string(),
  cfaName: z.string(),
});

export const cfaDataSchema = z.object({
  page: z.number(),
  limit: z.number(),
  cfas: z.array(cfaItemSchema),
  total: z.number(),
});

export const getCfaResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: cfaDataSchema,
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

export const configRoleReqSchema = z.object({
  companyUserId: z.number(),
  roleId: z.number(),
  subroleId: z.number(),
  teamId: z.number(),
  stateIds: z.array(z.number()).optional(),
  divisionIds: z.array(z.number()).optional(),
  stateName: z.string().optional(),
  // cfaId: z.number(),
  // cfaName: z.string(),
});

export const configRoleResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(
    z.object({
      id: z.number(),
    })
  ),
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

const upsertMarginResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

export const sendInviteReqSchema = z.object({
  distributorId: z.number(),
  inviteType: z.string(),
});

export const sendInviteResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    msg: z.string(),
    email: z.string(),
    mobile: z.string(),
    password: z.string(),
    inviteLink: z.string(),
  }),
  timestamp: z.string().optional(),
  path: z.string().optional(),
  requestId: z.string().optional(),
});
export const modulesSchema = z.object({
  moduleRecordIds: z.array(z.number().int()).nonempty(), // array of integers, at least one element
  moduleName: z.array(z.string()).nonempty(), // array of strings, at least one element
});

export const getCustomerCountByStatusResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    allCount: z.number(),
    waitingForApprovalCount: z.number(),
    notOnBoardCount: z.number(),
    unverifiedCount: z.number(),
    rejectedCount: z.number(),
    doctorSupplyCount: z.number().optional(),
    draftCount: z.number().optional(),
  }),
  timestamp: z.string().optional(),
  path: z.string().optional(),
  requestId: z.string().optional(),
});

export const verifyPanGstNumberSchema = z.object({
  panNumber: z.string().optional(),
  gstNumber: z.string().optional(),
  docTypeId: z.number(),
});

export const verifyPanGstNumberResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

export const getOcrFileDataFromFilePathRequestSchema = z.object({
  filePath: z.string(),
  type: z.string(),
});

export const getOcrFileDataFromFilePathResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

/**
 * Low-level helper schemas
 */
const ReassignmentSchema = z
  .object({
    isExternal: z.boolean().optional(),
    originalActorId: z.string().optional(),
    reassignmentReason: z.string().optional(),
    reassignedToActorId: z.string().optional(),
    isInitiatorReassignment: z.boolean().optional(),
  })
  .partial();

const ActionDataSchema = z.record(z.any()).optional();
const EventDataSchema = z.record(z.any()).optional();

/**
 * Activity entries can be ACTION or AUDIT (sample shows both).
 * Keep a flexible superset so we can validate both shapes from the sample.
 */
const ActivitySchema = z.object({
  id: z.string(),
  type: z.string(), // e.g. "ACTION" | "AUDIT"
  action: z.string().optional(),
  eventType: z.string().optional(),
  actorId: z.number().optional().nullable(),
  actorName: z.string().optional().nullable(),
  actorEmail: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
  timestamp: z.string().optional().nullable(),
  actionData: ActionDataSchema,
  eventData: EventDataSchema,
});

/**
 * Iteration schema used inside some approver objects
 */
const IterationSchema = z.object({
  restartCycle: z.number(),
  status: z.string().optional().nullable(),
  assignedUserId: z.number().optional().nullable(),
  assignedUserName: z.string().optional().nullable(),
  assignedUserEmail: z.string().optional().nullable(),
  actedAt: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
  activities: z.array(ActivitySchema).optional(),
});

/**
 * Approver entry (used inside progression.approvers)
 */
const ApproverSchema = z.object({
  stepOrder: z.number(),
  stepName: z.string(),
  headerName: z.string(),
  approverType: z.string(), // e.g. "HIERARCHY" | "ROLE" | "INITIATOR" | "FINAL_STATUS"
  status: z.string().optional().nullable(), // e.g. "COMPLETED" | "SKIPPED" | "APPROVED" | "NOT_ASSIGNED"
  assignedUserId: z.number().optional().nullable(),
  assignedUserName: z.string().optional().nullable(),
  assignedUserEmail: z.string().optional().nullable(),
  roleName: z.string().optional().nullable(),
  subroleName: z.string().optional().nullable(),
  actedAt: z.string().optional().nullable(), // timestamp
  comments: z.string().optional().nullable(),
  isExternalAssignment: z.boolean().optional(),
  reassignments: z.array(ReassignmentSchema).optional(),
  activities: z.array(ActivitySchema).optional(),
  iterations: z.array(IterationSchema).optional(),
});

/**
 * Step header schema used inside progression.stepHeaders
 */
const StepHeaderSchema = z.object({
  stepOrder: z.number(),
  stepName: z.string(),
  headerName: z.string(),
  subHeaderName: z.string().optional(),
  approverType: z.string(),
});

/**
 * One progression (restart cycle) inside the workflow item
 */
const ProgressionSchema = z.object({
  restartCycle: z.number(),
  stepHeaders: z.array(StepHeaderSchema),
  approvers: z.array(ApproverSchema),
});

/**
 * Top-level workflow item (each element of data[])
 */
export const WorkflowItemSchema = z.object({
  success: z.boolean(),
  instanceId: z.string(),
  moduleRecordId: z.string(),
  moduleName: z.string(),
  workflowStatus: z.string(),
  currentStep: z.number(),
  totalSteps: z.number(),
  restartCount: z.number(),
  stepHeaders: z.array(StepHeaderSchema).optional(),
  progressions: z.array(ProgressionSchema),
});

/**
 * Root response schema (matches the example you gave)
 */
export const RootResponseWFSchema = z.object({
  status: z.string(),
  message: z.string(),
  data: z.array(WorkflowItemSchema),
});

export const divisionBlockUnblockRequestSchema = z.object({
  customerId: z.number(),
  divisionId: z.number(),
  isActive: z.boolean(),
});

export const divisionBlockUnblockResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    success: z.boolean(),
    message: z.string(),
  }),
  timestamp: z.string(),
  requestId: z.string(),
});

export const distributorBlockUnblockRequestSchema = z.object({
  customerIds: z.array(z.number()),
  distributorId: z.number().optional(),
  isActive: z.boolean(),
});


const attributeMasterData = z.object({
  formId: z.number(),
  formName: z.string().optional(),
  moduleName: z.string(),
  sections: z.record(z.any()).optional(),
});

const attributeMasterResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number().optional(),
  message: z.string(),
  data: attributeMasterData,
  error: z.string(),
  path: z.string(),
  timestamp: z.string().datetime(),
  requestId: z.string().optional(),
});

const attributeMasterRequestSchema = z.object({
  formId: z.number(),
  params: z.object({
    type: z.string().optional(),
    category: z.string().optional(),
    subCategory: z.string().optional(),
  }).optional(),
});


const GetPermissionsByModuleParamsSchema = z.object({
  params: z.object({
    roleId: z
      .string(),

    module: z.string(),

    subRoleId: z
      .string()
      .or(z.number())
      .transform(Number)
      .optional(),
  })
});



const SubRoleSchema = z.object({
  id: z.number(),
  isActive: z.boolean(),
  subRolename: z.string(),
});

const RoleSchema = z.object({
  id: z.string(),
  roleName: z.string(),
  personaId: z.number(),
  isActive: z.boolean(),
  subroles: z.array(SubRoleSchema),
});

const GetRolesAndModulesApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    roles: z.array(RoleSchema),
    modules: z.array(z.string()),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});


const FunctionalitySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  isActive: z.boolean(),
});

const SectionSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    type: z.string(), // page | sections | subsections
    level: z.string(),
    sections: z.union([
      z.array(SectionSchema), // nested sections
      z.record(z.never()),    // empty object {}
    ]),
    allFunctionalities: z.array(FunctionalitySchema),
  })
);

const PageSchema = z.object({
  type: z.literal("page"),
  level: z.string(),
  sections: z.union([
    z.array(SectionSchema),
    z.record(z.never()), // Details Page has {}
  ]),
  allFunctionalities: z.array(FunctionalitySchema),
});

const GetPermissionsByModuleResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(PageSchema),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});
const mappingCustomerResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number().optional(),
  message: z.string(),
  data: z.any(),
  error: z.string(),
  path: z.string(),
  timestamp: z.string().datetime(),
  requestId: z.string().optional(),
});

const mappingCustomerRequestSchema = z.object({
  id: z.number().optional(),
  customerId: z.number().optional(),
  isProcessed: z.boolean().optional()
});


const PermissionSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  isActive: z.boolean(),
});

const RolePermissionSchema = z.object({
  roleId: z.number(),
  subRoleId: z.number(),
  permissions: z.array(PermissionSchema),
});

const ResetPermissionsSchema = z.object({
  moduleName: z.string(),
  roleId: z.number(),
  subRoleId: z.number().optional(),
});

const ValidateCustomerFormResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  errors: z.array(z.object({
    path: z.string().optional(),
    message: z.string().optional()
  })).optional(),
  data: z.boolean().optional(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});


const ExistingCustomerDraftResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

const ParentDataSchema = z.object({
  customerId: z.string(),
  customerName: z.string(),
  typeId: z.number(),
  customerType: z.string(),
});

const CustomerItemSchema = z.object({
  stageCustomerId: z.array(z.string()),
  parentCustomerId: z.number(),
  customerName: z.string(),
  typeId: z.number(),
  customerType: z.string(),
});

const ResponseSchema = z.object({
  parentData: ParentDataSchema,
  childData: z.array(CustomerItemSchema),
});

const ApiResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: ResponseSchema,
  timestamp: z.string(),
  requestId: z.string(),
});

const validateStateStationCodeRequestSchema = z.object({
  stateId: z.number(),
  stationCode: z.string(),
});

const validateStateStationCodeResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  errors: z.any(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

export const OptionsSchema = z.object({
  key: z.any(),
  value: z.string(),
  label: z.string(),
});

export const distributorFilterDataSchema = z.object({
  type: z.array(OptionsSchema),
  city: z.array(OptionsSchema),
  state: z.array(OptionsSchema),
});

export const distributorFilterResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: distributorFilterDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});


// Type exports for TypeScript usage
export type CustomerSubcategory = z.infer<typeof CustomerSubcategorySchema>;
export type CustomerCategory = z.infer<typeof CustomerCategorySchema>;
export type CustomerType = z.infer<typeof CustomerTypeSchema>;
export type CustomerApiData = z.infer<typeof DataSchema>;
export type CustomerApiResponse = z.infer<typeof CustomerApiResponseSchema>;
export type CustomersListRequest = z.input<typeof CustomersListRequestSchema>;
export type CustomerListResponse = z.infer<typeof CustomerListResponseSchema>;
export type CustomerStagedListRequest = z.input<typeof CustomerStagedListRequestSchema>;
export type CustomerStagedListResponse = z.infer<typeof CustomerStagedListResponseSchema>;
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
export type CitiesData = z.infer<typeof citiesDataSchema>;
export type CitiesResponse = z.infer<typeof citiesResponseSchema>;
export type CitiesRequest = z.infer<typeof citiesRequestseSchema>;
export type AreaOnPincodeResponse = z.infer<typeof areasResponseSchema>;
export type CityAndStateOnPincodeResponse = z.infer<typeof cityAndStateOnPincodeResSchema>;
export type PincodeStateAndCityRequest = z.infer<typeof pincodeStateAndCitySchema>;
export type DivisionData = z.infer<typeof divisionSchema>;
export type DivisionResponse = z.infer<typeof divisionResponseSchema>;
export type DivisionRequest = z.infer<typeof divisionRequestseSchema>;
export type StatesData = z.infer<typeof statesDataSchema>;
export type StatesResponse = z.infer<typeof stateResponseSchema>;
export type StatesRequest = z.infer<typeof statesRequestseSchema>;
export type DistributorData = z.infer<typeof distributorSchema>;
export type DistributorResponse = z.infer<typeof distributorsResponseSchema>;
export type DistributorRequest = z.infer<typeof disributorRequestseSchema>;
export type DistributorByIdResponse = z.infer<typeof distributorsByIdResponseSchema>;
export type DistributorByIdRequest = z.infer<typeof disributorByIdRequestseSchema>;
export type DistributorUploadResponse = z.infer<typeof distributorsUploadResponseSchema>;
export type DistributorUploadRequest = z.infer<typeof disributorUploadRequestseSchema>;
export type DistributorByDivisionRequest = z.infer<typeof disributorByDivisionRequestseSchema>;
export type distributorByDivisionResponse = z.infer<typeof distributorByDivisionsResponseSchema>;
export type GenerateOtpRequest = z.infer<typeof generateOtpRequestSchema>;
export type ValidateOtpRequest = z.infer<typeof validateOtpRequestSchema>;
export type ValidateOtpResponse = z.infer<typeof otpValidationResponseSchema>;
export type GenerateOtpResponce = z.infer<typeof generateOtpResponseSchema>;
export type CustomerBlockUnblockRequest = z.infer<typeof customerBlockUnblockRequestSchema>;
export type CustomerBlockUnblockResponse = z.infer<typeof customerBlockUnblockResponseSchema>;
export type UpsertMarginRequest = z.infer<typeof upsertMarginRequestSchema>;
export type createCityRequest = z.infer<typeof createCityScheme>;
export type createCityResponse = z.infer<typeof createCityresScheme>;

export type RegisterCustomerRequest = z.infer<typeof RegisterCustomerRequestSchema>;
export type RegisterCustomerResponse = z.infer<typeof RegisterCustomerResponseSchema>;
export type DownloadS3FileRequest = z.infer<typeof DownloadS3FileRequestSchema>;
export type DownloadS3FileResponse = z.infer<typeof DownloadS3FileResponseSchema>;
export type GetPreferedDistributorsRequest = z.infer<typeof getPreferedDistributorsRequestSchema>;
export type GetPreferedDistributorsResponse = z.infer<typeof getPreferedDistributorsResponseSchema>;
export type LinkDistributorDivisionRequest = z.infer<typeof linkDistributorDivisionRequestSchema>;
export type LinkDistributorDivisionResponse = z.infer<typeof linkDistributorDivisionResponseSchema>;
export type UpdateDefaultDistributorMarginRequest = z.infer<
  typeof updateDefaultDistributorMarginRequestSchema
>;
export type UpdateDefaultDistributorMarginResponse = z.infer<
  typeof updateDefaultDistributorMarginResponseSchema
>;
export type DistributorSwitchResponse = z.infer<typeof distributorSwitchResponseSchema>;
export type DistributorSwitchRequest = z.infer<typeof distributorSwitchSchema>;
export type CompanyUsersApiResponse = z.infer<typeof CompanyUserResponseSchema>;
export type CompanyUserRequest = z.infer<typeof CompanyUserRequestScheme>;

export type distributorListRequest = z.infer<typeof distributorListRequestSchema>;
export type distributorListResponse = z.infer<typeof distributorListApiResponseSchema>;

export type DivisionListResponse = z.infer<typeof DivisionListResponseSchema>;
export type OpenDivisionsListRequest = z.infer<typeof openDivisionsListRequestSchema>;
export type OpenedDivisionListResponse = z.infer<typeof OpenedDivisionListResponseSchema>;
export type LinkCustomerDivisionsRequest = z.infer<typeof linkCustomerDivisionsRequestSchema>;
export type LinkCustomerDivisionsResponse = z.infer<typeof linkCustomerDivisionsResponseSchema>;
export type companyUserResponse = z.infer<typeof companyUserResponseSchema>;
export type companyUser = z.infer<typeof companyUserSchema>;
export type companyUserRequest = z.infer<typeof companyUserRequestSchema>;
export type fieldRequestSchema = z.infer<typeof fieldRequestSchema>;
export type deleteCompanyUserResponse = z.infer<typeof deleteCompanyUserResponseSchema>;
export type deleteCompanyUserRequest = z.infer<typeof deleteCompanyUserRequestSchema>;
export type blockUnblockEmployeeResponse = z.infer<typeof companyUserBlockUnBlockResponseSchema>;
export type blockUnblockEmployeeRequest = z.infer<typeof companyUserBlockUnBlockRequestSchema>;
export type teamsResponse = z.infer<typeof getTeamsResponseSchema>;
export type teamsRequest = z.infer<typeof teamRequest>;
export type cfaResponse = z.infer<typeof getCfaResponseSchema>;
export type cfaRequest = z.infer<typeof getCfaRequest>;
export type configRoleRequest = z.infer<typeof configRoleReqSchema>;
export type configRoleResponse = z.infer<typeof configRoleResponseSchema>;
export type upsertMarginResponse = z.infer<typeof upsertMarginResponseSchema>;
export type sendInviteResponse = z.infer<typeof sendInviteResponseSchema>;
export type modulesRequest = z.infer<typeof modulesSchema>;
export type sendInviteRequest = z.infer<typeof sendInviteReqSchema>;
export type instanceSchema = z.infer<typeof instance>;
export type stepInstanceSchema = z.infer<typeof StepInstanceSchema>;
export type GetCustomerCountByStatusResponse = z.infer<
  typeof getCustomerCountByStatusResponseSchema
>;
export type verifyPanGstNumberRequest = z.infer<typeof verifyPanGstNumberSchema>;
export type verifyPanGstNumberResponse = z.infer<typeof verifyPanGstNumberResponseSchema>;
export type approver = z.infer<typeof ApproverSchema>;
export type workflowItem = z.infer<typeof WorkflowItemSchema>;
export type rootWFResponse = z.infer<typeof RootResponseWFSchema>;
export type Progression = z.infer<typeof ProgressionSchema>;
export type Activity = z.infer<typeof ActivitySchema>;
export type StepHeader = z.infer<typeof StepHeaderSchema>;

export type getOcrFileDataFromFilePathRequest = z.infer<
  typeof getOcrFileDataFromFilePathRequestSchema
>;
export type getOcrFileDataFromFilePathResponse = z.infer<
  typeof getOcrFileDataFromFilePathResponseSchema
>;
export type GetDistributorDivisionRequest = z.infer<typeof GetDistributorDivisionRequestSchema>;
export type GetDistributorDivisionResponse = z.infer<typeof GetDistributorDivisionResponseSchema>;

export type divisionBlockUnblockRequest = z.infer<typeof divisionBlockUnblockRequestSchema>;
export type divisionBlockUnblockResponse = z.infer<typeof divisionBlockUnblockResponseSchema>;
export type DistributorBlockUnblockRequest = z.infer<typeof distributorBlockUnblockRequestSchema>;
export type AttributeMasterResponse = z.infer<typeof attributeMasterResponseSchema>;
export type AttributeMasterRequest = z.infer<typeof attributeMasterRequestSchema>;
export type GetRolesAndModulesApiResponse = z.infer<typeof GetRolesAndModulesApiResponseSchema>;
export type GetPermissionsByModuleResponse = z.infer<typeof GetPermissionsByModuleResponseSchema>;
export type GetPermissionsByModuleRequest = z.infer<typeof GetPermissionsByModuleParamsSchema>;

export type MappingCustomerResponse = z.infer<typeof mappingCustomerResponseSchema>;
export type MappingCustomerRequest = z.infer<typeof mappingCustomerRequestSchema>;
export type UpdatePermissionRequest = z.infer<typeof RolePermissionSchema>;
export type ResetPermissionsRequest = z.infer<typeof ResetPermissionsSchema>;
export type ValidateCustomerFormResponse = z.infer<typeof ValidateCustomerFormResponseSchema>;
export type ExistingCustomerDraftResponse = z.infer<typeof ExistingCustomerDraftResponseSchema>;
export type CustomerItem = z.infer<typeof CustomerItemSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;
export type ValidateStateStationCodeRequest = z.infer<typeof validateStateStationCodeRequestSchema>;
export type ValidateStateStationCodeResponse = z.infer<typeof validateStateStationCodeResponseSchema>;
export type DistributorFilterResponse = z.infer<typeof distributorFilterResponseSchema>;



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
  citiesDataSchema,
  citiesResponseSchema,
  citiesRequestseSchema,
  areasResponseSchema,
  divisionSchema,
  divisionResponseSchema,
  divisionRequestseSchema,
  statesDataSchema,
  stateResponseSchema,
  statesRequestseSchema,
  distributorSchema,
  disributorRequestseSchema,
  distributorsResponseSchema,
  generateOtpRequestSchema,
  validateOtpRequestSchema,
  generateOtpResponseSchema,
  otpValidationResponseSchema,
  customerBlockUnblockRequestSchema,
  customerBlockUnblockResponseSchema,
  PreferedDistributorsDetailsSchema,
  attributeMasterResponseSchema
};
