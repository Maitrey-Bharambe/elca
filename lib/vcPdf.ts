import { promises as fs } from "fs";
import path from "path";
import { PDFDocument, PDFFont, PDFImage, PDFPage, PDFString, StandardFonts, rgb, type RGB } from "pdf-lib";
import { branches, VC_EFFECTIVE_FROM, type Branch } from "./branches";

/**
 * "Daily Open VC" information PDF in ELCA Labs branding.
 * Structure: page 1 – how it works, notice, Fill Basic Details CTA, lab → Webex table;
 *            page 2+ – detailed meeting information per lab + joining checklist.
 * Built on the fly from lib/branches.ts.
 */

const A4: [number, number] = [595.28, 841.89];
const PW = A4[0];
const PH = A4[1];
const M = 46; // content margin
const CW = PW - 2 * M; // content width
const TOP = PH - 44;
const BOTTOM = 70; // above footer band

// ELCA palette (from elcalabs.com + logo)
const RED = rgb(0.933, 0.188, 0.224); // #EE3039 logo red
const RED_DARK = rgb(0.847, 0.235, 0.235); // #D83C3C site red
const NAVY = rgb(0.129, 0.137, 0.29); // #21234A
const INK = rgb(0.063, 0.063, 0.063);
const GREY = rgb(0.4, 0.4, 0.4);
const LIGHT = rgb(0.949, 0.965, 0.984); // #F2F6FB
const RED_TINT = rgb(0.996, 0.925, 0.925);
const LINE = rgb(0.86, 0.87, 0.9);
const WHITE = rgb(1, 1, 1);
const GREEN = rgb(0.13, 0.55, 0.27);
const AMBER = rgb(0.6, 0.42, 0);
const LINK = rgb(0.1, 0.32, 0.85);

let logoCache: Uint8Array | null = null;
async function loadLogo() {
  if (!logoCache) logoCache = await fs.readFile(path.join(process.cwd(), "public", "elca-logo.png"));
  return logoCache;
}

function wrap(text: string, font: PDFFont, size: number, max: number) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const t = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(t, size) > max && line) {
        out.push(line);
        line = word;
      } else line = t;
    }
    out.push(line);
  }
  return out;
}

function wrapChars(text: string, font: PDFFont, size: number, max: number) {
  const out: string[] = [];
  let line = "";
  for (const ch of text) {
    if (font.widthOfTextAtSize(line + ch, size) > max) {
      out.push(line);
      line = ch;
    } else line += ch;
  }
  if (line) out.push(line);
  return out;
}

