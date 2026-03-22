"use client";

import { downUpAnimation } from "@app/animation/animation";
import { Sidebar } from "@app/components";
import { Toaster } from "@app/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { useEffect } from "react";
import { useGetUserDetailsQuery } from "@app/lib/services/api";
import { updateAuthFields } from "@app/lib/services/reducers";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const userDetails = useGetUserDetailsQuery({});
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (userDetails.status == "fulfilled") {
      const stationCodesArray = (userDetails.data?.data as any)?.stationCodes;
      dispatch(
        updateAuthFields({
          isAuthenticated: true,
          user: userDetails.data?.data?.email || "",
          email: userDetails?.data?.data?.email || "",
          userId: userDetails.data?.data?.userId || 0,
          subrolename:
            userDetails.data?.data?.subrolename || userDetails.data?.data?.subRoleName || undefined,
          roleId: userDetails.data?.data?.roleId,
          subroleId: userDetails.data?.data?.subroleId || undefined,
          stationCode: userDetails.data?.data?.stationCode || undefined,
          stationCodes: JSON.stringify(stationCodesArray || []),
          uploadCustomerDocs: userDetails.data?.data?.userDetails?.[0]?.uploadCustomerDocs || false,
          permissions: userDetails.data?.data?.permissions || [],
          mobile: userDetails.data?.data?.mobile || "",
          divisions: JSON.stringify(userDetails.data?.data?.userDetails?.[0]?.divisions || []),
          city: userDetails.data?.data?.userDetails?.[0]?.cityCode || "",
          state: userDetails.data?.data?.userDetails?.[0]?.stateCode || "",
          cityName: userDetails.data?.data?.userDetails?.[0]?.cityName,
          stateName: userDetails.data?.data?.userDetails?.[0]?.stateName,
          cfaNames: userDetails.data?.data?.userDetails?.[0]?.cfaNames,
          address: userDetails.data?.data?.userDetails?.[0]?.address,
          reportToName: userDetails.data?.data?.userDetails?.[0]?.reportToName,
          reportToCode: userDetails.data?.data?.userDetails?.[0]?.reportToCode,
          divisionNames: userDetails.data?.data?.userDetails?.[0]?.divisionNames,
          profilestationCodes: userDetails.data?.data?.userDetails?.[0]?.stationCodes,
          divisionIds: userDetails.data?.data?.userDetails?.[0]?.divisionIds || [],
        })
      );
    }
  }, [userDetails]);
  const pathname = usePathname();
  const dashboardState = useAppSelector((s) => s.dashboard);

  return (
    <div className="flex">
      {!dashboardState.isSidebarHidden && <Sidebar />}
      <main
        className={`flex-1 w-full py-3 px-4 bg-background overflow-x-auto transition-all duration-300 min-h-[100vh] ${
          !dashboardState.isSidebarHidden ? "md:ml-[150px]" : "ml-0"
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            variants={downUpAnimation}
            initial="initial"
            animate="animate"
            exit="exit"
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <Toaster />
    </div>
  );
}
