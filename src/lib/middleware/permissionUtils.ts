// Hook version for components
import { useSelector } from "react-redux";
import { RootState } from "../rtk/store";

const getPermissions = (auth: unknown): string[] => {
  if (!auth || typeof auth !== "object") return [];
  const perms = (auth as any).permissions;
  return Array.isArray(perms) ? perms : [];
};

export const hasPermission = (state: RootState, permission: string): boolean => {
  const permissions = getPermissions(state.auth);
  return permissions.includes(permission);
};


export const useHasPermission = (permission: string | string[]) => {
  const permissions = useSelector((state: RootState) => getPermissions(state.auth));

  if (Array.isArray(permission)) {
    // return true if user has ANY of the required permissions
    return permission.some((p) => permissions.includes(p));
  }

  // single string
  return permissions.includes(permission);
};
