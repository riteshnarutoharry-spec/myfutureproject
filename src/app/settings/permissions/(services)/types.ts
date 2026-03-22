
export interface SubRole {
  id: number;
  isActive: boolean;
  subRolename: string;
}

export interface Role {
  id: string;
  roleName: string;
  personaId: number;
  isActive: boolean;
  subroles: SubRole[];
}

export interface GetRolesAndModulesResponse {
  roles: Role[];
  modules: string[];
}

export interface Functionality {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface PermissionItem {
  type: string;
  level: string;
  sections: PermissionItem[] | Record<string, any>;
  allFunctionalities: Functionality[];
}

export interface MockData {
  roles: Role[];
  permissions: PermissionItem[];
}

export interface TreeNodeData {
  id: string;
  label: string;
  name?: string;
  slug?: string;
  type: string;
  enabled: boolean;
  children?: TreeNodeData[];
  badge?: {
    text: string;
    color: string;
  };
}

export interface TreeNodeProps {
  node: TreeNodeData;
  level?: number;
  onToggle: (path: string[]) => void;
  parentPath?: string[];
  isLast?: boolean;
  isFirst?: boolean;
}


export interface RoleSelectionHeaderProps {
  roles: Role[];
  activeRole: string;
  onRoleSelect: (roleId: string) => void;
  subRoles: SubRole[];
  selectedSubRoleId: number | null;
  onSubRoleSelect: (subRoleId: number) => void;
  modules: string[];
  activeModule: string;
  onModuleSelect: (module: string) => void;
  isSubRolesVisible: boolean;
  onToggleSubRolesVisibility: () => void;
}
