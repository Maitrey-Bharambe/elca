/**
 * ============================================================
 *  OPEN VC CONFIGURATION — EDIT THIS FILE
 * ============================================================
 *  One recurring ("one-time created, every-day") Webex meeting per branch.
 *  Create the recurring meeting in Webex (daily, 5:00–6:00 PM IST),
 *  then paste the join link, meeting number and password below.
 *
 *  Leave `webexUrl` empty ("") and the site shows
 *  "Link will be published shortly" instead of a Join button.
 */

/**
 * Microsoft Forms link for "Fill Basic Details" (one form for all labs, reused every day).
 * In Forms: Collect responses → "Anyone can respond" → Copy link, then paste it here.
 * Responses are collected in the form's Excel workbook, not on this website.
 * Leave empty ("") and the site shows "The form link will be published shortly".
 */
export const MS_FORM_URL: string =
  "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=EjsAv05760yPMrUwQnZ6nwzkcKxbjZ1Cht20NPS0dRJURE9NQUJER1dYSVNZQ1ZaQkJDT0NLQzNCSy4u";

export type BranchId = "mahape" | "pune" | "kolhapur";

export interface Branch {
  id: BranchId;
  name: string; // short name shown in tables
  fullName: string;
  hostedBy: string;
  covers: string[]; // regions / enquiries covered by this VC
  address: string;
  email: string;
  phones: string[];
  vcTime: string; // display time
  /** Webex details — fill these in */
  webexUrl: string;
  meetingNumber: string;
  password: string;
  videoDial: string; // e.g. 25142968036@elcalabs.webex.com
  phoneDial: string; // e.g. +91-22-xxxx-xxxx India Toll
  agenda: string;
}

export const VC_START = { hour: 17, minute: 0 }; // 5:00 PM IST
export const VC_END = { hour: 18, minute: 0 }; // 6:00 PM IST
/** 0 = Sunday … 6 = Saturday */
export const WORKING_DAYS = [1, 2, 3, 4, 5, 6];
export const VC_EFFECTIVE_FROM = "05-Dec-2026";
/** Webex Free plan limits each meeting to 40 minutes. Upgrade to keep the full 5:00-6:00 PM slot. */

export const branches: Branch[] = [
  {
    id: "mahape",
    name: "Navi Mumbai (Mahape)",
    fullName: "ELCA Laboratories — Navi Mumbai Lab, Mahape (HQ)",
    hostedBy: "Lab Head / Quality Manager, ELCA Laboratories, Mahape",
    covers: ["Navi Mumbai", "Mumbai", "Thane", "Raigad", "Gujarat & other regions"],
    address:
      "Plot No: Gen-62, TTC Industrial Area, MIDC, Mahape, Navi Mumbai – 400710. Landmark: Near Ramnath Solar Bus Stop, Behind Hydac India Pvt Ltd",
    email: "info@elcalabs.com",
    phones: ["022 685 11 222"],
    vcTime: "05:00 PM",
    webexUrl: "https://meet1754036604587-8644.webex.com/meet1754036604587-8644/j.php?MTID=m524d977883f885600581bac792bb5112",
    meetingNumber: "2644 657 8123",
    password: "J33hw2kEu2P",
    videoDial: "26446578123@meet1754036604587-8644.webex.com (or dial 210.4.202.4 and enter the meeting number; video-system password 53349253)",
    phoneDial: "Use VoIP only (join from the Webex app or browser)",
    agenda:
      "To discuss the issues related to samples, test reports, quotations and enquiries submitted at the ELCA Navi Mumbai (Mahape) lab.",
  },
  {
    id: "pune",
    name: "Pune (Bhosari)",
    fullName: "ELCA Laboratories — Pune Lab, Bhosari",
    hostedBy: "Lab Head / Quality Manager, ELCA Laboratories, Pune",
    covers: ["Pune", "Pimpri-Chinchwad", "Chakan", "Ahmednagar", "Nashik"],
    address:
      "Plot No: S-152, S-Block, Bhosari MIDC, Pimpri Chinchwad Industrial Area, Bhosari, Pune, Maharashtra – 411026",
    email: "qc@elcalabs.com",
    phones: ["+91 20 6819 1111"],
    vcTime: "05:00 PM",
    webexUrl: "https://meet1754036604587-8644.webex.com/meet1754036604587-8644/j.php?MTID=m150f04be8a317394678022ffe5af5a12",
    meetingNumber: "2644 180 7997",
    password: "7Ji8U4aGyA3",
    videoDial: "26441807997@meet1754036604587-8644.webex.com (or dial 210.4.202.4 and enter the meeting number; video-system password 75488424)",
    phoneDial: "Use VoIP only (join from the Webex app or browser)",
    agenda:
      "To discuss the issues related to samples, test reports, quotations and enquiries submitted at the ELCA Pune (Bhosari) lab.",
  },
  {
    id: "kolhapur",
    name: "Kolhapur (Shiroli)",
    fullName: "Elca Quality Systems & Calibrations Pvt. Ltd. — Kolhapur Unit",
    hostedBy: "Lab Head / Quality Manager, ELCA Kolhapur Unit",
    covers: ["Kolhapur", "Sangli", "Satara", "Belagavi", "Goa"],
    address: "SPV Compound, Plot No. 9, MIDC, Shiroli (P), Kolhapur – 416122",
    email: "kolhapur@elcalabs.com",
    phones: ["+91 98220 56975", "+91 99229 60352"],
    vcTime: "05:00 PM",
    webexUrl: "https://meet1754036604587-8644.webex.com/meet1754036604587-8644/j.php?MTID=m76d0f025871c826c70acbb62aff2a216",
    meetingNumber: "2644 620 3742",
    password: "x2NXVuGGu45",
    videoDial: "26446203742@meet1754036604587-8644.webex.com (or dial 210.4.202.4 and enter the meeting number; video-system password 92698844)",
    phoneDial: "Use VoIP only (join from the Webex app or browser)",
    agenda:
      "To discuss the issues related to samples, test reports, quotations and enquiries submitted at the ELCA Kolhapur unit.",
  },
];

export const getBranch = (id: string) => branches.find((b) => b.id === id);
