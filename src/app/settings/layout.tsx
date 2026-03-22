"use client";

import { downUpAnimation } from "@app/animation/animation";
import { Sidebar } from "@app/components";
import { Toaster } from "@app/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@app/lib/rtk/hooks";


export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const dashboardState = useAppSelector((s) => s.dashboard);

  return (
    <div className="flex">
      {!dashboardState.isSidebarHidden &&
      <Sidebar />
      }
      <main
        className={`flex-1 w-full py-3 px-4 bg-background overflow-x-auto transition-all duration-300 ${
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
