export const storeCSRFToken = (token: string) => {
  if (typeof document !== "undefined") {
    // 1. Update Meta Tag
    let meta = document.querySelector('meta[name="csrf-token"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "csrf-token");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", token);

    // 2. Update Cookie (Double Submit Cookie Pattern)
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = [
      `XSRF-TOKEN=${token}`,
      "path=/",
      "SameSite=Strict",
      isProduction ? "Secure" : "",
    ]
      .filter(Boolean)
      .join("; ");

    document.cookie = cookieOptions;
  }
};

export const getCSRFToken = () => {
  if (typeof document !== "undefined") {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || null;
  }
  return null;
};

let inFlightCSRFPromise: Promise<string | null> | null = null;

export const fetchCSRFToken = async () => {
  if (inFlightCSRFPromise) {
    return inFlightCSRFPromise;
  }

  inFlightCSRFPromise = (async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/user-management/security/csrf`,
        {
          credentials: "include",
        }
      );

      if (!res.ok) {
        console.error("Failed to fetch CSRF token:", res.status, res.statusText);
        return null;
      }

      const data = await res.json();
      const token = data?.data?.csrfToken;

      if (token) {
        storeCSRFToken(token);
      } else {
        console.warn("CSRF token not found in response data:", data);
      }

      return token;
    } catch (error) {
      console.error("Error fetching CSRF token:", error);
      return null;
    } finally {
      inFlightCSRFPromise = null;
    }
  })();

  return inFlightCSRFPromise;
};

export const clearCSRFToken = () => {
  if (typeof document !== "undefined") {
    const meta = document.querySelector('meta[name="csrf-token"]');
    if (meta) {
      meta.remove();
    }
  }
};
