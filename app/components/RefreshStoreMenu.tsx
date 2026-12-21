"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// Only read-only catalog pages. The boards and QR ordering UI poll separately.
const catalogPath = /^\/(?:flower|item|items|products|(?:aa|aaa|exotic|premium|budget)(?:-weed)?)(?:\/|$)/;

export default function RefreshStoreMenu() {
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!catalogPath.test(path)) return;
    let last = Date.now();
    function refresh() {
      if (document.hidden || Date.now() - last < 59_000) return;
      last = Date.now();
      router.refresh();
    }
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [path, router]);
  return null;
}
