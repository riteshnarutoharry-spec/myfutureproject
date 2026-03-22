import { FetchArgs, fetchBaseQuery, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { toast } from "@app/components/common/Toaster";
import { jwtDecode } from "jwt-decode";
import { fetchCSRFToken, getCSRFToken } from "../security";
import { updateAccessToken } from "../services/reducers";
import { RootState } from "./store";

interface CustomFetchArgs extends FetchArgs {
  skipRefresh?: boolean;
}

const isTokenExpired = (token: string) => {
  try {
    const decoded = jwtDecode<{ exp: number }>(token);
    if (!decoded.exp) return false;

    const buffer = Date.now() / 1000 + 10;
    return decoded.exp < buffer;
  } catch {
    return true;
  }
};

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  credentials: "include",

  prepareHeaders: async (headers, { getState }) => {
    const token = (getState() as RootState).auth?.accessToken;

    if (token && !isTokenExpired(token)) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let csrf = getCSRFToken();
    if (!csrf) {
      csrf = await fetchCSRFToken();
    }

    if (csrf) {
      headers.set("X-CSRF-Token", csrf);
    }

    return headers;
  },
});

export const baseQueryWithReauth = async (
  args: string | CustomFetchArgs,
  api: any,
  extraOptions: any
) => {
  let customArgs = args;

  if (typeof args === "object" && args.url) {
    customArgs = {
      ...args,
      url: args.url,
    };
  }

  let result = await baseQuery(customArgs, api, extraOptions);

  const status = result.error as FetchBaseQueryError;

  const refreshToken = (api.getState() as RootState).auth?.refreshToken;
  const accessToken = (api.getState() as RootState).auth?.accessToken;

  const error: any = result?.error?.data;
  const apiPath = error?.path

  // Global Error Toasting
  if (result?.error && status && status?.status !== 401 && status?.status !== 403 && !["/user-management/login", ''].includes(apiPath)) {
    // Skip toasting for cancelled/aborted requests (e.g., during search)
    const isAbortError =
      (status as any).status === "FETCH_ERROR" && (status as any).error?.includes("AbortError");

    if (!isAbortError) {
      const errorMessage =
        (status.data as any)?.message ||
        (status.data as any)?.error ||
        (status.data as any)?.errors;

      // Check to prevent firing toasts on SSR server
      if (typeof window !== "undefined") {
        if (typeof errorMessage === "string") {
          toast.error(errorMessage, { isOnlyGlobalErr: true });
        } else if (Array.isArray(errorMessage)) {
          errorMessage.forEach((msg) => {
            if (typeof msg === "string") {
              toast.error(msg, { isOnlyGlobalErr: true });
            }
            else if (typeof msg === "object") {
              toast.error((msg as any)?.message, { isOnlyGlobalErr: true });
            }
          });
        } else if (errorMessage?.message) {
          toast.error(errorMessage.message, { isOnlyGlobalErr: true });
        }
      }
    }
  }

  // if (result.error && (status.status === 401 || status.status === 403 || status.status === 400)) {
  if (result.error && status.status === 401 && !["/user-management/login", ''].includes(apiPath)) {
    if (!refreshToken && accessToken) {
      const { logoutUser } = await import("@app/lib/services/reducers/auth/authThunks");
      api.dispatch(logoutUser());
      return result;
    }
    if (refreshToken) {
      const { refreshTokensAction, getSessionTokens ,removeAuthCookies} = await import("@app/app/actions/authActions");
      const refreshResult = await refreshTokensAction();
      if (refreshResult.success) {
        const tokens = await getSessionTokens();
        if (tokens.accessToken) {
          const currentUser = (api.getState() as RootState).auth?.user;

          api.dispatch(
            updateAccessToken({
              user: currentUser,
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken || refreshToken,
            })
          );

          result = await baseQuery(customArgs, api, extraOptions);
        }
      } else {
        console.error("Refresh failed or returned no access token.");
        if (typeof window !== "undefined") {
         await  removeAuthCookies();
          window.location.href = "/login";
        }
      }
    }

    if (!refreshToken && !accessToken) {
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
  }

  return result;
};
