import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import RegisterForm from "./RegisterForm";
import VcStatusBanner from "@/components/VcStatusBanner";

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
          <p>Your queue position is decided by the time you submit this form.</p>
        </div>
      </section>
      <section className="section">
        <div className="container narrow">
          <VcStatusBanner />
          <Suspense>
            <RegisterForm />
          </Suspense>
        </div>
      </section>
    </>
  );
}
