// src/components/TabbedStatusSelector.tsx
import { Assets } from "@app/components/assets";
import { AppRadioGroup } from "@app/components/common/form/AppRadioGroup";
import { HoverPopover } from "@app/components/ui/popover";
import { CustomerWaitingForApprovalTabEnum, CLAIMSUBTABENUM } from "@app/lib/ENUM";
import { PERMISSIONS, useFilterTabsByPermission } from "@app/lib/middleware";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { getOcrTimer } from "@app/lib/services/reducers";
import React, { JSX, useEffect, useState } from "react";

type Tab = "SPIL" | "SPLL";
type Status = "Overdue" | "Due";

type Props = {
  onChange?: (tab: Tab, status: Status) => void;
  subTabSelection: {
    type: any,
    subType: any
  }
};

export default function TabbedStatusSelector({ onChange, subTabSelection = {
  type: "SPIL",
  subType: "Due"
} }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>(subTabSelection?.type ?? "SPIL");
  const [statuses, setStatuses] = useState<Record<Tab, Status>>({
    SPIL: subTabSelection?.subType ?? "Due",
    SPLL: subTabSelection?.subType ?? "Due",
  });

  const handleStatusChange = (tab: Tab, status: Status) => {
    const updated = { ...statuses, [tab]: status };
    setStatuses(updated);
    onChange?.(tab, status);
  };

  const [radio, setRadio] = useState(subTabSelection?.subType ?? "Due");

  return (
    <div className="flex gap-2 p-4">
      {(["SPIL", "SPLL"] as Tab[]).map((tab) => (
        <div
          key={tab}
          className={`flex items-center gap-4 rounded-xl border transition ${activeTab === tab ? "pr-2" : "border-none"
            }`}
        >
          <button
            onClick={() => { setActiveTab(tab); handleStatusChange(tab, radio as Status) }}
            className={`text-base border px-3 py-2 rounded-xl ${activeTab === tab
              ? "bg-selectedBorder/10 border-selectedBorder font-semibold"
              : "border-border text-disabled"
              }`}
          >
            {tab}
          </button>

          {activeTab === tab && (
            <AppRadioGroup
              name={`${tab}-status` || ""}
              options={[
                { label: "Overdue", value: "Overdue" },
                { label: "Due", value: "Due" },
              ]}
              onChange={(val) => { handleStatusChange(tab, val as Status); setRadio(val); }}
              value={radio}
            />
          )}
        </div>
      ))}
    </div>
  );
}

type PendingForApprovalTabsProps = {
  page?: string;
  claimType?: CLAIMSUBTABENUM;
  onChange?: (value: CLAIMSUBTABENUM) => void;
};

export const PendingForApprovalTabs = ({ page, onChange, claimType }: PendingForApprovalTabsProps) => {


  const tabClasses = (tab: CLAIMSUBTABENUM) => {
    const base =
      "h-[40px] flex items-center justify-center cursor-pointer transition-all rounded-lg border";
    const active = "border-orange-500 bg-orange-50 text-black font-bold";
    const inactive = "border-gray-300 text-muted-foreground";

    const width =
      tab === CLAIMSUBTABENUM.MANUAL ? "w-[162px]" : "w-[120px]";

    return `${base} ${width} ${claimType === tab ? active : inactive}`;
  };

  const tabs = [
    {
      key: "Manually Changed",
      value: CLAIMSUBTABENUM.MANUAL,
    },
    {
      key: page === "netrate" ? "Clean POD" : "Clean Claims",
      value: CLAIMSUBTABENUM.CLEAN,
    },
    {
      key: "Mismatch",
      value: CLAIMSUBTABENUM.MISMATCH,
    },
  ];

  return (
    <div className="flex gap-2 mt-2 mb-2 px-3">
      {tabs.map((tab) => (
        <div
          key={tab.key}
          onClick={() => {
            onChange?.(tab.value);
          }}
          className={tabClasses(tab.value)}
        >
          {tab.key}
        </div>
      ))}
    </div>
  );
};


type GetOcrVerifyIconProps = {
  status: string | number | null;
  ErrorItems?: number[];
};

