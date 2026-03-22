import z from "zod";

const getOrdersListRequestSchema = z.object({
  searchText: z.string().optional(),
  status: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  pageNo: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  sortBy: z.string().optional(),
  sortDirection: z.enum(["ASC", "DESC"]).optional(),
});

export const orderInstanceSchema = z.object({
  workflowInstance: z.object({
    id: z.string(),
    moduleName: z.string(),
    moduleRecordId: z.string(),
    status: z.string(),
  }),

  stepInstances: z.array(
    z.object({
      id: z.string(),
      instanceId: z.string(),
      parallelGroup: z.number(),
      stepOrder: z.number(),
      status: z.string(),
      stepInstanceStatus: z.string(),
      assignedUserId: z.string(),
      claimedAt: z.string().nullable(),
      completedAt: z.string().nullable(),
      approverValue: z.string(),
      instanceStatus: z.string(),
    })
  ),
});

export const orderSchema = z.object({
  orderId: z.string().nullable(),
  orderNo: z.string().nullable(),
  netOrderValue: z.string().nullable(),
  distributorId: z.number().nullable(),
  divisionId: z.number().nullable(),
  customerId: z.number().nullable(),
  orderDate: z.string().nullable(),
  createdBy: z.string().nullable(),
  statusId: z.number().nullable(),
  statusName: z.string().nullable(),
  statusCode: z.string().nullable(),
  skwCount: z.string().nullable(),
  orderType: z.string().nullable(),

  customerDetails: z
    .object({
      customerId: z.string().nullable(),
      typeId: z.number().nullable(),
      categoryId: z.number().nullable(),
      subCategoryId: z.number().nullable(),
      customerName: z.string().nullable(),
      customerCode: z.string().nullable(),
      stationCode: z.string().nullable(),
      stateName: z.string().nullable(),
      cityName: z.string().nullable(),
      stateId: z.string().nullable(),
      cityId: z.string().nullable(),
      isExisting: z.boolean().nullable(),
      customerGroupId: z.number().nullable(),
      customerGroupName: z.string().nullable(),
      csutomerGroupCode: z.string().nullable(),
    })
    .nullable(),

  divisionDetails: z
    .object({
      divisionId: z.string().nullable(),
      divisionName: z.string().nullable(),
      divisionCode: z.string().nullable(),
      organizationCode: z.string().nullable(),
      headerDivisionCode: z.string().nullable(),
      headerDivisionNamme: z.string().nullable(),
      totalDistributors: z.number().nullable(),
      ceoMargin: z
        .object({
          hospitalMargin: z.number().nullable(),
          doctorMargin: z.number().nullable(),
          id: z.number().nullable(),
        })
        .nullable(),
      divisionMargin: z
        .object({
          hospitalMargin: z.number().nullable(),
          doctorMargin: z.number().nullable(),
          id: z.number().nullable(),
        })
        .nullable(),
    })
    .nullable(),

  distributorDetails: z.any().nullable(),
  workflowInstance: z.object({
    moduleName: z.string(),
    moduleRecordId: z.string(),
    instanceStatus: z.string(),
    instanceId: z.string(),
  }),
  pendingActionBy: z
    .object({
      userId: z.string().nullable(),
      Username: z.string().nullable(),
      createdBy: z.number().nullable(),
    })
    .nullable(),
  instance: orderInstanceSchema,
});

const getOrdersListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    orders: z.array(orderSchema),
    page: z.number(),
    limit: z.number(),
    totalCount: z.number(),
    approvalPendingCount: z.number(),
    holdCount: z.number(),
    allCount: z.number().optional(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const createOrderRequestSchema = z.object({
  orders: z.array(z.object({
    cartId: z.number(),
    productId: z.number(),
    productCode: z.string(),
  })).optional(),
  remarks: z.string().optional(),
});

const createOrderResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const changeOrderStatusRequestSchema = z.object({
  orderId: z.number(),
  action: z.string(),
});

const changeOrderStatusResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const getOrderStatusListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(
    z.object({
      name: z.string(),
      code: z.string()
    })
  ),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const deleteOrderLineRequestSchema = z.object({
  orderLineId: z.number()
});

const deleteOrderLineResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const changeOrderRemarkRequestSchema = z.object({
  orderTypeId: z.number(),
  type: z.string(),
  remark: z.string()
});

const changeOrderRemarkResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const getOrdersRemarkRequestSchema = z.object({
  orderTypeId: z.number(),
  type: z.string(),
  pageNo: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
});

const getOrdersRemarkResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const getOrderDetailsRequestSchema = z.object({
  id: z.number(),
});

export const orderDetailsSchema = z.object({
  orderId: z.string(),
  principalId: z.number(),
  orderNo: z.string(),
  orderValue: z.string(),
  distributorId: z.number(),
  divisionId: z.number(),
  customerId: z.number(),
  orderDate: z.string().datetime(),
  orderedBy: z.string(),
  cfaId: z.number(),
  productId: z.number(),
  qty: z.number(),
  totalPrice: z.string(),
  statusName: z.string(),
  statusCode: z.string(),
  poNumber: z.string().nullable(),
  savings: z.string().nullable(),
  tax: z.string().nullable(),
  invoicedItem: z.string().nullable(),
  invoicedValue: z.string().nullable(),
  orderType: z.string().nullable(),
  skwCount: z.number(),

  pendingActionBy: z.array(
    z.object({
      userId: z.string(),
      Username: z.string(),
      createdBy: z.number(),
    })
  ),

  customerDetails: z.array(z.any()),
  divisionDetails: z.any(),
  distributorDetails: z.array(z.any()),
  cfaDetails: z.any(),
  products: z.array(z.any()),
  instance: orderInstanceSchema.nullable(),
});

const getOrderDetailsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    orderData: orderDetailsSchema,
    total: z.number().nullable(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const addProductToCartRequestSchema = z.object({
  cartProducts: z.array(z.object({
    id: z.number().optional(),
    principalId: z.number(),
    cfaId: z.number(),
    divisionId: z.number(),
    distributorId: z.number(),
    productId: z.number(),
    status: z.number().optional(),
    qty: z.number(),
    customerId: z.number(),
    createdBy: z.number(),
    modifiedBy: z.number(),
  })),
    poFileId: z.number().optional(),
});

const addProductToCartResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const cartApiDataResponseSchema = z.object({
  cartDetails: z.array(
    z.object({
      products: z.array(
        z.object({
          id: z.string(),
          cfaId: z.number(),
          divisionId: z.number(),
          productId: z.number(),
          distributorId: z.number(),
          qty: z.number(),
          customerId: z.number(),
          principalId: z.number(),
          cfaName: z.string().nullable(),
          cfaCode: z.string().nullable(),
          ptr: z.number(),
          pts: z.number(),
          mrp: z.number(),
          productName: z.string(),
          orderType: z.string(),
          productCode: z.string(),
          packing: z.string(),
          rcDetails: z.object({
            maxOrderQty: z.number().nullable(),
            specialPrice: z.string().nullable(),
            discount: z.string().nullable(),
            supplyModeId: z.number().nullable(),
            specialPriceTypeId: z.number().nullable(),
            moqFrequencyId: z.number().nullable(),
            rcDetailsId: z.string(),
          }),
          orderAmount: z.number(),
          poFileId: z.number().optional(),
        })
      ),
      cfaName: z.string().nullable().optional(),
    })
  ),
  distributor: z.object({
    name: z.string(),
    code: z.string(),
  }).optional(),
  customer: z.object({
    name: z.string(),
    code: z.string(),
  }).optional(),
  s3Path: z.string().url().optional(),
  summary: z.object({
    totalOrderValue: z.number(),
    totalItem: z.number(),
    toalDiscount: z.number(),
    netOrderValue: z.number(),
    tax: z.number(),
    rateContractNumber: z.string(),
  }),
})

const getCartProductsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: cartApiDataResponseSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const deleteProductFromCartRequestSchema = z.object({
  cartIds: z.array(z.number()),
  isAll: z.boolean(),
});

const deleteProductFromCartResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const addProductQuantityToCartRequestSchema = z.object({
  id: z.number(),
  qty: z.number(),
  productId: z.number()
});

const addProductQuantityToCartResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const uploadOrderRequestSchema = z.object({
  distributorId: z.string().optional(),
  orderFile: z.instanceof(File).nullable(),
  templateFile: z.instanceof(File).nullable(),
  orderType: z.string().optional(),
  customerId: z.string().optional(),
  isOcr: z.boolean().optional(),
})

const uploadOrderProductMappingRequestSchema = z.object({
  customerId: z.string().optional(),
  lineId: z.number().optional(),
  productId: z.number().optional(),
  productCode: z.string().optional(),
  uploadedProductName: z.string().optional(),
  packing: z.string().optional(),
})
// 1️⃣ mappedProduct schema
export const MappedProductSchema = z.object({
  mappedProductId: z.number().optional(),
  regex: z.string().nullable(),
  productCode: z.string().nullable(),
  productName: z.string().nullable(),
  packing: z.string().nullable(),
  mrp: z.number().nullable().optional(),
  ptr: z.number().nullable().optional(),
  pts: z.number().nullable().optional(),
  cfaId: z.number().nullable().optional(),
  divisionId: z.number().nullable().optional(),
});



export const PoFileProductSchema = z.object({
  uploadedProductName: z.string(),
  packing: z.string(),
  uploadedQty: z.number(),
  free: z.number(),
  createdBy: z.number(),
  poFileId: z.string(),
  uploadedProductCode: z.string().nullable(),
  mappedProductCode: z.string().nullable(),
  errorMessage: z.string().nullable(),
  cartId: z.number().nullable(),
  productId: z.number().nullable(),
  id: z.number(),
  createdDate: z.string().datetime(),
  modifiedDate: z.string().datetime(),
  modifiedBy: z.number().nullable(),
  isActive: z.boolean(),
  mappingData: z.array(MappedProductSchema).optional(),
  isQuantityModified: z.boolean().optional(),
  modifyReason: z.string().nullable().optional(),
});

export const UploadResponseDataSchema = z.object({
  originalFile: z.string(),
  orderType: z.string(),
  customerId: z.number(),
  distributorId: z.number(),
  createdBy: z.number(),
  poFileProducts: z.array(PoFileProductSchema),
  s3path: z.string().url(),
  id: z.number(),
  createdDate: z.string().datetime(),
  modifiedDate: z.string().datetime(),
  modifiedBy: z.number().nullable(),
  isActive: z.boolean(),
});

export const UploadOrderResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: UploadResponseDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});


