import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "WONK"],
  variable: "--font-display",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Abderrahman Labib | Lead Engineer, Health-Tech",
  description:
    "Lead Engineer in Cairo: the data engine, backend, and dashboards behind wellness programs for 15+ companies and about 800 users, with 30,000+ wearable record updates a day.",
  openGraph: {
    title: "Abderrahman Labib | Lead Engineer, Health-Tech",
    description:
      "The data engine, backend, and dashboards behind wellness programs for 15+ companies and about 800 users, with 30,000+ wearable record updates a day.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abderrahman Labib | Lead Engineer, Health-Tech",
    description:
      "The data engine, backend, and dashboards behind wellness programs for 15+ companies and about 800 users, with 30,000+ wearable record updates a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0E1B1E",
  colorScheme: "dark",
};

const NAV = [
  { n: "01", label: "about", href: "/#about" },
  { n: "02", label: "work", href: "/#work" },
  { n: "03", label: "projects", href: "/#projects" },
  { n: "04", label: "skills", href: "/#skills" },
  { n: "05", label: "contact", href: "/#contact" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <header className="site-head">
          <div className="container head-row">
            <Link href="/" className="brand" aria-label="Abderrahman Labib, home">
              <span className="tick">~/</span>abderrahman-labib
            </Link>
            <nav className="head-nav" aria-label="Site sections">
              <ul>
                {NAV.map((item) => (
                  <li key={item.n}>
                    <Link href={item.href}>
                      <span className="n" aria-hidden="true">
                        {item.n}
                      </span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <a className="head-resume" href="/Abderrahman_Labib_Resume.pdf" download="Abderrahman_Labib_Resume.pdf">
              resume ↓
            </a>
          </div>
        </header>

        {children}

        <footer className="site-foot">
          <div className="container foot-row">
            <p>
              Abderrahman Labib<span className="sep">·</span>Cairo, Egypt
            </p>
            <p>
              <a className="link-u" href="https://github.com/labib2002" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <span className="sep">·</span>
              <a
                className="link-u"
                href="https://linkedin.com/in/abdulrahmanahmedlabib"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
