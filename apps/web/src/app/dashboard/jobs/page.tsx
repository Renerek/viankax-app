import Link from "next/link";
import { createJobAction, updateJobWorkflowSettingsAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getOrganization, listJobs } from "@/lib/data";
import { Checkbox, Field, Panel, Select, TextArea, Button, Badge } from "@/components/ui";
import { defaultWorkflowSettings } from "@/lib/workflow";

export default async function JobsPage() {
  const user = await requireUser();
  const [organization, jobs] = await Promise.all([getOrganization(user.organizationId), listJobs(user.organizationId)]);

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[0.9fr_1.1fr]">
      <Panel className="p-5">
        <h1 className="text-2xl font-bold">Create job</h1>
        <form action={createJobAction} className="mt-5 grid gap-4">
          <Field label="Title" name="title" required placeholder="Security Officer" />
          <Field label="Slug" name="slug" placeholder="security-officer" />
          <Field label="Location" name="location" required placeholder="Orlando, FL" />
          <Select label="Employment type" name="employmentType" defaultValue="Full-time">
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Seasonal</option>
          </Select>
          <Field label="Required license/certification" name="requiredLicense" placeholder="Class D Security Officer License" />
          <TextArea label="Description" name="description" required />
          <Checkbox label="Active and accepting applications" name="isActive" defaultChecked />
          <Button>Create job</Button>
        </form>
      </Panel>
      <Panel className="overflow-hidden">
        <div className="border-b border-[#e2e7e2] px-5 py-4">
          <h2 className="font-semibold">Current jobs</h2>
        </div>
        <div className="divide-y divide-[#e2e7e2]">
          {jobs.map((job) => (
            <article className="p-5" key={job.id}>
              {(() => {
                const workflow = { ...defaultWorkflowSettings, ...organization.workflowSettings, ...job.workflowSettings };
                return (
                  <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{job.title}</h3>
                  <p className="mt-1 text-sm text-[#607069]">{job.location} · {job.employmentType}</p>
                </div>
                <Badge tone={job.isActive ? "good" : "neutral"}>{job.isActive ? "Active" : "Inactive"}</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#4a5b54]">{job.description}</p>
              <Link className="mt-4 inline-flex text-sm font-semibold text-[#0f766e] hover:underline" href={`/apply/${organization.slug}/${job.slug}`}>
                /apply/{organization.slug}/{job.slug}
              </Link>
              <form action={updateJobWorkflowSettingsAction.bind(null, job.id)} className="mt-4 grid gap-3 rounded-md bg-[#f6f7f4] p-4 text-sm">
                <p className="font-semibold">Job automation settings</p>
                <div className="grid gap-2 md:grid-cols-2">
                  <Checkbox label="Applicant confirmation" name="autoSendApplicationConfirmation" defaultChecked={workflow.autoSendApplicationConfirmation} />
                  <Checkbox label="Recruiter notification" name="notifyRecruiterOnSubmission" defaultChecked={workflow.notifyRecruiterOnSubmission} />
                  <Checkbox label="Immediate reference request" name="autoSendReferenceRequests" defaultChecked={workflow.autoSendReferenceRequests} />
                  <Checkbox label="24h reference reminder" name="sendReferenceReminder24h" defaultChecked={workflow.sendReferenceReminder24h} />
                  <Checkbox label="72h final reminder" name="sendFinalReferenceReminder72h" defaultChecked={workflow.sendFinalReferenceReminder72h} />
                  <Checkbox label="Notify when refs complete" name="notifyRecruiterWhenReferencesComplete" defaultChecked={workflow.notifyRecruiterWhenReferencesComplete} />
                </div>
                <Button variant="secondary">Save job automation</Button>
              </form>
                  </>
                );
              })()}
            </article>
          ))}
        </div>
      </Panel>
    </main>
  );
}
