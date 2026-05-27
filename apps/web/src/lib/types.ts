import type { ApplicantStatus, MessageEvent, MessageStatus, NotificationProvider, UserRole } from "@viankax/shared";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  industry: "security";
  brandColor: string;
  workflowSettings?: WorkflowSettings;
};

export type WorkflowSettings = {
  autoSendApplicationConfirmation: boolean;
  notifyRecruiterOnSubmission: boolean;
  autoSendReferenceRequests: boolean;
  sendReferenceReminder24h: boolean;
  sendFinalReferenceReminder72h: boolean;
  notifyRecruiterWhenReferencesComplete: boolean;
  referenceReminderHours: number;
  finalReferenceReminderHours: number;
  licenseExpirationWarningDays: number;
  recruiterDigestEmail: string;
  emailProvider: Extract<NotificationProvider, "mock" | "resend">;
  smsProvider: Extract<NotificationProvider, "mock" | "twilio">;
  enableSmsReferenceRequests: boolean;
};

export type User = {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: UserRole;
};

export type Job = {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  employmentType: string;
  requiredLicense?: string;
  isActive: boolean;
  workflowSettings?: Partial<WorkflowSettings>;
  createdAt: string;
};

export type Applicant = {
  id: string;
  organizationId: string;
  jobId: string;
  status: ApplicantStatus;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  availability: string;
  experience: string;
  resumeFileName?: string;
  guardCardNumber: string;
  guardCardIssuingState: string;
  licenseExpirationDate: string;
  priorSecurityExperience: boolean;
  armedPreference: string;
  shiftAvailability: string;
  nightsWeekends: boolean;
  reliableTransportation: boolean;
  documentsVerified: boolean;
  onboardingComplete: boolean;
  lastContactedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type ReferenceCheck = {
  id: string;
  organizationId: string;
  applicantId: string;
  name: string;
  email: string;
  phone: string;
  token: string;
  status: "PENDING" | "REQUESTED" | "REMINDER_SENT" | "FINAL_REMINDER_SENT" | "COMPLETED";
  relationship?: string;
  knownDuration?: string;
  reliabilityRating?: number;
  professionalismRating?: number;
  comments?: string;
  wouldRehire?: boolean;
  completedAt?: string;
  requestedAt?: string;
  lastReminderAt?: string;
  createdAt: string;
};

export type Note = {
  id: string;
  applicantId: string;
  authorId: string;
  body: string;
  createdAt: string;
};

export type OutboundMessage = {
  id: string;
  organizationId: string;
  applicantId?: string;
  referenceId?: string;
  event: MessageEvent;
  channel: "email" | "sms";
  recipient: string;
  subject?: string;
  body: string;
  status: MessageStatus;
  provider: NotificationProvider;
  providerResponse?: string;
  createdAt: string;
  sentAt?: string;
};

export type Interview = {
  id: string;
  organizationId: string;
  applicantId: string;
  token: string;
  proposedAt: string;
  type: "phone" | "virtual" | "in-person";
  notes: string;
  location: string;
  status: "PROPOSED" | "CONFIRMED" | "RESCHEDULE_REQUESTED";
  confirmedAt?: string;
  rescheduleRequestedAt?: string;
  createdAt: string;
};

export type OnboardingChecklist = {
  applicantId: string;
  resumeReceived: boolean;
  guardCardVerified: boolean;
  idReceived: boolean;
  referencesComplete: boolean;
  interviewComplete: boolean;
  backgroundCheckComplete: boolean;
  uniformSizeCollected: boolean;
  availabilityConfirmed: boolean;
  emergencyContactCollected: boolean;
};

export type ActivityLog = {
  id: string;
  organizationId: string;
  applicantId?: string;
  actorId?: string;
  event: string;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
};

export type DataStore = {
  organizations: Organization[];
  users: User[];
  jobs: Job[];
  applicants: Applicant[];
  references: ReferenceCheck[];
  notes: Note[];
  messages: OutboundMessage[];
  activities: ActivityLog[];
  interviews: Interview[];
  onboarding: OnboardingChecklist[];
};

export type ApplicantBundle = {
  organization: Organization;
  job: Job;
  applicant: Applicant;
  references: ReferenceCheck[];
  notes: Note[];
  messages: OutboundMessage[];
  activities: ActivityLog[];
  interviews: Interview[];
  onboarding: OnboardingChecklist;
};

export type ApplicantListItem = Applicant & {
  job?: Job;
  references: ReferenceCheck[];
  licenseState: LicenseState;
  missingItems: string[];
  nextAction: string;
};

export type LicenseState = {
  label: string;
  tone: "good" | "warn" | "bad";
  daysUntilExpiration?: number;
};
