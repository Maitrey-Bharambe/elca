import Link from "next/link";
import { branches } from "@/lib/branches";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h4>ELCA Laboratories</h4>
          <p>
            NABL accredited material testing laboratories delivering quality services since 1974 — mechanical,
            chemical, metallography, corrosion, electrical, environmental and building-material testing.
          </p>
          <Link href="/open-vc" className="btn btn-primary btn-sm">
            Daily Open VC @ 5 PM →
          </Link>
        </div>
        {branches.map((b) => (
          <div key={b.id}>
            <h4>{b.name} Lab</h4>
            <p>{b.address}</p>
            <p>
              <a href={`mailto:${b.email}`}>{b.email}</a>
              <br />
              {b.phones.join(" / ")}
            </p>
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} ELCA Laboratories. All rights reserved.
      </div>
    </footer>
  );
}
