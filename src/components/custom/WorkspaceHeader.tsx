import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import TranslatedText from "./TranslatedText";

type WorkspaceHeaderProps = {
  title?: ReactNode;
  menu?: ReactNode;
  context?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
};

export default function WorkspaceHeader({ title, menu, context, actions, sticky }: WorkspaceHeaderProps) {
  return (
    <header className={`border-b border-slate-200 bg-white ${sticky ? "sticky top-0 z-30" : ""}`}>
      <div className="mx-auto grid min-h-14 w-full max-w-[1536px] grid-cols-[minmax(0,1fr)_auto] grid-rows-[minmax(3.5rem,auto)] items-center gap-x-2 px-3 sm:px-4 md:flex md:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {menu}
          <Link href="/" className="inline-flex min-w-0 items-center gap-1 rounded-md text-base font-extrabold tracking-tight text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label="BloodJunction">
            <Logo size={28} className="shrink-0" />
            <span className={menu ? "hidden sm:inline" : "inline"}>Blood<span className="text-primary">Junction</span></span>
          </Link>
          {title && <span className="min-w-0 truncate border-l border-slate-200 pl-2 text-sm font-semibold text-slate-700 sm:pl-3">{title}</span>}
        </div>
        <div className="col-start-2 row-start-1 flex shrink-0 items-center gap-1 justify-self-end md:order-last md:ml-auto">
          <LanguageSwitcher />
          {actions}
          <Link href="/" className="relative inline-flex h-9 shrink-0 items-center gap-1 rounded-md px-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-primary">
            <span className="sr-only lg:not-sr-only"><TranslatedText text="View public site" /></span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {context && <div className="col-span-2 row-start-2 min-w-0 pb-2 md:w-64 md:flex-1 md:pb-0 lg:flex-none">{context}</div>}
      </div>
    </header>
  );
}