export const mappingData = z.object({
  customerId: z.number().optional(),
  distributorId: z.number().optional(),
  poFileLineId: z.string().optional(),
  uploadedProductName: z.string().optional(),
  uploadedProductCode: z.string().nullable().optional(),
  packing: z.string().nullable().optional(),
  uploadedQty: z.number().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
  cartId: z.string().nullable(),
  productId: z.number().nullable().optional(),
  poFileId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const UploadOrderProductMappingSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(mappingData).optional(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const orderDocumentSchema = z.object({
  fileType: z.string(),
  Label: z.string(),
  s3Link: z.string(),
});

const getOrderDocumentsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(orderDocumentSchema),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const getOrderDocumentsRequestSchema = z.number();

const DivisionSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  headerDivisionCode: z.string(),
  headerDivisionNamme: z.string(),
  totalDistributors: z.number(),
  organizationCode: z.string(),
  ceoMargin: z.object({
    hospitalMargin: z.string(),
    doctorMargin: z.string(),
    id: z.number(),
  }),
  divisionMargin: z.object({
    hospitalMargin: z.number(),
    doctorMargin: z.number(),
    id: z.number().nullable(),
  }),
});

const ProductSchema = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  isActive: z.boolean(),
  hsnCode: z.string(),
  composition: z.string().nullable(),
  packingType: z.string().nullable(),
  uom: z.string(),
  gstClassification: z.string().nullable(),
  divisionId: z.number(),
  hospitalMargin: z.number().nullable(),
  doctorMargin: z.number(),
  productMarginId: z.number().nullable(),
  cfaId: z.number(),
  hosptialMargin: z.number(),
  division: DivisionSchema,
  orderLineId: z.number(),
  totalPrice: z.string(),
  quantity: z.number(),
});

const OrderLineSchema = z.object({
  orderLineId: z.number(),
  stagingOrderId: z.number(),
  productId: z.number(),
  qty: z.number(),
  totalPrice: z.string(),
});

const DistributorDetailSchema = z.object({
  distributorId: z.string(),
  distributorName: z.string(),
});

const DraftOrderLineSchema = z.object({
  id: z.number(),
  productId: z.number(),
  productCode: z.string(),
  productName: z.string(),
  pts: z.number(),
  orderedQty: z.number(),
  uploadedQty: z.number(),
  invoicedAmt: z.string().nullable(),
  tax: z.string(),
  customerId: z.number(),
  distributorId: z.number(),
  activityLogs: z.array(z.unknown()),
  orderId: z.number(),
  orderLineId: z.number(),
  divisionId: z.number(),
  cfaId: z.number(),
  isDeleted: z.boolean(),
  isNew: z.boolean(),
  remarks: z.array(z.unknown()),
});

