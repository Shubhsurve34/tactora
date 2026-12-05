import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/standard.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/hanken-grotesk/700.css";
import Script from "next/script";
import { ServiceWorker } from "@/components/AppShell";
import "./globals.css";

const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://tactora-gray.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Tactora | Football tactics board",
  description:
    "Build football moves step by step and play them back. Live space control, offside lines, team shape in metres, cover shadows and passing lanes. A ShubhTechIN project.",
  applicationName: "Tactora",
  openGraph: {
    type: "website",
    siteName: "Tactora",
    title: "Tactora | Football tactics board",
    description: "Animated moves, live space control, offside lines and team shape in metres.",
    locale: "en_IN",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tactora | Football tactics board",
    description: "Animated moves, live space control, offside lines and team shape in metres.",
  },
  appleWebApp: {
    capable: true,
    title: "Tactora",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#E3E8E4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ServiceWorker />
        {/* Vercel Web Analytics: counts visits, no cookies. Only runs on Vercel deployments. */}
        <Script id="va-init" strategy="afterInteractive">
          {"window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };"}
        </Script>
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
