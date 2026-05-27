const { mkdirSync, writeFileSync } = require("fs");
const path = require("path");

const organizationId = "org_metro_guard";
const users = [
  { id: "user_maya", organizationId, name: "Maya Reed", email: "recruiter@metroguard.test", role: "OWNER" },
  { id: "user_omar", organizationId, name: "Omar Santos", email: "admin@metroguard.test", role: "ADMIN" }
];

const workflowSettings = {
  autoSendApplicationConfirmation: true,
  notifyRecruiterOnSubmission: true,
  autoSendReferenceRequests: true,
  sendReferenceReminder24h: true,
  sendFinalReferenceReminder72h: true,
  notifyRecruiterWhenReferencesComplete: true,
  referenceReminderHours: 24,
  finalReferenceReminderHours: 72,
  licenseExpirationWarningDays: 30,
  recruiterDigestEmail: "recruiter@metroguard.test",
  emailProvider: "mock",
  smsProvider: "mock",
  enableSmsReferenceRequests: true
};

const jobs = [
  {
    id: "job_security_officer",
    organizationId,
    title: "Security Officer",
    slug: "security-officer",
    description: "Patrol client sites, support access control, document incidents, and communicate professionally with supervisors and visitors.",
    location: "Orlando, FL",
    employmentType: "Full-time",
    requiredLicense: "Valid Florida Class D Security Officer License",
    isActive: true,
    workflowSettings: {},
    createdAt: "2026-05-01T13:00:00.000Z"
  },
  {
    id: "job_event_guard",
    organizationId,
    title: "Event Security Guard",
    slug: "event-security-guard",
    description: "Support weekend event posts, crowd flow, entry screening, and incident escalation for venue clients.",
    location: "Kissimmee, FL",
    employmentType: "Part-time",
    requiredLicense: "Florida Class D license preferred before first post",
    isActive: true,
    workflowSettings: { autoSendReferenceRequests: false },
    createdAt: "2026-05-04T13:00:00.000Z"
  },
  {
    id: "job_shift_supervisor",
    organizationId,
    title: "Security Shift Supervisor",
    slug: "security-shift-supervisor",
    description: "Lead site officers, review reports, handle escalations, and coordinate shift coverage for commercial accounts.",
    location: "Tampa, FL",
    employmentType: "Full-time",
    requiredLicense: "Active Florida Class D license. Supervisor experience preferred.",
    isActive: true,
    workflowSettings: {},
    createdAt: "2026-05-06T13:00:00.000Z"
  }
];

const rows = [
  ["jordan", "Jordan", "Miles", "REFERENCE_CHECK", "job_security_officer", "FL-D-492812", "FL", "2026-06-20", true, "Unarmed", "Nights, weekends", true, true, false, false, "2 years lobby security and overnight patrol experience."],
  ["priya", "Priya", "Nair", "APPLIED", "job_event_guard", "", "FL", "", false, "Unarmed", "Weekends", true, true, false, false, "Customer service lead with event security volunteer experience."],
  ["marcus", "Marcus", "Reed", "INTERVIEW", "job_shift_supervisor", "FL-D-118204", "FL", "2027-04-12", true, "Either", "Days, swing, emergency", true, true, true, true, "5 years security, 2 years as site lead for retail and logistics accounts."],
  ["elsa", "Elsa", "Torres", "SCREENING", "job_security_officer", "FL-D-300441", "FL", "2026-05-12", true, "Unarmed", "Overnight", true, false, false, false, "1 year residential gatehouse security."],
  ["kevin", "Kevin", "Brown", "ONBOARDING", "job_security_officer", "FL-D-221455", "FL", "2027-01-18", true, "Armed", "Days", false, true, true, false, "Former retail loss prevention officer."],
  ["natalie", "Natalie", "Cooper", "HIRED", "job_event_guard", "FL-D-770912", "FL", "2027-03-02", true, "Unarmed", "Weekends and evenings", true, true, true, true, "Experienced event staff and licensed guard."],
  ["andre", "Andre", "Watson", "REJECTED", "job_security_officer", "", "FL", "", false, "Unarmed", "Limited", false, false, false, false, "Applied without required availability."],
  ["sofia", "Sofia", "Garcia", "REFERENCE_CHECK", "job_event_guard", "FL-D-884210", "FL", "2026-06-10", true, "Unarmed", "Evenings", true, true, false, false, "2 years hotel security and concierge support."],
  ["caleb", "Caleb", "Price", "APPLIED", "job_security_officer", "FL-D-928100", "FL", "2028-01-22", false, "Either", "Open availability", true, true, false, false, "Military background, new to private security."],
  ["imani", "Imani", "Hill", "SCREENING", "job_shift_supervisor", "FL-D-602219", "FL", "2027-09-01", true, "Either", "Days and weekends", true, true, true, false, "Supervisor at gated community patrol team."],
  ["dante", "Dante", "Cole", "INTERVIEW", "job_security_officer", "FL-D-192830", "FL", "2026-05-30", true, "Unarmed", "Overnight", true, true, false, false, "Strong phone screen, license renewal pending."],
  ["lena", "Lena", "Park", "ONBOARDING", "job_event_guard", "FL-D-384721", "FL", "2027-12-15", true, "Unarmed", "Weekend events", true, true, true, false, "Completed references, waiting on onboarding packet."],
  ["trevor", "Trevor", "King", "APPLIED", "job_security_officer", "", "FL", "", true, "Armed", "Nights", true, true, false, false, "Has experience but did not provide license details."],
  ["mayaApplicant", "Maya", "Singh", "REFERENCE_CHECK", "job_shift_supervisor", "FL-D-772345", "FL", "2027-08-10", true, "Either", "Days", false, true, true, false, "Former dispatch lead moving into site supervision."],
  ["oscar", "Oscar", "Diaz", "SCREENING", "job_event_guard", "FL-D-881101", "FL", "2028-02-19", false, "Unarmed", "Weekends", true, false, false, false, "Good event availability, transportation not confirmed."]
];

