import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { applicantStatuses } from "@viankax/shared";
import { CalendarClock, CheckCircle2, FileWarning, Mail, Send } from "lucide-react";
import { addNoteAction, proposeInterviewAction, remindReferenceAction, requestReferencesAction, updateOnboardingItemAction, updateStatusAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getApplicantBundle } from "@/lib/data";
import { summarizeApplicant } from "@/lib/ai";
import { Badge, Button, Panel, Select, TextArea } from "@/components/ui";
import { formatDate, fullName } from "@/lib/format";
import { getLicenseState, missingApplicantItems, nextRecruiterAction } from "@/lib/workflow";

const onboardingLabels = {
  resumeReceived: "Resume received",
  guardCardVerified: "Guard card/license verified",
  idReceived: "ID received",
  referencesComplete: "References complete",
  interviewComplete: "Interview complete",
  backgroundCheckComplete: "Background check complete",
  uniformSizeCollected: "Uniform size collected",
  availabilityConfirmed: "Availability confirmed",
  emergencyContactCollected: "Emergency contact collected"
} as const;

export default async function ApplicantDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const bundle = await getApplicantBundle(user.organizationId, params.id);
  if (!bundle) notFound();
  const summary = await summarizeApplicant(bundle);
  const applicantName = fullName(bundle.applicant.firstName, bundle.applicant.lastName);
  const completedReferences = bundle.references.filter((reference) => reference.completedAt).length;
  const settings = bundle.organization.workflowSettings;
  const licenseState = getLicenseState(bundle.applicant, settings?.licenseExpirationWarningDays);
  const missingItems = missingApplicantItems(bundle.applicant, bundle.references);
  const nextAction = nextRecruiterAction(bundle.applicant, bundle.references, settings?.licenseExpirationWarningDays ?? 45);
  const onboardingEntries = Object.entries(bundle.onboarding).filter(([key]) => key !== "applicantId") as Array<[keyof typeof onboardingLabels, boolean]>;
  const onboardingPercent = Math.round((onboardingEntries.filter(([, value]) => value).length / onboardingEntries.length) * 100);

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="grid gap-6">
        <Panel className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">{applicantName}</h1>
              <p className="mt-1 text-[#607069]">{bundle.job.title} · {bundle.job.location}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone={licenseState.tone}>{licenseState.label}</Badge>
              <Badge>{bundle.applicant.status}</Badge>
            </div>
          </div>
          <div className="mt-5 rounded-md border border-[#d9ded6] bg-[#f6f7f4] p-4">
            <p className="text-xs font-semibold uppercase text-[#607069]">Recommended next action</p>
            <p className="mt-1 font-semibold">{nextAction}</p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Fact label="Email" value={bundle.applicant.email} />
            <Fact label="Phone" value={bundle.applicant.phone} />
            <Fact label="Applied" value={formatDate(bundle.applicant.createdAt)} />
            <Fact label="License" value={bundle.applicant.guardCardNumber || "Missing"} warn={!bundle.applicant.guardCardNumber} />
            <Fact label="Issuing state" value={bundle.applicant.guardCardIssuingState || "Missing"} warn={!bundle.applicant.guardCardNumber} />
            <Fact label="License expiration" value={formatDate(bundle.applicant.licenseExpirationDate)} warn={licenseState.tone !== "good"} />
            <Fact label="References" value={`${completedReferences}/${bundle.references.length} complete`} warn={completedReferences < bundle.references.length} />
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Interview scheduling</h2>
              <p className="mt-1 text-sm text-[#607069]">Propose a no-calendar interview and let the applicant confirm from a secure link.</p>
            </div>
            <Badge tone={bundle.interviews.some((interview) => interview.status === "CONFIRMED") ? "good" : "warn"}>
              {bundle.interviews.filter((interview) => interview.status === "PROPOSED").length} pending
            </Badge>
          </div>
          <form action={proposeInterviewAction.bind(null, bundle.applicant.id)} className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35]">Date/time<input className="h-11 rounded-md border border-[#cdd5cf] px-3" name="proposedAt" type="datetime-local" required /></label>
            <Select label="Type" name="type" defaultValue="phone"><option value="phone">Phone</option><option value="virtual">Virtual</option><option value="in-person">In-person</option></Select>
            <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35] md:col-span-2">Location/link<input className="h-11 rounded-md border border-[#cdd5cf] px-3" name="location" placeholder="Phone call, Zoom link, or site address" /></label>
            <div className="md:col-span-2"><TextArea label="Interview notes" name="notes" rows={3} /></div>
            <div className="md:col-span-2"><Button>Send interview invite</Button></div>
          </form>
          <div className="mt-4 grid gap-3">
            {bundle.interviews.map((interview) => (
              <div className="rounded-md border border-[#e2e7e2] p-3 text-sm" key={interview.id}>
                <p className="flex items-center gap-2 font-semibold"><CalendarClock size={15} aria-hidden /> {formatDate(interview.proposedAt)} · {interview.type}</p>
                <p className="mt-1 text-xs text-[#607069]">{interview.status} · <a className="text-[#0f766e] underline" href={`/interview/${interview.token}`}>confirmation link</a></p>
              </div>
            ))}
            {bundle.interviews.length === 0 && <p className="text-sm text-[#607069]">No interviews proposed yet.</p>}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Security hiring profile</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Fact label="Prior security experience" value={bundle.applicant.priorSecurityExperience ? "Yes" : "No"} />
            <Fact label="Armed/unarmed preference" value={bundle.applicant.armedPreference || "Not provided"} />
            <Fact label="Shift availability" value={bundle.applicant.shiftAvailability || "Not provided"} />
            <Fact label="Nights/weekends" value={bundle.applicant.nightsWeekends ? "Willing" : "Not confirmed"} warn={!bundle.applicant.nightsWeekends} />
            <Fact label="Transportation" value={bundle.applicant.reliableTransportation ? "Confirmed" : "Not confirmed"} warn={!bundle.applicant.reliableTransportation} />
            <Fact label="Resume" value={bundle.applicant.resumeFileName || "Missing"} warn={!bundle.applicant.resumeFileName} />
            <Fact label="Documents verified" value={bundle.applicant.documentsVerified ? "Verified" : "Pending review"} warn={!bundle.applicant.documentsVerified} />
            <Fact label="Onboarding" value={bundle.applicant.onboardingComplete ? "Complete" : "Incomplete"} warn={!bundle.applicant.onboardingComplete} />
            <Fact label="Last contacted" value={formatDate(bundle.applicant.lastContactedAt)} />
          </div>
          <p className="mt-4 rounded-md bg-[#f6f7f4] p-4 text-sm leading-6 text-[#4a5b54]">{bundle.applicant.experience}</p>
        </Panel>

        <Panel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">References</h2>
            <form action={requestReferencesAction.bind(null, bundle.applicant.id)}>
              <button className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#0b5f59]">
                <Send size={16} aria-hidden /> Send mock requests
              </button>
            </form>
          </div>
          <div className="mt-4 grid gap-3">
            {bundle.references.map((reference) => (
              <div className="rounded-md border border-[#e2e7e2] p-4" key={reference.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{reference.name}</p>
                    <p className="text-sm text-[#607069]">{reference.email}</p>
                  </div>
                  <Badge tone={reference.completedAt ? "good" : "warn"}>{reference.completedAt ? "Completed" : "Pending"}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a className="inline-flex min-h-10 items-center text-sm font-semibold text-[#0f766e] hover:underline" href={`/reference/${reference.token}`}>
                    Secure reference link
                  </a>
                  {!reference.completedAt && (
                    <>
                      <form action={remindReferenceAction.bind(null, bundle.applicant.id, reference.id, false)}>
                        <button className="h-9 rounded-md border border-[#cbd5cf] px-3 text-xs font-semibold">Send reminder</button>
                      </form>
                      <form action={remindReferenceAction.bind(null, bundle.applicant.id, reference.id, true)}>
                        <button className="h-9 rounded-md border border-[#cbd5cf] px-3 text-xs font-semibold">Final reminder</button>
                      </form>
                    </>
                  )}
                </div>
                <p className="text-xs text-[#607069]">Status: {reference.status}{reference.lastReminderAt ? ` · Last reminder ${formatDate(reference.lastReminderAt)}` : ""}</p>
                {reference.completedAt && (
                  <p className="mt-3 text-sm text-[#4a5b54]">
                    Reliability {reference.reliabilityRating}/5 · Professionalism {reference.professionalismRating}/5 · {reference.wouldRehire ? "Would rehire" : "Would not rehire"}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </section>

      <aside className="grid content-start gap-6">
        <Panel className="p-5">
          <h2 className="font-semibold">AI summary</h2>
          <p className="mt-3 text-sm leading-6 text-[#4a5b54]">{summary.fit}</p>
          <List title="Missing documents" items={summary.missingDocuments} icon={<FileWarning size={16} />} />
          <List title="License/certification issues" items={summary.licenseIssues} icon={<FileWarning size={16} />} />
          <List title="Reliability concerns" items={summary.reliabilityConcerns} icon={<FileWarning size={16} />} />
          <div className="mt-4 rounded-md bg-[#f6f7f4] p-3 text-sm text-[#4a5b54]">
            <p className="font-semibold text-[#17201d]">Reference status</p>
            <p>{summary.referenceStatus}</p>
          </div>
          <List title="Risk flags" items={summary.riskFlags} icon={<FileWarning size={16} />} />
          <div className="mt-4 rounded-md bg-[#e3f3ee] p-4 text-sm font-semibold text-[#175c52]">{summary.suggestedNextStep}</div>
          <div className="mt-4 rounded-md border border-[#d9ded6] p-3 text-sm leading-6 text-[#4a5b54]">
            <p className="font-semibold text-[#17201d]">Suggested recruiter message</p>
            <p>{summary.suggestedRecruiterMessage}</p>
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Readiness checklist</h2>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf1ed]"><div className="h-full bg-[#0f766e]" style={{ width: `${onboardingPercent}%` }} /></div>
          <p className="mt-2 text-sm font-semibold">{onboardingPercent}% onboarding ready</p>
          <div className="mt-4 grid gap-2 text-sm">
            {(missingItems.length ? missingItems : ["Ready for next stage"]).map((item) => (
              <div className="flex items-center gap-2 rounded-md bg-[#f6f7f4] px-3 py-2" key={item}>
                <FileWarning size={15} className={missingItems.length ? "text-[#946200]" : "text-[#0f766e]"} aria-hidden />
                {item}
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Onboarding checklist</h2>
          <div className="mt-4 grid gap-2">
            {onboardingEntries.map(([key, value]) => (
              <form action={updateOnboardingItemAction.bind(null, bundle.applicant.id, key)} className="flex items-center justify-between gap-3 rounded-md border border-[#e2e7e2] p-3 text-sm" key={key}>
                <span>{onboardingLabels[key]}</span>
                <label className="flex items-center gap-2 font-semibold">
                  <input name="complete" type="checkbox" defaultChecked={value} className="h-4 w-4 accent-[#0f766e]" />
                  Complete
                </label>
                <button className="rounded-md border border-[#cbd5cf] px-3 py-1 text-xs font-semibold">Save</button>
              </form>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Move status</h2>
          <form action={updateStatusAction.bind(null, bundle.applicant.id)} className="mt-4 grid gap-3">
            <Select label="Status" name="status" defaultValue={bundle.applicant.status}>
              {applicantStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </Select>
            <Button>Update status</Button>
          </form>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Notes</h2>
          <form action={addNoteAction.bind(null, bundle.applicant.id)} className="mt-4 grid gap-3">
            <TextArea label="Add note" name="body" rows={3} />
            <Button>Add note</Button>
          </form>
          <div className="mt-5 grid gap-3">
            {bundle.notes.map((note) => (
              <p className="rounded-md border border-[#e2e7e2] p-3 text-sm leading-6" key={note.id}>{note.body}</p>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Outbound messages</h2>
          <div className="mt-4 grid gap-3">
            {bundle.messages.slice(0, 5).map((message) => (
              <div className="rounded-md border border-[#e2e7e2] p-3 text-sm" key={message.id}>
                <p className="flex items-center gap-2 font-semibold"><Mail size={15} aria-hidden /> {message.subject}</p>
                <p className="mt-1 text-xs text-[#607069]">{message.channel.toUpperCase()} via {message.provider} · {message.status}</p>
              </div>
            ))}
            {bundle.messages.length === 0 && <p className="text-sm text-[#607069]">No messages logged yet.</p>}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">Timeline</h2>
          <div className="mt-4 grid gap-3">
            {bundle.activities.map((activity) => (
              <div className="flex gap-3 text-sm" key={activity.id}>
                <CheckCircle2 className="mt-0.5 text-[#0f766e]" size={16} aria-hidden />
                <div>
                  <p className="font-semibold">{activity.event}</p>
                  <p className="text-xs text-[#607069]">{formatDate(activity.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </aside>
    </main>
  );
}

function Fact({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-md border border-[#e2e7e2] p-3">
      <p className="text-xs font-semibold uppercase text-[#607069]">{label}</p>
      <p className={`mt-1 text-sm font-semibold ${warn ? "text-[#946200]" : "text-[#17201d]"}`}>{value}</p>
    </div>
  );
}

function List({ title, items, icon }: { title: string; items: string[]; icon: ReactNode }) {
  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</h3>
      <ul className="mt-2 grid gap-2 text-sm text-[#4a5b54]">
        {(items.length ? items : ["None flagged"]).map((item) => (
          <li className="rounded-md bg-[#f6f7f4] px-3 py-2" key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
