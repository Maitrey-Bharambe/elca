"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getVcStatus, type VcStatus } from "@/lib/schedule";

type Mode = "popup" | "minimized" | "hidden";

const isVcPage = (p: string) => p.startsWith("/open-vc") || p.startsWith("/admin");

/**
 * PESO-style "Daily Open VC at 5 PM" popup.
 *  - Rendered OPEN in the server HTML, so it is visible the instant the page loads
 *    (no dependency on JS timing / sessionStorage).
 *  - Shown on every page load and every visit to the home page (not on the VC pages themselves).
 *  - × closes, – minimises to a floating button; a toast follows after closing.
 */
export default function OpenVcPopup() {
  const pathname = usePathname() || "/";
  const [mode, setMode] = useState<Mode>(isVcPage(pathname) ? "hidden" : "popup");
  const [toast, setToast] = useState(false);
  const [status, setStatus] = useState<VcStatus | null>(null);
  const first = useRef(true);

  // Live status (client clock) + refresh every minute.
  useEffect(() => {
    setStatus(getVcStatus());
    const t = setInterval(() => setStatus(getVcStatus()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Client-side navigations: reopen on home, hide on VC pages.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setToast(false);
    if (isVcPage(pathname)) setMode("hidden");
    else if (pathname === "/") setMode("popup");
    else setMode((m) => (m === "hidden" ? "minimized" : m));
  }, [pathname]);

  const close = (next: Mode) => {
    setMode(next);
    setTimeout(() => setToast(true), 700);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 12000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (mode !== "popup") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close("minimized");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  if (isVcPage(pathname)) return null;
  const live = status?.state === "live";

  return (
    <>
      {mode === "popup" && (
        <div className="vc-overlay" role="dialog" aria-modal="true" aria-labelledby="vc-popup-title" onClick={() => close("minimized")}>
          <div className="vc-popup" onClick={(e) => e.stopPropagation()}>
            <div className="vc-popup-actions">
              <button type="button" onClick={() => close("minimized")} aria-label="Minimise" title="Minimise">
                –
              </button>
              <button type="button" onClick={() => close("hidden")} aria-label="Close" title="Close">
                ×
              </button>
            </div>
            <div className="vc-popup-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/elca-logo.png" alt="ELCA Labs" />
              <h2 id="vc-popup-title">Daily Open VC at 5:00 PM</h2>
              <span className="vc-badge">
                <span className={`live-dot ${live ? "is-live" : ""}`} />
                {live ? "Live now" : "Every working day"}
              </span>
            </div>
            <div className="vc-popup-body">
              <p className="vc-popup-sub">
                To discuss issues related to samples, test reports, quotations &amp; enquiries submitted at any ELCA lab —
                Navi Mumbai (Mahape), Pune &amp; Kolhapur.
              </p>
              <p className={`vc-status vc-status-${status?.state ?? "open"}`} suppressHydrationWarning>
                {status?.message ?? "Submit your basic details before 5:00 PM on a working day to get a slot."}
              </p>
            </div>
            <div className="vc-popup-cta">
              <Link href="/open-vc" className="btn btn-details">
                Click here for details
              </Link>
            </div>
          </div>
        </div>
      )}

      {mode === "minimized" && !toast && (
        <button type="button" className="vc-pill" onClick={() => setMode("popup")} aria-label="Open Daily Open VC notice">
          <span className={`live-dot ${live ? "is-live" : ""}`} />
          Daily Open VC @ 5 PM
        </button>
      )}

      {toast && (
        <div className="vc-toast" role="status">
          <span className="vc-toast-icon">📢</span>
          <div>
            <strong>{live ? "Open VC is LIVE now" : "Daily Open VC at 5:00 PM"}</strong>
            <p>Discuss your sample / report / enquiry issues with our lab team.</p>
            <Link href="/open-vc" onClick={() => setToast(false)}>
              View details →
            </Link>
          </div>
          <button type="button" onClick={() => setToast(false)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </>
  );
}
