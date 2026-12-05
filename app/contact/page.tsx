import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact and feedback | Tactora",
  description: "Report a bug, suggest a feature or get in touch with the person behind Tactora.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <LegalPage
      title="Contact and feedback"
      intro={`Tactora is built and run by ${SITE.owner} in ${SITE.country}. Feedback from coaches and players shapes what gets built next.`}
    >
      <h2 id="feedback">Send feedback</h2>
      <ul>
        <li>
          <strong>Ideas, questions or anything else:</strong> <ContactLine />.
        </li>
        <li>
          <strong>Found a bug?</strong>{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer">
            Report it on GitHub
          </a>
          . Say what you did, what you expected and which browser and device you used. A share link to the board helps a
          lot.
        </li>
      </ul>

      <h2>Privacy and legal</h2>
      <p>
        For a privacy request or a question about the terms, use the same contact. We aim to reply within a few days.
      </p>
    </LegalPage>
  );
}
