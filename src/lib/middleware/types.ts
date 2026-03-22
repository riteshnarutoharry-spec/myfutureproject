import z from "zod";

export const PermissionsResponseSchema = z.object({
  permissions: z.array(z.string().min(1)).nonempty(),
});

export type PermissionsResponse = z.infer<typeof PermissionsResponseSchema>;
export type Permission = PermissionsResponse["permissions"][number];
