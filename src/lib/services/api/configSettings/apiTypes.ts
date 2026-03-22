import { ConfigModule } from "@app/lib/ENUM";
import { z } from "zod";

/* ============================================================
   🔹 COMMON OPTION SCHEMA
============================================================ */

export const OptionSchema = z.object({
  value: z.string(),
  label: z.string(),
});

export type Option = z.infer<typeof OptionSchema>;


/* ============================================================
   🔹 CONFIG LIST (GET /config-settings/list)
============================================================ */

export const ConfigSettingItemSchema = z.object({
  id: z.number().optional(),
  title: z.string(),
  description: z.string(),
  module: z.enum(Object.values(ConfigModule) as [ConfigModule]),
  moduleName: z.enum(Object.values(ConfigModule) as [ConfigModule]).optional(),
  modifiedDate: z.string().datetime().optional(),
  activeSetting: z.number().optional(),
  action: z.any().optional(),
});

export const ConfigSettingListResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.array(ConfigSettingItemSchema),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

export type ConfigSettingItem = z.infer<typeof ConfigSettingItemSchema>;
export type ConfigSettingListResponse = z.infer<
  typeof ConfigSettingListResponseSchema
>;

/**
 * Field Schema (supports all dynamic input types)
 */
export const FieldSchema = z.object({
  title: z.string().optional(),

  // logical data type
  type: z.enum(["string", "number", "array", "boolean"]),

  // UI rendering type
  inputType: z.enum([
    "select",
    "multi-select",
    "radio",
    "text",
    "number",
    "date",
    "checkbox",
  ]),

  placeholder: z.string().optional(),

  options: z.array(OptionSchema).optional(),

  default: z.any().optional(),

  required: z.boolean().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
});

export type Field = z.infer<typeof FieldSchema>;


/**
 * Toggle Schema
 */
export const ToggleSchema = z.object({
  key: z.string(),
  default: z.boolean(),
});

export type Toggle = z.infer<typeof ToggleSchema>;


/**
 * Property Block Schema
 * (Example: Due/Over Due, Buffer Days)
 */
export const PropertyBlockSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  key: z.string(),
  toggle: ToggleSchema.optional(),

  // dynamic object keys (dueType, dueDays, etc.)
  properties: z.record(FieldSchema),
});

export type PropertyBlock = z.infer<typeof PropertyBlockSchema>;


/**
 * Form Schema Data
 */
export const ConfigFormDataSchema = z.object({
  title: z.string(),
  description: z.string(),
  properties: z.array(PropertyBlockSchema),
});

export type ConfigFormData = z.infer<typeof ConfigFormDataSchema>;


/**
 * Full Form Response Schema
 */
export const ConfigFormResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: ConfigFormDataSchema,
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

export const ConfigCreateResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
  timestamp: z.string().datetime(),
  requestId: z.string(),
});

export type ConfigFormResponse = z.infer<
  typeof ConfigFormResponseSchema
>;

export type ConfigCreateResponse = z.infer<
  typeof ConfigCreateResponseSchema
>;