const DraftEditsSchema = z.object({
  orderData: z.object({
    orderNumber: z.number(),
    orderLines: z.array(DraftOrderLineSchema),
  }),
});

const LatestDraftDataSchema = z.object({
  hasDraft: z.boolean(),
  draftEdits: DraftEditsSchema,
});

const OrderSchema = z.object({
  stagingOrderId: z.number(),
  orderNo: z.string(),
  orderValue: z.string(),
  distributorId: z.number(),
  divisionId: z.number(),
  customerId: z.number(),
  orderDate: z.string().datetime(),
  orderedBy: z.number(),
  cfaId: z.number(),
  orderType: z.string(),
  poFileId: z.string(),
  principalId: z.number(),
  statusName: z.string(),
  statusCode: z.string(),
  templateFilepath: z.string().nullable(),
  orderFilePath: z.string().url(),
  poNumber: z.string(),
  orderLines: z.array(OrderLineSchema),
  savings: z.string(),
  tax: z.string(),
  distributorDetails: z.array(DistributorDetailSchema),
  skwCount: z.number(),
  products: z.array(ProductSchema),
  instance: z.record(z.unknown()),
  instanceId: z.number().nullable(),
  workflowInstance: z.unknown().nullable(),
  latestDraftData: LatestDraftDataSchema.nullable(),
});

const SummarySchema = z.object({
  totalOrderValue: z.number(),
  poNumber: z.string(),
  orderDate: z.string().datetime(),
  skuCount: z.number(),
});

const OrdersResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    orderData: z.array(OrderSchema),
    summary: SummarySchema,
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export type UploadOrderRequest = z.infer<typeof uploadOrderRequestSchema>;
export type UploadOrderProductMappingRequest = z.infer<typeof uploadOrderProductMappingRequestSchema>;

export type GetOrdersListRequest = z.infer<typeof getOrdersListRequestSchema>;
export type GetOrdersListResponse = z.infer<typeof getOrdersListResponseSchema>;
export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;
export type CreateOrderResponse = z.infer<typeof createOrderResponseSchema>;
export type ChangeOrderStatusRequest = z.infer<typeof changeOrderStatusRequestSchema>;
export type ChangeOrderStatusResponse = z.infer<typeof changeOrderStatusResponseSchema>;
export type GetOrderStatusListResponse = z.infer<typeof getOrderStatusListResponseSchema>;
export type DeleteOrderLineRequest = z.infer<typeof deleteOrderLineRequestSchema>;
export type DeleteOrderLineResponse = z.infer<typeof deleteOrderLineResponseSchema>;
export type ChangeOrderRemarkRequest = z.infer<typeof changeOrderRemarkRequestSchema>;
export type ChangeOrderRemarkResponse = z.infer<typeof changeOrderRemarkResponseSchema>;
export type GetOrdersRemarkRequest = z.infer<typeof getOrdersRemarkRequestSchema>;
export type GetOrdersRemarkResponse = z.infer<typeof getOrdersRemarkResponseSchema>;
export type GetOrderDetailsRequest = z.infer<typeof getOrderDetailsRequestSchema>;
export type GetOrderDetailsResponse = z.infer<typeof getOrderDetailsResponseSchema>;
export type AddProductToCartRequest = z.infer<typeof addProductToCartRequestSchema>;
export type AddProductToCartResponse = z.infer<typeof addProductToCartResponseSchema>;
export type GetCartProductsResponse = z.infer<typeof getCartProductsResponseSchema>;
export type DeleteProductFromCartRequest = z.infer<typeof deleteProductFromCartRequestSchema>;
export type DeleteProductFromCartResponse = z.infer<typeof deleteProductFromCartResponseSchema>;
export type AddProductQuantityToCartRequest = z.infer<typeof addProductQuantityToCartRequestSchema>;
export type AddProductQuantityToCartResponse = z.infer<typeof addProductQuantityToCartResponseSchema>;
export type UploadOrderResponse = z.infer<typeof UploadOrderResponseSchema>;
export type UploadOrderProductmappingResponse = z.infer<typeof UploadOrderProductMappingSchema>;
export type GetOrderDocumentsRequest = z.infer<typeof getOrderDocumentsRequestSchema>;
export type GetOrderDocumentsResponse = z.infer<typeof getOrderDocumentsResponseSchema>;
export type stgOrdersResponse = z.infer<typeof OrdersResponseSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type OrderLine = z.infer<typeof OrderLineSchema>;
export type Summary = z.infer<typeof SummarySchema>;
