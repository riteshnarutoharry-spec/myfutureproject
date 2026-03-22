"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import { makeStore } from "./store";
import { OverlayLoader } from "@app/components";
import { updateAccessToken } from "@app/lib/services/reducers/auth/authSlice";

export default function StoreProvider({
  children,
  tokens,
}: {
  children: React.ReactNode;
  tokens?: { accessToken?: string | null; refreshToken?: string | null };
}) {
  const storeRef = useRef<ReturnType<typeof makeStore> | null>(null);

  if (!storeRef.current) {
    const storeObj = makeStore();
    storeRef.current = storeObj;

    // Synchronously hydrate cookies from server-side
    if (tokens?.accessToken || tokens?.refreshToken) {
      const currentState = storeObj.store.getState()?.auth;
      const user = currentState?.user || null;

      storeObj.store.dispatch(
        updateAccessToken({
          user,
          accessToken: tokens?.accessToken || null,
          refreshToken: tokens?.refreshToken || null,
        } as any)
      );
    } else {
      // If no tokens provided from server, ensure any persisted auth state is cleared
      // Using string type to avoid circular dependency with authSlice
      storeObj.store.dispatch({ type: "auth/onLogout" });
    }

    // Hydrate CSRF token from cookie on client side initialization
    if (typeof document !== "undefined") {
      const match = document.cookie.match(new RegExp("(^| )" + "XSRF-TOKEN" + "=([^;]+)"));
      if (match) {
        import("@app/lib/security/csrf").then(({ storeCSRFToken }) => {
          storeCSRFToken(match[2]);
        });
      }
    }
  }

  const { store, persistor } = storeRef.current;

  return (
    <Provider store={store}>
      <PersistGate
        loading={<OverlayLoader isVisible />}
        persistor={persistor}
        onBeforeLift={() => {}}
      >
        {children}
      </PersistGate>
    </Provider>
  );
}
