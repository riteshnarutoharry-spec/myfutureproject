import { ReactNode } from "react";

export function Wrapper({ children }: { children: ReactNode }) {
  return (
    // <div className="rounded-xl border bg-white shadow-sm overflow-x-auto">
    <div className="rounded-xl bg-white">
      {children}
    </div>
  );
}
