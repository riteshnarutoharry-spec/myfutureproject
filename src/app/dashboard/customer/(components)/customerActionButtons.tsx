// CustomerActionButton.tsx
import { Button } from "@app/components/ui/button";
import { Assets } from "@app/components/assets";
import { CustomerActions, CustomerWaitingForApprovalTabEnum, WORKFLOWSTATUS } from "@app/lib/ENUM";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { CustomerSchema } from "../(services)/type";
import {
  hasAnyPermission,
  PERMISSIONS,
  PermissionWrapper,
  useHasPermission,
} from "@app/lib/middleware";

interface CustomerActionButtonProps {
  val: CustomerActions;
  customer: CustomerSchema;
  handleAction?: (customer: CustomerSchema, action: CustomerActions) => void;
  handleBlockUnblock?: (customerIds: [number], isAction: boolean) => void;
  openLinkage?: () => void;
  selectedTab?: string;
  secondaryTab?: string;
}

export const CustomerActionButton: React.FC<CustomerActionButtonProps> = ({
  val,
  customer,
  handleAction,
  handleBlockUnblock,
  openLinkage,
  selectedTab,
  secondaryTab,
}) => {
  const router = useRouter();
  const hasLinkDTAccess = useHasPermission([PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_LINK_DT]);
  const isInstance = [WORKFLOWSTATUS.INPROGRESS, WORKFLOWSTATUS.PENDING].includes(
    customer?.instance?.stepInstances?.[0]?.stepInstanceStatus ?? "" as any
  );

  const action = (() => {
  switch (secondaryTab) {
    case CustomerWaitingForApprovalTabEnum.NEW:
      return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_NEW_CUSTOMER_APPROVE_REJECT;

    case CustomerWaitingForApprovalTabEnum.GROUPCHANGED:
      return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_CUSTOMER_GROUP_CHANGE_APPROVE_REJECT;

    case CustomerWaitingForApprovalTabEnum.EDITED:
      return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EDIT_CUSTOMER_APPROVE_REJECT;

    default:
      return PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EXISTING_CUSTOMER_APPROVE_REJECT;
  }
})();

  switch (val) {
    case CustomerActions.UNBLOCK:
      return (
        <PermissionWrapper
          permission={[
            PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_BLOCK_UNBLOCK,
            PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_BLOCK_UNBLOCK,
          ]}
        >
          <Button
            onClick={() => handleBlockUnblock?.([+customer?.customerId], true)}
            className="text-danger border-danger cursor-pointer"
          >
            <Assets.UnLock className="w-4 h-4 text-danger" />
            Unblock
          </Button>
        </PermissionWrapper>
      );

    case CustomerActions.BLOCK:
      return (
        <PermissionWrapper
          permission={selectedTab === "All" ?
            [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_BLOCK_UNBLOCK] :
            [PERMISSIONS.ONBOARDING_LISTING_PAGE_UNVERIFIED_BLOCK_UNBLOCK]
          }
        >
          <Button
            onClick={() => handleBlockUnblock?.([+customer?.customerId], false)}
            variant="outline"
            className="text-foreground border-foreground cursor-pointer"
          >
            <Assets.SimpleLock className="w-4 h-4 text-foreground" />
            Block
          </Button>
        </PermissionWrapper>
      );

    // case CustomerActions.APPROVE:
    // case CustomerActions.VERIFY:
    //   return (
    //     <PermissionWrapper
    //       permission={[
    //         PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_APPROVE_REJECT,
    //         PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_APPROVE_REJECT,
    //       ]}
    //     >
    //       <div className="flex items-center gap-2">
    //         <Button
    //           onClick={() => handleAction?.(customer, CustomerActions.APPROVE)}
    //           className="bg-selectedBorder text-primary-foreground cursor-pointer"
    //         >
    //           <Check className="w-4 h-4" />
    //           {val === CustomerActions.APPROVE ? "Approve" : "Verify"}
    //         </Button>
    //         <button
    //           className="cursor-pointer"
    //           onClick={() => handleAction?.(customer, CustomerActions.REJECT)}
    //         >
    //           <Assets.CloseActionBtn />
    //         </button>
    //       </div>
    //     </PermissionWrapper>
    //   );

    // case CustomerActions.LINK_DT:
    //   return (
    //     <div className="flex items-center gap-2">
    //       <Button
    //         onClick={() => {
    //           openLinkage?.();
    //         }}
    //         variant="outline"
    //         className="text-selectedBorder cursor-pointer"
    //       >
    //         <Check className="w-4 h-4" />
    //         Link-DT
    //       </Button>
    //     </div>
    //   );

    case CustomerActions.ONBOARD:
      return (
        <PermissionWrapper
          permission={
            selectedTab == "NOT_ONBOARDED" ? [
              PERMISSIONS.ONBOARDING_LISTING_PAGE_NOT_ONBOARDED_ONBOARD,
            ] : [PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_ONBOARD,]}
        >
          <Button
            variant="submit"
            onClick={() => router.push(`customer/${customer?.customerId}`)}
            className="cursor-pointer"
          >
            Onboard
          </Button>
        </PermissionWrapper>
      );

    default:
      if (
        (hasLinkDTAccess && selectedTab == "All" && !customer?.customerId && isInstance) ||
        (hasLinkDTAccess &&
          selectedTab == "PENDING" &&
          secondaryTab == "NEW" &&
          !customer?.customerId &&
          isInstance)
      ) {
        return (
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                openLinkage?.();
              }}
              variant="outline"
              className="text-selectedBorder cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Link-DT
            </Button>
          </div>
        );
      } else {
        return isInstance ? (
          <PermissionWrapper
            permission={selectedTab == "All" ? [
              PERMISSIONS.ONBOARDING_LISTING_PAGE_ALL_APPROVE_REJECT,
            ] : [action
              // PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_APPROVE_REJECT,
            ]}
          >
            <div className="flex items-center gap-2">
              <Button
                onClick={() => openLinkage?.()}
                className="bg-selectedBorder text-primary-foreground cursor-pointer"
              >
                <Check className="w-4 h-4" />
                {customer.instance?.stepInstances[0]?.approverValue !== "DistributionTeam"
                  ? "Approve"
                  : "Verify"}
              </Button>
              <button
                className="cursor-pointer"
                onClick={() => handleAction?.(customer, CustomerActions.REJECT)}
              >
                <Assets.CloseActionBtn />
              </button>
            </div>
          </PermissionWrapper>
        ) : null;
      }
  }
};
