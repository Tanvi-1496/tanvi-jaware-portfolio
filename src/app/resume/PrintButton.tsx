"use client";

import { useEffect } from "react";

export function PrintButton() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, []);
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-[#2d2470] px-4 py-2 text-sm font-medium text-white hover:bg-[#3c31a0]">
      Save as PDF / Print
    </button>
  );
}
