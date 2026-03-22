import z from "zod";

export const downloadReqSchema = z.object({
  rateContractId: z.number(),
});

export const downloadResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const distributorSchema = z.object({
  id: z.number(),
  supplyModeId: z.number(),
});

export const supplyModeReqSchema = z.object({
  rcDetails: z.array(
    z.object({
      details: z.object({
        id: z.number(),
        productId: z.number(),
        rateContractMasterId: z.number(),
        supplyModeId: z.number(),
      }),
      distributors: z.array(distributorSchema).optional(),
    })
  ),
});

export const supplyModeResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const marginRequestSchema = z.object({
  rcDetails: z.array(
    z.object({
      id: z.number(),
      productId: z.number(),
      rateContractMasterId: z.number(),
      margin: z.number(),
    })
  ),
  distributors: z.array(
    z.object({
      id: z.number(),
    })
  ),
});

export const marginResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const discountRequestSchema = z.object({
  rcDetails: z.array(
    z.object({
      id: z.number(),
      productId: z.number(),
      rateContractMasterId: z.number(),
      discount: z.number(),
    })
  ),
});

export const discountResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const addProductReqSchema = z.object({
  rcDetails: z.array(
    z.object({
      id: z.number(),
      productId: z.number(),
      discount: z.number(),
      specialPriceTypeId: z.number(),
      maxOrderQty: z.number(),
      specialPrice: z.number(),
      moqFrequencyId: z.number(),
      isActive: z.boolean(),
      rateContractMasterId: z.number(),
      supplyModeId: z.number(),
      margin: z.number(),
    })
  ),
  rcMaster: z.array(
    z.object({
      customerId: z.number(),
      rcId: z.number(),
    })
  ),
  isCopiedForAllRC: z.boolean(),
});

export const addProductResSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

const detailSchema = z.object({
  id: z.coerce.number(),
  productId: z.coerce.number(),
  discount: z.coerce.number(),
  specialPriceTypeId: z.coerce.number(),
  maxOrderQty: z.coerce.number(),
  specialPrice: z.coerce.number(),
  moqFrequencyId: z.coerce.number(),
  isActive: z.boolean(),
  rateContractMasterId: z.coerce.number(),
  supplyModeId: z.coerce.number(),
  margin: z.coerce.number().optional(),
});

export const extendsRequestSchema = z.object({
  rateContractId: z.number(),
  rcDetails: z.array(detailSchema),
  endDate: z.coerce.date(), // will parse ISO string -> Date
});

export const upsertMarginRequestSchema = z.object({
  rcDetails: z.array(
    z.object({
      id: z.number(),
      productId: z.number(),
      rateContractMasterId: z.number(),
      margin: z.number(),
    })
  ),

  distributors: z.array(
    z.object({
      id: z.number(),
    })
  ),
});

export const upsertMarginResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string(),
});

const rateContractDetailSchema = z.object({
  id: z.number(),
  createdDate: z.string(),
  createdBy: z.number(),
  modifiedDate: z.string(),
  modifiedBy: z.number(),
  productId: z.number(),
  discount: z.string().nullable(),
  specialPriceTypeId: z.number().nullable(),
  maxOrderQty: z.number().nullable(),
  specialPrice: z.string().nullable(),
  moqFrequencyId: z.number().nullable(),
  isActive: z.boolean(),
  rateContractMasterId: z.number(),
  supplyModeId: z.number().nullable(),
});

const rateContractDataSchema = z.object({
  id: z.number(),
  createdDate: z.string(),
  createdBy: z.number(),
  modifiedDate: z.string(),
  modifiedBy: z.number(),
  rateContractNum: z.string(),
  customerId: z.string(),
  channelId: z.number(),
  statusId: z.number(),
  startDate: z.string(),
  endDate: z.string(),
  principalId: z.number(),
  rateContractDetails: z.array(rateContractDetailSchema),
});

const messageSchema = z.object({
  message: z.string(),
  data: rateContractDataSchema,
});

export const rcExtensionResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: messageSchema,
  data: z.object({
    message: messageSchema,
  }),
  timestamp: z.string(),
});

export const renewRequestSchema = z.object({
  rateContractId: z.number(),
});

export const renewRateContractSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.object({
    message: z.string(),
  }),
  data: z.object({
    message: z.object({
      message: z.string(),
    }),
  }),
  timestamp: z.string(),
});

