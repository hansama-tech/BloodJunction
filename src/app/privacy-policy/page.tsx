import TranslatedText from "@/components/custom/TranslatedText";
import Link from "next/link";
import React from "react";

const Privacy = () => {
  return (
    <main className="bj-page">
      <article className="bj-container-narrow bj-card">
        <h1 className="bj-title"><TranslatedText text={"Privacy Policy"} /></h1>
        <div className="mt-3 grid gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
          <p>
            <TranslatedText text={"This Privacy Policy governs the collection, use, maintenance, and disclosure of personal information obtained from Users accessing our website, BloodJunction. We collect personal identification information from Users when voluntarily submitted while using our Site. This includes names, email addresses, mailing addresses, phone numbers, and blood types. While Users may visit our Site anonymously, providing certain personal information may be necessary to access specific features or services."} />
          </p>
          <p>
            <TranslatedText text={"Available donor listings show the name, blood group, general area and phone number supplied during registration. Open blood requests show the patient name, hospital, blood group, quantity, needed date and contact number. You can pause a donor listing or close an open request from your"} /> <Link href="/profile" className="font-semibold text-primary hover:underline"><TranslatedText text={"dashboard"} /></Link>.
          </p>
          <p>
            <TranslatedText text={"We also gather non-personal identification information, such as browser types, device information, and technical details related to Users' interactions with our Site. Cookies may be used to enhance User experience and gather information about preferences. Users can adjust browser settings to refuse cookies, though this may limit access to certain features. Collected information is utilized for various purposes, including improving user experience, administering the Site, sending periodic emails, and providing personalized content and advertisements."} />
          </p>
          <p>
            <TranslatedText text={"Protecting Users' personal information is a priority, and we implement appropriate data security measures to safeguard against unauthorized access, alteration, disclosure, or destruction. We do not sell, trade, or rent Users' personal identification information to others. However, generic aggregated demographic information may be shared with trusted affiliates, business partners, and advertisers for the outlined purposes. Users' personal information may also be disclosed in compliance with legal obligations, to enforce Site policies, or to protect our rights, property, or safety."} />
          </p>
          <p>
            <TranslatedText text={"By using our Site, Users signify their acceptance of this policy. If Users do not agree, they should refrain from using our Site. Continued use of the Site following the posting of changes to this policy will be deemed acceptance of those changes."} />
          </p>
        </div>
      </article>
    </main>
  );
};

export default Privacy;
