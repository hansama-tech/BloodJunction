import TranslatedText from "@/components/custom/TranslatedText";
import Link from "next/link";
import React from "react";

const TermOfService = () => {
  return (
    <main className="bj-page">
      <article className="bj-container-narrow bj-card">
        <h1 className="bj-title"><TranslatedText text={"Terms of Service"} /></h1>
        <div className="mt-3 grid gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          <p>
            <TranslatedText text={"By accessing and using the BloodJunction website, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not access or use the website. Continued use of the website constitutes acceptance of any updates or changes to these terms."} />
          </p>
          <p>
            <TranslatedText text={"You agree to use the website only for lawful purposes and in a manner consistent with all applicable laws and regulations. You must not engage in any unlawful, harmful, or abusive behavior, including but not limited to, hacking, spamming, or distributing malware."} />
          </p>
          <p>
            <TranslatedText text={"Our Privacy Policy governs the collection, use, and protection of user data. By using the website, you consent to the terms outlined in the Privacy Policy. We are committed to protecting your privacy and will not sell or disclose your personal information to third parties without your consent."} />
          </p>
          <p>
            <TranslatedText text={"All content on the BloodJunction website, including text, graphics, logos, and images, is the property of BloodJunction and is protected by copyright laws. You may not reproduce, distribute, or modify any content from the website without prior written permission."} />
          </p>
          <p>
            <TranslatedText text={"The information provided on the BloodJunction website is for informational purposes only and should not be considered medical advice. We do not endorse or recommend any specific medical treatments or procedures. Always consult with a healthcare professional for medical advice or treatment."} />
          </p>
          <p>
            <TranslatedText text={"In no event shall BloodJunction or its affiliates be liable for any direct, indirect, incidental, special, or consequential damages arising out of or in any way connected with the use of the website or the information provided on the website. This includes but is not limited to, damages for loss of profits, goodwill, use, data, or other intangible losses."} />
          </p>
          <p>
            <TranslatedText text={"You agree to indemnify and hold BloodJunction and its affiliates harmless from any claims, losses, or damages arising from your use of the website or your violation of these Terms of Service..."} />
          </p>
          <p>
            <TranslatedText text={"BloodJunction reserves the right to update or modify these Terms of Service at any time without prior notice. Users will be notified of any changes, and continued use of the website constitutes acceptance of the revised terms."} />
          </p>
          <p>
            <TranslatedText text={"If you have any questions or concerns about these Terms of Service, please contact us at"} />{" "}
            <Link className="text-red-" href={"mailto:codevarsha2024@gmail.com"}>
              codevarsha2024@gmail.com
            </Link>{" "}
            .
          </p>
        </div>
      </article>
    </main>
  );
};

export default TermOfService;