export const linkProductbyDivisionReqSchema = z.object({
  rateContractId: z.number(),
});

export const linkProductbyDivisionResSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const rcByDistributorResSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

export const productsbyDistributorandCustomerReqSchema = z.object({
  distributorIds: z.array(z.number()),
  customerIds: z.array(z.number()),
  productIds: z.array(z.number()),
  divisionIds: z.array(z.number()),
  search: z.string(),
  page: z.number(),
  limit: z.number(),
});

export const productsbyDistributorandCustomerResSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string().optional(),
});

const productRcRequestSchema = z.object({
  rcDetails: z
    .array(
      z.object({
        id: z.number(),
        productId: z.number(),
        discount: z.number(),
        specialPriceTypeId: z.number(),
        maxOrderQty: z.number(),
        specialPrice: z.number(),
        moqFrequencyId: z.number(),
        isActive: z.boolean(),
        rateContractMasterId: z.number(),
        supplyModeId: z.number(),
        margin: z.number().optional(),
      })
    )
    .optional(),
  rcMaster: z
    .array(
      z.object({
        customerId: z.number(),
        rcId: z.number(),
      })
    )
    .optional(),
  isCopiedForAllRC: z.boolean(),
});

const productRcResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(z.any()),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

const updateRcStatusRequestSchema = z.object({
  id: z.number(),
  statusId: z.number(),
});

const updateRcStatusResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(z.any()),
  timestamp: z.string().datetime(),
});

const uploadProductRcRequestSchema = z.object({
  files: z.instanceof(File).nullable(),
  productId: z.coerce.number().optional(),
  categoryId: z.coerce.number().optional(),
  subCategoryId: z.coerce.number().optional(),
  customerId: z.coerce.number().optional(),
});

const uploadProductRcResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.array(z.string()),
  data: z.array(z.any()),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

const deleteProductRcRequestSchema = z.object({
  prcId: z.number(),
});

const deleteProductRcResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    generatedMaps: z.array(z.any()),
    raw: z.array(z.any()),
    affected: z.number(),
  }),
  timestamp: z.string(),
});

const productRcStatusCountRequestSchema = z.object({
  rcId: z.number(),
});

const allStatus = z.object({
  status: z.string(),
  statusCount: z.union([z.string(), z.number()]).transform((v) => Number(v)),
});

const productRcStatusCountResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.array(z.string()),
  data: z.object({
    allStatus: z.array(allStatus),
  }),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

export const rcSummaryRequestSchema = z.object({
  searchText: z.string().optional(),
  status: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  pageNo: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().optional(),
  rcStartDate: z.string().datetime().optional(),
  rcEndDate: z.string().datetime().optional(),
  sortBy: z.string().optional(),
  sortDirection: z.enum(["ASC", "DESC"]).optional(),
  specialPriceTypeIds: z.array(z.number()).optional(),
  supplyModeIds: z.array(z.number()).optional(),
  customerGroupIds: z.array(z.number()).optional(),
  statusIds: z.array(z.number()).optional(),
  productIds: z.array(z.number().int()).optional(),
  customerIds: z.array(z.number().int()).optional(),
  isExpired: z.boolean().optional(),
  isExpiredSoon: z.boolean().optional(),
  isAll: z.boolean().optional(),
});

export const distributorsSchema = z.object({
  distributorId: z.string(),
  distributorName: z.string(),
  distributorEmail: z.string().nullable(),
  distributorMobile1: z.string().nullable(),
  distributorMobile2: z.string().nullable(),
  distributorAddress1: z.string().nullable(),
  distributorAddress2: z.string().nullable(),
  distributorCityId: z.number().nullable(),
  distributorStateId: z.number().nullable(),
  distributorPincode: z.string().nullable(),
  distributorCountry: z.string().nullable(),
  customerId: z.string(),
  divisionCode: z.string(),
  divisionName: z.string(),
});

export const distSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  email: z.string().email(),
  mobile1: z.string(),
  mobile2: z.string(),
  address1: z.string(),
  address2: z.string(),
  cityId: z.number().int(),
  stateId: z.number().int(),
  pinCode: z.string(),
  country: z.string().min(2).max(3), // e.g. "IN"
  customerId: z.string(),
  divisionCode: z.string(),
  divisionName: z.string(),
  supplyModeId: z.number().int(),
});

