"use client";
import React from "react";
import Image from "next/image";
import NewLogo from "../../../public/newLogo.svg";

type OverlayLoaderProps = {
  isVisible: boolean;
  message?: string;
};

export const OverlayLoader: React.FC<OverlayLoaderProps> = ({
  isVisible,
  message = "Loading...",
}) => {
  if (!isVisible) return null;

  return (
    <div
className="fixed inset-0 z-50 flex items-center justify-center bg-transparent"
    >
      <div className="flex flex-col items-center space-y-4">
        <NewLogo className="animate-spin" />
        {/* <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" /> */}
        {/* <p className="text-white text-lg">{message}</p> */}
      </div>
    </div>
  );
};
