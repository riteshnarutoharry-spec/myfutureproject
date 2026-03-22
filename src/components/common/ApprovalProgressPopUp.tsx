import { JSX } from "react";
import { Assets } from "../assets";
import {
  Progression,
  StepHeader,
  workflowItem,
} from "@app/lib/services/api/userManagement/apiTypes";
import { DataTable } from "./table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@radix-ui/react-accordion";
import { setProgressPopUpExpandId } from "@app/lib/services/reducers";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { MODULE_NAME_CLAIMMODE } from "@app/lib/ENUM";

const statusColors: Record<string, string> = {
  MODIFIED: "bg-warning/6 text-warning",
  SUBMITTED: "bg-submitted/6 text-submitted",
  "DISPUTE RASIED": "bg-submitted/6 text-submitted",
  "RE-SUBMITTED": "bg-submitted/6 text-submitted",
  APPROVED: "bg-active/8 text-active",
  APPROVE: "bg-active/8 text-active",
  HOLD: "bg-disabledDark/6 text-disabledDark",
  CONFIRMED: "bg-active/6 text-active",
  COMPLETED: "bg-active/6 text-active",
  PROCESSING: "bg-warning/6 text-warning",
  ACTIVE: "bg-active/8 text-active",
  EXPIRED: "bg-disabled/8 text-disabled/38",
  DRAFT: "bg-draftbg/8 text-draftbg",
  REJECTED: "bg-danger/8 text-danger",
  INACTIVE: "bg-disabledDark/3 text-disabledDark",
  PENDINGAPPROVAL: "bg-warning/8 text-warning",
  PENDING: "bg-warningLight/8 text-warningLight",
  REASSIGNED: "bg-[#AB65AD]/8 text-[#AB65AD]",
  // REASSIGN: "bg-disabledDark/3 text-disabledDark",
  "PENDING APPROVAL": "bg-warningLight/10 text-warningLight",
  EXPIRING_SOON: "bg-danger/8 text-danger",
  REASSIGN: "bg-[#AB65AD]/8 text-[#AB65AD]",
};

const StatusCircle = ({ status }: { status: string }) => {
  const config: Record<string, JSX.Element> = {
    APPROVED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
      </div>
    ),
    APPROVE: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
      </div>
    ),
    SUBMITTED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
      </div>
    ),
    "RE-SUBMITTED": (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
      </div>
    ),
    REASSIGN: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#AB65AD] flex items-center justify-center">
        <Assets.SendBack className="w-[16PX] h-[18PX] text-[#AB65AD]-500" />
      </div>
    ),
    REJECTED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#EB7B6D] flex items-center justify-center">
        <Assets.Cross className="w-[20PX] h-[20PX] text-red-500" />
      </div>
    ),
    PENDING: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#F4AD48] flex items-center justify-center">
        <Assets.Pending className="w-[24PX] h-[24PX] text-orange-500" />
      </div>
    ),
    MODIFIED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#EA7CEB] flex items-center justify-center">
        <Assets.Modified className="w-[20PX] h-[20PX] text-blue-500" />
      </div>
    ),
    NOT_ASSIGNED: <div className="w-[40PX] h-[40PX] rounded-full bg-[#F3F0F0]"></div>,
    IN_PROGRESS: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#F4AD48] flex items-center justify-center">
        <Assets.Pending className="w-[24PX] h-[24PX] text-orange-500" />
      </div>
    ),
    COMPLETED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
      </div>
    ),
    REASSIGNED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#AB65AD] flex items-center justify-center">
        <Assets.SendBack className="w-[16PX] h-[18PX] text-[#AB65AD]-500" />
      </div>
    ),
    SYSTEM_REJECTED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#EB7B6D] flex items-center justify-center">
        <Assets.Cross className="w-[20PX] h-[20PX] text-red-500" />
      </div>
    ),
    HOLD: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#DFE0E0] flex items-center justify-center">
        <Assets.HoldPause className="text-orange-500" />
      </div>
    ),
  };

  return <>{config[status] || config.NOT_ASSIGNED}</>;
};

const StatusWithProgress = ({
  status,
  index,
  approvedIndex,
  total,
}: {
  status: string;
  index: number;
  approvedIndex: number;
  total: number;
}) => {
  return (
    <div className="relative flex items-center justify-center w-full">
      {index > 0 && (
        <div
          className={`absolute left-0 right-1/2 h-[2px] ${index <= approvedIndex ? "bg-[#2B2B2B]" : "bg-[#E3E3E3]"
            }`}
        ></div>
      )}

      {index < total - 1 && (
        <div
          className={`absolute left-1/2 right-0 h-[2px] ${index < approvedIndex ? "bg-[#2B2B2B]" : "bg-[#E3E3E3]"
            }`}
        ></div>
      )}

      <div className="relative z-10">
        <StatusCircle status={status} />
      </div>
    </div>
  );
};

