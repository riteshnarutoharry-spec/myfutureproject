"use client";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@app/components/ui/popover";
import { ViewDocument } from "./sideBarContent";
import { useState } from "react";
import ViewProfile from "@app/components/profile/viewProfile";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { useRouter } from "next/navigation";
import { USERROLES } from "@app/lib/ENUM";

// import { FaBell, FaUser, FaShoppingCart } from 'react-icons';

export default function DashboardHeader() {
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);
  const userDetails = useAppSelector((s) => s.auth);
  const router = useRouter();

  const [SideBarVal, setIsSideBarval] = useState<string | undefined>(undefined);
  const handleSideBarClick = (id: string) => {
    setIsSideBarOpen(true);
    setIsSideBarval(id);
  };

  function formatDate(iso: any) {
    const date = new Date(iso);
    const now = new Date();

    const isToday =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    const isYesterday =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate() - 1;

    const time = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    if (isToday) {
      return `Today, ${time}`;
    } else if (isYesterday) {
      return `Yesterday, ${time}`;
    }

    const fullDate = date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });

    return `${fullDate}, ${time}`;
  }

  return (
    <div className="p-4 w-full">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="justify-start">
          <h1 className="text-2xl font-semibold">Hello, {userDetails?.name || "User"}</h1>
          {/* <p className="text-sm text-disabled">Welcome to PharmConnect 2.0</p> */}
        </div>
        <div className="jutify-end flex flex-col md:flex-row items-start md:items-center gap-8">
          {(userDetails?.uploadCustomerDocs && userDetails?.stgCustomerId) && <Button variant="submit" onClick={() => {
            router.push(
              `/dashboard/customer/${userDetails.stgCustomerId}?isStaging=true&isExisting=true`
            );
          }}>
            <span className="flex items-center gap-1">
              <Assets.UploadDoc className="w-4 h-4" />
              Upload Licenses
            </span>
          </Button>}
          {/* <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="cancel">
                  <span className="flex items-center gap-1">
                    Create Order
                    <Assets.SelectDown className="w-4 h-4" />
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="px-6 py-4 text-sm font-semibold space-y-3">
                  <div className="flex items-center gap-2">
                    <Assets.Search />
                    <span>Search & Add Products</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Assets.Columns />
                    <span>Upload Order</span>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div> */}
          <button className="text-disabled cursor-pointer">
            <Assets.NotificationBell />
          </button>
          {/* <button className="text-disabled transform scale-150 cursor-pointer">
            <Assets.User height={22} width={22} />
          </button> */}
          <ViewProfile />
          {/* <Cart></Cart> */}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm h-[180px] flex flex-col justify-between">
          <div className="flex items-center gap-4 p-4">
            <div className="w-20 h-20 bg-selectedBorder/18 rounded-full flex items-center justify-center text-lg font-semibold text-userIconText">
              VR
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-lg font-semibold flex items-center gap-2">
                <Assets.User2 /> {userDetails?.name ?? "User"}
              </p>
              <p className="text-sm text-disabled flex items-center gap-2">
                <Assets.Phone /> +{(userDetails?.mobile || "")?.length > 10 ? "" : "91"} {userDetails?.mobile}
              </p>
              <p className="text-sm text-disabled flex items-center gap-2">
                <Assets.Mail /> {userDetails?.email || "-"}
              </p>
            </div>
          </div>
          <div className="flex justify-between items-center text-sm bg-disabled/8 px-4 py-2 rounded-b-lg">
            <span>Last login : {userDetails?.lastLoginDate ? formatDate(userDetails?.lastLoginDate) : ""}</span>
            {/* <span className="text-orange-500 font-medium cursor-pointer">My Account</span> */}
          </div>
        </div>

        {/* <div className="flex flex-col justify-center bg-green-50 border border-green-100 p-4 rounded-lg shadow-sm h-[180px]">
          <div className="grid grid-cols-2 mb-2 w-full">
            <span className="text-sm font-semibold text-gray-700">Cumulative Orders</span>
            <span className="text-sm font-semibold text-gray-700 text-right">This Month</span>
          </div>
          <div className="grid grid-cols-2 w-full">
            <div>
              <div className="text-sm text-gray-500">Total Orders</div>
              <div className="text-2xl font-bold text-gray-900">100</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Total Order Amount</div>
              <div className="text-2xl font-bold text-gray-900">₹ 50,000</div>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
}
