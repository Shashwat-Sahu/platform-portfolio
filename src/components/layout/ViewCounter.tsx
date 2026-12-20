"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

export function ViewCounter() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const alreadyCounted = sessionStorage.getItem("portfolio_viewed") === "1";

    fetch("/api/views", {
      method: alreadyCounted ? "GET" : "POST",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views?: number } | null) => {
        if (!active || !data || typeof data.views !== "number") return;
        setViews(data.views);
        if (!alreadyCounted) {
          sessionStorage.setItem("portfolio_viewed", "1");
        }
      })
      .catch(() => {
        // Ignore transient network errors
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
      title="Live website views"
    >
      <Eye className="h-3 w-3 text-emerald-400" />
      <span>{views !== null ? views.toLocaleString() : "—"}</span>
      <span className="text-zinc-500">views</span>
    </span>
  );
}
