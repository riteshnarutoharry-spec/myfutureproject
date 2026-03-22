import React, { useState } from "react";
import { cn } from "@app/lib/utils";

interface SimpleTooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  className?: string;
  enableTooltip?: boolean;
}

export const SimpleTooltip = ({
  content,
  children,
  className,
  enableTooltip = false,
}: SimpleTooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && enableTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-foreground text-secondary text-xs rounded-md shadow-md z-[9999] whitespace-normal max-w-[250px] min-w-max text-center">
          {content}
          {/* Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-foreground" />
        </div>
      )}
    </div>
  );
};
