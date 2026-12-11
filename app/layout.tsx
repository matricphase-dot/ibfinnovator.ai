import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import ThemeSync from "@/components/ThemeSync";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.innovators-global.com/#organization",
      name: "Innovator Bridge Foundry",
      alternateName: "IBF",
      url: "https://www.innovators-global.com",
      email: "hello@innovators-global.com",
      description:
        "Innovator Bridge Foundry (IBF) connects early-stage venture founders with ambitious student engineers, researchers, and designers.",
      founder: [
        {
          "@type": "Person",
          name: "Siddhesh Wagh",
          jobTitle: "Founder",
        },
        {
          "@type": "Person",
          name: "Aditya Mehra",
          jobTitle: "Co-Founder",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.innovators-global.com/#website",
      url: "https://www.innovators-global.com",
      name: "IBF – Innovator Bridge Foundry",
      publisher: { "@id": "https://www.innovators-global.com/#organization" },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.innovators-global.com"),
  manifest: "/manifest.json",
  title: {
    default: "IBF — Innovator Bridge Foundry | Build what matters, together",
    template: "%s · IBF",
  },
  description:
    "Innovator Bridge Foundry (IBF), founded by Siddhesh Wagh and co-founded by Aditya Mehra, connects early-stage founders with student builders and researchers.",
  keywords: [
    "Innovator Bridge Foundry",
    "IBF",
    "Siddhesh Wagh",
    "Aditya Mehra",
    "startup collaboration",
  ],
  authors: [{ name: "Siddhesh Wagh" }, { name: "Aditya Mehra" }],
  creator: "Siddhesh Wagh",
  publisher: "Innovator Bridge Foundry",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "IBF — Innovator Bridge Foundry",
    description:
      "Founded by Siddhesh Wagh and co-founded by Aditya Mehra. Connecting early-stage founders with ambitious builders and researchers.",
    url: "https://www.innovators-global.com",
    siteName: "IBF – Innovator Bridge Foundry",
    type: "website",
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
