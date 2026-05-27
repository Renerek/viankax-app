import { Badge, Panel, Shell } from "@/components/ui";

const talkingPoints = [
  ["Applicant intake", "Show the hosted application link, mobile-friendly security fields, license details, references, and resume placeholder."],
  ["Reference automation", "Open an applicant and show pending/completed references, secure no-login links, reminders, and message logs."],
  ["License tracking", "Filter for license attention and point out missing, expired, and expiring-within-30-days flags."],
  ["Onboarding readiness", "Show the checklist and readiness percentage before moving someone to hired."],
  ["Workflow automation", "Open settings and show TEST MODE email/SMS providers, reminders, and recruiter notifications."],
  ["AI summaries", "Show the deterministic local summary: fit, missing docs, risks, next step, and suggested recruiter message."]
];

export default function DemoScriptPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Badge tone="warn">Internal demo script</Badge>
        <h1 className="mt-3 text-4xl font-bold">ViankaX sales demo flow</h1>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-[#4a5b54]">
          A presentation-friendly guide for showing security companies how ViankaX reduces applicant drop-off, reference chasing, and license/onboarding risk.
        </p>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <Panel className="p-5">
            <h2 className="text-xl font-bold">Hiring problem</h2>
            <p className="mt-3 text-sm leading-6 text-[#4a5b54]">Security teams hire fast, but applicant details, guard cards, references, and onboarding paperwork often live in disconnected inboxes, spreadsheets, and text threads.</p>
          </Panel>
          <Panel className="p-5">
            <h2 className="text-xl font-bold">Before vs After</h2>
            <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
              <p className="rounded-md bg-[#fff2c7] p-3">Before: manual follow-up, missing license visibility, unclear applicant stage.</p>
              <p className="rounded-md bg-[#dff7ea] p-3">After: centralized pipeline, automated reference links, readiness checklist, and clear next action.</p>
            </div>
          </Panel>
        </section>

        <Panel className="mt-6 p-5">
          <h2 className="text-xl font-bold">Suggested live demo order</h2>
          <ol className="mt-4 grid gap-3 text-sm leading-6 text-[#4a5b54]">
            <li><strong>1.</strong> Start on the dashboard and call out license alerts, pending references, and recruiter queue.</li>
            <li><strong>2.</strong> Open the applicant pipeline and filter for license attention or pending references.</li>
            <li><strong>3.</strong> Open an applicant detail page and show references, messages, interview scheduling, onboarding, and AI summary.</li>
            <li><strong>4.</strong> Open workflow settings to explain test-mode email/SMS, reminders, and exports.</li>
          </ol>
        </Panel>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <Panel className="p-5">
            <h2 className="text-xl font-bold">Pain points solved</h2>
            <ul className="mt-3 grid gap-2 text-sm text-[#4a5b54]">
              <li>High-volume applicant follow-up</li>
              <li>Reference chasing and reminder timing</li>
              <li>Guard-card expiration and missing-license risk</li>
              <li>Onboarding paperwork visibility</li>
              <li>Recruiter handoffs and activity history</li>
            </ul>
          </Panel>
          <Panel className="p-5">
            <h2 className="text-xl font-bold">Pilot success metrics</h2>
            <ul className="mt-3 grid gap-2 text-sm text-[#4a5b54]">
              <li>Reference completion rate</li>
              <li>Time from application to interview</li>
              <li>Applicants with valid licenses before interview</li>
              <li>Onboarding readiness before hire</li>
              <li>Recruiter follow-up messages logged</li>
            </ul>
          </Panel>
        </section>

        <Panel className="mt-6 p-5">
          <h2 className="text-xl font-bold">Talking points</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {talkingPoints.map(([title, body]) => (
              <div className="rounded-md border border-[#e2e7e2] p-4" key={title}>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-[#4a5b54]">{body}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="mt-6 p-5">
          <h2 className="text-xl font-bold">ROI/value proposition</h2>
          <p className="mt-3 text-sm leading-6 text-[#4a5b54]">
            ViankaX gives small and mid-size security companies a faster way to convert applicants into ready-to-schedule officers while reducing recruiter admin work and avoiding preventable compliance gaps.
          </p>
        </Panel>
      </main>
    </Shell>
  );
}
