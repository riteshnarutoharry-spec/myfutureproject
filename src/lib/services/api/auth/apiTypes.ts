import { USERROLES } from "@app/lib/ENUM";
import z from "zod";

// Zod schema for login request (just for type inference)
export const loginRequestSchema = z.object({
  username: z.string(),
  password: z.string(),
  authChannel: z.string(),
});

export const verifyOtpRequestSchema = z.object({
  username: z.string(),
  otp: z.number(),
  authChannel: z.string(),
  isReset: z.boolean(),
});

export const forgotPasswordRequestSchema = z.object({
  username: z.string(),
  authChannel: z.string(),
});

export const resetPasswordRequestSchema = z.object({
  username: z.string(),
  newPassword: z.string(),
  authChannel: z.string(),
  resetToken: z.string()
});

// Zod schema for login response (adjust based on your actual API response)
export const loginResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z
    .object({
      user: z.object({
        id: z.string(),
        email: z.string(),
        username: z.string(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        role: z.enum(Object.values(USERROLES) as [string, ...string[]]).optional(),
        isVerified: z.boolean().optional(),
      }),
      tokens: z.object({
        accessToken: z.string(),
        refreshToken: z.string(),
        expiresIn: z.number().optional(),
        tokenType: z.string(),
      }),
      otp: z.number().optional(),
    })
    .optional(),
  error: z
    .object({
      code: z.string(),
      message: z.string(),
      details: z.record(z.any()).optional(),
    })
    .optional(),
});

export const verifyOtpResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  data: z.object({
    // message: z.string(),
    userId: z.number(),
    roleId: z.number(),
    subroleId: z.number(),
    stationCode: z.any().optional(),
    email: z.string().email(),
    mobile: z.string(),
    name: z.string(),
    otp: z.number(),
    lastLoginDate: z.string().nullable(), // null allowed
    autoPopulateOTP: z.boolean(),
    otpExpiryDate: z.string().datetime(),
    isActive: z.boolean(),
    token: z.string(),
    accessToken: z.string(),
    refreshToken: z.string(),
    subrolename: z.string().optional(),
    subRoleName: z.string().optional(),
    roleName: z.string().optional(),
    customerId: z.string().optional(),
    resetToken: z.string().optional(),
    userDetails: z.array(
      z.object({
        id: z.number(),
        stgCustomerId: z.number(),
        companyUserId: z.number(),
        code: z.string(),
        email: z.string().email(),
        mobile: z.string(),
        parentCode: z.string().nullable(),
        designation: z.string(),
        designationCode: z.string().nullable(),
        stationCode: z.string(),
        stateCode: z.string().nullable(),
        cityName: z.array(z.string()).optional(),
        stateName: z.array(z.string()).optional(),
        cfaNames: z.array(z.string()).optional(),
        address: z.string().nullable(),
        cityCode: z.string().nullable(),
        reportToName: z.string().nullable(),
        reportToCode: z.string().nullable(),
        divisionIds: z.array(z.number()),
        divisions: z.array(
          z.object({
            id: z.string(),
            divisionName: z.string(),
            divisionCode: z.string(),
            principalId: z.number().nullable(),
            isActive: z.boolean(),
            organizationCode: z.string(),
          })
        ),
        divisionNames: z.array(z.string()),
        stationCodes: z.array(z.object({
          stationCode: z.string()
        })),
        uploadCustomerDocs: z.boolean().nullable(),
      })
    ),
    permissions: z.array(z.string()),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const forgotPasswordResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  data: z.object({
    message: z.string(),
    otp: z.number().optional(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

export const resetPasswordResponseSchema = z.object({
  success: z.boolean(),
  statusCode: z.number(),
  message: z.string(),
  error: z.string(),
  data: z.object({
    message: z.string(),
  }),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid(),
});

// TypeScript types inferred from Zod schemas
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type VerifyOtpRequest = z.infer<typeof verifyOtpRequestSchema>;
export type VerifyOtpResponse = z.infer<typeof verifyOtpResponseSchema>;
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordRequestSchema>;
export type ForgotPasswordResponse = z.infer<typeof forgotPasswordResponseSchema>;
export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>;
export type ResetPasswordResponse = z.infer<typeof resetPasswordResponseSchema>;
