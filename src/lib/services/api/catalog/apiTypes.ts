import { z } from "zod";

// Statess response Schema

export const divisionSchema = z.object({
  divisionId: z.string(),
  divisionName: z.string(),
  divisionCode: z.string(),
  headerDivisionCode: z.string(),
  headerDivisionNamme: z.string(), // as per your response spelling
  totalDistributors: z.number(),
  organizationCode: z.string(),

  ceoMargin: z.object({
    hospitalMargin: z.string(),
    doctorMargin: z.string(),
    id: z.number()
  }),

  divisionMargin: z.object({
    hospitalMargin: z.string(),
    doctorMargin: z.string(),
    id: z.number()
  })
});


const productSchema = z.object({
  productId: z.number(),
  productName: z.string(),
  productCode: z.string(),
  packing: z.string(),
  mrp: z.number(),
  pts: z.number(),
  ptr: z.number(),
  divisionId: z.number(),
  division: z.object({
    divisionId: z.number(),
    divisionCode: z.string(),
    divisionName: z.string(),
  }),
  isActive: z.boolean(),
  hsnCode: z.string(),
  composition: z.string(),
  packingType: z.string(),
  uom: z.string(),
  gstClassification: z.string(),
  cfaId: z.number(),
  hospitalMargin: z.number(),
  doctorMargin: z.number(),
  productMarginId: z.string(),
  hosptialMargin: z.number(),
});


const productsResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    page: z.number(),
    limit: z.number(),
    products: z.array(productSchema),
    total: z.number(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

const productsRequestseSchema = z.object({
  divisionIds: z.string().optional(),
  productIds: z.string().optional(),
  page: z.number(),
  limit: z.number(),
  productCodes: z.string().optional(),
  search: z.string().optional(),
  isExcludeCFA: z.boolean().optional()
});

export const productMarginRequestSchema = z.object({
  productMargin: z.array(z.object({
    productId: z.number(),
    hospitalMargin: z.number(),
    doctorMargin: z.number(),
  })),
});

export const productMarginResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  requestId: z.string(),
});

export type ProductData = z.infer<typeof productSchema>;
export type ProductsResponse = z.infer<typeof productsResponseSchema>;
export type ProductRequest = z.infer<typeof productsRequestseSchema>;
export type productMarginResponse = z.infer<typeof productMarginResponseSchema>;
export type productMarginRequest = z.infer<typeof productMarginRequestSchema>;

export { productSchema, productsResponseSchema, productsRequestseSchema };