export const rcSummarySchema = z.object({
  id: z.string(),
  stgRCId: z.string(),
  activeRCId: z.string(),
  rateContractNum: z.string(),
  channelId: z.number().nullable(),
  customerId: z.string(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  statusId: z.number(),
  status: z.string(),
  productCount: z.number(),
  typeId: z.number().optional(),
  categoryId: z.number().optional(),
  subCategoryId: z.number().optional(),
  customerName: z.string().optional(),
  customerCode: z.string().nullable().optional(),
  stateName: z.string().optional(),
  cityName: z.string().optional(),
  distributors: z.array(distSchema),
  csutomerGroupCode: z.string(),
});

export const rcDataSchema = z.object({
  rcSummary: z.array(rcSummarySchema),
  total: z.number(),
  startRecord: z.number(),
  endRecord: z.number(),
});

const rcSummaryResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: rcDataSchema,
  timestamp: z.string().datetime(),
});

export const getRcDetailsRequestSchema = z.object({
  rateContractId: z.number(),
  isStaging: z.boolean().optional(),
  searchText: z.string().optional(),
  statusId: z.number().optional(),
  status: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  pageNo: z.number().optional().default(1),
  pageSize: z.number().optional().default(20),
  rcStartDate: z.string().datetime().optional(),
  rcEndDate: z.string().datetime().optional(),
  sortBy: z.string().optional(),
  specialPriceTypeIds: z.array(z.number()).optional(),
  supplyModeIds: z.array(z.number()).optional(),
  statusIds: z.array(z.number()).optional(),
  sortDirection: z.enum(["ASC", "DESC"]).optional(),
  productIds: z.array(z.number()).optional(),
  customerIds: z.array(z.number()).optional(),
});

export const productDetailsSchema = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  divisionId: z.number(),
  division: z.any(),
  isActive: z.boolean(),
});

export const rcDetailSchema = z.object({
  id: z.string(),
  productId: z.number(),
  discount: z.string(),
  specialPriceTypeId: z.number(),
  maxOrderQty: z.number(),
  specialPrice: z.string(),
  moqFrequencyId: z.number(),
  rateContractMasterId: z.string(),
  createdBy: z.number(),
  supplyModeId: z.number(),
  moqFrequency: z.string(),
  specialPriceTypeCode: z.string(),
  specialPriceType: z.string(),
  rateContractNum: z.string(),
  channelId: z.number(),
  customerId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  statusId: z.number(),
  status: z.string(),
  productDetails: productDetailsSchema,
});

export const customerSchema = z.object({
  customerId: z.string(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  csutomerGroupCode: z.string(),
  // email: z.string(),
  // mobile: z.string(),
  // cityId: z.number(),
  cityName: z.string(),
  // stateId: z.number(),
  stateName: z.string(),
  typeId: z.number(),
  // customerType: z.string(),
  // customerTypeCode: z.string(),
  categoryId: z.number(),
  // customerCategory: z.string().nullable(),
  // customerCategoryCode: z.string().nullable(),
  subCategoryId: z.number(),
  // customerSubcategory: z.string().nullable(),
  // customerSubcategoryCode: z.string().nullable(),
  // statusId: z.string(),
  // statusName: z.string(),
  // customerGroupId: z.number(),
  // groupName: z.string(),
  // groupCode: z.string(),
});

export const rcMasterDetailsSchema = z.object({
  rateContractNum: z.string(),
  channelId: z.number(),
  customerId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  statusId: z.number(),
  status: z.string(),
  isMixed: z.boolean(),
  supplyModeId: z.number(),
  lastSavedDate: z.string(),
});

export const getRcDetailsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.array(z.string()),
  data: z.object({
    rcDetails: z.array(rcDetailSchema),
    rcMasterDetails: rcMasterDetailsSchema,
    customerDetails: z.array(customerSchema),
    distributors: z.array(distributorsSchema),
    uniqueDistributorCount: z.number(),
    total: z.number(),
    startRecord: z.number(),
    endRecord: z.number(),
  }),
  timestamp: z.string().datetime(),
});

export const getCustomerRcRequestSchema = z.object({
  customerId: z.number(),
});

export const getCustomerRcResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.array(z.string()),
  data: z.array(z.any()),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

