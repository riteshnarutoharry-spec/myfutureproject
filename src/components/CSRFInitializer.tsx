"use client";

import { useEffect } from "react";
import { fetchCSRFToken } from "@app/lib/security";

export default function CSRFInitializer() {
    useEffect(() => {
        fetchCSRFToken();
    }, []);

    return null;
}