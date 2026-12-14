/** Site-wide facts used by the legal pages, footer, sitemap and metadata. */

export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://tactora-gray.vercel.app";

export const SITE = {
  name: "Tactora",
  /** Who runs Tactora, as named on the legal pages. Use your legal name here before taking payments. */
  owner: "ShubhTechIN",
  country: "India",
  /** Public contact address. Leave empty to point people to the portfolio instead. */
  email: "",
  portfolio: "https://shubham-portfolio-mu-puce.vercel.app",
  issues: "https://github.com/Shubhsurve34/tactora/issues/new",
  /** Date the legal pages last changed, shown at the top of each. */
  updated: "5 December 2026",
};

export const LEGAL_LINKS: [string, string][] = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/refunds", "Refunds"],
  ["/contact", "Contact"],
];

/** The person behind Tactora, shown to search engines as the author (who made it and why to trust it). */
export const AUTHOR = {
  name: "Shubham Surve",
  url: SITE.portfolio,
  sameAs: ["https://github.com/Shubhsurve34"],
};

/** Google Search Console "HTML tag" code. Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site. */
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION || undefined;

/** Structured data for the whole app: a free web app made by a named person under ShubhTechIN. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE.name,
        url: SITE_URL,
        applicationCategory: "SportsApplication",
        operatingSystem: "Any (web browser, installable)",
        browserRequirements: "Requires JavaScript",
        description:
          "A free tactics board for football, futsal, cricket, basketball, hockey, handball, volleyball, kabaddi, rugby, netball and ultimate. Build moves step by step and play them back.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        inLanguage: "en",
        author: { "@id": `${SITE.portfolio}/#person` },
        publisher: { "@id": `${SITE.portfolio}/#org` },
      },
      {
        "@type": "Person",
        "@id": `${SITE.portfolio}/#person`,
        name: AUTHOR.name,
        url: AUTHOR.url,
        sameAs: AUTHOR.sameAs,
      },
      {
        "@type": "Organization",
        "@id": `${SITE.portfolio}/#org`,
        name: SITE.owner,
        url: SITE.portfolio,
        founder: { "@id": `${SITE.portfolio}/#person` },
      },
    ],
  };
}
