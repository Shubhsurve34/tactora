import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refunds and cancellation | Tactora",
  description: "Tactora is free. How cancellations and refunds will work if paid plans are added.",
  alternates: { canonical: "/refunds" },
};

export default function Refunds() {
  return (
    <LegalPage
      title="Refunds and cancellation"
      intro="Tactora is free to use. We don't take any payments, so there is nothing to cancel or refund today."
    >
      <h2>If paid plans are added</h2>
      <p>
        Before anyone is charged, this page will set out exactly how cancelling and refunds work, including how long
        refunds take to reach you. Those terms will also be shown at checkout.
      </p>
      <p>The free board, with everything it does today, will stay free.</p>

      <h2>Questions</h2>
      <p>
        Contact <ContactLine />.
      </p>
    </LegalPage>
  );
}
