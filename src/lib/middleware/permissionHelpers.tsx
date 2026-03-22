// src/hooks/useRouteGuard.ts
"use client";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { Permission } from "./types";
import { RootState } from "../rtk/store";

interface RouteGuardOptions {
  requireAuth?: boolean;
  permission?: Permission | Permission[];
  redirectTo?: string; // defaults to /login
  redirect?: boolean; // whether to perform redirection
}

interface PermissionedItem {
  permission?: string | string[];
}

export function useFilterTabsByPermission<T extends PermissionedItem>(
  tabs: T[]
): Omit<T, "permission">[] {
  const permissions = useSelector((state: RootState) => state.auth.permissions);

  const filteredTabs = useMemo(() => {
    if (!permissions?.length) return [];

    return tabs
            .filter((tab) => {
        if (!tab.permission) return true;
        
        if (Array.isArray(tab.permission)) {
          return tab.permission.some((p) => permissions.includes(p));
        }

        return permissions.includes(tab.permission);
      })
      .map(({ permission, ...rest }) => rest);
  }, [tabs, permissions]);

  return filteredTabs;
}
export function useRouteGuard({
  requireAuth = true,
  permission,
  redirectTo,
  redirect = false,
}: RouteGuardOptions = {}) {
  const router = useRouter();
  const { isAuthenticated, permissions } = useSelector(
    (state: RootState) => state.auth
  );

  // Normalize permission → always array
  const requiredPermissions = permission
    ? Array.isArray(permission)
      ? permission
      : [permission] // convert string → array
    : [];

  // Check if user has ALL required permissions
  const hasPermission =
    requiredPermissions.length === 0
      ? true
      : requiredPermissions.some((p) => permissions.includes(p));

  useEffect(() => {
    if (requireAuth && !isAuthenticated) {
      router.replace(redirectTo || "/login");
      return;
    }

    if (!hasPermission) {
      if (redirect) {
        router.replace("/unauthorized");
      }
      return;
    }
  }, [
    isAuthenticated,
    hasPermission,
    router,
    requireAuth,
    redirect,
    redirectTo,
  ]);

  return { isAuthenticated, hasPermission };
}



export const hasAnyPermission = (userPermissions: string[], itemPermissions?: string[]) => {
  if (!itemPermissions || itemPermissions.length === 0) return true;
  return itemPermissions.some((p) => userPermissions.includes(p));
};
