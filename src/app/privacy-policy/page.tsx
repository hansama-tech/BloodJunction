import Link from "next/link";
import React from "react";

const Privacy = () => {
  return (
    <main className="min-h-[93vh] ptf_page px-52 pt-10">
      <div className="text-center ">
        <h1 className="text-xl font-bold">
          <span className="text-red-600">Privacy Policy</span>{" "}
        </h1>
      </div>
      <div className="grid gap-5 mt-10 text-justify text-xl">
        <p>
          This Privacy Policy governs the collection, use, maintenance, and
          disclosure of personal information obtained from Users accessing our
          website, BloodJunction. We collect personal identification information
          from Users when voluntarily submitted while using our Site. This
          includes names, email addresses, mailing addresses, phone numbers, and
          blood types. While Users may visit our Site anonymously, providing
          certain personal information may be necessary to access specific
          features or services.
        </p>
        <p>
          We also gather non-personal identification information, such as
          browser types, device information, and technical details related to
          Users&apos; interactions with our Site. Cookies may be used to enhance User
          experience and gather information about preferences. Users can adjust
          browser settings to refuse cookies, though this may limit access to
          certain features. Collected information is utilized for various
          purposes, including improving user experience, administering the Site,
          sending periodic emails, and providing personalized content and
          advertisements.
        </p>
        <p>
          Protecting Users&apos; personal information is a priority, and we implement
          appropriate data security measures to safeguard against unauthorized
          access, alteration, disclosure, or destruction. We do not sell, trade,
          or rent Users&apos; personal identification information to others. However,
          generic aggregated demographic information may be shared with trusted
          affiliates, business partners, and advertisers for the outlined
          purposes. Users&apos; personal information may also be disclosed in
          compliance with legal obligations, to enforce Site policies, or to
          protect our rights, property, or safety.
        </p>
        <p>
          By using our Site, Users signify their acceptance of this policy. If
          Users do not agree, they should refrain from using our Site. Continued
          use of the Site following the posting of changes to this policy will
          be deemed acceptance of those changes.
        </p>
      </div>
    </main>
  );
};

export default Privacy;