export const copyRcRequestSchema = z.object({
  sourceCustomerId: z.number(),
  targetCustomerId: z.number(),
  sourceRCId: z.number(),
  targetRCId: z.number(),
  isStaging: z.boolean(),
});

export const bulkUpdateRcRequestSchema = z.object({
  sourceCustomerId: z.number().optional(),
  targetCustomerId: z.number().optional(),
  sourceRCId: z.number().optional(),
  targetRCId: z.number().optional(),
  isStaging: z.boolean().optional(),
  stgRCId: z.number(),
});

export const rcProducts = z.object({
  discount: z.any().optional(),
  specialPriceTypeId: z.number().optional(),
  maxOrderQty: z.number().optional(),
  specialPrice: z.number().optional(),
  moqFrequencyId: z.number().optional(),
  supplyModeId: z.number().optional(),
  stgRCDetailsId: z.number().optional(),
  productId: z.number(),
  stgRCId: z.number().optional(),
});

export const draftAddProductSchema = z.object({
  rcDetails: z.array(rcProducts),
  customerId: z.number(),
});
export const getRCCustomerLinkageSchema = z.object({
  customerId: z.number(),
});

export const copyRcResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.array(z.string()),
  data: z.array(z.any()),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

export const filterSpecialPriceTypeSchema = z.object({
  id: z.number(),
  createdDate: z.string().datetime(),
  createdBy: z.string(),
  modifiedDate: z.string().datetime(),
  modifiedBy: z.string(),
  priceType: z.string(),
});
export const filterDiscountSchema = z.object({
  id: z.number(),
  createdDate: z.string().datetime(),
  createdBy: z.string(),
  modifiedDate: z.string().datetime(),
  modifiedBy: z.string(),
  priceType: z.string(),
});

export const filterSupplyModeSchema = z.object({
  id: z.number(),
  createdDate: z.string().datetime(),
  createdBy: z.string(),
  modifiedDate: z.string().datetime(),
  modifiedBy: z.string(),
  name: z.string(),
  code: z.string(),
});

export const filterStatusSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
  createdDate: z.string().datetime(),
  modifiedDate: z.string().datetime(),
});

export const filtersResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    status: z.array(filterStatusSchema),
    supplyMode: z.array(filterSupplyModeSchema),
    specialPriceType: z.array(filterSpecialPriceTypeSchema),
    discount: z.array(filterDiscountSchema),
  }),
  timestamp: z.string().datetime(),
});

const ProductSchema = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  divisionId: z.number(),
  division: z.string(),
});

const productSchemaRateContract = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  isActive: z.boolean(),
  hsnCode: z.string(),
  composition: z.string(),
  packingType: z.string(),
  uom: z.string(),
  gstClassification: z.string(),
  divisionId: z.number(),
  cfaId: z.number(),
  hospitalMargin: z.number(),
  doctorMargin: z.number(),
  productMarginId: z.string(),
  hosptialMargin: z.number(),
  margin: z.number().nullable(),
});

const DataSchema = z.object({
  page: z.number(),
  limit: z.number(),
  products: z.array(ProductSchema),
  total: z.number(),
});

const ProductListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: DataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const ProductListRequestSchema = z.object({
  productIds: z.string().optional(),
  search: z.string().optional(),
  page: z.number().optional().default(1),
  limit: z.number().optional().default(20),
});

const productsbydistributorandcustomerRequestSchema = z.object({
  productIds: z.array(z.number()).optional(),
  distributorIds: z.array(z.number()).optional(),
  customerIds: z.array(z.number()).optional(),
  specialPriceTypeIds: z.array(z.number()).optional(),
  search: z.string().optional(),
  pageSize: z.number().optional().default(1),
  pageNo: z.number().optional().default(20),
  forMapping: z.boolean().optional(),
  divisionIds: z.array(z.number()).optional(),
});

const DivisionSchema = z.object({
  divisionId: z.number(),
  divisionName: z.string(),
  divisionCode: z.string(),
  cfaId: z.string(),
  cfaCode: z.string(),
  cfaName: z.string().nullable(),
  distributorId: z.number(),
  organizationCode: z.string(),
  customerId: z.number(),
  id: z.string(),
  isActive: z.boolean(),
  supplyModeId: z.number(),
});

