import type { Metadata } from "next";
import { Geist, Geist_Mono, Bangers, Lilita_One, Fredoka } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bangers = Bangers({
  variable: "--font-bangers",
  weight: "400",
  subsets: ["latin"],
});

const lilitaOne = Lilita_One({
  variable: "--font-lilita",
  weight: "400",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

import ClientCleanup from "./components/ClientCleanup";
import { siteUrl } from "./lib/site-url";

const title = "GENESIS 6 (2027) | Game Jam & Hackathon at AIT Pune";
const description =
  "Join the GDXR / AR-VR Club on 5–6 March 2027 for GENESIS 6, a 24-hour student game jam and hackathon at the Army Institute of Technology, Pune.";
const images = [{ url: "/assets/landing-master.webp", alt: "GENESIS 6 event artwork" }];

export const metadata: Metadata = {
  metadataBase: siteUrl,
  alternates: { canonical: siteUrl.toString() },
  title,
  description,
  keywords: ["GENESIS 6", "GENESIS 2027", "AIT Pune", "student game jam", "24-hour hackathon", "GDXR Club", "AR-VR Club"],
  openGraph: {
    type: "website",
    url: siteUrl.toString(),
    siteName: "GENESIS 6",
    locale: "en_IN",
    title,
    description,
    images: [{ ...images[0], width: 1440, height: 1024, type: "image/webp" }],
  },
  twitter: { card: "summary_large_image", title, description, images },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": new URL("/#website", siteUrl).toString(),
  name: "GENESIS 6",
  alternateName: ["Genesis Six", "GENESIS 2027"],
  url: siteUrl.toString(),
  description,
  inLanguage: "en",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bangers.variable} ${lilitaOne.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#030015] text-white selection:bg-amber-500 selection:text-black">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(siteJsonLd).replace(/</g, "\\u003c"),
            }}
          />
        <ClientCleanup />
        {children}
      </body>
    </html>
  );
}

