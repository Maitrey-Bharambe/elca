import Link from "next/link";
import { branches } from "@/lib/branches";

const services = [
  { tag: "Testing", title: "Mechanical Testing", text: "Complete range of mechanical tests like Tensile, Bend, Impact, all scales of Hardness, etc." },
  { tag: "Analysis", title: "Chemical Analysis", text: "Complete elemental analysis from ppb to 100% using sophisticated instruments with high precision and accuracy." },
  { tag: "Analysis", title: "Microstructure & Metallography", text: "Complete metallurgical and microstructure analysis by highly experienced and qualified metallurgists." },
  { tag: "Testing", title: "Tests on Weldments", text: "Weldment testing including tensile tests, weld penetration, microstructure analysis and qualification." },
  { tag: "Testing", title: "Corrosion Tests", text: "IGC (ASTM A262), Pitting & Crevice (ASTM G48), HIC, SSC, SCC (NACE), Salt Spray (ASTM B117) and more." },
  { tag: "Testing", title: "Electrical & Hazloc Testing", text: "Flameproof & explosion-proof equipment, cables, glands, IP testing (IPX1–IPX9K, IP1X–IP6X)." },
];

export default function Home() {
  return (
    <>
      {/* Open VC ticker strip — like PESO's announcement band */}
      <div className="vc-strip">
        <div className="container vc-strip-inner">
          <span className="vc-strip-tag">NEW</span>
          <p>
            <strong>Daily Open VC at 5:00 PM</strong> on all working days to discuss issues related to samples, reports
            &amp; enquiries submitted at our Navi Mumbai, Pune &amp; Kolhapur labs.
          </p>
          <Link href="/open-vc">View details →</Link>
        </div>
      </div>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">NABL Accredited Lab</p>
            <h1>
              Experience you can trust.
              <br />
              <span className="accent">Delivering quality since 1974.</span>
            </h1>
            <p className="lead">
              We stand tall as one of the foremost material testing laboratories in India — known for consistency in
              quality, reliability, individualised service and quick turnaround time.
            </p>
            <div className="hero-cta">
              <a href="https://elcalabs.com/contact-us/" className="btn btn-primary">
                Get a quote
              </a>
              <Link href="/open-vc" className="btn btn-outline">
                Join Daily Open VC
              </Link>
            </div>
          </div>
          <div className="hero-card">
            <div className="stat">
              <strong>50</strong>
              <span>years of experience</span>
            </div>
            <div className="stat">
              <strong>3</strong>
              <span>NABL accredited labs</span>
            </div>
            <div className="stat">
              <strong>700+</strong>
              <span>satisfied clients</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow center">Innovative Solutions</p>
          <h2 className="section-title">Testing solutions that drive your success</h2>
          <div className="service-grid">
            {services.map((s) => (
              <article className="service-card" key={s.title}>
                <span className="service-tag">{s.tag}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <a href="https://elcalabs.com/contact-us/">Get a quote →</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <p className="eyebrow center">Public Grievance &amp; Stakeholder Connect</p>
          <h2 className="section-title">Daily Open VC — one link per lab</h2>
          <p className="section-sub">
            Submit your basic details before 5:00 PM, then join the Webex VC of the lab where your sample or enquiry was
            submitted. Stakeholders are let in one at a time, first come first served.
          </p>
          <div className="branch-grid">
            {branches.map((b) => (
              <div className="branch-card" key={b.id}>
                <h3>{b.name}</h3>
                <p className="muted">{b.covers.join(", ")}</p>
                <p className="branch-time">⏰ Every working day · {b.vcTime}</p>
                <Link href={`/open-vc/register?branch=${b.id}`} className="btn btn-primary btn-sm">
                  Fill basic details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow center">NABL Accreditations</p>
          <h2 className="section-title">Recognized excellence: our accreditations speak for themselves</h2>
          <div className="branch-grid">
            {["Navi Mumbai", "Pune", "Kolhapur"].map((c) => (
              <div className="accr-card" key={c}>
                <h3>{c}</h3>
                <a href="https://elcalabs.com/#certificates" className="btn btn-outline btn-sm">
                  Download now
                </a>
              </div>
            ))}
          </div>
          <p className="fine">
            *All the tests may not be in our accredited scope. For specific tests under our accredited scope, kindly refer
            our scope of accreditation available on this website and / or NABL website.
          </p>
        </div>
      </section>
    </>
  );
}
