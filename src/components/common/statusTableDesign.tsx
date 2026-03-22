import { JSX } from "react";
import { Assets } from "../assets";
import { format } from "date-fns";

const StatusCircle = ({ status }: { status: string }) => {
  const config: Record<string, JSX.Element> = {
    APPROVED: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#40AA7E] flex items-center justify-center">
        <Assets.Approved className="w-[20PX] h-[20PX] text-green-500" />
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
    SENDBACK: (
      <div className="w-[40PX] h-[40PX] rounded-full bg-[#5995C71A] flex items-center justify-center">
        <Assets.SendBack className="w-[20PX] h-[20PX] text-blue-500" />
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

export const getStatusColor = (status: string = "") => {
  const s = status?.toLowerCase();

  switch (s) {
    case "approved":
    case "completed":
      return "text-[#169560] bg-[#1695601A]";

    case "submitted":
    case "sendback":
      return "text-[#5995C7] bg-[#5995C71A]";

    case "rejected":
      return "text-[#E84141] bg-[#EB7B6D]";

    case "modified":
      return "text-[#311A31FF] bg-[#EA7CEB]";

    case "not_assigned":
      return "text-[#1A1A1A] bg-[#F3F0F0]";

    case "pending":
    case "in_progress":
      return "text-[#F4AD48] bg-[#FFCA051A]";

    default:
      return "text-[#F4AD48] bg-[#FFCA051A]";
  }
};

export default function ApproverFlowTable({ approvers = [] }: { approvers: any[] }) {
  const columns: any[] = approvers;

  const approvedIndex = columns.reduce((acc, c, i) => {
    const s = c.status;
    return s === "APPROVED" || s === "COMPLETED" ? i : acc;
  }, -1);

  if (columns?.length <= 0) {
    return (
      <div className="w-full bg-white overflow-hidden border border-[#E3E3E3]">
        <div className="p-5 text-center text-gray-500">No approver data available.</div>
      </div>
    );
  } else {
    return (
      <div className="w-full bg-white overflow-hidden border border-[#E3E3E3]">
        <div
          className={`grid font-semibold text-sm grid-cols-[200px_repeat(${columns.length},1fr)]`}
        >
          {columns.map((item, i) => (
            <div key={i} className="p-3 text-center">
              {item?.subroleName}
            </div>
          ))}
        </div>

        <div
          className={`grid grid-cols-[200px_repeat(${columns.length},1fr)]`}
        >
          {columns.map((item, i) => (
            <div key={i} className="flex py-4">
              <StatusWithProgress
                status={item?.status}
                index={i}
                approvedIndex={approvedIndex}
                total={columns.length}
              />
            </div>
          ))}
        </div>

        <div
          className={`grid grid-cols-[200px_repeat(${columns.length},1fr)]`}
        >
          {columns.map((item, i) => (
            <div key={i} className="p-3 text-center">
              <span
                className={`text-[13px] text-m font-semibold ${getStatusColor(item?.status)} opacity-100 rounded-[5px] p-[5px]`}
              >
                {item.status}
              </span>
              <br />
              <div
                className="text-[17px] font-bold h-[20px] mt-[5px]"
              >
                {item?.assignedUserName}
              </div>
              {item?.actedAt && (
                <div className="flex gap-2 text-[12px] text-[#777777] mt-3 text-center justify-center">
                  <br />
                  <Assets.calenderNew height={16} width={16} />
                  {format(new Date(item?.actedAt), "dd/MM/yyyy")} |{" "}
                  {item?.actedAt?.substring(item?.actedAt?.indexOf(" ") + 1)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
}
