"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { branches } from "@/lib/branches";

interface Result {
  token: string;
  position: number;
  vcDate: string;
  branchName: string;
  webexUrl: string;
  meetingNumber: string;
  password: string;
  createdAt: string;
}

const CATEGORIES = [
  "Test report / result query",
  "Sample status / turnaround time",
  "Quotation / billing / payment",
  "Accreditation / scope query",
  "Complaint / grievance",
  "Other",
];

export default function RegisterForm() {
  const params = useSearchParams();
  const initialBranch = branches.some((b) => b.id === params.get("branch")) ? params.get("branch")! : "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/vc-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed");
      setResult(json);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="success-box">
        <h2>✓ Details submitted</h2>
        <p>
          Your queue token for <strong>{result.branchName}</strong> Open VC on <strong>{result.vcDate}</strong>:
        </p>
        <div className="token">{result.token}</div>
        <p>
          Position in queue: <strong>#{result.position}</strong> · Submitted at {result.createdAt}
        </p>
        <div className="join-box">
          <h3>Join the VC at 5:00 PM</h3>
          {result.webexUrl ? (
            <>
              <a href={result.webexUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg">
                Join Webex — {result.branchName}
              </a>
              <p className="muted">
                Meeting number: <strong>{result.meetingNumber || "—"}</strong> · Password:{" "}
                <strong>{result.password || "—"}</strong>
              </p>
            </>
          ) : (
            <p className="pending">The Webex link for this lab will be published shortly on the Open VC page.</p>
          )}
          <p className="muted">
            Please join using the <strong>same name</strong> you entered here so the host can identify you in the lobby.
            You will be admitted when your turn comes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="vc-form" onSubmit={onSubmit}>
      <div className="form-grid">
        <label className="full">
          Lab where sample / enquiry was submitted *
          <select name="branch" required defaultValue={initialBranch}>
            <option value="" disabled>
              — Select lab —
            </option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} — {b.covers.slice(0, 3).join(", ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Your name *
          <input name="name" required maxLength={80} autoComplete="name" />
        </label>
        <label>
          Company / organisation *
          <input name="company" required maxLength={120} autoComplete="organization" />
        </label>
        <label>
          Email *
          <input name="email" type="email" required maxLength={120} autoComplete="email" />
        </label>
        <label>
          Mobile number *
          <input name="phone" type="tel" required pattern="[0-9+\-\s]{10,15}" maxLength={15} autoComplete="tel" />
        </label>
        <label>
          Sample / Report / Quotation no.
          <input name="referenceNo" maxLength={60} placeholder="e.g. ELCA/MH/2026/12345" />
        </label>
        <label>
          Category *
          <select name="category" required defaultValue="">
            <option value="" disabled>
              — Select —
            </option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="full">
          Brief description of the issue *
          <textarea name="issue" required rows={4} maxLength={1000} />
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="btn btn-primary btn-lg" disabled={busy}>
        {busy ? "Submitting…" : "Submit basic details"}
      </button>
    </form>
  );
}
