import type { Metadata } from "next";
import { Archivo, Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OpenVcPopup from "@/components/OpenVcPopup";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-heading" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Material Testing Laboratory India | NABL Accredited | ELCA Labs",
  description:
    "ELCA Laboratories — NABL accredited material testing labs at Navi Mumbai, Pune and Kolhapur. Daily Open VC at 5 PM for stakeholders.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${archivo.variable}`} data-scroll-behavior="smooth">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <OpenVcPopup />
      </body>
    </html>
  );
}
