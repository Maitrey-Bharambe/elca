import { buildOpenVcPdf } from "@/lib/vcPdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /open-vc/pdf — "Open VC with Fill Basic Details" PDF, opened inline in the browser. */
export async function GET(req: Request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const bytes = await buildOpenVcPdf(origin);
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="Open-VC-with-Fill-Basic-Details-ELCA-Labs.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
