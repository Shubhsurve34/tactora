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
