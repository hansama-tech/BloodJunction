"use client";
import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Globe } from "lucide-react";

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "gu", name: "ગુજરાતી", flag: "🇮🇳" },
    { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
  ];

  return (
    <Menubar className="border-none bg-transparent m-0 p-0 shadow-none">
      <MenubarMenu>
        <MenubarTrigger className="cursor-pointer hover:text-primary transition-colors data-[state=open]:text-primary data-[state=open]:bg-transparent flex items-center gap-1.5 font-bold text-[14px] uppercase tracking-wider">
          <Globe size={16} />
          {language}
        </MenubarTrigger>
        <MenubarContent className="min-w-[120px] rounded-xl glass-panel border-gray-100">
          {languages.map((lang) => (
            <MenubarItem
              key={lang.code}
              className={`cursor-pointer hover:bg-red-50 rounded-md flex items-center justify-between ${
                language === lang.code ? "bg-red-50 text-primary font-bold" : ""
              }`}
              onClick={() => setLanguage(lang.code as any)}
            >
              <span>{lang.name}</span>
              <span className="text-xs opacity-50">{lang.flag}</span>
            </MenubarItem>
          ))}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

export default LanguageSwitcher;
