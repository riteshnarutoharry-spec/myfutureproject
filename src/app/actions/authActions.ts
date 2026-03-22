"use server";

import { cookies } from "next/headers";

const isProduction = process.env.NODE_ENV === "production";

/**
 * Sets secure HttpOnly cookies for access and refresh tokens.
 * Call this from Client Components after successful login or token refresh.
 */
export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();

  // Use the domain so cookies are shared with subdomains like the API
  const domain = isProduction ? process.env.NEXT_PUBLIC_COOKIE_DOMAIN : undefined;

  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict",
    path: "/",
    domain,
    maxAge: 60 * 60 * 24, // 1 day
  });

  if (refreshToken) {
    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      path: "/",
      domain,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  }
}


/**
 * Sets secure HttpOnly cookies for access and refresh tokens.
 * Call this from Client Components after successful login or token refresh.
 */
export async function setCookies(key: string, value: string) {
  try {
    const cookieStore = await cookies();
    // Use the domain so cookies are shared with subdomains like the API
    const domain = isProduction ? process.env.NEXT_PUBLIC_COOKIE_DOMAIN : undefined;
    cookieStore.set(key, value, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      path: "/",
      domain,
      maxAge: 60 * 60 * 24, // 1 day
    });
  }
  catch (e) {
  }

}


/**
 * Retrieves access and refresh tokens from HttpOnly cookies.
 * Used for session hydration in the client store.
 */
export async function getCookies(key: string) {
  const cookieStore = await cookies();
  return cookieStore.get(key)?.value || null;
}




/**
 * Retrieves access and refresh tokens from HttpOnly cookies.
 * Used for session hydration in the client store.
 */
export async function removeCookies(key: string) {
  const cookieStore = await cookies();
  cookieStore.delete(key);
}



/**
 * Removes the auth cookies and CSRF cookie.
 * Call this from Client Components during logout.
 */
export async function removeAuthCookies() {
  const cookieStore = await cookies();
  const domain = isProduction ? process.env.NEXT_PUBLIC_COOKIE_DOMAIN : undefined;
  const options = { path: "/", domain };

  cookieStore.delete({ name: "accessToken", ...options });
  cookieStore.delete({ name: "refreshToken", ...options });
  cookieStore.delete({ name: "XSRF-TOKEN", ...options });
}

/**
 * Sets the CSRF token in a standard cookie (Double Submit Cookie Pattern).
 * This cookie is NOT HttpOnly so the frontend can read it if necessary, though
 * we typically just send it back via the X-CSRF-Token header.
 */
export async function setCsrfCookie(csrfToken: string) {
  const cookieStore = await cookies();

  cookieStore.set("XSRF-TOKEN", csrfToken, {
    httpOnly: false, // Must be accessible for the double-submit pattern to work natively
    secure: isProduction,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day matched with access token
  });
}

/**
 * Retrieves access and refresh tokens from HttpOnly cookies.
 * Used for session hydration in the client store.
 */
export async function getSessionTokens() {
  const cookieStore = await cookies();
  return {
    accessToken: cookieStore.get("accessToken")?.value || null,
    refreshToken: cookieStore.get("refreshToken")?.value || null,
  };
}

/**
 * Server action to refresh tokens.
 * This hides the refresh token from the client network log and keeps it secure.
 */
export async function refreshTokensAction() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;
    if (!refreshToken) {
      return { success: false };
    }

    const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/user-management/refresh-token`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });

    if (response.ok) {
      const data = await response.json();
      const newAccessToken = data?.accessToken || data?.data?.accessToken;
      const newRefreshToken = data?.refreshToken || data?.data?.refreshToken || refreshToken;

      if (newAccessToken) {
        await setAuthCookies(newAccessToken, newRefreshToken);
        return { success: true };
      }
    } else {
      console.error(`Token refresh failed with status: ${response.status}`);
      try {
        const errorData = await response.json();
        console.error("Error data:", errorData);
      } catch (e) {
        // Fallback if response is not JSON
      }
    }
  } catch (error) {
    console.error("Failed to refresh token", error);
  }

  return { success: false };
}

/**
 * Server action to get or generate Redux storage secrets.
 * The keys are stored in HttpOnly cookies to protect them from XSS.
 * The client will fetch them into JS memory just-in-time for decryption.
 */
export async function getStorageSecretsAction() {
  const cookieStore = await cookies();
  
  let key = cookieStore.get("_rdx_key")?.value;
  let salt = cookieStore.get("_rdx_salt")?.value;
  let isNew = false;

  if (!key || !salt) {
    key = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '').slice(0, 32); // Random sufficiently long string
    salt = crypto.randomUUID().replace(/-/g, '');
    isNew = true;
  }

  if (isNew) {
    const domain = isProduction ? process.env.NEXT_PUBLIC_COOKIE_DOMAIN : undefined;
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict" as const,
      path: "/",
      domain,
      maxAge: 60 * 60 * 24 * 365, // 1 year
    };
    
    cookieStore.set("_rdx_key", key, cookieOptions);
    cookieStore.set("_rdx_salt", salt, cookieOptions);
  }

  return { secret: key, salt };
}