export const GetOcrVerifyIcon = ({ status, ErrorItems }: GetOcrVerifyIconProps) => {
  const icons: Record<string, JSX.Element> = {
    "0": (ErrorItems?.length ? <HoverPopover align="center" side={"right"}
      trigger={<Assets.InfoDanger className='bg-white cursor-pointer' height={14} width={14} />}
      className="w-auto p-0 bg-white rounded-[8px] border-red-300" //border-activeGreen
      indicatorStyle={{
        stroke: "red",
        fill: "fill-none"
      }}
    >
      <div className="flex flex-col items-start gap-2 p-1 text-[12px] text-white m-1 px-2 py-2">
        <span className="text-black text-sm font-bold">Error Details</span>
        <div className="flex flex-col gap-3 mt-1">
          {ErrorItems?.includes(1) && <div className="flex gap-1">
            <Assets.RejectCircle />
            <span className="text-black text-xs max-w-[200px]">Batch not available in Batch Master</span>
          </div>}
          {ErrorItems?.includes(2) && <div className="flex gap-1">
            <Assets.RejectCircle />
            <span className="text-black text-xs max-w-[200px]">Batch not matching the Product as per Batch Master</span>
          </div>}
          {ErrorItems?.includes(3) && <div className="flex gap-1">
            <Assets.RejectCircle />
            <span className="text-black text-xs max-w-[200px]">Batch not billed to DT</span>
          </div>}
        </div>
      </div>
    </HoverPopover> : <></>),
    "1": <Assets.CheckOutIcon height={14} width={14} />,
    "2": <Assets.DoubleCheckGreen height={14} width={14} />,
  };

  return icons[String(status)] ?? null;
};

export const OcrTimerLabel = React.memo(() => {
  const ocrTime = useAppSelector(getOcrTimer);

  return (
    <span> Estimated time to Read the file with OCR | <strong>{ocrTime ?? "00:00"}</strong> Sec</span>
  );
});

OcrTimerLabel.displayName = "OcrTimerLabel";


export const CustomerWaitingForApprovalTabs = ({ type, onChange }: { type?: CustomerWaitingForApprovalTabEnum, onChange?: (value: CustomerWaitingForApprovalTabEnum) => void }) => {


  const tabClasses = (tab: CustomerWaitingForApprovalTabEnum) => {
    const base =
      "h-[40px] flex items-center justify-center cursor-pointer transition-all rounded-lg border text-sm";
    const active = "border-orange-500 bg-orange-50 text-black font-bold";
    const inactive = "border-gray-300 text-muted-foreground";

    const width =
      tab === CustomerWaitingForApprovalTabEnum.GROUPCHANGED ? "w-auto" : "w-auto";

    return `${base} ${width} ${type === tab ? active : inactive} px-4 my-2`;
  };

  const allTabs = [
    {
      key: "New customer",
      value: CustomerWaitingForApprovalTabEnum.NEW,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_NEW_CUSTOMER_PAGE_VIEW
    },
    {
      key: "Customer group change",
      value: CustomerWaitingForApprovalTabEnum.GROUPCHANGED,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_CUSTOMER_GROUP_CHANGE_PAGE_VIEW
    },
    {
      key: "Edit customer",
      value: CustomerWaitingForApprovalTabEnum.EDITED,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EDIT_CUSTOMER_PAGE_VIEW
    },
    {
      key: "Existing customer",
      value: CustomerWaitingForApprovalTabEnum.EXISTING,
      permission: PERMISSIONS.ONBOARDING_LISTING_PAGE_WAITING_FOR_APPROVAL_EXISTING_CUSTOMER_PAGE_VIEW
    },
  ];

  const tabs = useFilterTabsByPermission(allTabs);

  useEffect(() => {
    onChange?.(tabs?.[0]?.value)
  }, [])

  return (
    <div className="flex gap-3 mt-2 mb-2 px-3">
      {tabs.map((tab) => (
        <div
          key={tab.key}
          onClick={() => {
            onChange?.(tab.value);
          }}
          className={tabClasses(tab.value)}
        >
          {tab.key}
        </div>
      ))}
    </div>
  );
};