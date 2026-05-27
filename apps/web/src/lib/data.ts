import "server-only";

import { randomBytes, randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { ApplicantStatus } from "@viankax/shared";
import { getNotificationProvider, type NotificationRequest, toOutboundMessage } from "./notifications";
import type {
  Applicant,
  ApplicantBundle,
  ApplicantListItem,
  DataStore,
  Job,
  Note,
  Organization,
  ReferenceCheck,
  Interview,
  OnboardingChecklist,
  User,
  WorkflowSettings
} from "./types";
import { defaultWorkflowSettings, getLicenseState, missingApplicantItems, nextRecruiterAction } from "./workflow";

const dataDir = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDir, "viankax-demo.json");

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${randomUUID()}`;
}

function token() {
  return randomBytes(24).toString("hex");
}

function organizationSettings(organization?: Organization): WorkflowSettings {
  return { ...defaultWorkflowSettings, ...organization?.workflowSettings };
}

function defaultOnboarding(applicant: Applicant, references: ReferenceCheck[]): OnboardingChecklist {
  const referencesComplete = references.length > 0 && references.every((reference) => reference.completedAt);
  return {
    applicantId: applicant.id,
    resumeReceived: Boolean(applicant.resumeFileName),
    guardCardVerified: Boolean(applicant.guardCardNumber) && applicant.documentsVerified,
    idReceived: applicant.onboardingComplete,
    referencesComplete,
    interviewComplete: ["ONBOARDING", "HIRED"].includes(applicant.status),
    backgroundCheckComplete: applicant.status === "HIRED",
    uniformSizeCollected: applicant.onboardingComplete,
    availabilityConfirmed: Boolean(applicant.shiftAvailability),
    emergencyContactCollected: applicant.onboardingComplete
  };
}

function onboardingPercent(checklist: OnboardingChecklist) {
  const values = Object.entries(checklist).filter(([key]) => key !== "applicantId").map(([, value]) => Boolean(value));
  return Math.round((values.filter(Boolean).length / values.length) * 100);
}

function seed(): DataStore {
  const organizationId = "org_metro_guard";
  const userId = "user_maya";
  const user2Id = "user_omar";
  const officerJobId = "job_security_officer";
  const supervisorJobId = "job_shift_supervisor";

  const applicants: Applicant[] = [
    {
      id: "applicant_jordan",
      organizationId,
      jobId: officerJobId,
      status: "REFERENCE_CHECK",
      firstName: "Jordan",
      lastName: "Miles",
      email: "jordan.miles@example.com",
      phone: "(407) 555-0198",
      address: "1220 Lakeview Ave, Orlando, FL",
      availability: "Can start within one week. Prefers 4x10 schedule.",
      experience: "2 years lobby security, access control, and overnight patrol experience.",
      resumeFileName: "jordan-miles-resume.pdf",
      guardCardNumber: "FL-D-492812",
      guardCardIssuingState: "FL",
      licenseExpirationDate: "2026-06-28",
      priorSecurityExperience: true,
      armedPreference: "Unarmed",
      shiftAvailability: "Evenings, overnight, weekends",
      nightsWeekends: true,
      reliableTransportation: true,
      documentsVerified: false,
      onboardingComplete: false,
      lastContactedAt: "2026-05-24T15:30:00.000Z",
      createdAt: "2026-05-20T14:00:00.000Z",
      updatedAt: "2026-05-24T15:30:00.000Z"
    },
    {
      id: "applicant_priya",
      organizationId,
      jobId: officerJobId,
      status: "APPLIED",
      firstName: "Priya",
      lastName: "Nair",
      email: "priya.nair@example.com",
      phone: "(407) 555-0131",
      address: "544 Orange Center Blvd, Orlando, FL",
      availability: "Available after May 31. Cannot work Tuesdays.",
      experience: "Customer service lead with event security volunteer experience.",
      guardCardNumber: "",
      guardCardIssuingState: "FL",
      licenseExpirationDate: "",
      priorSecurityExperience: false,
      armedPreference: "Unarmed",
      shiftAvailability: "Days and weekends",
      nightsWeekends: true,
      reliableTransportation: true,
      documentsVerified: false,
      onboardingComplete: false,
      createdAt: "2026-05-25T12:20:00.000Z",
      updatedAt: "2026-05-25T12:20:00.000Z"
    },
    {
      id: "applicant_marcus",
      organizationId,
      jobId: supervisorJobId,
      status: "INTERVIEW",
      firstName: "Marcus",
      lastName: "Reed",
      email: "marcus.reed@example.com",
      phone: "(407) 555-0186",
      address: "901 Pine Ridge Rd, Kissimmee, FL",
      availability: "Immediate start. Flexible for site launches.",
      experience: "5 years security, 2 years as site lead for retail and logistics accounts.",
      resumeFileName: "marcus-reed-resume.pdf",
      guardCardNumber: "FL-D-118204",
      guardCardIssuingState: "FL",
      licenseExpirationDate: "2027-04-12",
      priorSecurityExperience: true,
      armedPreference: "Either",
      shiftAvailability: "Days, swing, emergency coverage",
      nightsWeekends: true,
      reliableTransportation: true,
      documentsVerified: true,
      onboardingComplete: true,
      lastContactedAt: "2026-05-26T16:45:00.000Z",
      createdAt: "2026-05-18T09:45:00.000Z",
      updatedAt: "2026-05-26T16:45:00.000Z"
    },
    {
      id: "applicant_elsa",
      organizationId,
      jobId: officerJobId,
      status: "SCREENING",
      firstName: "Elsa",
      lastName: "Torres",
      email: "elsa.torres@example.com",
      phone: "(407) 555-0162",
      address: "221 Magnolia St, Orlando, FL",
      availability: "Open overnight availability.",
      experience: "1 year residential gatehouse security.",
      resumeFileName: "elsa-torres-resume.pdf",
      guardCardNumber: "FL-D-300441",
      guardCardIssuingState: "FL",
      licenseExpirationDate: "2026-05-12",
      priorSecurityExperience: true,
      armedPreference: "Unarmed",
      shiftAvailability: "Overnight",
      nightsWeekends: true,
      reliableTransportation: false,
      documentsVerified: false,
      onboardingComplete: false,
      lastContactedAt: "2026-05-26T11:10:00.000Z",
      createdAt: "2026-05-23T17:15:00.000Z",
      updatedAt: "2026-05-26T11:10:00.000Z"
    }
  ];

  return {
    organizations: [
      {
        id: organizationId,
        name: "Metro Guard Services",
        slug: "metro-guard",
        industry: "security",
        brandColor: "#0f766e",
        workflowSettings: defaultWorkflowSettings
      }
    ],
    users: [
      { id: userId, organizationId, name: "Maya Reed", email: "recruiter@metroguard.test", role: "OWNER" },
      { id: user2Id, organizationId, name: "Omar Santos", email: "admin@metroguard.test", role: "ADMIN" }
    ],
    jobs: [
      {
        id: officerJobId,
        organizationId,
        title: "Security Officer",
        slug: "security-officer",
        description:
          "Patrol assigned client sites, document incidents, support access control, and communicate professionally with supervisors and visitors.",
        location: "Orlando, FL",
        employmentType: "Full-time",
        requiredLicense: "Valid Florida Class D Security Officer License",
        isActive: true,
        workflowSettings: {},
        createdAt: "2026-05-15T13:00:00.000Z"
      },
      {
        id: supervisorJobId,
        organizationId,
        title: "Security Shift Supervisor",
        slug: "security-shift-supervisor",
        description:
          "Lead site officers, handle escalations, review reports, and coordinate shift coverage for commercial accounts.",
        location: "Kissimmee, FL",
        employmentType: "Full-time",
        requiredLicense: "Active Florida Class D license. Supervisor experience preferred.",
        isActive: true,
        workflowSettings: {},
        createdAt: "2026-05-17T13:00:00.000Z"
      }
    ],
    applicants,
    references: [
      {
        id: "reference_casey",
        organizationId,
        applicantId: "applicant_jordan",
        name: "Casey Norton",
        email: "casey.norton@example.com",
        phone: "(407) 555-0144",
        token: "demo-reference-token",
        status: "COMPLETED",
        relationship: "Former supervisor",
        knownDuration: "2 years",
        reliabilityRating: 5,
        professionalismRating: 4,
        comments: "Jordan was steady on overnight posts and escalated incidents quickly.",
        wouldRehire: true,
        completedAt: "2026-05-24T15:00:00.000Z",
        createdAt: "2026-05-21T11:00:00.000Z"
      },
      {
        id: "reference_morgan",
        organizationId,
        applicantId: "applicant_jordan",
        name: "Morgan Patel",
        email: "morgan.patel@example.com",
        phone: "(407) 555-0109",
        token: "demo-reference-token-2",
        status: "REQUESTED",
        requestedAt: "2026-05-21T11:05:00.000Z",
        createdAt: "2026-05-21T11:05:00.000Z"
      },
      {
        id: "reference_marcus_1",
        organizationId,
        applicantId: "applicant_marcus",
        name: "Drew Nguyen",
        email: "drew.nguyen@example.com",
        phone: "(407) 555-0174",
        token: "demo-reference-token-3",
        status: "COMPLETED",
        relationship: "Operations manager",
        knownDuration: "3 years",
        reliabilityRating: 5,
        professionalismRating: 5,
        comments: "Marcus can stabilize a site quickly and documents issues well.",
        wouldRehire: true,
        completedAt: "2026-05-22T13:20:00.000Z",
        createdAt: "2026-05-19T10:30:00.000Z"
      },
      {
        id: "reference_elsa_1",
        organizationId,
        applicantId: "applicant_elsa",
        name: "Nia Brooks",
        email: "nia.brooks@example.com",
        phone: "(407) 555-0148",
        token: "demo-reference-token-4",
        status: "REMINDER_SENT",
        requestedAt: "2026-05-24T09:00:00.000Z",
        lastReminderAt: "2026-05-25T09:00:00.000Z",
        createdAt: "2026-05-24T09:00:00.000Z"
      }
    ],
    notes: [
      {
        id: "note_screen",
        applicantId: "applicant_jordan",
        authorId: userId,
        body: "Phone screen sounded strong. Confirm second reference and license renewal timing before interview.",
        createdAt: "2026-05-21T10:30:00.000Z"
      },
      {
        id: "note_marcus",
        applicantId: "applicant_marcus",
        authorId: user2Id,
        body: "Good supervisor candidate. Ask about report review process during interview.",
        createdAt: "2026-05-26T16:45:00.000Z"
      }
    ],
    messages: [],
    interviews: [],
    onboarding: [],
    activities: applicants.map((applicant) => ({
      id: id("activity"),
      organizationId,
      applicantId: applicant.id,
      event: "application submitted",
      metadata: { jobId: applicant.jobId },
      createdAt: applicant.createdAt
    }))
  };
}

function normalizeStore(store: DataStore): DataStore {
  store.interviews = store.interviews ?? [];
  store.organizations = store.organizations.map((organization) => ({
    ...organization,
    workflowSettings: organizationSettings(organization)
  }));
  store.applicants = store.applicants.map((applicant) => ({
    ...applicant,
    guardCardIssuingState: applicant.guardCardIssuingState ?? "FL",
    documentsVerified: applicant.documentsVerified ?? false,
    onboardingComplete: applicant.onboardingComplete ?? false
  }));
  store.jobs = store.jobs.map((job) => ({
    ...job,
    workflowSettings: job.workflowSettings ?? {}
  }));
  store.references = store.references.map((reference) => ({
    ...reference,
    status: reference.completedAt ? "COMPLETED" : reference.status ?? "PENDING"
  }));
  store.messages = store.messages.map((message) => ({
    ...message,
    provider: message.provider ?? "mock"
  }));
  store.onboarding =
    store.onboarding ??
    store.applicants.map((applicant) =>
      defaultOnboarding(
        applicant,
        store.references.filter((reference) => reference.applicantId === applicant.id)
      )
    );
  return store;
}

async function readStore(): Promise<DataStore> {
  await mkdir(dataDir, { recursive: true });
  try {
    return normalizeStore(JSON.parse(await readFile(dataFile, "utf8")) as DataStore);
  } catch {
    const initial = seed();
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(store: DataStore) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(normalizeStore(store), null, 2));
}

async function sendNotification(store: DataStore, request: NotificationRequest) {
  const organization = store.organizations.find((item) => item.id === request.organizationId);
  const settings = organizationSettings(organization);
  const provider = getNotificationProvider(request.channel, settings);
  const result = await provider.send(request);
  store.messages.unshift(toOutboundMessage(request, result));
  if (request.applicantId) {
    const applicant = store.applicants.find((item) => item.id === request.applicantId && item.organizationId === request.organizationId);
    if (applicant) applicant.lastContactedAt = result.sentAt ?? now();
  }
}

export async function getSessionUser(email?: string): Promise<User> {
  const store = await readStore();
  return store.users.find((user) => user.email === email) ?? store.users[0];
}

export async function getOrganization(organizationId: string): Promise<Organization> {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.id === organizationId);
  if (!organization) throw new Error("Organization not found");
  return organization;
}

export async function listJobs(organizationId: string): Promise<Job[]> {
  const store = await readStore();
  return store.jobs.filter((job) => job.organizationId === organizationId);
}

export async function getPublicJob(companySlug: string, jobSlug: string) {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.slug === companySlug);
  if (!organization) return undefined;
  const job = store.jobs.find((item) => item.organizationId === organization.id && item.slug === jobSlug && item.isActive);
  return job ? { organization, job } : undefined;
}

export async function createJob(organizationId: string, input: Omit<Job, "id" | "organizationId" | "createdAt">) {
  const store = await readStore();
  const job: Job = { ...input, id: id("job"), organizationId, createdAt: now() };
  store.jobs.unshift(job);
  store.activities.unshift({ id: id("activity"), organizationId, event: "job created", metadata: { title: job.title }, createdAt: now() });
  await writeStore(store);
  return job;
}

export async function listApplicants(organizationId: string, query?: string, status?: string, risk?: string): Promise<ApplicantListItem[]> {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.id === organizationId);
  const settings = organizationSettings(organization);
  const applicants = store.applicants.filter((applicant) => {
    if (applicant.organizationId !== organizationId) return false;
    const fullName = `${applicant.firstName} ${applicant.lastName}`.toLowerCase();
    const matchesQuery = !query || fullName.includes(query.toLowerCase()) || applicant.email.includes(query.toLowerCase()) || applicant.phone.includes(query);
    const matchesStatus = !status || applicant.status === status;
    const references = store.references.filter((reference) => reference.applicantId === applicant.id && reference.organizationId === organizationId);
    const licenseState = getLicenseState(applicant, settings.licenseExpirationWarningDays);
    const matchesRisk =
      !risk ||
      (risk === "missing_license" && !applicant.guardCardNumber) ||
      (risk === "license_attention" && licenseState.tone !== "good") ||
      (risk === "pending_references" && references.some((reference) => !reference.completedAt)) ||
      (risk === "missing_documents" && missingApplicantItems(applicant, references).length > 0);
    return matchesQuery && matchesStatus && matchesRisk;
  });

  return applicants.map((applicant) => {
    const references = store.references.filter((reference) => reference.applicantId === applicant.id && reference.organizationId === organizationId);
    const licenseState = getLicenseState(applicant, settings.licenseExpirationWarningDays);
    return {
      ...applicant,
      job: store.jobs.find((job) => job.id === applicant.jobId && job.organizationId === organizationId),
      references,
      licenseState,
      missingItems: missingApplicantItems(applicant, references),
      nextAction: nextRecruiterAction(applicant, references, settings.licenseExpirationWarningDays)
    };
  });
}

export async function getApplicantBundle(organizationId: string, applicantId: string): Promise<ApplicantBundle | undefined> {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  if (!applicant) return undefined;
  const organization = store.organizations.find((item) => item.id === organizationId);
  const job = store.jobs.find((item) => item.id === applicant.jobId && item.organizationId === organizationId);
  if (!organization || !job) return undefined;

  return {
    organization,
    job,
    applicant,
    references: store.references.filter((item) => item.applicantId === applicant.id && item.organizationId === organizationId),
    notes: store.notes.filter((item) => item.applicantId === applicant.id),
    messages: store.messages.filter((item) => item.applicantId === applicant.id && item.organizationId === organizationId),
    activities: store.activities.filter((item) => item.applicantId === applicant.id && item.organizationId === organizationId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    interviews: store.interviews.filter((item) => item.applicantId === applicant.id && item.organizationId === organizationId),
    onboarding:
      store.onboarding.find((item) => item.applicantId === applicant.id) ??
      defaultOnboarding(
        applicant,
        store.references.filter((item) => item.applicantId === applicant.id && item.organizationId === organizationId)
      )
  };
}

export async function createApplicant(
  organizationId: string,
  jobId: string,
  applicantInput: Omit<Applicant, "id" | "organizationId" | "jobId" | "status" | "createdAt" | "updatedAt" | "documentsVerified" | "onboardingComplete" | "lastContactedAt">,
  references: Array<Pick<ReferenceCheck, "name" | "email" | "phone">>
) {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.id === organizationId);
  const job = store.jobs.find((item) => item.id === jobId && item.organizationId === organizationId && item.isActive);
  if (!organization || !job) throw new Error("Invalid tenant or job");
  const settings = organizationSettings(organization);
  const timestamp = now();
  const applicant: Applicant = {
    ...applicantInput,
    id: id("applicant"),
    organizationId,
    jobId,
    status: "APPLIED",
    documentsVerified: false,
    onboardingComplete: false,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const referenceChecks: ReferenceCheck[] = references
    .filter((reference) => reference.name && reference.email)
    .slice(0, 3)
    .map((reference) => ({ ...reference, id: id("reference"), organizationId, applicantId: applicant.id, token: token(), status: "PENDING", createdAt: timestamp }));

  store.applicants.unshift(applicant);
  store.references.unshift(...referenceChecks);
  store.activities.unshift({ id: id("activity"), organizationId, applicantId: applicant.id, event: "application submitted", metadata: { jobId }, createdAt: timestamp });

  if (settings.autoSendApplicationConfirmation) {
    await sendNotification(store, {
      organizationId,
      applicantId: applicant.id,
      event: "APPLICATION_SUBMITTED",
      channel: "email",
      recipient: applicant.email,
      subject: `${organization.name} received your application`,
      body: `Thanks for applying for ${job.title}. A recruiter will review your security credentials and references.`
    });
  }
  if (settings.notifyRecruiterOnSubmission) {
    await sendNotification(store, {
      organizationId,
      applicantId: applicant.id,
      event: "APPLICATION_SUBMITTED",
      channel: "email",
      recipient: settings.recruiterDigestEmail,
      subject: `New applicant: ${applicant.firstName} ${applicant.lastName}`,
      body: `${applicant.firstName} ${applicant.lastName} applied for ${job.title}. Review license, references, and availability in ViankaX.`
    });
  }
  if (settings.autoSendReferenceRequests) {
    for (const reference of referenceChecks) await queueReferenceRequest(store, organizationId, applicant.id, reference);
  }
  await writeStore(store);
  return applicant;
}

export async function addNote(organizationId: string, applicantId: string, authorId: string, body: string) {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  if (!applicant) return;
  const note: Note = { id: id("note"), applicantId, authorId, body, createdAt: now() };
  store.notes.unshift(note);
  store.activities.unshift({ id: id("activity"), organizationId, applicantId, actorId: authorId, event: "note added", createdAt: now() });
  await writeStore(store);
}

export async function updateApplicantStatus(organizationId: string, applicantId: string, actorId: string, status: ApplicantStatus) {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  if (!applicant) return;
  const previousStatus = applicant.status;
  applicant.status = status;
  applicant.updatedAt = now();
  store.activities.unshift({ id: id("activity"), organizationId, applicantId, actorId, event: "status changed", metadata: { from: previousStatus, to: status }, createdAt: now() });
  await sendNotification(store, {
    organizationId,
    applicantId,
    event: "APPLICANT_STATUS_CHANGED",
    channel: "email",
    recipient: applicant.email,
    subject: "Application status updated",
    body: `Your application status changed to ${status}.`
  });
  await writeStore(store);
}

export async function requestReferences(organizationId: string, applicantId: string) {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  if (!applicant) return;
  const references = store.references.filter((item) => item.organizationId === organizationId && item.applicantId === applicantId && !item.completedAt);
  for (const reference of references) await queueReferenceRequest(store, organizationId, applicantId, reference);
  await writeStore(store);
}

async function queueReferenceRequest(store: DataStore, organizationId: string, applicantId: string, reference: ReferenceCheck) {
  const organization = store.organizations.find((item) => item.id === organizationId);
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  const settings = organizationSettings(organization);
  if (!organization || !applicant) return;
  reference.status = "REQUESTED";
  reference.requestedAt = reference.requestedAt ?? now();
  await sendNotification(store, {
    organizationId,
    applicantId,
    referenceId: reference.id,
    event: "REFERENCE_REQUEST_CREATED",
    channel: "email",
    recipient: reference.email,
    subject: `${organization.name} reference request`,
    body: `Please complete this secure reference form for ${applicant.firstName} ${applicant.lastName}: /reference/${reference.token}`
  });
  if (settings.enableSmsReferenceRequests && reference.phone) {
    await sendNotification(store, {
      organizationId,
      applicantId,
      referenceId: reference.id,
      event: "REFERENCE_REQUEST_CREATED",
      channel: "sms",
      recipient: reference.phone,
      subject: "Reference request",
      body: `${organization.name}: secure reference form for ${applicant.firstName} ${applicant.lastName}: /reference/${reference.token}`
    });
  }
  store.activities.unshift({ id: id("activity"), organizationId, applicantId, event: "reference requested", metadata: { referenceName: reference.name }, createdAt: now() });
}

export async function remindReference(organizationId: string, applicantId: string, referenceId: string, finalReminder = false) {
  const store = await readStore();
  const reference = store.references.find((item) => item.id === referenceId && item.applicantId === applicantId && item.organizationId === organizationId && !item.completedAt);
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  const organization = store.organizations.find((item) => item.id === organizationId);
  if (!reference || !applicant || !organization) return;
  reference.status = finalReminder ? "FINAL_REMINDER_SENT" : "REMINDER_SENT";
  reference.lastReminderAt = now();
  await sendNotification(store, {
    organizationId,
    applicantId,
    referenceId: reference.id,
    event: "REFERENCE_REMINDER_DUE",
    channel: "email",
    recipient: reference.email,
    subject: finalReminder ? `${organization.name} final reference reminder` : `${organization.name} reference reminder`,
    body: `Reminder: please complete this secure reference form for ${applicant.firstName} ${applicant.lastName}: /reference/${reference.token}`
  });
  store.activities.unshift({
    id: id("activity"),
    organizationId,
    applicantId,
    event: finalReminder ? "final reference reminder sent" : "reference reminder sent",
    metadata: { referenceName: reference.name },
    createdAt: now()
  });
  await writeStore(store);
}

export async function proposeInterview(
  organizationId: string,
  applicantId: string,
  input: Pick<Interview, "proposedAt" | "type" | "notes" | "location">
) {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  const organization = store.organizations.find((item) => item.id === organizationId);
  if (!applicant || !organization) return;
  const interview: Interview = {
    ...input,
    id: id("interview"),
    organizationId,
    applicantId,
    token: token(),
    status: "PROPOSED",
    createdAt: now()
  };
  store.interviews.unshift(interview);
  store.activities.unshift({ id: id("activity"), organizationId, applicantId, event: "interview proposed", metadata: { type: input.type }, createdAt: now() });
  await sendNotification(store, {
    organizationId,
    applicantId,
    event: "APPLICANT_STATUS_CHANGED",
    channel: "email",
    recipient: applicant.email,
    subject: `${organization.name} interview invite`,
    body: `Please confirm or request a reschedule for your ${input.type} interview: /interview/${interview.token}`
  });
  await writeStore(store);
}

export async function getInterviewByToken(interviewToken: string) {
  const store = await readStore();
  const interview = store.interviews.find((item) => item.token === interviewToken);
  if (!interview) return undefined;
  const applicant = store.applicants.find((item) => item.id === interview.applicantId && item.organizationId === interview.organizationId);
  const organization = store.organizations.find((item) => item.id === interview.organizationId);
  return interview && applicant && organization ? { interview, applicant, organization } : undefined;
}

export async function respondToInterview(interviewToken: string, response: "CONFIRMED" | "RESCHEDULE_REQUESTED") {
  const store = await readStore();
  const interview = store.interviews.find((item) => item.token === interviewToken);
  if (!interview) return;
  interview.status = response;
  if (response === "CONFIRMED") interview.confirmedAt = now();
  if (response === "RESCHEDULE_REQUESTED") interview.rescheduleRequestedAt = now();
  store.activities.unshift({
    id: id("activity"),
    organizationId: interview.organizationId,
    applicantId: interview.applicantId,
    event: response === "CONFIRMED" ? "interview confirmed" : "interview reschedule requested",
    createdAt: now()
  });
  await writeStore(store);
}

export async function updateOnboardingItem(organizationId: string, applicantId: string, key: keyof Omit<OnboardingChecklist, "applicantId">, value: boolean) {
  const store = await readStore();
  const applicant = store.applicants.find((item) => item.id === applicantId && item.organizationId === organizationId);
  if (!applicant) return;
  let checklist = store.onboarding.find((item) => item.applicantId === applicantId);
  if (!checklist) {
    checklist = defaultOnboarding(applicant, store.references.filter((reference) => reference.applicantId === applicantId));
    store.onboarding.push(checklist);
  }
  checklist[key] = value;
  applicant.onboardingComplete = onboardingPercent(checklist) === 100;
  store.activities.unshift({ id: id("activity"), organizationId, applicantId, event: "onboarding checklist updated", metadata: { item: key, complete: value }, createdAt: now() });
  await writeStore(store);
}

export async function sendTestNotification(organizationId: string, channel: "email" | "sms", recipient: string) {
  const store = await readStore();
  await sendNotification(store, {
    organizationId,
    event: "APPLICANT_STATUS_CHANGED",
    channel,
    recipient,
    subject: "ViankaX test message",
    body: "This is a ViankaX TEST MODE notification. No applicant data was included."
  });
  store.activities.unshift({ id: id("activity"), organizationId, event: `${channel} test message sent`, createdAt: now() });
  await writeStore(store);
}

export async function getExportData(organizationId: string) {
  const store = await readStore();
  const applicants = await listApplicants(organizationId);
  return {
    applicants,
    references: store.references.filter((item) => item.organizationId === organizationId),
    messages: store.messages.filter((item) => item.organizationId === organizationId),
    onboarding: store.onboarding.filter((item) => applicants.some((applicant) => applicant.id === item.applicantId))
  };
}

export async function getReferenceByToken(referenceToken: string) {
  const store = await readStore();
  const reference = store.references.find((item) => item.token === referenceToken);
  if (!reference) return undefined;
  const applicant = store.applicants.find((item) => item.id === reference.applicantId && item.organizationId === reference.organizationId);
  const organization = applicant ? store.organizations.find((item) => item.id === applicant.organizationId) : undefined;
  const job = applicant ? store.jobs.find((item) => item.id === applicant.jobId && item.organizationId === applicant.organizationId) : undefined;
  return reference && applicant && organization && job ? { reference, applicant, organization, job } : undefined;
}

export async function completeReference(
  referenceToken: string,
  input: Pick<ReferenceCheck, "relationship" | "knownDuration" | "reliabilityRating" | "professionalismRating" | "comments" | "wouldRehire">
) {
  const store = await readStore();
  const reference = store.references.find((item) => item.token === referenceToken);
  if (!reference || reference.completedAt) return reference;
  Object.assign(reference, input, { completedAt: now() });
  const applicantReferences = store.references.filter((item) => item.applicantId === reference.applicantId && item.organizationId === reference.organizationId);
  const applicant = store.applicants.find((item) => item.id === reference.applicantId && item.organizationId === reference.organizationId);
  reference.status = "COMPLETED";
  const allReferencesComplete = applicantReferences.every((item) => item.completedAt || item.id === reference.id);
  if (applicant && allReferencesComplete) {
    applicant.status = "REFERENCE_CHECK";
    applicant.updatedAt = now();
  }
  store.activities.unshift({ id: id("activity"), organizationId: reference.organizationId, applicantId: reference.applicantId, event: "reference completed", metadata: { referenceName: reference.name }, createdAt: now() });
  const organization = store.organizations.find((item) => item.id === reference.organizationId);
  const settings = organizationSettings(organization);
  if (settings.notifyRecruiterWhenReferencesComplete || !allReferencesComplete) {
    await sendNotification(store, {
      organizationId: reference.organizationId,
      applicantId: reference.applicantId,
      referenceId: reference.id,
      event: "REFERENCE_COMPLETED",
      channel: "email",
      recipient: settings.recruiterDigestEmail,
      subject: allReferencesComplete ? "All references complete" : "Reference completed",
      body: `${reference.name} completed a reference check.`
    });
  }
  await writeStore(store);
  return reference;
}

export async function updateOrganization(organizationId: string, input: Pick<Organization, "name" | "slug" | "logoUrl" | "brandColor">) {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.id === organizationId);
  if (!organization) return;
  Object.assign(organization, input);
  await writeStore(store);
}

export async function updateWorkflowSettings(organizationId: string, input: WorkflowSettings) {
  const store = await readStore();
  const organization = store.organizations.find((item) => item.id === organizationId);
  if (!organization) return;
  organization.workflowSettings = { ...defaultWorkflowSettings, ...input };
  store.activities.unshift({ id: id("activity"), organizationId, event: "workflow settings updated", createdAt: now() });
  await writeStore(store);
}

export async function updateJobWorkflowSettings(organizationId: string, jobId: string, input: Partial<WorkflowSettings>) {
  const store = await readStore();
  const job = store.jobs.find((item) => item.id === jobId && item.organizationId === organizationId);
  if (!job) return;
  job.workflowSettings = { ...job.workflowSettings, ...input };
  store.activities.unshift({ id: id("activity"), organizationId, event: "job workflow settings updated", metadata: { jobId }, createdAt: now() });
  await writeStore(store);
}
