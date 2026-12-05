import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { branches } from "@/lib/branches";
import { formatIST, nowInIST } from "@/lib/schedule";
import { mutate, readAll, type Registration } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Open VC Queue (Host) | ELCA Labs", robots: { index: false } };

async function setStatus(formData: FormData) {
  "use server";
  if (!process.env.ADMIN_KEY || formData.get("key") !== process.env.ADMIN_KEY) return;
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as Registration["status"];
  if (!["waiting", "admitted", "resolved"].includes(status)) return;
  await mutate((all) => {
    const r = all.find((x) => x.id === id);
    if (r) r.status = status;
  });
  revalidatePath("/admin/vc-queue");
}

export default async function QueuePage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string; branch?: string; date?: string }>;
}) {
  const sp = await searchParams;
  const key = process.env.ADMIN_KEY;

  if (!key || sp.key !== key) {
    return (
      <section className="section">
        <div className="container narrow">
          <h1>Host access</h1>
          {!key ? (
            <p className="form-error">Set ADMIN_KEY in .env.local to enable the host queue.</p>
          ) : (
            <form className="vc-form" method="get">
              <label>
                Admin key
                <input name="key" type="password" required />
              </label>
              <button className="btn btn-primary">Open queue</button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const date = sp.date || nowInIST().dateKey;
  const branchId = sp.branch || branches[0].id;
  const all = await readAll();
  const queue = all
    .filter((r) => r.vcDate === date && r.branch === branchId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return (
    <section className="section">
      <div className="container">
        <h1>Open VC queue — host view</h1>
        <form className="queue-filters" method="get">
          <input type="hidden" name="key" value={sp.key} />
          <select name="branch" defaultValue={branchId}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input type="date" name="date" defaultValue={date} />
          <button className="btn btn-primary btn-sm">Show</button>
        </form>
        <p className="muted">
          Admit stakeholders from the Webex lobby in this order (earliest submission first). {queue.length} registered.
        </p>
        <div className="table-wrap">
          <table className="vc-table queue">
            <thead>
              <tr>
                <th>#</th>
                <th>Token</th>
                <th>Submitted (IST)</th>
                <th>Name / Company</th>
                <th>Contact</th>
                <th>Ref. no / Category</th>
                <th>Issue</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((r, i) => (
                <tr key={r.id} className={`st-${r.status}`}>
                  <td>{i + 1}</td>
                  <td>
                    <code>{r.token}</code>
                  </td>
                  <td>{formatIST(r.createdAt)}</td>
                  <td>
                    <strong>{r.name}</strong>
                    <br />
                    {r.company}
                  </td>
                  <td>
                    {r.phone}
                    <br />
                    {r.email}
                  </td>
                  <td>
                    {r.referenceNo || "—"}
                    <br />
                    <small>{r.category}</small>
                  </td>
                  <td className="issue">{r.issue}</td>
                  <td>
                    <form action={setStatus} className="status-form">
                      <input type="hidden" name="key" value={sp.key} />
                      <input type="hidden" name="id" value={r.id} />
                      {(["waiting", "admitted", "resolved"] as const).map((s) => (
                        <button key={s} name="status" value={s} className={r.status === s ? "on" : ""}>
                          {s}
                        </button>
                      ))}
                    </form>
                  </td>
                </tr>
              ))}
              {queue.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted">
                    No registrations for this lab on this date.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
