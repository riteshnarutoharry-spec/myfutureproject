"use client";

import { UnAuth } from "@app/components";
import { PERMISSIONS, useRouteGuard } from "@app/lib/middleware";

export default function OnBoardingLayout({ children }: { children: React.ReactNode }) {
  const { hasPermission } = useRouteGuard({
    permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_CREATE_CUSTOMER,
  });

  if (!hasPermission) return <UnAuth moduleName="Onboard Customer" />;

  return <>{children}</>;
}
