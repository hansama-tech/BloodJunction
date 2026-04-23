"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import montu from "../../assets/montu.svg";
import linkedInIcon from "../../assets/skill-icons--linkedin.svg";
import instagramIcon from "../../assets/skill-icons--instagram.svg";
import twitterIcon from "../../assets/line-md--twitter-x.svg";
import personIcon from "../../assets/material-symbols--person.svg";
import axios from "axios";

import { Linkedin, Instagram, Twitter, Globe, User } from "lucide-react";

const TeamPage = () => {
  return (
    <div className="w-full py-8 md:py-16">
      <div className="flex flex-col items-center mb-12">
        <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-3">The Backbone</h2>
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 text-center">
          MEET OUR TEAM
        </h1>
        <div className="w-16 h-1.5 bg-gray-200 mt-4 rounded-full"></div>
      </div>

      <div className="w-full flex justify-center">
        <div className="group relative bg-white rounded-[2rem] p-6 md:p-8 w-full max-w-[350px] shadow-xl shadow-gray-200/50 border border-gray-100 hover:shadow-2xl hover:shadow-red-500/10 transition-all duration-500 hover:-translate-y-2">
          {/* Decorative element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-[5rem] -z-0 opacity-50 group-hover:bg-red-100 transition-colors"></div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-red-200 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative w-40 h-40 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gradient-to-br from-red-600 to-rose-400 p-1">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                  <Image
                    src={montu}
                    className="w-full h-full object-cover"
                    alt="Montu Mali"
                  />
                </div>
              </div>
            </div>

            <h1 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">MONTU MALI</h1>
            <h3 className="text-primary font-bold text-sm uppercase tracking-wider mb-4">Founder & Developer</h3>

            <p className="text-gray-500 text-center text-sm leading-relaxed mb-8 px-2">
              Passionate about technology and social impact. Dedicated to creating
              seamless digital solutions that save lives and connect communities.
            </p>

            <div className="flex items-center justify-center gap-3 w-full">
              {/* <Link
                href="https://www.montu.bio"
                target="_blank"
                className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-gray-900 hover:text-white transition-all duration-300"
              >
                <Globe className="w-5 h-5" />
              </Link> */}
              <Link
                href="https://www.linkedin.com/in/montu-mali"
                target="_blank"
                className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-[#0077b5] hover:text-white transition-all duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </Link>
              <Link
                href="https://www.instagram.com/k__montu.07"
                target="_blank"
                className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] hover:text-white transition-all duration-300"
              >
                <Instagram className="w-5 h-5" />
              </Link>
              <Link
                href="https://x.com/montumali45"
                target="_blank"
                className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-black hover:text-white transition-all duration-300"
              >
                <Twitter className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamPage;
