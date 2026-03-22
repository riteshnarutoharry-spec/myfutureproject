"use client";

import React, { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Assets } from "@app/components/assets";
import { cn } from "@app/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { sideAnimation, overlayAnimation } from "@app/animation/animation";
import { useDispatch } from "react-redux";
import { setSideBarWidth } from "@app/lib/services/reducers";

const TabSchema = z.object({
  label: z.string(),
  content: z.custom<React.ReactNode>(),
  Icon: z.custom<React.ElementType>().optional(),
  disabled: z.boolean().optional(),
});

const SidebarModalSchema = z.object({
  header: z.union([z.string(), z.custom<React.ReactNode>()]).optional(),
  isVisible: z.boolean(),
  onClose: z.function().args(z.unknown()).returns(z.void()),
  tabs: z.array(TabSchema).optional(),
  content: z.custom<React.ReactNode>().optional(),
  footer: z.custom<React.ReactNode>().optional(),
  styles: z
    .object({
      activeTabColor: z.string().optional(),
      headerBgColor: z.string().optional(),
    })
    .optional(),
  setHandleChange: z.function().args(z.number()).returns(z.void()).optional(),
  isFormModal: z.boolean().optional(),
  customWith: z.string().optional(),
  isScroll: z.boolean().optional(),
  defaultActiveTab: z.number().optional(),
  outsideFocusClose: z.boolean().optional(),
  maxWidth: z.string().optional(),
  minWidth: z.string().optional(),
  showHeader: z.boolean().optional(),
});

export type SidebarModalProps = z.infer<typeof SidebarModalSchema>;

export const SideBarModel: React.FC<SidebarModalProps> = (props) => {
  const parsed = SidebarModalSchema.parse(props);
  const {
    header,
    isVisible,
    onClose,
    tabs,
    content,
    footer,
    setHandleChange,
    isFormModal = false,
    customWith = "",
    isScroll = true,
    styles = {
      activeTabColor: "border-selectedBorder text-selectedBorder font-bold",
      headerBgColor: "bg-primary-foreground",
    },
    defaultActiveTab = 0,
    outsideFocusClose = true,
    maxWidth = "max-w-lg",
    minWidth = "min-w-lg",
    showHeader = true,
  } = parsed;
  const [activeTab, setActiveTab] = useState(defaultActiveTab);

  useEffect(() => {
    setActiveTab(defaultActiveTab);
  }, [defaultActiveTab]);

  const ref = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!ref.current || !ref.current.parentElement) return;

    const element = ref.current;
    const parent = element.parentElement;

    const observer = new ResizeObserver(() => {
      const elementWidth = element.offsetWidth;
      const parentWidth = parent?.offsetWidth || 0;

      const percent = (elementWidth / parentWidth) * 100;
      dispatch(setSideBarWidth(Number(percent.toFixed(2))));
    });

    observer.observe(element);
    if(parent){
      observer.observe(parent);
    }

    return () => observer.disconnect();
  }, []);


  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex"
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <motion.div
            variants={overlayAnimation}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 bg-foreground/40"
            onClick={outsideFocusClose ? onClose : undefined}
          />
          <motion.div
            ref={ref}
            variants={sideAnimation}
            initial="initial"
            animate="animate"
            exit="exit"
            className={cn(
              "relative ml-auto h-full bg-popover z-50 flex flex-col shadow-xl",
              isFormModal
                ? "sm:w-[100%] md:w-[80%] lg:w-[45%]"
                : customWith
                  ? customWith
                  : `${maxWidth} ${minWidth}`
            )}
          >
            {/* Header */}
            {header && (
              <div className={cn("flex flex-col", styles.headerBgColor ?? "bg-primary-foreground")}>
                <div className="flex justify-between items-start px-6 pt-6 pb-3">
                  <div className="text-xl font-bold text-foreground flex-1">{header}</div>
                  {showHeader && (
                    <Assets.SidebarCloseBtn
                      onClick={onClose}
                      className="cursor-pointer hover:scale-110 transition-transform"
                    />
                  )}
                </div>
                {tabs && (
                  <div className="flex">
                    {tabs.map((tab, index) => {
                      const isActive = activeTab === index;
                      const IconComponent = tab.Icon;

                      return (
                        <button
                          key={index}
                          disabled={tab?.disabled}
                          onClick={() => {
                            setActiveTab(index);
                            if (setHandleChange) setHandleChange(index);
                          }}
                          className={cn(
                            "flex items-center justify-center gap-2 flex-1 text-base py-2 px-3 cursor-pointer transition-colors border-b-2",
                            isActive ? styles.activeTabColor : "text-disabledDark"
                          )}
                        >
                          {IconComponent && (
                            <IconComponent
                              className={cn(
                                "w-4 h-4",
                                isActive ? styles.activeTabColor : "text-disabledDark"
                              )}
                            />
                          )}
                          <span className="leading-none">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Content */}
            <div className={cn("flex-1 min-h-0", isScroll && "overflow-y-auto")}>
              {tabs ? tabs[activeTab]?.content : (content ?? null)}
            </div>

            {/* Footer */}
            {footer && (
              <div className={cn("shrink-0 sticky bottom-0", styles.headerBgColor ?? "bg-card")}>
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
