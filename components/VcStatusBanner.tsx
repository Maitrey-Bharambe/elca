"use client";

import { useEffect, useState } from "react";
import { getVcStatus, type VcStatus } from "@/lib/schedule";

export default function VcStatusBanner() {
  const [status, setStatus] = useState<VcStatus | null>(null);
  useEffect(() => {
    setStatus(getVcStatus());
    const t = setInterval(() => setStatus(getVcStatus()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!status) return null;
  return (
    <div className={`vc-status vc-status-${status.state} banner`}>
      <span className={`live-dot ${status.state === "live" ? "is-live" : ""}`} /> {status.message}
    </div>
  );
}
