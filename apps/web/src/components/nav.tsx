import Link from "next/link";
import { BriefcaseBusiness, ClipboardList, LogOut, Presentation, Settings, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/lib/actions";
import type { Organization, User } from "@/lib/types";
import { Button } from "./ui";

export function RecruiterNav({ organization, user }: { organization: Organization; user: User }) {
  return (
    <header className="border-b border-[#d9ded6] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link className="flex items-center gap-3" href="/dashboard">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-[#0f766e] text-white">
            <ShieldCheck size={22} aria-hidden />
          </span>
          <span>
            <span className="block text-lg font-bold leading-tight">ViankaX</span>
            <span className="block text-xs text-[#607069]">{organization.name}</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#31413b]">
          <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-[#eef2ee]" href="/dashboard/applicants">
            <ClipboardList size={16} aria-hidden /> Applicants
          </Link>
          <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-[#eef2ee]" href="/dashboard/jobs">
            <BriefcaseBusiness size={16} aria-hidden /> Jobs
          </Link>
          <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-[#eef2ee]" href="/dashboard/settings">
            <Settings size={16} aria-hidden /> Company
          </Link>
          <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-[#eef2ee]" href="/demo">
            <Presentation size={16} aria-hidden /> Demo
          </Link>
          <form action={logoutAction} className="flex items-center gap-3">
            <span className="hidden text-xs text-[#607069] sm:inline">{user.name}</span>
            <Button variant="secondary">
              <LogOut size={15} aria-hidden />
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
