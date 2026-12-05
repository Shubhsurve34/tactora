import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use | Tactora",
  description: "The rules for using Tactora, the free multi-sport tactics board.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      intro={`These terms cover your use of ${SITE.name}, run by ${SITE.owner}. By using the site you agree to them. If you don't, please don't use Tactora.`}
    >
      <h2>The service</h2>
      <p>
        Tactora is a free, browser-based tactics board for football and other team sports. You can draw moves, play them back, export images and
        videos, and share boards by link. We may add, change or remove features at any time.
      </p>

      <h2>Your boards</h2>
      <ul>
        <li>The moves, names, captions and notes you create are yours. We claim no ownership of them.</li>
        <li>
          Images and videos you export from Tactora are yours to use, including commercially, such as in coaching sessions,
          social posts or videos.
        </li>
        <li>The ready-made moves in the library are free to open, change and share.</li>
      </ul>

      <h2>Fair use</h2>
      <p>When you use Tactora or share boards made with it, please don&rsquo;t:</p>
      <ul>
        <li>put unlawful, hateful, harassing or sexually explicit content in names, captions or notes;</li>
        <li>use someone else&rsquo;s trademarks, such as club crests or league logos, in a way that infringes their rights;</li>
        <li>try to break, overload or attack the site, or get around how it works;</li>
        <li>suggest that Tactora endorses you, or that a club, league or player endorses Tactora.</li>
      </ul>

      <h2>Not affiliated</h2>
      <p>
        Tactora is an independent tool. It is not affiliated with or endorsed by any club, league, federation or
        player. Team names you type are just labels.
      </p>

      <h2>Our name and code</h2>
      <p>
        The Tactora name, logo and site design belong to {SITE.owner}. The source code is published on GitHub. Please
        don&rsquo;t pass off a copy of the site as Tactora.
      </p>

      <h2>No warranty</h2>
      <p>
        Tactora is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We do our best to keep it working, but we
        can&rsquo;t promise it will always be available, error-free or that your board will never be lost. Boards live in
        your browser, so keep a share link or an export of anything important. Tactics analysis such as space control,
        offside lines and distances is a guide, not an official ruling.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        As far as the law allows, {SITE.owner} is not liable for any indirect or consequential loss, or for lost data,
        arising from your use of Tactora. Nothing in these terms limits liability that cannot be limited by law.
      </p>

      <h2>Paid plans</h2>
      <p>
        Tactora is free today. If we offer paid plans in future, their price, billing, cancellation and refund terms will be
        shown before you pay and will be added to these pages.
      </p>

      <h2>Changes and law</h2>
      <p>
        We may update these terms. The date at the top shows the latest version, and continuing to use Tactora means you
        accept it. These terms are governed by the laws of {SITE.country}, and the courts of {SITE.country} have
        jurisdiction.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <ContactLine />.
      </p>
    </LegalPage>
  );
}
