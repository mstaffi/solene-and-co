"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/** Re-renders the server page every few seconds until `maxAttempts`, then shows `fallback`. */
export function AutoRefresh({
  intervalMs = 2500,
  maxAttempts = 24,
  fallback,
}: {
  intervalMs?: number;
  maxAttempts?: number;
  fallback: React.ReactNode;
}) {
  const router = useRouter();
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (attempts >= maxAttempts) return;
    const timer = window.setTimeout(() => {
      router.refresh();
      setAttempts((value) => value + 1);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [attempts, intervalMs, maxAttempts, router]);

  return attempts >= maxAttempts ? <>{fallback}</> : null;
}
