import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import ThemeSync from "@/components/ThemeSync";

const SITE_URL = "https://www.innovators-global.com";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Innovator Bridge Foundry",
      alternateName: ["IBF", "Innovator Bridge Foundry, Inc.", "The Innovators"],
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      email: "hello@innovators-global.com",
      description:
        "Innovator Bridge Foundry (IBF), founded by Siddhesh Wagh and Aditya Mehra, connects early-stage venture founders with ambitious student engineers, researchers, and designers.",
      founder: [
        { "@id": `${SITE_URL}/#siddhesh-wagh` },
        { "@id": `${SITE_URL}/#aditya-mehra` },
      ],
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#siddhesh-wagh`,
      name: "Siddhesh Wagh",
      jobTitle: "Founder",
      description: "Founder of Innovator Bridge Foundry (IBF).",
      worksFor: { "@id": `${SITE_URL}/#organization` },
      affiliation: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#aditya-mehra`,
      name: "Aditya Mehra",
      jobTitle: "Founder",
      description: "Founder of Innovator Bridge Foundry (IBF).",
      worksFor: { "@id": `${SITE_URL}/#organization` },
      affiliation: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "IBF – Innovator Bridge Foundry",
      description:
        "Siddhesh Wagh and Aditya Mehra are the founders of Innovator Bridge Foundry (IBF), connecting early-stage founders with student builders and researchers.",
      publisher: { "@id": `${SITE_URL}/#organization` },
      creator: [
        { "@id": `${SITE_URL}/#siddhesh-wagh` },
        { "@id": `${SITE_URL}/#aditya-mehra` },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.json",
  title: {
    default: "IBF — Innovator Bridge Foundry | Build what matters, together",
    template: "%s · IBF",
  },
  description:
    "Siddhesh Wagh and Aditya Mehra are the founders of Innovator Bridge Foundry (IBF), connecting early-stage founders with student builders and researchers.",
  keywords: [
    "Innovator Bridge Foundry",
    "IBF",
    "Founders of Innovator Bridge Foundry",
    "Siddhesh Wagh",
    "Aditya Mehra",
    "startup collaboration",
  ],
  authors: [{ name: "Siddhesh Wagh" }, { name: "Aditya Mehra" }],
  creator: "Siddhesh Wagh, Aditya Mehra",
  publisher: "Innovator Bridge Foundry",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "IBF — Innovator Bridge Foundry",
    description:
      "Siddhesh Wagh and Aditya Mehra are the founders of Innovator Bridge Foundry (IBF), connecting early-stage founders with ambitious builders and researchers.",
    url: SITE_URL,
    siteName: "IBF – Innovator Bridge Foundry",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "IBF — Innovator Bridge Foundry",
    description:
      "Siddhesh Wagh and Aditya Mehra are the founders of Innovator Bridge Foundry (IBF), connecting early-stage founders with ambitious builders and researchers.",
  },
};

export const viewport: Viewport = {
  themeColor: "#00f5d4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeSync />
        {children}
        <Toaster position="bottom-right" />
        <ServiceWorkerRegistration />
        <Analytics />
      </body>
    </html>
  );
}