export default function ApprovalProgressPopUp({ data = [] }: { data: workflowItem[] }) {
  const dispatch = useDispatch();
  const progressPopUpExpandId = useSelector(
    (state: RootState) => state.customer.progressPopUpExpandId
  );
  const longestStepHeaders =
    data
      ?.flatMap((x) => x.progressions || [])
      ?.sort((a, b) => (b?.stepHeaders?.length || 0) - (a?.stepHeaders?.length || 0))[0]
      ?.stepHeaders || [];

  if (data?.length <= 0) {
    return (
      <div className="w-full bg-white overflow-hidden border border-[#E3E3E3]">
        <div className="p-5 text-center text-gray-500">No approver data available.</div>
      </div>
    );
  } else {
    return (
      <Accordion
        type="single"
        collapsible
        value={progressPopUpExpandId?.toString() ?? undefined}
        onValueChange={(value) => {
          dispatch(setProgressPopUpExpandId(value));
        }}
        className="space-y-2 border-t border-border pt-4 mb-5"
        defaultValue={data?.[0]?.instanceId}
      >
        {" "}
        {data.map((item, i) => {
          return (
            <AccordionItem
              key={item.instanceId}
              value={item.instanceId} // MUST be unique
              className="bg-white border border-border mt-4 rounded-xl overflow-hidden mx-4"
            >
              <AccordionTrigger
                onClick={() => {
                  dispatch(
                    setProgressPopUpExpandId(
                      progressPopUpExpandId === item.instanceId ? null : item.instanceId
                    )
                  );
                }}
                className="px-4 py-4 rounded-t-md  w-full"
              >
                <div className="flex flex justify-between items-left w-full">
                  <div className="text-md font-bold text-foreground">
                    Task Id {item?.instanceId} | {item.workflowStatus}
                  </div>
                  <div className="text-sm font-bold text-foreground">
                    <Assets.downArrorIcon
                      className={`w-[16PX] h-[16PX] fill-black transition-transform duration-300 ${progressPopUpExpandId === item.instanceId ? "transform rotate-180" : ""}`}
                    />
                  </div>
                </div>
              </AccordionTrigger>

              {/* Accordion Content */}
              <AccordionContent className="text-sm text-foreground space-y-8 mt-5">
                {item?.progressions?.map((progress, rowIndex) => (
                  <div key={rowIndex} className="w-full px-4 pb-2 border-b border-border">
                    <WorkflowRow
                      progress={progress}
                      longestStepHeaders={
                        item.stepHeaders?.length ? item.stepHeaders : longestStepHeaders
                      }
                      moduleName={item?.moduleName}
                    />
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          );
        })}{" "}
      </Accordion>
    );
  }
}

const WorkflowRow = ({
  progress,
  longestStepHeaders,
  moduleName,
}: {
  progress: Progression;
  longestStepHeaders: StepHeader[];
  moduleName: string;
}) => {
  const steps: StepHeader[] = [...(progress?.stepHeaders || []), ...(longestStepHeaders || [])]
    .reduce((acc: StepHeader[], curr) => {
      if (!curr) return acc;
      if (!acc.some((item) => item.stepOrder === curr.stepOrder)) {
        acc.push(curr);
      }

      return acc;
    }, [])
    .sort((a, b) => a.stepOrder - b.stepOrder);

  if (steps?.[0]?.stepOrder !== 0) {
    const apFirst = progress?.approvers?.find((x) => x.stepOrder === 0);
    steps.unshift({
      stepOrder: 0,
      stepName: "0",
      headerName: apFirst?.subroleName || "Initiator",
      approverType: "HIERARCHY",
    });
  }

  return (
    <div className={`flex w-full relative mb-3 justify-between overflow-auto`} >

      {steps.map((step: StepHeader, idx: number) => {
        const lineData: any = progress?.approvers?.find((x) => x.stepOrder == step?.stepOrder);
        // if (lineData?.status == "SKIPPED") {
        //   const activity = lineData?.activities?.find((as: any) => as.type && as.action);
        //   if (activity) {
        //     lineData = { ...lineData, status: activity?.action };
        //   }
        // }

        const displayStatus = (lineData?.actions?.[lineData?.actions?.length - 1]?.action?.toUpperCase() == "HOLD") ? lineData?.actions?.[lineData?.actions?.length - 1]?.action.toUpperCase() : lineData?.status.toUpperCase() || "";
        let newStatus = "";
        if (displayStatus == "SUBMITTED" && moduleName == MODULE_NAME_CLAIMMODE.RAISE_DISPUTE_CHARGEBACK) {
          newStatus = "Dispute Rasied"
        }
        const displaySubrole =
          (idx == 0
            ? lineData?.subroleName
            : step?.headerName == "Active"
              ? "Final Status"
              : step?.headerName) || "\u00A0";
        const displaySubHeader =
          (idx == 0 ? lineData?.subHeaderName : step?.subHeaderName) || "\u00A0";

        return (
          <div key={idx} className="flex flex-col items-start text-left mb-2 flex-1 min-w-[250px]">
            {/* Header */}
            <div className="text-sm font-semibold mb-1">{displaySubrole}</div>
            <div className="text-sm font-semibold mb-1">{displaySubHeader}</div>

            {/* Circle + line */}
            <div className="relative flex items-center my-2 w-full">
              <div className="absolute left-0 right-0 top-1/2 border-t border-gray-300 z-0" />
              <div className="relative z-10">
                <StatusCircle status={displayStatus} />
              </div>
            </div>

            {displayStatus && displayStatus !== "NOT_ASSIGNED" && (
              lineData?.actions?.length > 1 ? progressActionTimeline(lineData, step) : progressComments({ ...lineData, status: newStatus || displayStatus }, step, idx)
            )}
          </div>
        );
      })}
    </div>
  );
};

function convertToDisplayFormat(input: string) {
  // input format: "2025-12-08 02:06:07"
  const [datePart, timePart] = input.split(" ");
  const [year, month, day] = datePart.split("-");

  return `${day}/${month}/${year} | ${timePart}`;
}

const progressComments = (lineData: any, step: StepHeader, idx: number) => {
  const displayStatus = (lineData?.status?.toUpperCase() == "HOLD") ? lineData?.status.toUpperCase() : lineData?.status.toUpperCase() || "";
  const displaySubrole =
    (idx == 0
      ? lineData?.subroleName
      : step?.headerName == "Active"
        ? "Final Status"
        : step?.headerName) || "\u00A0";
  const displaySubHeader =
    (idx == 0 ? lineData?.subHeaderName : step?.subHeaderName) || "\u00A0";
  const displayUser = lineData?.assignedUserName || "\u00A0";
  const displayDate = lineData?.actedAt ? convertToDisplayFormat(lineData.actedAt) : "";
  const comments = (lineData?.actions?.length == 1 && lineData?.actions?.[0].comments) ? lineData?.actions?.[0].comments : lineData?.comments;

  return (<div className="text-xs font-medium text-gray-700 mt-2 mr-10">
    <span
      className={`text-xs font-bold px-2 py-0.5 rounded-md ${statusColors[displayStatus] || "bg-muted"
        }`}
    >
      {convertStatus(displayStatus || "-")}
    </span>
    {displayUser && <div className="text-sm font-bold mt-1 ml-1">{displayUser}</div>}
    {displayDate && (
      <div className="flex items-center mt-0.5 text-xs ml-1">
        <Assets.calenderNew className="" />
        <span className="ml-1">{displayDate || "-"}</span>
      </div>
    )}
    {comments &&
      comments != "Workflow initiated" &&
      comments != "Workflow in progress" &&
      comments != "Workflow completed successfully" && (
        <div
          className="max-h-[80px] overflow-auto py-[10px] px-[15px] bg-[#F5F5F6] rounded-[9px] text-[12px] mt-[10px]"
        >
          {comments}
        </div>
      )}
  </div>)
}

const progressActionTimeline = (lineData: any, step: StepHeader) => {
  return (
    <div className="relative pl-0">
      <div className="absolute left-5 top-0 mt-[-10px] bottom-0 w-px bg-gray-300 h-[58%]" />
      {lineData?.actions?.map((ac: any, idx: number) => (
        <div key={idx} className="relative mb-7">
          <div className="absolute left-5 top-2 w-6 h-px bg-gray-300" />

          <div className="ml-11">
            {progressComments({
              ...lineData,
              status: ac?.action,
              actedAt: ac?.actedAt,
              comments: ac?.comments,
            }, step, idx)}
          </div>
        </div>
      ))}
    </div>
  );
};

const convertStatus = (status: string) => {
  if (status === "REASSIGN") return "REASSIGNED";
  else if (status === "APPROVE") return "APPROVED";
  return status;
};