const applicants = rows.map((row, index) => {
  const [key, firstName, lastName, status, jobId, guardCardNumber, guardCardIssuingState, licenseExpirationDate, priorSecurityExperience, armedPreference, shiftAvailability, nightsWeekends, reliableTransportation, documentsVerified, onboardingComplete, experience] = row;
  const createdDay = String(8 + index).padStart(2, "0");
  return {
    id: `applicant_${key}`,
    organizationId,
    jobId,
    status,
    firstName,
    lastName,
    email: `${String(firstName).toLowerCase()}.${String(lastName).toLowerCase()}@example.com`,
    phone: `(407) 555-${String(1100 + index).slice(-4)}`,
    address: `${100 + index} Pilot Ave, Orlando, FL`,
    availability: shiftAvailability,
    experience,
    resumeFileName: index % 4 === 1 ? undefined : `${String(firstName).toLowerCase()}-${String(lastName).toLowerCase()}-resume.pdf`,
    guardCardNumber,
    guardCardIssuingState,
    licenseExpirationDate,
    priorSecurityExperience,
    armedPreference,
    shiftAvailability,
    nightsWeekends,
    reliableTransportation,
    documentsVerified,
    onboardingComplete,
    lastContactedAt: index % 3 === 0 ? `2026-05-${createdDay}T16:00:00.000Z` : undefined,
    createdAt: `2026-05-${createdDay}T14:00:00.000Z`,
    updatedAt: `2026-05-${createdDay}T16:00:00.000Z`
  };
});

const references = applicants.flatMap((applicant, index) => {
  const base = [
    {
      id: `reference_${applicant.id}_1`,
      organizationId,
      applicantId: applicant.id,
      name: `${["Casey", "Morgan", "Drew", "Nia", "Riley"][index % 5]} ${["Norton", "Patel", "Nguyen", "Brooks", "Chen"][index % 5]}`,
      email: `reference${index + 1}@example.com`,
      phone: `(407) 555-${String(2100 + index).slice(-4)}`,
      token: `demo-reference-${index + 1}`,
      status: index % 3 === 0 ? "COMPLETED" : index % 3 === 1 ? "REQUESTED" : "REMINDER_SENT",
      requestedAt: `2026-05-${String(10 + index).padStart(2, "0")}T11:00:00.000Z`,
      lastReminderAt: index % 3 === 2 ? `2026-05-${String(11 + index).padStart(2, "0")}T11:00:00.000Z` : undefined,
      createdAt: `2026-05-${String(10 + index).padStart(2, "0")}T10:30:00.000Z`
    }
  ];
  if (index % 2 === 0) {
    base.push({
      id: `reference_${applicant.id}_2`,
      organizationId,
      applicantId: applicant.id,
      name: `${["Taylor", "Avery", "Jamie", "Robin", "Sam"][index % 5]} ${["Stone", "Bell", "Morris", "Wells", "Young"][index % 5]}`,
      email: `reference${index + 20}@example.com`,
      phone: `(407) 555-${String(3100 + index).slice(-4)}`,
      token: `demo-reference-${index + 20}`,
      status: index % 4 === 0 ? "COMPLETED" : "PENDING",
      requestedAt: index % 4 === 0 ? `2026-05-${String(10 + index).padStart(2, "0")}T12:00:00.000Z` : undefined,
      createdAt: `2026-05-${String(10 + index).padStart(2, "0")}T10:35:00.000Z`
    });
  }
  return base.map((reference) =>
    reference.status === "COMPLETED"
      ? {
          ...reference,
          relationship: "Former supervisor",
          knownDuration: "18 months",
          reliabilityRating: 4 + (index % 2),
          professionalismRating: 4,
          comments: "Reliable communicator with appropriate judgment for security work.",
          wouldRehire: index % 7 !== 0,
          completedAt: `2026-05-${String(12 + index).padStart(2, "0")}T15:00:00.000Z`
        }
      : reference
  );
});

