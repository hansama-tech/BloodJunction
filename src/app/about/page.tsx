import TranslatedText from "@/components/custom/TranslatedText";
import React from "react";
import { Activity, Users } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="bj-page">
      <main className="bj-container">
        <div className="bj-page-heading flex-col">
          <h1 className="bj-title"><TranslatedText text={"About BloodJunction"} /></h1>
        </div>

        <div className="grid gap-3 text-sm leading-relaxed text-slate-600">
          <div className="bj-card space-y-2">

            <p className="font-medium text-slate-950">
              <TranslatedText text={"Welcome to BloodJunction, where we're dedicated to facilitating blood donation and lifesaving connections across India."} />
            </p>
            <p>
              <TranslatedText text={"Our platform is the brainchild of a passionate team committed to making blood donation accessible, transparent, and seamless for both donors and recipients. By harnessing the power of community and compassion, we strive to address blood shortages and medical emergencies head-on."} />
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="bj-card space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-primary">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="bj-section-title"><TranslatedText text={"Timely Assistance"} /></h2>
              <p>
                <TranslatedText text={"Users can submit blood requests specifying urgency and type. These are visible to registered donors, ensuring timely help when every second counts."} />
              </p>
            </div>

            <div className="bj-card space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="bj-section-title"><TranslatedText text={"Advanced Search"} /></h2>
              <p>
                <TranslatedText text={"Locate donors based on precise location - from state to city. Our platform facilitates quick matches with nearby recipients instantly."} />
              </p>
            </div>
          </div>

          <div className="bj-card space-y-2">
            <p>
              <TranslatedText text={"For those interested in donating blood, our platform offers a simple registration process. Donors receive notifications about donation drives, events, and urgent requests in their area. We collaborate with reputable blood banks and healthcare institutions to provide accurate information."} />
            </p>
            <p>
              <TranslatedText text={"Beyond facilitation, BloodJunction serves as an informational hub. Stay updated with the latest in healthcare initiatives through our blogs and news sections."} />
            </p>
            <p className="font-medium text-slate-950">
              <TranslatedText text={"Join us in our mission to save lives, one donation at a time."} />
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AboutPage;