export async function buildOpenVcPdf(origin: string) {
  const doc = await PDFDocument.create();
  doc.setTitle("Daily Open VC at 5:00 PM - ELCA Laboratories");
  doc.setAuthor("ELCA Laboratories");
  doc.setSubject("Open VC link & basic details for stakeholders - Navi Mumbai, Pune, Kolhapur");
  doc.setKeywords(["ELCA", "Open VC", "Webex", "NABL"]);

  const F = await doc.embedFont(StandardFonts.Helvetica);
  const FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const FI = await doc.embedFont(StandardFonts.HelveticaOblique);
  const logo: PDFImage = await doc.embedPng(await loadLogo());

  const registerUrl = `${origin}/open-vc/register`;
  const site = origin.replace(/^https?:\/\//, "");

  let page!: PDFPage;
  let y = 0;

  /* ---------- primitives ---------- */
  const link = (url: string, x: number, yb: number, w: number, h: number) => {
    const a = doc.context.register(
      doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [x, yb, x + w, yb + h],
        Border: [0, 0, 0],
        A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
      }),
    );
    page.node.addAnnot(a);
  };

  /** Rounded rectangle; (x, top) = top-left corner. */
  const rrect = (x: number, top: number, w: number, h: number, r: number, o: { fill?: RGB; stroke?: RGB; bw?: number } = {}) => {
    const p = `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`;
    page.drawSvgPath(p, { x, y: top, color: o.fill, borderColor: o.stroke, borderWidth: o.stroke ? (o.bw ?? 0.8) : 0 });
  };

  const txt = (
    s: string,
    x: number,
    yy: number,
    o: { f?: PDFFont; s?: number; c?: RGB; align?: "left" | "center" | "right"; w?: number; url?: string; ul?: boolean } = {},
  ) => {
    const f = o.f ?? F;
    const size = o.s ?? 10;
    const tw = f.widthOfTextAtSize(s, size);
    let xx = x;
    if (o.align === "center") xx = x + ((o.w ?? 0) - tw) / 2;
    if (o.align === "right") xx = x + (o.w ?? 0) - tw;
    page.drawText(s, { x: xx, y: yy, size, font: f, color: o.c ?? INK });
    if (o.ul) page.drawLine({ start: { x: xx, y: yy - 1.5 }, end: { x: xx + tw, y: yy - 1.5 }, thickness: 0.5, color: o.c ?? INK });
    if (o.url) link(o.url, xx, yy - 2, tw, size + 2);
    return tw;
  };

  /** Paragraph at current y, advancing it. */
  const para = (s: string, x: number, w: number, o: { f?: PDFFont; s?: number; c?: RGB; lh?: number } = {}) => {
    const size = o.s ?? 10;
    const lh = o.lh ?? size * 1.45;
    for (const l of wrap(s, o.f ?? F, size, w)) {
      txt(l, x, y - size, { f: o.f, s: size, c: o.c });
      y -= lh;
    }
  };

  /* ---------- page chrome: border, header, (footer added at the end) ---------- */
  const newPage = (compact = false) => {
    page = doc.addPage(A4);
    // themed double border: navy frame + red inner hairline + red corner accents
    page.drawRectangle({ x: 14, y: 14, width: PW - 28, height: PH - 28, borderColor: NAVY, borderWidth: 2.2 });
    page.drawRectangle({ x: 19, y: 19, width: PW - 38, height: PH - 38, borderColor: RED, borderWidth: 0.6 });
    for (const [cx, cy, dx, dy] of [
      [14, PH - 14, 1, -1],
      [PW - 14, PH - 14, -1, -1],
      [14, 14, 1, 1],
      [PW - 14, 14, -1, 1],
    ] as const) {
      page.drawRectangle({ x: dx > 0 ? cx : cx - 34, y: dy > 0 ? cy : cy - 5, width: 34, height: 5, color: RED });
      page.drawRectangle({ x: dx > 0 ? cx : cx - 5, y: dy > 0 ? cy : cy - 34, width: 5, height: 34, color: RED });
    }

    // header
    const lh = compact ? 34 : 46;
    const lw = (logo.width / logo.height) * lh;
    page.drawImage(logo, { x: M, y: TOP - lh, width: lw, height: lh });
    link(origin, M, TOP - lh, lw, lh);
    const rx = PW - M;
    txt("ELCA LABORATORIES", rx - 200, TOP - 12, { f: FB, s: 11, c: NAVY, align: "right", w: 200 });
    txt("NABL Accredited  |  Delivering Quality Since 1974", rx - 260, TOP - 25, { s: 8, c: GREY, align: "right", w: 260 });
    if (!compact) txt("Navi Mumbai  •  Pune  •  Kolhapur", rx - 260, TOP - 37, { f: FB, s: 8, c: RED_DARK, align: "right", w: 260 });
    const hy = TOP - lh - 10;
    page.drawRectangle({ x: M, y: hy, width: CW, height: 2.2, color: RED });
    page.drawRectangle({ x: M, y: hy - 3, width: CW, height: 0.7, color: NAVY });
    y = hy - 18;
  };

  const ensure = (h: number) => {
    if (y - h < BOTTOM) newPage(true);
  };

  const sectionTitle = (s: string, sub?: string) => {
    ensure(50);
    page.drawRectangle({ x: M, y: y - 16, width: 4, height: 18, color: RED });
    txt(s.toUpperCase(), M + 12, y - 13, { f: FB, s: 12.5, c: NAVY });
    y -= 22;
    if (sub) {
      para(sub, M + 12, CW - 12, { s: 9, c: GREY });
    }
    y -= 8;
  };

  /* =================== PAGE 1 =================== */
  newPage();

  // Hero banner
  const heroH = 98;
  rrect(M, y, CW, heroH, 10, { fill: NAVY });
  // decorative red stripe on the right side of banner
  rrect(M + CW - 128, y - 14, 112, 26, 13, { fill: RED });
  txt(`w.e.f. ${VC_EFFECTIVE_FROM}`, M + CW - 128, y - 31, { f: FB, s: 9, c: WHITE, align: "center", w: 112 });
  txt("STAKEHOLDER CONNECT", M + 20, y - 26, { f: FB, s: 9, c: rgb(1, 0.72, 0.72) });
  txt("Daily Open VC at 5:00 PM", M + 20, y - 54, { f: FB, s: 24, c: WHITE });
  txt("Open video-conference link for discussion with stakeholders on every working day", M + 20, y - 72, {
    s: 9.5,
    c: rgb(0.85, 0.86, 0.95),
  });
  txt("Hosted by ELCA Laboratories  -  Navi Mumbai (HQ), Pune & Kolhapur labs  |  5:00 - 6:00 PM IST", M + 20, y - 88, {
    f: FB,
    s: 8.5,
    c: WHITE,
  });
  y -= heroH + 14;

  // How it works – 3 steps
  sectionTitle("How it works");
  const steps = [
    ["Fill Basic Details", "Submit your details & sample / report no. before 5:00 PM on a working day."],
    ["Join your lab's VC", "At 5:00 PM open the Webex link of the lab where your sample was submitted."],
    ["Wait in the lobby", "You are let in one at a time, first come first served, as per submission time."],
  ];
  const gap = 12;
  const sw = (CW - 2 * gap) / 3;
  const sh = 86;
  steps.forEach(([t, d], i) => {
    const x = M + i * (sw + gap);
    rrect(x, y, sw, sh, 8, { fill: LIGHT, stroke: LINE });
    page.drawCircle({ x: x + 22, y: y - 22, size: 11, color: RED });
    txt(String(i + 1), x + 11, y - 26, { f: FB, s: 11, c: WHITE, align: "center", w: 22 });
    txt(t, x + 40, y - 26, { f: FB, s: 10.5, c: NAVY });
    const save = y;
    y = y - 40;
    para(d, x + 12, sw - 24, { s: 8.6, c: GREY, lh: 12 });
    y = save;
  });
  y -= sh + 14;

  // Important note
  const noteLines = wrap(
    "Access to the VC session is provided only to stakeholders who submit their Basic Details before 5:00 PM on a working day. Please join with the same name you entered in the form so that the host can identify you in the lobby.",
    F,
    9.5,
    CW - 40,
  );
  const noteH = 30 + noteLines.length * 13.5;
  rrect(M, y, CW, noteH, 8, { fill: RED_TINT });
  page.drawRectangle({ x: M, y: y - noteH, width: 5, height: noteH, color: RED });
  txt("PLEASE NOTE", M + 20, y - 17, { f: FB, s: 9.5, c: RED_DARK });
  let ny = y - 32;
  for (const l of noteLines) {
    txt(l, M + 20, ny, { s: 9.5, c: INK });
    ny -= 13.5;
  }
  y -= noteH + 16;

  // CTA button
  const bw = 250;
  const bh = 42;
  const bx = (PW - bw) / 2;
  rrect(bx + 2, y - 3, bw, bh, 21, { fill: rgb(0.62, 0.12, 0.14) }); // shadow
  rrect(bx, y, bw, bh, 21, { fill: RED });
  txt("FILL BASIC DETAILS  »", bx, y - 27, { f: FB, s: 15, c: WHITE, align: "center", w: bw });
  link(registerUrl, bx, y - bh, bw, bh);
  y -= bh + 14;
  txt(registerUrl, M, y, { s: 8.5, c: LINK, align: "center", w: CW, url: registerUrl, ul: true });
  y -= 13;
  txt("Best viewed on Google Chrome / Microsoft Edge  •  Webex app recommended", M, y, {
    f: FI,
    s: 8,
    c: GREY,
    align: "center",
    w: CW,
  });
  y -= 18;

  // Lab table
  sectionTitle("Which lab's VC should you join?", "Join the VC of the lab where your sample / enquiry was submitted.");
  const c1 = 120;
  const c3 = 120;
  const c2 = CW - c1 - c3;
  const th = 26;
  rrect(M, y, CW, th, 6, { fill: NAVY });
  page.drawRectangle({ x: M, y: y - th, width: CW, height: 8, color: NAVY });
  txt("VC BY LAB", M + 12, y - 17, { f: FB, s: 9, c: WHITE });
  txt("COVERS SAMPLES / ENQUIRIES FROM", M + c1 + 12, y - 17, { f: FB, s: 9, c: WHITE });
  txt("WEBEX LINK", M + c1 + c2 + 12, y - 17, { f: FB, s: 9, c: WHITE });
  y -= th;

  branches.forEach((b, i) => {
    const cov = wrap(b.covers.join(", "), FB, 9.5, c2 - 24);
    const rh = Math.max(52, 26 + cov.length * 13);
    if (i % 2 === 1) page.drawRectangle({ x: M, y: y - rh, width: CW, height: rh, color: LIGHT });
    page.drawRectangle({ x: M, y: y - rh, width: CW, height: rh, borderColor: LINE, borderWidth: 0.7 });
    page.drawRectangle({ x: M, y: y - rh, width: 3, height: rh, color: RED });
    txt(b.name.split(" (")[0], M + 12, y - 20, { f: FB, s: 10.5, c: NAVY });
    const sub = b.name.match(/\((.*)\)/)?.[1];
    if (sub) txt(sub, M + 12, y - 33, { s: 8.5, c: GREY });
    txt(`Daily @ ${b.vcTime}`, M + 12, y - 46, { f: FB, s: 8, c: RED_DARK });
    let cy = y - 20;
    for (const l of cov) {
      txt(l, M + c1 + 12, cy, { f: FB, s: 9.5, c: RED_DARK });
      cy -= 13;
    }
    const jx = M + c1 + c2 + 12;
    if (b.webexUrl) {
      rrect(jx, y - 14, c3 - 24, 22, 11, { fill: NAVY });
      txt("JOIN WEBEX  »", jx, y - 28, { f: FB, s: 9, c: WHITE, align: "center", w: c3 - 24 });
      link(b.webexUrl, jx, y - 36, c3 - 24, 22);
      if (b.meetingNumber) txt(`No. ${b.meetingNumber}`, jx, y - 47, { s: 7.5, c: GREY });
    } else {
      rrect(jx, y - 14, c3 - 24, 22, 11, { stroke: AMBER, bw: 0.8 });
      txt("To be updated", jx, y - 28, { f: FB, s: 8.5, c: AMBER, align: "center", w: c3 - 24 });
    }
    y -= rh;
  });

  /* =================== DETAILS =================== */
  newPage(true);
  sectionTitle("Detailed meeting information", "One recurring Webex meeting per lab, every working day from 5:00 PM to 6:00 PM (UTC+05:30).");

  const card = (b: Branch) => {
    const labelW = 110;
    const valW = CW - 32 - labelW;
    const rows: [string, string, RGB?, string?][] = [
      ["Hosted by", b.hostedBy],
      ["Schedule", "Every working day, 5:00 PM - 6:00 PM IST (UTC+05:30)"],
      ["Meeting link", b.webexUrl || "Will be updated shortly", b.webexUrl ? LINK : AMBER, b.webexUrl || undefined],
      ["Meeting number", b.meetingNumber || "Will be updated shortly", b.meetingNumber ? RED_DARK : AMBER],
      ["Password", b.password || "Will be updated shortly", b.password ? RED_DARK : AMBER],
      ["Agenda", b.agenda],
      ...(b.videoDial ? ([["Join by video system", `Dial ${b.videoDial}`]] as [string, string][]) : []),
      ...(b.phoneDial ? ([["Join by phone", b.phoneDial]] as [string, string][]) : []),
      ["Lab address", b.address],
      ["Contact", `${b.email}   |   ${b.phones.join(" / ")}`],
    ];
    const laid = rows.map(([k, v, c, u]) => ({
      k,
      lines: u ? wrapChars(v, F, 9, valW) : wrap(v, k.startsWith("Meeting n") || k === "Password" ? FB : F, 9, valW),
      c,
      u,
    }));
    const bodyH = laid.reduce((s, r) => s + r.lines.length * 12.5 + 7, 0) + 14;
    const headH = 34;
    ensure(headH + bodyH + 16);

    rrect(M, y, CW, headH + bodyH, 9, { fill: WHITE, stroke: LINE });
    rrect(M, y, CW, headH, 9, { fill: NAVY });
    page.drawRectangle({ x: M, y: y - headH, width: CW, height: 10, color: NAVY });
    page.drawRectangle({ x: M, y: y - headH, width: CW, height: 2.5, color: RED });
    txt(b.name, M + 16, y - 22, { f: FB, s: 13, c: WHITE });
    rrect(M + CW - 128, y - 8, 112, 18, 9, { fill: RED });
    txt(`Daily Open VC @ ${b.vcTime}`, M + CW - 128, y - 20.5, { f: FB, s: 8, c: WHITE, align: "center", w: 112 });

    let ry = y - headH - 18;
    laid.forEach((r, i) => {
      if (i > 0) page.drawLine({ start: { x: M + 16, y: ry + 12 }, end: { x: M + CW - 16, y: ry + 12 }, thickness: 0.4, color: LINE });
      txt(r.k, M + 16, ry, { f: FB, s: 8.5, c: GREY });
      for (const l of r.lines) {
        const bold = r.k.startsWith("Meeting n") || r.k === "Password";
        txt(l, M + 16 + labelW, ry, { f: bold ? FB : F, s: 9, c: r.c ?? INK, url: r.u, ul: !!r.u });
        ry -= 12.5;
      }
      ry -= 7;
    });
    y -= headH + bodyH + 18;
  };

  branches.forEach(card);

  // Checklist
  const tips = [
    "Keep your sample / test report / quotation number ready before joining.",
    "Join with the same name you entered in the Basic Details form.",
    "Use Google Chrome / Microsoft Edge or the Webex app; check your mic and camera in advance.",
    "Stay in the lobby - the host will admit you in order of form submission time.",
    "Please keep each discussion brief (about 5 minutes) so that every stakeholder gets a turn.",
    "For issues not resolved in the VC, write to the lab e-mail mentioned above with your sample / report number.",
  ];
  const tipH = 34 + tips.reduce((s, t) => s + wrap(t, F, 9, CW - 60).length * 12.5 + 4, 0);
  ensure(tipH + 40);
  sectionTitle("Before you join - checklist");
  rrect(M, y, CW, tipH, 8, { fill: LIGHT, stroke: LINE });
  let ty = y - 20;
  for (const t of tips) {
    page.drawCircle({ x: M + 24, y: ty + 3, size: 6, color: GREEN });
    // white tick mark
    page.drawLine({ start: { x: M + 21, y: ty + 3 }, end: { x: M + 23.2, y: ty + 0.6 }, thickness: 1.3, color: WHITE });
    page.drawLine({ start: { x: M + 23.2, y: ty + 0.6 }, end: { x: M + 27.2, y: ty + 5.8 }, thickness: 1.3, color: WHITE });
    for (const l of wrap(t, F, 9, CW - 60)) {
      txt(l, M + 40, ty, { s: 9, c: INK });
      ty -= 12.5;
    }
    ty -= 4;
  }
  y -= tipH + 10;

  /* ---------- footer on every page ---------- */
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    page = p;
    page.drawRectangle({ x: 19.3, y: 19.3, width: PW - 38.6, height: 30, color: NAVY });
    page.drawRectangle({ x: 19.3, y: 49.3, width: PW - 38.6, height: 1.6, color: RED });
    txt("ELCA Laboratories  •  info@elcalabs.com  •  " + site, M, 30, { s: 8, c: WHITE });
    link(origin, M, 28, 300, 10);
    txt(`Page ${i + 1} of ${pages.length}`, M, 30, { f: FB, s: 8, c: WHITE, align: "right", w: CW });
  });

  return doc.save();
}

export const formatSize = (bytes: number) => `${(bytes / 1024).toFixed(2)} KB`;
