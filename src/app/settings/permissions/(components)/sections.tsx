import { AppCheckbox } from "@app/components";
import { TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { TreeNodeProps, TreeNodeData, RoleSelectionHeaderProps } from "../(services)/types";
import { Popover, PopoverArrow, PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";
import { Assets } from "@app/components/assets";

export const TreeNode = ({
  node,
  level = 0,
  onToggle,
  parentPath = [],
  isLast = false,
  isFirst = false,
}: TreeNodeProps) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const currentPath = [...parentPath, node.id];
  const isGroupWithPermissions =
    node.type === "group" &&
    hasChildren &&
    node.children!.every((c: TreeNodeData) => c.type === "permission");

  const getBadgeColor = (color: string) => {
    const colors: Record<string, string> = {
      green: "bg-green-100 text-green-700 border-green-300",
      blue: "bg-blue-100 text-black-700 border-blue-300",
      orange: "bg-sunPrimary/20 text-black-700 border-sunPrimary",
    };
    return colors[color] || colors.green;
  };

  const getNodeStyle = () => {
    if (node.type === "root") {
      return "font-bold text-gray-900 text-sm uppercase tracking-wide";
    }
    if (node.type === "page") {
      return "font-semibold text-green-700 bg-green-50 mb-2 px-2 py-1 rounded-md border border-green-300 text-sm uppercase  inline-block";
    }
    if (node.type === "sections") {
      return "font-semibold text-black-700 bg-blue-50 px-3.5 py-1.5 rounded-md border border-blue-300 text-sm  inline-block";
    }
    if (node.type === "group") {
      return "font-semibold text-gray-700 text-base";
    }
    if (node.type === "subsections") {
      return "font-medium text-gray-700 bg-sunPrimary/15 px-2 py-0.5 rounded border border-sunPrimary text-sm inline-block";
    }
    if (node.type === "permission") {
      return "text-gray-600 text-sm";
    }
    return "text-gray-700 text-sm";
  };

  return (
    <div className="relative">
      
      {level > 0 && (
        <div
          className="absolute w-px bg-gray-300"
          style={{
            left: "-10px",
            top: isFirst ? "20px" : "-5px",
            height: isLast ? (isFirst ? "0px" : "25px") : (isFirst ? "calc(100% - 20px)" : "100%"),
          }}
        />
      )}

      
      {level > 0 && (
        <div
          className="absolute h-px bg-gray-300"
          style={{
            left: "-10px",
            top: "20px",
            width: "16px",
          }}
        />
      )}


      <div className={`flex flex-col items-start py-1.5 mb-1 ${level > 0 ? "ml-1" : ""}`}>
        <div className="flex items-center h-7">
          {hasChildren && !isGroupWithPermissions ? (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-0.5 hover:bg-gray-100 rounded mr-1 -ml-1 z-10 bg-white"
            >
              {expanded ? (
                <span className="text-xs border border-gray-400 px-0.5 text-gray-600">-</span>
              ) : (
                <span className="text-xs border border-gray-400 px-0.5 text-gray-600">+</span>
              )}
            </button>
          ) : (
            <div className="w-4 mr-[-10px]" />
          )}

          {node.type !== "page" && node.type !== "sections" && (
            <AppCheckbox value={node.enabled !== false} setValue={() => onToggle(currentPath)} />
          )}

          <span
            className={`${getNodeStyle()} flex items-center cursor-pointer select-none`}
            onClick={() => {
              if (node.type !== "page" && node.type !== "sections") {
                onToggle(currentPath);
              }
            }}
          >
            {node.label}
            {node.badge && (
              <span
                className={`ml-2 px-1.5 py-0.5 text-[10px] rounded border  ${getBadgeColor(node.badge.color)}`}
              >
                {node.badge.text}
              </span>
            )}
          </span>
        </div>

        
        {isGroupWithPermissions && expanded && (
          <div className="flex flex-wrap items-center gap-4 ml-11 mt-3 mb-3">
            {node.children!.map((child: TreeNodeData) => (
              <div key={child.id} className="flex items-center gap-1.5">
                <AppCheckbox
                  value={child.enabled !== false}
                  setValue={() => onToggle([...currentPath, child.id])}
                />
                <span
                  className="text-sm text-gray-600 cursor-pointer select-none"
                  onClick={() => onToggle([...currentPath, child.id])}
                >
                  {child.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {expanded && hasChildren && !isGroupWithPermissions && (
        <div className="ml-6 pl-3 relative">
          
          {node.children!.map((child, index) => (
            <TreeNode
              key={child.id || index}
              node={child}
              level={level + 1}
              onToggle={onToggle}
              parentPath={currentPath}
              isLast={index === node.children!.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const RoleSelectionHeader = ({
  roles,
  activeRole,
  onRoleSelect,
  subRoles,
  selectedSubRoleId,
  onSubRoleSelect,
  modules,
  activeModule,
  onModuleSelect,
  isSubRolesVisible,
  onToggleSubRolesVisibility,
}: RoleSelectionHeaderProps) => {

  const [open, setOpen] = useState(false);
  return (
    <div className="mb-0">
      
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 uppercase tracking-wide mb-3">ROLES</h2>
        <div className="flex gap-3 flex-wrap items-center">
          {roles.map((role) => {
            const isActive = activeRole === role.id;
            return (
              <div key={role.id} className="flex items-center">
                <button
                  onClick={() => onRoleSelect(role.id)}
                  className={`px-4 py-1.5 rounded-lg text-sm  transition-all duration-200 border ${
                    isActive
                      ? "bg-sunPrimary/15 border-sunPrimary text-gray-900 font-semibold"
                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  {role.roleName}
                </button>
                {isActive && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSubRolesVisibility();
                    }}
                    className={`ml-2 w-6 h-8 flex items-center justify-center rounded border transition-colors ${
                      isSubRolesVisible
                        ? "border-sunPrimary bg-sunPrimary/15 text-sunPrimary"
                        : "border-gray-200 bg-white text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${isSubRolesVisible ? "rotate-180" : ""}`}
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      
      {(isSubRolesVisible && subRoles.length > 0) && (
        <div className="mb-8 animate-in slide-in-from-top-2 duration-200">
          <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide mb-3">
            SUB-ROLES
          </h2>
          <div className="flex gap-3 flex-wrap">
            {subRoles.map((subRole) => {
                const isSelected = selectedSubRoleId === subRole.id;
                return (
                  <button
                    key={subRole.id}
                    onClick={() => onSubRoleSelect(subRole.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-200 border ${
                      isSelected
                        ? "bg-sunPrimary/15 border-sunPrimary text-gray-900 font-semibold"
                        : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {subRole.subRolename}
                  </button>
                );
              })}
          </div>
        </div>
      )}


      
      <div className="mb-[-8px]">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight">MODULES</h2>
         

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="text-sunPrimary cursor-pointer"
              >
                ⓘ
              </button>
            </PopoverTrigger>

            <PopoverContent
              side="right"
              align="center"
              sideOffset={8}
              className="relative bg-foreground text-white rounded-md px-3 py-2 "
            >
              {/* Arrow */}
              <PopoverArrow className="fill-foreground" />

              {/* Close button */}
              <button
                onClick={() => setOpen(false)}
                className="absolute text-white/70 hover:text-white top-3 right-2"
              >
                <Assets.crossGray />
              </button>

              <p className="pr-6 text-sm">
                Module access has been updated based on the selected Sub-role.
                The available functionalities for different Sub-roles may vary as per the configuration.
              </p>
            </PopoverContent>
          </Popover>
        
        </div>

        <div className="w-full">
          <div className=" border-gray-300">
            <TabsList className="bg-transparent h-auto p-0 justify-start gap-2">
              {modules.length > 0 ? (
                modules.map((module, index) => (
                  <TabsTrigger
                    key={index}
                    value={module}
                    className="mr-3 rounded-t-lg rounded-b-none border border-gray data-[state=active]:border-sunPrimary data-[state=active]:border-b-gray-300 data-[state=active]:border-t-2 data-[state=active]:bg-white px-6 py-2.5 text-sm font-bold text-gray-500 data-[state=active]:text-gray-900 -mb-px relative z-10 capitalize"
                  >
                    {module}
                  </TabsTrigger>
                ))
              ) : (
                <div className="px-6 py-2.5 text-sm text-gray-500 italic">No modules available</div>
              )}
            </TabsList>
          </div>
        </div>
      </div>
    </div>
  );
};