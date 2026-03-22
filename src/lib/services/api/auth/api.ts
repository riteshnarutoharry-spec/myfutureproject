import { baseApi } from "@app/lib/rtk/baseApi";
import { z } from "zod";
import {
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from "./apiTypes";
import { BackendServiceURL } from "@app/lib/ENUM";
const PREFIX = BackendServiceURL.USER_MANAGEMENT;

const url = (endpoint: string) => {
  return PREFIX + endpoint;
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => {
        const loginSchema = z.object({
          username: z.string().min(1).max(100),
          password: z.string().min(8).max(128),
          authChannel: z.string().min(1).max(100),
        });

        // Throw a validation error if the payload is malformed
        const validated = loginSchema.parse(body);

        return {
          url: url("/login"),
          method: "POST",
          body: validated,
        };
      },
    }),
    verifyOtp: build.mutation<VerifyOtpResponse, VerifyOtpRequest>({
      query(args) {
        return {
          url: url(`/verify-otp`),
          method: "POST",
          body: args,
        };
      },
    }),
    forgotPassword: build.mutation<ForgotPasswordResponse, ForgotPasswordRequest>({
      query(args) {
        return {
          url: url(`/forgot-password`),
          method: "POST",
          body: args,
        };
      },
    }),
    resetPassword: build.mutation<ResetPasswordResponse, ResetPasswordRequest>({
      query(args) {
        return {
          url: url(`/reset-password`),
          method: "POST",
          body: args,
        };
      },
    }),
    logout: build.mutation<any, any>({
      query() {
        return {
          url: url(`/logout`),
          method: "POST",
        };
      },
    }),
    health: build.query<any, any>({
      query(args) {
        return {
          url: url(`/health`),
          method: "GET",
        };
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useVerifyOtpMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutMutation,
  useHealthQuery,
} = authApi;
