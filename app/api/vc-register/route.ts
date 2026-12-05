import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getBranch, VC_END, WORKING_DAYS, type BranchId } from "@/lib/branches";
import { formatIST, nowInIST } from "@/lib/schedule";
import { mutate, readAll } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PREFIX: Record<BranchId, string> = { mahape: "MHP", pune: "PUN", kolhapur: "KOP" };

/** The session a registration belongs to: today if before 6 PM on a working day, else the next working day. */
function sessionDate(now = new Date()) {
  let d = now;
  let t = nowInIST(d);
  const endMins = VC_END.hour * 60 + VC_END.minute;
  if (WORKING_DAYS.includes(t.weekday) && t.hour * 60 + t.minute < endMins) return t.dateKey;
  for (let i = 0; i < 8; i++) {
    d = new Date(d.getTime() + 24 * 3600 * 1000);
    t = nowInIST(d);
    if (WORKING_DAYS.includes(t.weekday)) return t.dateKey;
  }
  return t.dateKey;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const branch = getBranch(clean(body.branch, 20));
  const data = {
    name: clean(body.name, 80),
    company: clean(body.company, 120),
    email: clean(body.email, 120),
    phone: clean(body.phone, 15),
    referenceNo: clean(body.referenceNo, 60),
    category: clean(body.category, 60),
    issue: clean(body.issue, 1000),
  };

  if (!branch) return NextResponse.json({ error: "Please select a lab." }, { status: 400 });
  if (!data.name || !data.company || !data.email || !data.phone || !data.category || !data.issue)
    return NextResponse.json({ error: "Please fill all required fields." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!/^[0-9+\-\s]{10,15}$/.test(data.phone))
    return NextResponse.json({ error: "Please enter a valid mobile number." }, { status: 400 });

  const vcDate = sessionDate();
  const createdAt = new Date().toISOString();

  const saved = await mutate((all) => {
    const sameSession = all.filter((r) => r.branch === branch.id && r.vcDate === vcDate);
    // Avoid duplicate queue entries: same phone, same lab, same session → return existing token
    const existing = sameSession.find((r) => r.phone.replace(/\D/g, "") === data.phone.replace(/\D/g, ""));
    if (existing) return { reg: existing, position: sameSession.indexOf(existing) + 1 };
    const seq = String(sameSession.length + 1).padStart(3, "0");
    const reg = {
      id: randomUUID(),
      token: `${PREFIX[branch.id]}-${vcDate.replace(/-/g, "")}-${seq}`,
      branch: branch.id,
      vcDate,
      ...data,
      createdAt,
      status: "waiting" as const,
    };
    all.push(reg);
    return { reg, position: sameSession.length + 1 };
  });

  return NextResponse.json({
    token: saved.reg.token,
    position: saved.position,
    vcDate: saved.reg.vcDate.split("-").reverse().join("-"),
    branchName: branch.name,
    webexUrl: branch.webexUrl,
    meetingNumber: branch.meetingNumber,
    password: branch.password,
    createdAt: formatIST(saved.reg.createdAt),
  });
}

/** Host queue (requires ?key=ADMIN_KEY). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const key = process.env.ADMIN_KEY;
  if (!key || url.searchParams.get("key") !== key) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const all = await readAll();
  return NextResponse.json(all);
}
