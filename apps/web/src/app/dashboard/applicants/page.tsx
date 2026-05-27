import Link from "next/link";
import type { ReactNode } from "react";
import { applicantStatuses } from "@viankax/shared";
import { AlertTriangle, CheckCircle2, FileWarning } from "lucide-react";
import { Badge, Panel } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listApplicants } from "@/lib/data";
import { formatDate, fullName } from "@/lib/format";

export default async function ApplicantsPage({ searchParams }: { searchParams: { q?: string; status?: string; risk?: string } }) {
  const user = await requireUser();
  const applicants = await listApplicants(user.organizationId, searchParams.q, searchParams.status, searchParams.risk);

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Applicants</h1>
          <p className="mt-1 text-[#607069]">Search the tenant pipeline and spot license, document, and reference gaps fast.</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold text-[#4a5b54]">
          <MiniStat label="License alerts" value={applicants.filter((item) => item.licenseState.tone !== "good").length} />
          <MiniStat label="Pending refs" value={applicants.filter((item) => item.references.some((reference) => !reference.completedAt)).length} />
          <MiniStat label="Ready docs" value={applicants.filter((item) => item.missingItems.length === 0).length} />
        </div>
      </div>
      <Panel className="overflow-hidden">
        <form className="grid gap-3 border-b border-[#e2e7e2] p-4 lg:grid-cols-[1fr_190px_210px_auto]">
          <input className="h-10 rounded-md border border-[#cdd5cf] px-3 text-sm" name="q" placeholder="Search name or email" defaultValue={searchParams.q} />
          <select className="h-10 rounded-md border border-[#cdd5cf] px-3 text-sm" name="status" defaultValue={searchParams.status}>
            <option value="">All statuses</option>
            {applicantStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <select className="h-10 rounded-md border border-[#cdd5cf] px-3 text-sm" name="risk" defaultValue={searchParams.risk}>
            <option value="">All readiness</option>
            <option value="license_attention">License attention</option>
            <option value="missing_license">Missing license</option>
            <option value="pending_references">Pending references</option>
            <option value="missing_documents">Missing documents</option>
          </select>
          <button className="h-10 rounded-md bg-[#0f766e] px-4 text-sm font-semibold text-white">Filter</button>
        </form>
        <div className="grid gap-3 p-4 md:hidden">
          {applicants.length === 0 && <EmptyApplicants />}
          {applicants.map((applicant) => {
            const completed = applicant.references.filter((reference) => reference.completedAt).length;
            return (
              <Link className="rounded-md border border-[#e2e7e2] p-4" href={`/dashboard/applicants/${applicant.id}`} key={applicant.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0f766e]">{fullName(applicant.firstName, applicant.lastName)}</p>
                    <p className="text-xs text-[#607069]">{applicant.job?.title}</p>
                  </div>
                  <Badge>{applicant.status}</Badge>
                </div>
                <div className="mt-4 grid gap-2 text-sm">
                  <MobileFact icon={<FileWarning size={15} />} label="License" value={applicant.licenseState.label} tone={applicant.licenseState.tone} />
                  <MobileFact icon={<CheckCircle2 size={15} />} label="References" value={`${completed}/${applicant.references.length} complete`} tone={completed === applicant.references.length ? "good" : "warn"} />
                  <MobileFact icon={<AlertTriangle size={15} />} label="Next" value={applicant.nextAction} />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#eef2ee] text-xs uppercase text-[#607069]">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Job</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">License</th>
                <th className="px-4 py-3">References</th>
                <th className="px-4 py-3">Next action</th>
                <th className="px-4 py-3">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e7e2]">
              {applicants.length === 0 && (
                <tr>
                  <td className="px-4 py-8 text-center text-[#607069]" colSpan={7}>
                    No applicants match these filters. Clear the search or try a different readiness filter.
                  </td>
                </tr>
              )}
              {applicants.map((applicant) => {
                const completed = applicant.references.filter((reference) => reference.completedAt).length;
                return (
                  <tr className="hover:bg-[#fafbf9]" key={applicant.id}>
                    <td className="px-4 py-4">
                      <Link className="font-semibold text-[#0f766e] hover:underline" href={`/dashboard/applicants/${applicant.id}`}>
                        {fullName(applicant.firstName, applicant.lastName)}
                      </Link>
                      <p className="text-xs text-[#607069]">{applicant.email}</p>
                    </td>
                    <td className="px-4 py-4">{applicant.job?.title}</td>
                    <td className="px-4 py-4"><Badge>{applicant.status}</Badge></td>
                    <td className="px-4 py-4"><Badge tone={applicant.licenseState.tone}>{applicant.licenseState.label}</Badge></td>
                    <td className="px-4 py-4">{completed}/{applicant.references.length} complete</td>
                    <td className="px-4 py-4 text-[#4a5b54]">{applicant.nextAction}</td>
                    <td className="px-4 py-4">{formatDate(applicant.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </main>
  );
}

function EmptyApplicants() {
  return (
    <div className="rounded-md border border-[#e2e7e2] bg-white p-5 text-sm text-[#607069]">
      No applicants match these filters. Clear the search or try a different readiness filter.
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-20 rounded-md border border-[#d9ded6] bg-white px-3 py-2">
      <p className="text-lg font-bold text-[#17201d]">{value}</p>
      <p>{label}</p>
    </div>
  );
}

function MobileFact({
  icon,
  label,
  value,
  tone = "neutral"
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone?: "neutral" | "good" | "warn" | "bad";
}) {
  const color = tone === "bad" ? "text-[#8a241a]" : tone === "warn" ? "text-[#755500]" : tone === "good" ? "text-[#17653c]" : "text-[#4a5b54]";
  return (
    <p className={`flex items-center gap-2 ${color}`}>
      {icon}<span className="font-semibold">{label}:</span> {value}
    </p>
  );
}