const DistributorSchema = z.object({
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
  stateName: z.string().nullable(),
  cityId: z.number().nullable(),
  cityName: z.string().nullable(),
  doctorSupplyMargin: z.string().nullable(),
  hospitalSupplyMargin: z.string().nullable(),
  licence20BNo: z.string().nullable(),
  licence21BNo: z.string().nullable(),
  expiryDate21B: z.string().datetime().nullable(),
  expiryDate20B: z.string().datetime().nullable(),
  inviteStatusName: z.string().nullable(),
  inviteStatusId: z.number().nullable(),
  distributorType: z.string().nullable(),
  typeId: z.number().nullable(),
  isActive: z.boolean(),
  divisions: z.array(DivisionSchema).optional(),
  divisionCount: z.number().nullable(),
  customerId: z.number().nullable(),
  supplyModeId: z.number().nullable(),
  organizationCodes: z.array(z.string()).optional(),
  mappedDivisionCount: z.number().nullable(),
});

// Customer details inside rcDetails

export const divisionSchema = z.object({
  divisionId: z.number(),
  divisionName: z.string(),
  divisionCode: z.string(),
  cfaId: z.string().optional(),
  cfaCode: z.string().optional(),
  cfaName: z.string().optional(),
  distributorId: z.number(),
  organizationCode: z.string(),
  customerId: z.number(),
  id: z.string(),
  isActive: z.boolean(),
  supplyModeId: z.number().optional(),
});

export const distributor = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  stateId: z.number().optional(),
  email: z.string().optional(),
  mobile1: z.string().optional(),
  mobile2: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
  stateName: z.string().optional(),
  cityId: z.number().optional(),
  cityName: z.string().optional(),
  doctorSupplyMargin: z.string().optional(),
  hospitalSupplyMargin: z.string().optional(),
  licence20BNo: z.string().optional(),
  licence21BNo: z.string().optional(),
  expiryDate21B: z.string().optional(),
  expiryDate20B: z.string().optional(),
  inviteStatusName: z.string().optional(),
  inviteStatusId: z.number().optional(),
  distributorType: z.string().optional(),
  typeId: z.number().optional(),
  isActive: z.boolean().optional(),
  divisions: z.array(divisionSchema).optional(),
  divisionCount: z.number().optional(),
  customerId: z.number().optional(),
  supplyModeId: z.number().optional(),
  organizationCodes: z.array(z.string()).optional(),
  mappedDivisionCount: z.number().optional(),
});

const CustomerDetailsSchema = z.object({
  customerId: z.string(),
  customerCode: z.string(),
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
  customerCategory: z.string(),
  customerCategoryCode: z.string(),
  subCategoryId: z.number(),
  customerSubcategory: z.string(),
  customerSubcategoryCode: z.string(),
  statusId: z.string(),
  statusName: z.string(),
  customerGroupId: z.number(),
  groupName: z.string(),
  groupCode: z.string(),
  isExisting: z.boolean(),
  createdDate: z.string().datetime(),
  action: z.string(),
  distributor: distributor,
});

export const RcDetailsSchema = z.object({
  isChecked: z.boolean().optional().default(false),
  id: z.string(),
  productId: z.number(),
  discount: z.number(),
  specialPriceTypeId: z.number(),
  maxOrderQty: z.number(),
  specialPrice: z.number(),
  moqFrequencyId: z.number(),
  rateContractMasterId: z.string(),
  createdBy: z.number(),
  supplyModeId: z.number(),
  supplyMode: z.string(),
  lastSavedDate: z.string().datetime(),
  moqFrequency: z.string(),
  specialPriceTypeCode: z.string(),
  specialPriceType: z.string(),
  rateContractNum: z.string(),
  rccount: z.string(),
  channelId: z.number(),
  customerId: z.string(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  statusId: z.number(),
  status: z.string(),
  productDetails: productSchemaRateContract,
  customerDetails: CustomerDetailsSchema,
});

// Data object containing rcDetails
const RcDataSchema = z.object({
  rcDetails: z.array(RcDetailsSchema),
  total: z.number(),
  startRecord: z.number(),
  endRecord: z.number(),
});

// Full response schema
const RcListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: RcDataSchema,
  timestamp: z.string().datetime(),
});

