import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock, FileWarning, TimerReset } from "lucide-react";
import { Badge, LinkButton, Panel } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listApplicants, listJobs } from "@/lib/data";

export default async function DashboardPage() {
  const user = await requireUser();
  const [jobs, applicants] = await Promise.all([listJobs(user.organizationId), listApplicants(user.organizationId)]);
  const activeJobs = jobs.filter((job) => job.isActive).length;
  const missingLicense = applicants.filter((item) => !item.guardCardNumber).length;
  const pendingRefs = applicants.reduce((sum, item) => sum + item.references.filter((reference) => !reference.completedAt).length, 0);
  const licenseAlerts = applicants.filter((item) => item.licenseState.tone !== "good").length;
  const workQueue = applicants
    .filter((item) => item.missingItems.length > 0 || item.status === "APPLIED" || item.licenseState.tone !== "good")
    .slice(0, 5);

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Recruiter dashboard</h1>
          <p className="mt-1 text-[#607069]">Demo starting point: show applicant volume, license risk, pending references, and the recruiter queue.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/demo">Demo guide</LinkButton>
          <LinkButton href="/dashboard/jobs">Create job</LinkButton>
        </div>
      </div>
      <section className="grid gap-4 md:grid-cols-4">
        <Metric icon={<Clock />} label="Applicants in pipeline" value={applicants.length} helper="Seeded demo candidates" />
        <Metric icon={<CheckCircle2 />} label="Active job links" value={activeJobs} helper="Ready to share" />
        <Metric icon={<FileWarning />} label="Missing licenses" value={missingLicense} helper="Needs recruiter follow-up" />
        <Metric icon={<AlertTriangle />} label="Pending references" value={pendingRefs} helper="Automation opportunity" />
      </section>
      <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Panel className="overflow-hidden">
        <div className="border-b border-[#e2e7e2] px-5 py-4">
          <h2 className="font-semibold">Pipeline snapshot</h2>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {["APPLIED", "SCREENING", "REFERENCE_CHECK", "INTERVIEW", "ONBOARDING", "HIRED", "REJECTED"].map((status) => (
            <div className="rounded-md border border-[#e2e7e2] p-4" key={status}>
              <Badge>{status}</Badge>
              <p className="mt-4 text-3xl font-bold">{applicants.filter((item) => item.status === status).length}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#e2e7e2] px-5 py-4">
          <h2 className="font-semibold">Today&apos;s recruiter queue</h2>
          <Badge tone={licenseAlerts > 0 ? "warn" : "good"}>{licenseAlerts} license alerts</Badge>
        </div>
        <div className="divide-y divide-[#e2e7e2]">
          {workQueue.map((applicant) => (
            <Link className="grid gap-3 p-5 hover:bg-[#fafbf9] sm:grid-cols-[1fr_auto]" href={`/dashboard/applicants/${applicant.id}`} key={applicant.id}>
              <div>
                <p className="font-semibold text-[#0f766e]">{applicant.firstName} {applicant.lastName}</p>
                <p className="mt-1 text-sm text-[#607069]">{applicant.job?.title} · {applicant.nextAction}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Badge tone={applicant.licenseState.tone}>{applicant.licenseState.label}</Badge>
                <Badge>{applicant.status}</Badge>
              </div>
            </Link>
          ))}
          {workQueue.length === 0 && (
            <div className="p-5 text-sm text-[#607069]">
              <TimerReset className="mb-3 text-[#0f766e]" aria-hidden />
              No urgent applicant follow-up is currently due.
            </div>
          )}
        </div>
      </Panel>
      </section>
    </main>
  );
}

function Metric({ icon, label, value, helper }: { icon: ReactNode; label: string; value: number; helper: string }) {
  return (
    <Panel className="p-5">
      <div className="mb-4 text-[#0f766e]">{icon}</div>
      <p className="text-sm font-semibold text-[#607069]">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-[#607069]">{helper}</p>
    </Panel>
  );
}
