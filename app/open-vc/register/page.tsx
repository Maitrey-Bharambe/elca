import type { Metadata } from "next";
import Link from "next/link";
import VcStatusBanner from "@/components/VcStatusBanner";
import { branches, MS_FORM_URL } from "@/lib/branches";

export const metadata: Metadata = {
  title: "Fill Basic Details — Open VC | ELCA Labs",
};

export default function RegisterPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="crumbs">
            <Link href="/">Home</Link> / <Link href="/open-vc">Open VC</Link> / Fill Basic Details
          </p>
          <h1>Fill Basic Details for Open VC</h1>
          <p>Your turn is decided by the time you submit the form.</p>
        </div>
      </section>
      <section className="section">
        <div className="container narrow">
          <VcStatusBanner />

          <div className="notice-box">
            <h2>Step 1 — Fill the form</h2>
            {MS_FORM_URL ? (
              <>
                <p>
                  Keep your sample, report or quotation number ready. The form opens in Microsoft Forms in a new tab.
                </p>
                <a href={MS_FORM_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg">
                  Open the form
                </a>
              </>
            ) : (
              <p className="pending">The form link will be published shortly. Please contact your lab until then.</p>
            )}
          </div>

          <div className="notice-box">
            <h2>Step 2 — Join your lab&apos;s VC at 5:00 PM</h2>
            <p>
              Join with the <strong>same name</strong> you entered in the form so the host can identify you in the lobby.
              You will be admitted when your turn comes.
            </p>
            <div className="table-wrap">
              <table className="doc-table">
                <thead>
                  <tr>
                    <th>Lab</th>
                    <th>Meeting details</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => (
                    <tr key={b.id}>
                      <td>{b.name}</td>
                      <td style={{ whiteSpace: "normal" }}>
                        No. {b.meetingNumber || "—"}
                        <br />
                        Password: {b.password || "—"}
                        <br />
                        {b.webexUrl ? (
                          <a href={b.webexUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                            Join
                          </a>
                        ) : (
                          <span className="pending">Link coming soon</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
