import Link from "next/link";

const LOGO = "/elca-logo.png";

export default function Header() {
  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>
            ✉ <a href="mailto:info@elcalabs.com">info@elcalabs.com</a>
          </span>
          <span className="topbar-links">
            Client login:
            <a href="https://elca.limsreport.in/client/" target="_blank" rel="noreferrer">Navi Mumbai</a>
            <a href="https://elcapune.limsreport.in/client/" target="_blank" rel="noreferrer">Pune/Kolhapur</a>
          </span>
        </div>
      </div>
      <div className="container nav-inner">
        <Link href="/" className="logo" aria-label="ELCA Labs home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="Elca Labs" height={52} />
        </Link>
        <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Toggle menu" />
        <label htmlFor="nav-toggle" className="nav-burger" aria-hidden>
          <span />
          <span />
          <span />
        </label>
        <nav className="main-nav">
          <Link href="/">Home</Link>
          <a href="https://elcalabs.com/about-us/">About Us</a>
          <a href="https://elcalabs.com/services/">Services</a>
          <a href="https://elcalabs.com/approvals/">Approvals</a>
          <a href="https://elcalabs.com/news-events/">News &amp; Events</a>
          <Link href="/open-vc" className="nav-vc">
            Open VC <span className="live-dot" />
          </Link>
          <a href="https://elcalabs.com/contact-us/">Contact Us</a>
        </nav>
        <a className="btn btn-primary nav-cta" href="https://wa.me/917738388767" target="_blank" rel="noreferrer">
          +91 77383 88767
        </a>
      </div>
    </header>
  );
}
