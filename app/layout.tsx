import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/standard.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/hanken-grotesk/700.css";
import { Analytics } from "@vercel/analytics/next";
import { ServiceWorker } from "@/components/AppShell";
import { SITE_URL } from "@/lib/site";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Tactora | Football tactics board",
  description:
    "Build football, cricket, basketball, rugby, hockey, netball, kabaddi, volleyball and handball moves step by step and play them back. Live space control, offside lines, team shape in metres, cover shadows and passing lanes. A ShubhTechIN project.",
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
  themeColor: "#E4E8F3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  );
}
