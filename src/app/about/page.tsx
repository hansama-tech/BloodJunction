import TeamPage from "@/components/custom/Team";
import React from "react";
import { Activity, Heart, Users, Globe2 } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-10 md:pb-20">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>



      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-16 z-10">
        <div className="text-center mb-8 md:mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-6">
            Empowering Lifesavers: About <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">BloodJunction</span>
          </h1>
          <div className="w-24 h-1.5 bg-gradient-to-r from-red-600 to-rose-400 mx-auto rounded-full mb-8"></div>
        </div>

        <div className="space-y-8 md:space-y-12 text-gray-600 text-lg leading-relaxed">
          <div className="bg-white/70 backdrop-blur-md rounded-3xl p-6 md:p-12 shadow-xl border border-white/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-red-50 opacity-20 group-hover:scale-110 transition-transform duration-700">
              <Globe2 size={160} />
            </div>

            <p className="relative z-10 mb-6 font-medium text-gray-900">
              Welcome to BloodJunction, where we&apos;re dedicated to facilitating blood
              donation and lifesaving connections across India.
            </p>
            <p className="relative z-10">
              Our platform is the brainchild of a passionate team committed to making
              blood donation accessible, transparent, and seamless for both donors
              and recipients. By harnessing the power of community and compassion,
              we strive to address blood shortages and medical emergencies head-on.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-primary mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Timely Assistance</h3>
              <p className="text-base">
                Users can submit blood requests specifying urgency and type.
                These are visible to registered donors, ensuring timely help when every second counts.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Advanced Search</h3>
              <p className="text-base">
                Locate donors based on precise location - from state to city.
                Our platform facilitates quick matches with nearby recipients instantly.
              </p>
            </div>
          </div>

          <div className="prose prose-red max-w-none prose-lg text-gray-600">
            <p>
              For those interested in donating blood, our platform offers a simple
              registration process. Donors receive notifications about donation
              drives, events, and urgent requests in their area. We collaborate with
              reputable blood banks and healthcare institutions to provide accurate information.
            </p>
            <p>
              Beyond facilitation, BloodJunction serves as an informational hub.
              Stay updated with the latest in healthcare initiatives through our
              blogs and news sections.
            </p>
            <p className="font-bold text-gray-900 text-center py-8 text-2xl">
              Join us in our mission to save lives, one donation at a time.
            </p>
          </div>
        </div>

        <div className="mt-10 md:mt-20">
          {/* <TeamPage /> */}
        </div>
      </main>
    </div>
  );
};

export default AboutPage;