const notes = applicants.map((applicant, index) => ({
  id: `note_${applicant.id}`,
  applicantId: applicant.id,
  authorId: index % 2 === 0 ? "user_maya" : "user_omar",
  body: index % 3 === 0 ? "Prioritize license verification before moving forward." : index % 3 === 1 ? "Good availability for current client posts." : "Reference follow-up needed before interview decision.",
  createdAt: `2026-05-${String(12 + index).padStart(2, "0")}T13:30:00.000Z`
}));

const activities = applicants.flatMap((applicant, index) => [
  { id: `activity_${applicant.id}_applied`, organizationId, applicantId: applicant.id, event: "application submitted", metadata: { jobId: applicant.jobId }, createdAt: applicant.createdAt },
  { id: `activity_${applicant.id}_status`, organizationId, applicantId: applicant.id, actorId: index % 2 === 0 ? "user_maya" : "user_omar", event: "status changed", metadata: { to: applicant.status }, createdAt: applicant.updatedAt },
  { id: `activity_${applicant.id}_reference`, organizationId, applicantId: applicant.id, event: "reference requested", metadata: { count: references.filter((ref) => ref.applicantId === applicant.id).length }, createdAt: applicant.updatedAt }
]);

const messages = applicants.flatMap((applicant, index) => [
  {
    id: `message_${applicant.id}_confirmation`,
    organizationId,
    applicantId: applicant.id,
    event: "APPLICATION_SUBMITTED",
    channel: "email",
    recipient: applicant.email,
    subject: "Metro Guard Security received your application",
    body: "Thanks for applying. A recruiter will review your license, references, and availability.",
    status: "SENT",
    provider: "mock",
    createdAt: applicant.createdAt,
    sentAt: applicant.createdAt
  },
  {
    id: `message_${applicant.id}_recruiter`,
    organizationId,
    applicantId: applicant.id,
    event: "APPLICATION_SUBMITTED",
    channel: "email",
    recipient: "recruiter@metroguard.test",
    subject: `New applicant: ${applicant.firstName} ${applicant.lastName}`,
    body: `${applicant.firstName} applied for ${jobs.find((job) => job.id === applicant.jobId).title}.`,
    status: "SENT",
    provider: "mock",
    createdAt: applicant.createdAt,
    sentAt: applicant.createdAt
  },
  ...(index % 2 === 0
    ? [
        {
          id: `message_${applicant.id}_sms`,
          organizationId,
          applicantId: applicant.id,
          event: "REFERENCE_REQUEST_CREATED",
          channel: "sms",
          recipient: applicant.phone,
          subject: "Reference request",
          body: "Mock SMS reference automation logged for local demo.",
          status: "SENT",
          provider: "mock",
          createdAt: applicant.updatedAt,
          sentAt: applicant.updatedAt
        }
      ]
    : [])
]);

const interviews = applicants
  .filter((applicant) => ["INTERVIEW", "ONBOARDING", "HIRED"].includes(applicant.status))
  .map((applicant, index) => ({
    id: `interview_${applicant.id}`,
    organizationId,
    applicantId: applicant.id,
    token: `demo-interview-${index + 1}`,
    proposedAt: `2026-06-${String(2 + index).padStart(2, "0")}T10:00`,
    type: index % 3 === 0 ? "phone" : index % 3 === 1 ? "virtual" : "in-person",
    notes: "Confirm availability, license status, and client-site fit.",
    location: index % 3 === 2 ? "Metro Guard Security office" : "Recruiter will provide details.",
    status: applicant.status === "INTERVIEW" ? "PROPOSED" : "CONFIRMED",
    confirmedAt: applicant.status === "INTERVIEW" ? undefined : `2026-05-${String(20 + index).padStart(2, "0")}T10:00:00.000Z`,
    createdAt: `2026-05-${String(18 + index).padStart(2, "0")}T10:00:00.000Z`
  }));

const onboarding = applicants.map((applicant) => ({
  applicantId: applicant.id,
  resumeReceived: Boolean(applicant.resumeFileName),
  guardCardVerified: Boolean(applicant.guardCardNumber) && applicant.documentsVerified,
  idReceived: applicant.onboardingComplete,
  referencesComplete: references.filter((reference) => reference.applicantId === applicant.id).every((reference) => reference.completedAt),
  interviewComplete: ["ONBOARDING", "HIRED"].includes(applicant.status),
  backgroundCheckComplete: applicant.status === "HIRED",
  uniformSizeCollected: applicant.onboardingComplete,
  availabilityConfirmed: Boolean(applicant.shiftAvailability),
  emergencyContactCollected: applicant.onboardingComplete
}));

const store = {
  organizations: [
    {
      id: organizationId,
      name: "Metro Guard Security",
      slug: "metro-guard",
      industry: "security",
      brandColor: "#0f766e",
      workflowSettings
    }
  ],
  users,
  jobs,
  applicants,
  references,
  notes,
  messages,
  activities,
  interviews,
  onboarding
};

const dataDir = path.join(__dirname, "..", ".data");
mkdirSync(dataDir, { recursive: true });
writeFileSync(path.join(dataDir, "viankax-demo.json"), JSON.stringify(store, null, 2));
console.log(`Seeded Metro Guard Security demo data: ${applicants.length} applicants, ${jobs.length} jobs, ${references.length} references.`);
