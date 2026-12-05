import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { buildOpenVcPdf, formatSize } from "@/lib/vcPdf";
import { VC_EFFECTIVE_FROM } from "@/lib/branches";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Daily Open VC at 5 PM | ELCA Labs",
  description:
    "Open VC link at 5 PM on all working days to discuss issues related to samples, reports and enquiries submitted at ELCA Navi Mumbai, Pune and Kolhapur labs.",
};

const TITLE =
  "Open VC link at 5 PM on all working days to discuss issues related to samples, reports & enquiries submitted at ELCA Navi Mumbai, Pune & Kolhapur labs";

export default async function OpenVcPage() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${proto}://${host}`;
  const size = formatSize((await buildOpenVcPdf(origin)).byteLength);

  return (
    <>
      <section className="update-head">
        <div className="container">
          <h1>{TITLE}</h1>
          <p className="crumbs-dark">
            <Link href="/">Home</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <p className="doc-caption">{TITLE}</p>
          <div className="table-wrap">
            <table className="doc-table">
              <thead>
                <tr>
                  <th>Document Name</th>
                  <th>File Size</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Open VC link for discussion with stakeholders at 5:00 PM on every working day (with Fill Basic Details)</td>
                  <td>{size}</td>
                  <td>
                    <a href="/open-vc/pdf" target="_blank" rel="noreferrer" className="pdf-link">
                      <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden>
                        <path d="M2 0h9l7 7v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" fill="#e8e8ef" />
                        <path d="M11 0v7h7" fill="#c9c9d6" />
                        <rect x="2" y="11" width="11" height="6" rx="1" fill="#d83c3c" />
                      </svg>
                      View PDF file
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="doc-date">{VC_EFFECTIVE_FROM}</p>

          <p className="doc-help">
            Already know your lab? <Link href="/open-vc/register">Fill Basic Details directly →</Link>
          </p>
        </div>
      </section>
    </>
  );
}
