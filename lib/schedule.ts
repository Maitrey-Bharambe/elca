import { VC_END, VC_START, WORKING_DAYS } from "./branches";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Current wall-clock time in India (IST), independent of the visitor's timezone. */
export function nowInIST(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")) % 24,
    minute: Number(get("minute")),
    weekday: weekdayMap[get("weekday")],
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

export type VcStatus =
  | { state: "open"; message: string } // working day, before 5 PM — registration open
  | { state: "live"; message: string } // 5–6 PM on a working day
  | { state: "closed"; message: string }; // after 6 PM or holiday

export function getVcStatus(date = new Date()): VcStatus {
  const t = nowInIST(date);
  const mins = t.hour * 60 + t.minute;
  const start = VC_START.hour * 60 + VC_START.minute;
  const end = VC_END.hour * 60 + VC_END.minute;
  const isWorking = WORKING_DAYS.includes(t.weekday);

  if (isWorking && mins < start) {
    return {
      state: "open",
      message: "Today's Open VC starts at 5:00 PM IST. Submit your basic details before 5:00 PM to get a slot.",
    };
  }
  if (isWorking && mins >= start && mins < end) {
    return {
      state: "live",
      message: "Open VC is LIVE now (5:00 – 6:00 PM IST). Registered stakeholders are being admitted in order.",
    };
  }
  // find next working day
  let next = (t.weekday + 1) % 7;
  for (let i = 0; i < 7 && !WORKING_DAYS.includes(next); i++) next = (next + 1) % 7;
  return {
    state: "closed",
    message: `Today's Open VC is over. Next session: ${DAY_NAMES[next]} at 5:00 PM IST. You may register now for the next session.`,
  };
}

export function formatIST(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}
