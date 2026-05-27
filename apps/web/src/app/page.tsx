import Link from "next/link";
import { ArrowRight, ClipboardCheck, MessageSquareText, ShieldCheck } from "lucide-react";
import { Shell, LinkButton } from "@/components/ui";

export default function Home() {
  return (
    <Shell>
      <main className="mx-auto grid min-h-screen max-w-7xl content-center gap-12 px-5 py-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <section className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#cdd5cf] bg-white px-3 py-1 text-sm font-semibold text-[#36524b]">
            <ShieldCheck size={16} aria-hidden /> Security hiring MVP
          </div>
          <h1 className="text-4xl font-bold tracking-normal text-[#17201d] sm:text-6xl">ViankaX</h1>
          <p className="mt-5 text-xl leading-8 text-[#4a5b54]">
            ViankaX helps security companies keep applicants moving: hosted intake links, guard-card checks, reference automation, recruiter follow-up, and local AI-style summaries in one pilot-ready dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/login">Recruiter login</LinkButton>
            <LinkButton href="/demo">Start demo walkthrough</LinkButton>
            <Link className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b5f59]" href="/apply/metro-guard/security-officer">
              Open application <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </section>

        <section className="rounded-lg border border-[#d9ded6] bg-white p-5 shadow-sm">
          <div className="grid gap-4">
            {[
              ["Applicant intake", "Mobile-friendly forms capture licenses, shift availability, references, and transportation.", ClipboardCheck],
              ["Recruiter operations", "Track status, notes, missing documents, reference progress, and activity in one place.", ShieldCheck],
              ["Automation-ready", "Mock email/SMS and AI services are isolated so real providers can plug in cleanly.", MessageSquareText]
            ].map(([title, body, Icon]) => (
              <div className="flex gap-4 rounded-md border border-[#e2e7e2] p-4" key={String(title)}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#e3f3ee] text-[#0f766e]">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <h2 className="font-semibold">{title as string}</h2>
                  <p className="mt-1 text-sm leading-6 text-[#607069]">{body as string}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  );
}
