import { Assets } from "@app/components/assets";
import { MappedContent } from "@app/app/dashboard/customer/(components)/mappedTabContent";
import CustomerDetails from "./customerDetails";
import { PERMISSIONS, useHasPermission } from "@app/lib/middleware";

interface TabsContentProps {
  setLabel?: any;
  label?: string;
  saveDraft: (data: any, action?: string, close?: boolean) => void;
  sidebarCustomerDetails?: any;
  selectedCustomerId?: string | number | null;
  setLinkedSelectCustomerId?: (data: any) => void;
  mappedDraftData: any;
  isChild: boolean;
  handleAction: (action: string) => void;
  instance: any;
  setHandleChange: (action: any) => void;
  isApproved: any;
}

interface TabItem {
  label: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  content: React.ReactNode;
  ActiveIcon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  disabled?: boolean;
}

const TabsContent = ({
  setLabel,
  label,
  saveDraft,
  sidebarCustomerDetails,
  selectedCustomerId,
  setLinkedSelectCustomerId,
  mappedDraftData,
  isChild,
  handleAction,
  instance,
  setHandleChange,
  isApproved,
}: TabsContentProps): TabItem[] => {
  const detailsPageView = useHasPermission(
      PERMISSIONS.ONBOARDING_DETAILS_PAGE_PAGE_VIEW
    );
  return [
    {
      label: "Details",
      Icon: Assets.DetailsIcon,
      ActiveIcon: Assets.DetailsIcon,
      disabled:!detailsPageView,
      content: (
        <CustomerDetails
          handleAction={handleAction}
          saveDraft={saveDraft}
          mappedDraftData={mappedDraftData}
          isChild={isChild}
          instance={instance}
          sidebarCustomerDetails={sidebarCustomerDetails}
          selectedCustomerId={selectedCustomerId}
          isApproved={isApproved}
        />
      ),
    },
    {
      label: "Linkages",
      Icon: Assets.linkageIcon,
      ActiveIcon: Assets.linkageIcon,
      disabled: isChild && isApproved == null,
      content: (
        <MappedContent
          setLabel={setLabel}
          selectedLabel={label}
          saveDraft={saveDraft}
          sidebarCustomerDetails={sidebarCustomerDetails}
          selectedCustomerId={selectedCustomerId}
          // setSidebarCustomerDetails={setSidebarCustomerDetails}
          setLinkedSelectCustomerId={setLinkedSelectCustomerId}
          mappedDraftData={mappedDraftData}
          // setIsApprovalsSection={setIsApprovalsSection}
          isStaging={sidebarCustomerDetails?.stgCustomerId ? true : false}
          instance={instance}
          isChild={isChild}
          setHandleChange={setHandleChange}
        />
      ),
    },
  ];
};

export default TabsContent;
