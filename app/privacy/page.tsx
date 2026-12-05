import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy | Tactora",
  description: "What Tactora stores, what it doesn't, and how visits are counted.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy"
      intro="Short version: Tactora has no accounts, sets no cookies and keeps your boards on your own device. We count visits anonymously so we know the site is useful."
    >
      <h2>What stays on your device</h2>
      <ul>
        <li>
          <strong>Your board.</strong> Tactora saves the board you are working on in your browser&rsquo;s local storage, so it is
          still there next time. It is never uploaded. Clearing your browser&rsquo;s site data deletes it.
        </li>
        <li>
          <strong>The app itself.</strong> If you install Tactora or use it offline, your browser keeps a copy of the app&rsquo;s
          files. These contain no information about you.
        </li>
      </ul>

      <h2>Share links</h2>
      <p>
        When you copy a link, the whole board (players, names you typed, steps, captions, notes and drawings) is packed into
        the part of the address after the <code>#</code>. Browsers do not send that part to our server, so we never see it.
        Anyone you give the link to can open the board, so don&rsquo;t put anything private in names or notes you share.
      </p>

      <h2>Counting visits</h2>
      <p>
        We use{" "}
        <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
          Vercel Web Analytics
        </a>{" "}
        to count page views. It uses no cookies and does not identify you or follow you across sites. We see totals such as
        pages viewed, the site that sent you, country and device type.
      </p>

      <h2>Hosting</h2>
      <p>
        Tactora is hosted by{" "}
        <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
          Vercel
        </a>
        . Like any web host, Vercel handles your IP address and browser details to deliver the site and keep it secure, and
        may keep short-lived request logs for that purpose.
      </p>

      <h2>What we don&rsquo;t do</h2>
      <ul>
        <li>No accounts, no sign-in and no emails collected.</li>
        <li>No cookies, ads or advertising trackers.</li>
        <li>We don&rsquo;t sell or share personal data, because we don&rsquo;t collect any.</li>
      </ul>

      <h2>Children</h2>
      <p>Tactora doesn&rsquo;t collect personal data from anyone, including children.</p>

      <h2>Your rights</h2>
      <p>
        {SITE.name} is run from {SITE.country}, and we follow the Digital Personal Data Protection Act, 2023. Since we hold
        no personal data about you, there is usually nothing to access or delete. Your board lives only in your browser. If
        you have a question or a request, contact <ContactLine />.
      </p>

      <h2>Changes</h2>
      <p>
        If we add features that need personal data, such as accounts or paid plans, we will update this page before they go
        live and change the date at the top.
      </p>
    </LegalPage>
  );
}