// rcDetails for product-level info
export const addproductRcDetailsSchema = z.object({
  id: z.number(),
  productId: z.number(),
  discount: z.number(),
  specialPriceTypeId: z.number(),
  maxOrderQty: z.number(),
  specialPrice: z.number(),
  moqFrequencyId: z.number(),
  isActive: z.boolean(),
  rateContractMasterId: z.number(),
  supplyModeId: z.number(),
  margin: z.number(),
});

// rcMaster for mapping RC → customer
export const RcMasterSchema = z.object({
  customerId: z.number(),
  rcId: z.number(),
});

// main request schema
export const AddProductRequestSchema = z.object({
  rcDetails: z.array(addproductRcDetailsSchema),
  rcMaster: z.array(RcMasterSchema),
  isCopiedForAllRC: z.boolean(),
});

export const ProductsByCustomerListRequestSchema = z.object({
  customerIds: z.array(z.number()).optional(),
  productIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()).optional(),
  typeId: z.number().optional(),
  stateIds: z.array(z.number()).optional(),
  search: z.string().optional().default(""),
  pageNo: z.number().optional().default(1),
  pageSize: z.number().optional().default(20),
  excludeRCProducts: z.boolean().optional().default(false),
  divisionIds: z.array(z.number()).optional(),
  stationCode: z.string().optional(),
});

export const customerByProductrequestSchema = z.object({
  customerIds: z.array(z.number()).optional(),
  productIds: z.array(z.number()).optional(),
  cityIds: z.array(z.number()),
  typeId: z.number().optional(),
  stateIds: z.array(z.number()),
  customerGroupId: z.number().optional(),
  search: z.string().optional(),
  pageNo: z.number(),
  pageSize: z.number().optional(),
  excludeRCProducts: z.boolean().optional(),
  divisionIds: z.array(z.number()).optional(),
  stationCode: z.string().optional(),
});

export const customerItemSchema = z.object({
  customerId: z.string(),
  customerCode: z.string(),
  customerName: z.string(),
  email: z.string().email(),
  cityId: z.number(),
  cityName: z.string().nullable(),
  stateId: z.number(),
  stateName: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  count: z.number(),
  rateContractNum: z.string(),
  rateContractMasterId: z.string(),
  rateContractDetailsId: z.string(),
});

export const customerByIdResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customerList: z.array(customerItemSchema),
    total: z.number(),
  }),
  timestamp: z.string(), // ISO timestamp
});

const LinkedCustomerSchema = z.object({
  customerId: z.number(),
  customerCode: z.string(),
  customerName: z.string(),
  cityName: z.string().nullable(),
  cityId: z.string().nullable(),
});

export const RcCustomerSchema = z.object({
  customerId: z.number(),
  customerCode: z.string(),
  customerName: z.string(),
  cityName: z.string().nullable(),
  cityId: z.string().nullable(),
  linkedCustomer: LinkedCustomerSchema.optional(),
});

export const RcCustomersResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    customers: z.array(RcCustomerSchema),
    total: z.number(),
    startRecord: z.number(),
    endRecord: z.number(),
  }),
  timestamp: z.string(),
});

export const RcCustomersRequestSchema = z.object({
  searchText: z.string().optional(),
  status: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  pageNo: z.number().int().min(1).optional(),
  pageSize: z.number().int().min(10).optional(),
  sortBy: z.string().optional(),
  sortDirection: z.enum(["ASC", "DESC"]).optional(),
});


export type DownloadRequst = z.infer<typeof downloadReqSchema>;
export type DownloadResponse = z.infer<typeof downloadResponseSchema>;
export type SupplyModeRequest = z.infer<typeof supplyModeReqSchema>;
export type SupplyModeResponse = z.infer<typeof supplyModeResponseSchema>;
export type MarginRequest = z.infer<typeof marginRequestSchema>;
export type MarginResponse = z.infer<typeof marginResponseSchema>;
export type DiscountRequest = z.infer<typeof discountRequestSchema>;
export type DiscountResponse = z.infer<typeof discountResponseSchema>;
// export type AddProductRequest = z.infer<typeof addProductReqSchema>;
export type AddProductResponse = z.infer<typeof addProductResSchema>;
export type ExtendsRequest = z.infer<typeof extendsRequestSchema>;
export type ExtendsResponse = z.infer<typeof rcExtensionResponseSchema>;
export type RenewRequest = z.infer<typeof renewRequestSchema>;
export type RenewResponse = z.infer<typeof renewRateContractSchema>;
export type LinkProductbyDivisionRequest = z.infer<typeof linkProductbyDivisionReqSchema>;
export type LinkProductbyDivisionRespone = z.infer<typeof linkProductbyDivisionResSchema>;
export type RcbyDistributorIdResponse = z.infer<typeof rcByDistributorResSchema>;
export type ProductsbyDistributorandCustomerReq = z.infer<
  typeof productsbyDistributorandCustomerReqSchema
