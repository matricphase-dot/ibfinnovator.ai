import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import ThemeSync from "@/components/ThemeSync";

export const metadata: Metadata = {
  metadataBase: new URL("https://innovators-global.com"),
  manifest: "/manifest.json",
  title: {
    default: "IBF — Build what matters, together",
    template: "%s · IBF",
  },
  description: "AI-powered collaboration for founders and emerging talent.",
  openGraph: {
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
        <ThemeSync />
        {children}
        <Toaster position="bottom-right" />
        <ServiceWorkerRegistration />
        <Analytics />
      </body>
    </html>
  );
}
