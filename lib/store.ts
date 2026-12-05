import { promises as fs } from "fs";
import path from "path";
import type { BranchId } from "./branches";

/**
 * Simple JSON-file store for VC registrations.
 * Works on any Node server / VPS (`next start`).
 * NOTE: serverless hosts (e.g. Vercel) have a read-only filesystem —
 * swap these two functions for a database / Google Sheet there.
 */

export interface Registration {
  id: string;
  token: string; // queue token shown to the stakeholder, e.g. PUN-20261205-003
  branch: BranchId;
  vcDate: string; // YYYY-MM-DD (IST) of the session this registration is for
  name: string;
  company: string;
  email: string;
  phone: string;
  referenceNo: string; // sample / report / quotation / enquiry no.
  category: string;
  issue: string;
  createdAt: string; // ISO timestamp — decides the let-in order
  status: "waiting" | "admitted" | "resolved";
}

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "vc-registrations.json");

export async function readAll(): Promise<Registration[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}

let writeChain: Promise<unknown> = Promise.resolve();

/** Serialised write so concurrent submissions don't clobber each other. */
export function mutate<T>(fn: (all: Registration[]) => T | Promise<T>): Promise<T> {
  const run = writeChain.then(async () => {
    const all = await readAll();
    const result = await fn(all);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(all, null, 2), "utf8");
    return result;
  });
  writeChain = run.catch(() => undefined);
  return run;
}