>;
export type ProductsbyDistributorandCustomerRes = z.infer<
  typeof productsbyDistributorandCustomerResSchema
>;
export type ProductRcRequest = z.infer<typeof productRcRequestSchema>;
export type ProductRcResponse = z.infer<typeof productRcResponseSchema>;
export type UpdateRcStatusRequest = z.infer<typeof updateRcStatusRequestSchema>;
export type UpdateRcStatusResponse = z.infer<typeof updateRcStatusResponseSchema>;
export type UploadProductRcRequest = z.infer<typeof uploadProductRcRequestSchema>;
export type UploadProductRcResponse = z.infer<typeof uploadProductRcResponseSchema>;
export type DeleteProductRcRequest = z.infer<typeof deleteProductRcRequestSchema>;
export type DeleteProductRcResponse = z.infer<typeof deleteProductRcResponseSchema>;
export type ProductRcStatusCountRequest = z.infer<typeof productRcStatusCountRequestSchema>;
export type ProductRcStatusCountResponse = z.infer<typeof productRcStatusCountResponseSchema>;
export type RcSummaryRequest = z.infer<typeof rcSummaryRequestSchema>;
export type RcSummaryResponse = z.infer<typeof rcSummaryResponseSchema>;
export type GetRcDetailsRequest = z.infer<typeof getRcDetailsRequestSchema>;
export type GetRcDetailsResponse = z.infer<typeof getRcDetailsResponseSchema>;
export type GetCustomerRcRequest = z.infer<typeof getCustomerRcRequestSchema>;
export type GetCustomerRcResponse = z.infer<typeof getCustomerRcResponseSchema>;
export type CopyRcRequest = z.infer<typeof copyRcRequestSchema>;
export type BulkUpdateRcRequest = z.infer<typeof bulkUpdateRcRequestSchema>;
export type DraftAddProduct = z.infer<typeof draftAddProductSchema>;
export type GetRCCustomerLinkage = z.infer<typeof getRCCustomerLinkageSchema>;
export type CopyRcResponse = z.infer<typeof copyRcResponseSchema>;
export type FilterResponse = z.infer<typeof filtersResponseSchema>;
//  Add product Schemes
export type AddProductRequest = z.infer<typeof AddProductRequestSchema>;
export type addproductRcDetails = z.infer<typeof addproductRcDetailsSchema>;
export type RcMaster = z.infer<typeof RcMasterSchema>;
// RC Listing
export type RcListResponse = z.infer<typeof RcListResponseSchema>;
export type RcData = z.infer<typeof RcDataSchema>;
export type RcDetails = z.infer<typeof RcDetailsSchema>;
export type ProductDetails = z.infer<typeof ProductSchema>;
export type CustomerDetails = z.infer<typeof CustomerDetailsSchema>;
// Type exports for TypeScript usage
export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;
export type ProductListRequest = z.infer<typeof ProductListRequestSchema>;
export type ProductsbydistributorandcustomerRequest = z.infer<
  typeof productsbydistributorandcustomerRequestSchema
>;
export type CustomerByProduct = z.infer<typeof customerByProductrequestSchema>;
export type CopyProductRc = z.infer<typeof copyRcRequestSchema>;
export type CustomerByIdResponse = z.infer<typeof customerByIdResponseSchema>;
export type ProductsByCustomerListRequest = z.infer<typeof ProductsByCustomerListRequestSchema>;
export type upsertMarginRequest = z.infer<typeof upsertMarginRequestSchema>;
export type upsertMarginResponse = z.infer<typeof upsertMarginResponseSchema>;
export type RcCustomersResponse = z.infer<typeof RcCustomersResponseSchema>;
export type RcCustomersRequest = z.infer<typeof RcCustomersRequestSchema>;
