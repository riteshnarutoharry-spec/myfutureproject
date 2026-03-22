"use client";

import Script from "next/script";

const isBrowser = typeof window !== "undefined";

export const AnalyticsService = {
  logEvent(event: { category: any; action: any }) {
    if (!isBrowser || !(window as any).gtag) return;
    (window as any).gtag("event", event.action, { event_category: event.category });
  },
  pageView(path: { pathName: any; location: any; title: any }) {
    if (!isBrowser || !(window as any).gtag) return;
    (window as any).gtag("config", process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, {
      page_path: path.pathName,
      page_title: path.title,
    });
  },
  setUser(user: { id?: any; mobile?: any; workspaceId?: any }) {
    if (!isBrowser || !(window as any).gtag) return;
    (window as any).gtag("set", "user_properties", {
      userId: user?.id,
      mobile: user?.mobile,
      workspaceId: user?.workspaceId,
    });
  },
  start() {},
};

export default function GoogleAnalytics({ nonce }: { nonce?: string }) {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const isEnabled = process.env.NEXT_PUBLIC_ENABLE_GA === "true";

  if (!isEnabled || !measurementId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
        nonce={nonce}
      />
      <Script id="google-analytics" strategy="afterInteractive" nonce={nonce}>
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}');
        `}
      </Script>
    </>
  );
}
