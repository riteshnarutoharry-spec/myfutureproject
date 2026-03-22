import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const isLocalHost =
    request.nextUrl.hostname === "localhost" ||
    request.nextUrl.hostname === "127.0.0.1" ||
    request.nextUrl.hostname.startsWith("192.168.");

  // HTTPS Enforcement
  if (
    process.env.NODE_ENV === "production" &&
    !isLocalHost &&
    request.headers.get("x-forwarded-proto") === "http"
  ) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    return NextResponse.redirect(url);
  }

  const isDev = process.env.NODE_ENV !== "production";

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  // 'strict-dynamic' allows dynamically injected scripts (like GA and Clarity) to execute if their parent was trusted.
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval' https://maps.googleapis.com https://maps.gstatic.com https://www.clarity.ms https://scripts.clarity.ms https://www.googletagmanager.com`
    : `'self' 'nonce-${nonce}' 'strict-dynamic' https://maps.googleapis.com https://maps.gstatic.com https://www.clarity.ms https://scripts.clarity.ms https://www.googletagmanager.com`;

  if (!isDev && scriptSrc.includes("unsafe-eval")) {
    throw new Error("CRITICAL SECURITY ALERT: unsafe-eval is forbidden in production CSP");
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const s3Host = process.env.NEXT_PUBLIC_S3_HOST || "";

  const cspHeader = `
  default-src 'self';
  script-src ${scriptSrc};
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com https://maps.gstatic.com;
  img-src 'self' data: blob: https: https://maps.gstatic.com https://maps.googleapis.com https://www.clarity.ms https://c.clarity.ms;
  connect-src 'self'
    ${apiBaseUrl} 
    ${s3Host}
    https://maps.googleapis.com
    https://maps.gstatic.com
    https://www.clarity.ms
    https://c.clarity.ms
    https://h.clarity.ms
    https://d.clarity.ms
    https://v.clarity.ms
    https://region1.google-analytics.com
    https://www.google-analytics.com
    https://analytics.google.com;
  frame-src
    https://www.google.com
    https://maps.google.com
    ${s3Host}
    ${apiBaseUrl}
    data:
    blob:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
  `
    .replace(/\s{2,}/g, " ")
    .trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", cspHeader);

  if (process.env.NODE_ENV === "production" && !isLocalHost) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");

  /* =========================
   NEW SECURITY HEADERS
========================= */

  // Disable DNS Prefetch
  response.headers.set("X-DNS-Prefetch-Control", "off");

  // Certificate Transparency
  response.headers.set("Expect-CT", "max-age=86400, enforce");

  // Allow resources from same-site and CDN
  response.headers.set("Cross-Origin-Resource-Policy", "cross-origin");

  // Require Cross-Origin Resource Policy for embedded resources (defense against Spectre)
  response.headers.set("Cross-Origin-Embedder-Policy", "unsafe-none");

  // Prevent cross-origin documents from opening this in the same browsing context window
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");

  // Prevent MIME sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");

  // Clickjacking protection (still allows same site iframe)
  response.headers.set("X-Frame-Options", "SAMEORIGIN");

  // Referrer protection
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
};
