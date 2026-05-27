import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Bot, ClipboardList, FileCheck2, MailCheck, ShieldCheck, UsersRound } from "lucide-react";
import { Badge, LinkButton, Panel, Shell } from "@/components/ui";

const stages = ["Apply", "Screen", "References", "Interview", "Onboard", "Hire"];

export default function DemoPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="good">Local demo mode</Badge>
            <h1 className="mt-3 text-4xl font-bold">ViankaX security hiring walkthrough</h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-[#4a5b54]">
              Use this page as a talk track for showing how Metro Guard Security replaces spreadsheet follow-up with a focused hiring workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b5f59]" href="/dashboard">
              Start demo <ArrowRight size={16} aria-hidden />
            </Link>
            <LinkButton href="/demo/script">Presenter script</LinkButton>
            <LinkButton href="/apply/metro-guard/security-officer">Open applicant form</LinkButton>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <DemoCard icon={<UsersRound />} title="Problem" body="Recruiters lose time chasing applicants, licenses, references, and onboarding paperwork across text threads and inboxes." />
          <DemoCard icon={<ClipboardList />} title="Workflow" body="Applicants move through applied, screening, reference check, interview, onboarding, hired, or rejected stages." />
          <DemoCard icon={<ShieldCheck />} title="Security focus" body="The dashboard flags missing, expired, and soon-expiring guard cards plus nights/weekends and transportation readiness." />
        </section>

        <Panel className="mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Pilot demo flow</h2>
              <p className="mt-1 text-sm text-[#607069]">Follow this order for a quick 10-minute walkthrough.</p>
            </div>
            <Link className="text-sm font-semibold text-[#0f766e] hover:underline" href="/dashboard">Start with dashboard</Link>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-6">
            {stages.map((stage, index) => (
              <div className="rounded-md border border-[#e2e7e2] p-4" key={stage}>
                <p className="text-xs font-semibold text-[#607069]">Step {index + 1}</p>
                <p className="mt-2 font-semibold">{stage}</p>
              </div>
            ))}
          </div>
        </Panel>

        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <DemoCard icon={<FileCheck2 />} title="Application intake" body="Applicants use a hosted link. The form captures contact details, shift availability, license number/state/expiration, resume placeholder, transportation, and references." />
          <DemoCard icon={<MailCheck />} title="Reference automation" body="ViankaX creates tokenized no-login reference links, logs mocked email/SMS sends, and records reminders and completed reference events on the applicant timeline." />
          <DemoCard icon={<Bot />} title="AI-style summary" body="The local deterministic summary explains fit, missing documents, license issues, reliability concerns, reference status, next action, and a suggested recruiter message." />
          <Panel className="p-5">
            <h2 className="flex items-center gap-2 text-xl font-bold"><MailCheck className="text-[#0f766e]" /> Where logs appear</h2>
            <p className="mt-3 text-sm leading-6 text-[#4a5b54]">
              Open any applicant detail page to see outbound email/SMS logs, timeline events, reference status, and notes together.
            </p>
            <Link className="mt-4 inline-flex font-semibold text-[#0f766e] hover:underline" href="/dashboard/applicants">
              View applicant pipeline
            </Link>
          </Panel>
        </section>
      </main>
    </Shell>
  );
}

function DemoCard({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <Panel className="p-5">
      <div className="mb-4 text-[#0f766e]">{icon}</div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#4a5b54]">{body}</p>
    </Panel>
  );
}
