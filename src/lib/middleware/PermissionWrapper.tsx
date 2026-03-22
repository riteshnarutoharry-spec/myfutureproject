// src/components/PermissionWrapper.tsx
"use client";
import { useSelector } from "react-redux";
import { RootState } from "../rtk/store";
import { ReactNode, useEffect } from "react";
import { UnAuthComponent } from "@app/components";

type PermissionWrapperProps = {
  permission: string | string[]; // allow single or multiple
  children: ReactNode;
  fallback?: boolean | ReactNode; // what to render if no permission
  requireAll?: boolean; // optional flag: true => all permissions required, false => any
};

export function PermissionWrapper({
  permission,
  children,
  fallback = false,
  requireAll = false,
}: PermissionWrapperProps) {
  const userPermissions = useSelector((state: RootState) => state.auth.permissions || []);

  if(userPermissions?.length <= 0){
    <UnAuthComponent />
  }


  const permissionList = userPermissions?.map((p: any) =>
    typeof p === "string" ? p : p.permission
  );

  const permissionsToCheck = Array.isArray(permission) ? permission : [permission];

  const hasPermission = requireAll
    ? permissionsToCheck.every((perm) => permissionList.includes(perm))
    : permissionsToCheck.some((perm) => permissionList.includes(perm));

  return hasPermission
  ? children
  : fallback
  ? <UnAuthComponent />
  : null; 
}
