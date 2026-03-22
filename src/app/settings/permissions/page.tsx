"use client";
import { useEffect, useState } from "react";
import { Button } from "@app/components/ui/button";
import { Tabs, TabsContent } from "@app/components/ui/tabs";
import { AppCheckbox, Header, PopupModal, Wrapper } from "@app/components";
import { Functionality, PermissionItem, TreeNodeData } from "./(services)/types";
import { RoleSelectionHeader, TreeNode } from "./(components)/sections";
import { useGetPermissionsByModuleMutation, useGetRolesAndModulesMutation, useResetPermissionsMutation, useUpdatePermissionsMutation } from "@app/lib/services/api";
import { Loader2 } from "lucide-react";
import Toaster from "@app/components/common/Toaster";
import { Assets } from "@app/components/assets";


export default function RolePermissionTree() {


  const transformDataToTree = (permissions: PermissionItem[]) => {
    if (!permissions) return null;

    const processNode = (
      item: PermissionItem,
      index: number,
      parentId: string
    ): TreeNodeData => {
      const nodeId = `${parentId}_${index}`;
      const children: TreeNodeData[] = [];

      // Process Functionalities
      if (item.allFunctionalities && item.allFunctionalities.length > 0) {
        const funcChildren = item.allFunctionalities.map((func: Functionality) => ({
          id: func.id.toString(),
          label: func.name,
          name: func.name,
          slug: func.slug,
          type: "permission",
          enabled: func.isActive,
        }));

        children.push({
          id: `${nodeId}_funcs`,
          label: "All Functionalities",
          type: "group",
          enabled: funcChildren.every(f => f.enabled),
          children: funcChildren,
        });
      }

      // Process Sections
      if (item.sections) {
        const sectionsArray = Array.isArray(item.sections) ? item.sections : [];
        if (sectionsArray.length > 0) {
          const sectionChildren = sectionsArray.map((section: PermissionItem, sectionIndex: number) =>
            processNode(section, sectionIndex, `${nodeId}_sections_group`)
          );

          children.push({
            id: `${nodeId}_sections_group`,
            label: `All ${sectionChildren[0]?.type == "subsections" ? "Sub " : ""}Sections`,
            type: "group",
            enabled: sectionChildren.every(s => s.enabled),
            children: sectionChildren,
          });
        }
      }
      const enabled = children.length > 0 ? children.every(c => c.enabled) : true;
      return {
        id: nodeId,
        label: item.level,
        type: item.type,
        enabled,
        children: children,
      };
    };

    const rootChildren = permissions?.map((page: PermissionItem, index: number) =>
      processNode(page, index, "root")
    ) || [];

    return {
      id: "all_pages_root",
      label: "All Pages",
      type: "root",
      enabled: rootChildren.length > 0 && rootChildren.every(c => c.enabled),
      children: rootChildren,
    };
  };


  const [roles, setRoles] = useState<any>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [activeRole, setActiveRole] = useState("3");
  const [activeModule, setActiveModule] = useState("onboarding");
  const [getRolesAndModulesAPI, getRolesAndModulesRes] = useGetRolesAndModulesMutation()
  const [getPermissionsByModuleAPI, getPermissionsByModuleRes] = useGetPermissionsByModuleMutation()
  const [updatePermissionsAPI, updatePermissionsRes] = useUpdatePermissionsMutation()
  const [resetPermissionsAPI, resetPermissionsRes] = useResetPermissionsMutation()
  const [selectedSubRoleId, setSelectedSubRoleId] = useState<number | null>(null);
  const [popup, setpopup] = useState(false);
  const [submitMode, setSubmitMode] = useState(0);

  useEffect(() => {
    getRolesAndModulesAPI()
  }, [])

  useEffect(() => {
    if (getRolesAndModulesRes?.isSuccess) {
      if (getRolesAndModulesRes?.data?.data) {
        setRoles(getRolesAndModulesRes?.data?.data?.roles || []);
        setModules(getRolesAndModulesRes?.data?.data?.modules || []);
      }
    }
  }, [getRolesAndModulesRes])


  useEffect(() => {
    if (activeRole && activeModule) {
      getPermissionsByModuleAPI({
        params: {
          roleId: activeRole,
          module: activeModule,
          subRoleId: selectedSubRoleId || undefined,
        }
      });
    }
  }, [activeRole, activeModule, selectedSubRoleId, getPermissionsByModuleAPI]);


  useEffect(() => {
    if (getPermissionsByModuleRes.isSuccess && getPermissionsByModuleRes.data?.data) {
      if (getPermissionsByModuleRes.data.data.length > 0) {
        setTreeData(transformDataToTree(getPermissionsByModuleRes.data.data));
      } else {
        setTreeData(transformDataToTree([]));
      }
    } else {
      setTreeData(transformDataToTree([]));
    }
  }, [getPermissionsByModuleRes]);

  useEffect(() => {
    if (updatePermissionsRes.isSuccess) {
      getPermissionsByModuleAPI({
        params: {
          roleId: activeRole,
          module: activeModule,
          subRoleId: selectedSubRoleId || undefined,
        }
      });
      Toaster({
        type: "success",
        title: updatePermissionsRes?.data?.message ?? "Permissions Updated Successfully!",
        duration: 1000,
      });
    } else if (updatePermissionsRes.isError) {
      Toaster({
        type: "danger",
        title: updatePermissionsRes?.data?.message ?? "Something went Wrong!",
        duration: 1000,
      });
    }
  }, [updatePermissionsRes]);


  useEffect(() => {
    if (resetPermissionsRes.isSuccess) {
      getPermissionsByModuleAPI({
        params: {
          roleId: activeRole,
          module: activeModule,
          subRoleId: selectedSubRoleId || undefined,
        }
      });
      Toaster({
        type: "success",
        title: resetPermissionsRes?.data?.message ?? "Permissions Reset Successfully!",
        duration: 1000,
      });
    } else if (resetPermissionsRes.isError) {
      Toaster({
        type: "danger",
        title: resetPermissionsRes?.data?.message ?? "Something went Wrong!",
        duration: 1000,
      });
    }
  }, [resetPermissionsRes])



  const [isSubRolesVisible, setIsSubRolesVisible] = useState(false);


  const [treeData, setTreeData] = useState<TreeNodeData | null>(() => transformDataToTree([]));


  const currentRole = roles?.find((r: any) => r.id === activeRole);
  const currentSubRoles = currentRole?.subroles || [];
  const currentModules = modules || [];

  const handleRoleSelect = (roleId: string) => {
    if (activeRole !== roleId) {
      setActiveRole(roleId);
      setSelectedSubRoleId(null);
      setIsSubRolesVisible(false); // Hide by default on role change
    }
  };

  const handleToggleSubRolesVisibility = () => {
    if (!isSubRolesVisible) {
      // Expanding
      setIsSubRolesVisible(true);
      if (!selectedSubRoleId && currentSubRoles.length > 0) {
        setSelectedSubRoleId(currentSubRoles[0].id);
      }
    } else {
      // Collapsing
      setIsSubRolesVisible(false);
      setSelectedSubRoleId(null);
    }
  };

  const handleSubRoleSelect = (subRoleId: number) => {
    setSelectedSubRoleId(subRoleId);
  };

  const handleToggle = (path: string[]) => {
    const updateNode = (node: TreeNodeData): TreeNodeData => {
      if (node.id === path[path.length - 1]) {

        const newEnabled = !node.enabled;
        const updateChildren = (children: TreeNodeData[]): TreeNodeData[] => {
          if (!children) return children;
          return children.map((child) => ({
            ...child,
            enabled: newEnabled,
            children: child.children ? updateChildren(child.children) : undefined,
          }));
        };
        return {
          ...node,
          enabled: newEnabled,
          children: node.children ? updateChildren(node.children) : undefined,
        };
      }

      if (node.children) {
        const updatedChildren = node.children.map((child: TreeNodeData) => updateNode(child));
        // Parent is enabled only if ALL children are enabled
        const allChildrenEnabled = updatedChildren.every((child) => child.enabled);
        return {
          ...node,
          enabled: allChildrenEnabled,
          children: updatedChildren,
        };
      }

      return node;
    };

    setTreeData((prev) => {
      if (!prev) return null;
      return updateNode(prev);
    });
  };

  const handleSelectAll = () => {
    const toggleAll = (node: TreeNodeData, value: boolean): TreeNodeData => ({
      ...node,
      enabled: value,
      children: node.children
        ? node.children.map((child: TreeNodeData) => toggleAll(child, value))
        : undefined,
    });
    setTreeData((prev) => {
      if (!prev) return null;
      return toggleAll(prev, true);
    });
  };

  const handleReset = () => {
    const payload: any = {
      roleId: parseInt(activeRole),
      moduleName: activeModule,
    }
    if (selectedSubRoleId) {
      payload.subRoleId = selectedSubRoleId
    }
    resetPermissionsAPI(payload)
  };

  const traverseOriginal = (items: PermissionItem[], acc: Record<string, boolean>) => {
    if (items?.length > 0) {
      items.forEach((item) => {
        if (item.allFunctionalities) {
          item.allFunctionalities.forEach((func) => {
            acc[func.id.toString()] = func.isActive;
          });
        }
        if (item.sections && Array.isArray(item.sections)) {
          traverseOriginal(item.sections, acc);
        }
      });
    }
  };

  const getFlattenedCurrent = (nodes: TreeNodeData[], acc: any[]) => {
    nodes.forEach((node) => {
      if (node.type === "permission" && node.slug) {
        acc.push({
          id: parseInt(node.id),
          name: node.name || node.label,
          slug: node.slug,
          isActive: node.enabled,
        });
      }
      if (node.children) {
        getFlattenedCurrent(node.children, acc);
      }
    });
  };

  const handleSave = () => {
    if (!getPermissionsByModuleRes.data?.data) return;

    const originalState: Record<string, boolean> = {};
    traverseOriginal(getPermissionsByModuleRes.data.data, originalState);

    const currentState: any[] = [];
    if (treeData && treeData.children) {
      getFlattenedCurrent(treeData.children, currentState);
    }

    const changedPermissions = currentState.filter((perm) => {
      const originalIsActive = originalState[perm.id.toString()];
      return perm.isActive !== originalIsActive;
    });

    const payload: any = {
      roleId: parseInt(activeRole),
      permissions: changedPermissions,
    };

    if (selectedSubRoleId) {
      payload.subRoleId = selectedSubRoleId;
    }

    if (payload.permissions.length > 0) {
      updatePermissionsAPI(payload)
    } else {
      Toaster({
        type: 'info',
        title: "No Changes",
        description: "No changes detected.",
        duration: 1000,
      });
    }

  };

  const onPressNo = () => {
    setpopup(false)
    setSubmitMode(0)
  }

  return (
    <div>
      <Header
        left={
          <div className="flex flex-row items-center gap-2">
            <h1 className="text-2xl font-bold">Role Based Access Control</h1>
          </div>
        }
        notification={true}
        profile={true}
      />
      <div className="mt-5" />
      <Wrapper>
        <div className="w-full mx-auto p-6 bg-white min-h-screen">
          <Tabs value={activeModule} onValueChange={setActiveModule} className="w-full">
            <RoleSelectionHeader
              roles={roles}
              activeRole={activeRole}
              onRoleSelect={handleRoleSelect}
              subRoles={currentSubRoles}
              selectedSubRoleId={selectedSubRoleId}
              onSubRoleSelect={handleSubRoleSelect}
              modules={currentModules}
              activeModule={activeModule}
              onModuleSelect={setActiveModule}
              isSubRolesVisible={isSubRolesVisible}
              onToggleSubRolesVisibility={handleToggleSubRolesVisibility}
            />

            {getRolesAndModulesRes.isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border rounded-lg border-gray-300">
                <Loader2 className="w-10 h-10 text-sunPrimary animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Loading permissions...</p>
              </div>
            ) : getRolesAndModulesRes.isError ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border rounded-lg border-gray-300">
                <p className="text-red-500 font-medium mb-4">Failed to load permissions.</p>
                <Button onClick={() => getRolesAndModulesAPI()} variant="outline">
                  Retry
                </Button>
              </div>
            ) : roles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border rounded-lg border-gray-300">
                <p className="text-gray-500 font-medium">No roles or modules found.</p>
              </div>
            ) : (
              <div className="border rounded-tr-[20px] border-gray-300 rounded-b-lg bg-white">
                <TabsContent value={activeModule} className="mt-0 ">
                  {/* Select All Bar */}
                  <div className="flex items-center justify-between mb-6 border-b px-6 py-3 ">
                    <div className="flex items-center gap-3 ">
                      <AppCheckbox
                        value={treeData?.enabled ?? false}
                        setValue={() => handleToggle(["all_pages_root"])}
                        className="data-[state=checked]:bg-sunPrimary data-[state=checked]:border-sunPrimary w-5 h-5 rounded"
                      />
                      <span className="text-base font-bold text-gray-800">Select All Pages</span>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant='cancel'
                        onClick={() => {
                          setSubmitMode(2)
                          setpopup(true)
                        }}
                      >
                        Reset
                      </Button>
                      <Button variant="submit" onClick={() => {
                        setSubmitMode(1)
                        setpopup(true)
                      }}>
                        Save
                      </Button>
                    </div>
                  </div>

                  <div className="mt-6 p-6">
                    {/* Tree Structure */}
                    {getPermissionsByModuleRes.isLoading ? (
                      <div className="flex flex-col items-center justify-center py-10">
                        <Loader2 className="w-8 h-8 text-sunPrimary animate-spin mb-2" />
                        <p className="text-sm text-gray-500">Fetching permissions...</p>
                      </div>
                    ) : getPermissionsByModuleRes.isError ? (
                      <div className="flex flex-col items-center justify-center py-10">
                        <p className="text-sm text-red-500 mb-2">Failed to load permissions for this module.</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (activeRole && activeModule) {
                              getPermissionsByModuleAPI({
                                params: {
                                  roleId: activeRole,
                                  module: activeModule,
                                  subRoleId: selectedSubRoleId || undefined,
                                }
                              });
                            }
                          }}
                        >
                          Retry
                        </Button>
                      </div>
                    ) : treeData && treeData.children ? (
                      <div className="pl-6">
                        {treeData.children.map((childNode, index) => (
                          <div key={childNode.id} className="">
                            <TreeNode
                              node={childNode}
                              onToggle={handleToggle}
                              level={1}
                              isLast={index === treeData.children!.length - 1}
                              isFirst={index === 0}
                              parentPath={["all_pages_root"]}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10">
                        <p className="text-sm text-gray-500">No permissions found for this selection.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </div>
            )}
          </Tabs>
        </div>

        <PopupModal
          isOpen={popup}
          onClose={() => onPressNo()}
          title=""
          description=""
          Icon={<Assets.ApproveModalIcon height={150} width={150} />}
        >
          <div className="w-full flex flex-col space-y-4 px-7">
            <p className="text-2xl font-bold text-center">
              {submitMode === 1 ? "Are you sure you want to Save these changes?" : "Are you sure you want to Reset these changes?"}
            </p>

            <div className="flex flex-row gap-3 text-sm justify-center mt-4">
              {/* NO BUTTON */}
              <Button
                variant="outline"
                className="gap-2 text-disabledDark font-bold w-[140px]"
                onClick={() => onPressNo()}
              >
                No
              </Button>

              {/* YES BUTTON */}
              <Button
                variant="submit"
                className="gap-2 font-bold w-[140px]"
                onClick={() => {
                  if (submitMode === 1) {
                    handleSave()
                  } else {
                    handleReset()
                  }
                  onPressNo()
                }}
              >
                Yes
              </Button>
            </div>
          </div>
        </PopupModal>

      </Wrapper>
    </div>
  );
}
