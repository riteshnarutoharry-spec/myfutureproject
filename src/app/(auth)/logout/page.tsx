"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { OverlayLoader } from "@app/components";

const LogoutPage = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const performLogout = async () => {
      const { logoutUser } = await import("@app/lib/services/reducers/auth/authThunks");
      dispatch(logoutUser() as any);
    };
    performLogout();
  }, [dispatch]);

  return <OverlayLoader isVisible />;
};

export default LogoutPage;
