import React from "react";
import "../packages/ui-tokens/css-vars.css";
import "../app/globals.css";

export const Provider = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-[var(--lm-bg)] p-6 text-[var(--lm-ink)]">
    {children}
  </div>
);
