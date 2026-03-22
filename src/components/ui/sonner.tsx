"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group fixed bottom-4 right-4 z-[100] m-0 flex flex-col gap-2"
      position="bottom-right"
      {...props}
    />
  );
};

export { Toaster };
