"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ApplicantStatus } from "@viankax/shared";
import { setSession, clearSession, currentUser } from "./auth";
import {
  addNote,
  completeReference,
  createApplicant,
  createJob,
  proposeInterview,
  remindReference,
  requestReferences,
  sendTestNotification,
  updateOnboardingItem,
  updateApplicantStatus,
  updateJobWorkflowSettings,
  updateOrganization,
  updateWorkflowSettings
} from "./data";
import { slugify } from "./format";
import type { OnboardingChecklist } from "./types";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function bool(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function uploadedFileName(value: FormDataEntryValue | null) {
  return typeof value === "object" && value !== null && "name" in value ? String(value.name || "") : "";
}

export async function loginAction(formData: FormData) {
  setSession(text(formData, "email") || "recruiter@metroguard.test");
  redirect("/dashboard");
}

export async function logoutAction() {
  clearSession();
  redirect("/login");
}

export async function createJobAction(formData: FormData) {
  const user = await currentUser();
  const title = text(formData, "title");
  await createJob(user.organizationId, {
    title,
    slug: text(formData, "slug") || slugify(title),
    description: text(formData, "description"),
    location: text(formData, "location"),
    employmentType: text(formData, "employmentType"),
    requiredLicense: text(formData, "requiredLicense"),
    isActive: bool(formData, "isActive"),
    workflowSettings: {}
  });
  revalidatePath("/dashboard/jobs");
  redirect("/dashboard/jobs");
}

export async function submitApplicationAction(companySlug: string, jobId: string, organizationId: string, formData: FormData) {
  const resumeFileName = uploadedFileName(formData.get("resume"));
  const applicant = await createApplicant(
    organizationId,
    jobId,
    {
      firstName: text(formData, "firstName"),
      lastName: text(formData, "lastName"),
      email: text(formData, "email"),
      phone: text(formData, "phone"),
      address: text(formData, "address"),
      availability: text(formData, "availability"),
      experience: text(formData, "experience"),
      resumeFileName: resumeFileName || undefined,
      guardCardNumber: text(formData, "guardCardNumber"),
      guardCardIssuingState: text(formData, "guardCardIssuingState") || "FL",
      licenseExpirationDate: text(formData, "licenseExpirationDate"),
      priorSecurityExperience: bool(formData, "priorSecurityExperience"),
      armedPreference: text(formData, "armedPreference"),
      shiftAvailability: text(formData, "shiftAvailability"),
      nightsWeekends: bool(formData, "nightsWeekends"),
      reliableTransportation: bool(formData, "reliableTransportation")
    },
    [1, 2, 3].map((index) => ({
      name: text(formData, `reference${index}Name`),
      email: text(formData, `reference${index}Email`),
      phone: text(formData, `reference${index}Phone`)
    }))
  );
  revalidatePath("/dashboard/applicants");
  redirect(`/apply/${companySlug}/submitted?applicant=${applicant.id}`);
}

export async function updateStatusAction(applicantId: string, formData: FormData) {
  const user = await currentUser();
  await updateApplicantStatus(user.organizationId, applicantId, user.id, text(formData, "status") as ApplicantStatus);
  revalidatePath(`/dashboard/applicants/${applicantId}`);
}

export async function addNoteAction(applicantId: string, formData: FormData) {
  const user = await currentUser();
  const body = text(formData, "body");
  if (body) await addNote(user.organizationId, applicantId, user.id, body);
  revalidatePath(`/dashboard/applicants/${applicantId}`);
}

export async function requestReferencesAction(applicantId: string) {
  const user = await currentUser();
  await requestReferences(user.organizationId, applicantId);
  revalidatePath(`/dashboard/applicants/${applicantId}`);
}

export async function remindReferenceAction(applicantId: string, referenceId: string, finalReminder = false) {
  const user = await currentUser();
  await remindReference(user.organizationId, applicantId, referenceId, finalReminder);
  revalidatePath(`/dashboard/applicants/${applicantId}`);
}

export async function completeReferenceAction(token: string, formData: FormData) {
  await completeReference(token, {
    relationship: text(formData, "relationship"),
    knownDuration: text(formData, "knownDuration"),
    reliabilityRating: Number(text(formData, "reliabilityRating")),
    professionalismRating: Number(text(formData, "professionalismRating")),
    comments: text(formData, "comments"),
    wouldRehire: text(formData, "wouldRehire") === "yes"
  });
  redirect(`/reference/${token}/submitted`);
}

export async function updateCompanyAction(formData: FormData) {
  const user = await currentUser();
  await updateOrganization(user.organizationId, {
    name: text(formData, "name"),
    slug: slugify(text(formData, "slug")),
    logoUrl: text(formData, "logoUrl"),
    brandColor: text(formData, "brandColor") || "#0f766e"
  });
  revalidatePath("/dashboard/settings");
}

export async function updateWorkflowSettingsAction(formData: FormData) {
  const user = await currentUser();
  await updateWorkflowSettings(user.organizationId, {
    autoSendApplicationConfirmation: bool(formData, "autoSendApplicationConfirmation"),
    notifyRecruiterOnSubmission: bool(formData, "notifyRecruiterOnSubmission"),
    autoSendReferenceRequests: bool(formData, "autoSendReferenceRequests"),
    sendReferenceReminder24h: bool(formData, "sendReferenceReminder24h"),
    sendFinalReferenceReminder72h: bool(formData, "sendFinalReferenceReminder72h"),
    notifyRecruiterWhenReferencesComplete: bool(formData, "notifyRecruiterWhenReferencesComplete"),
    referenceReminderHours: 24,
    finalReferenceReminderHours: 72,
    licenseExpirationWarningDays: Number(text(formData, "licenseExpirationWarningDays") || 45),
    recruiterDigestEmail: text(formData, "recruiterDigestEmail"),
    emailProvider: text(formData, "emailProvider") === "resend" ? "resend" : "mock",
    smsProvider: text(formData, "smsProvider") === "twilio" ? "twilio" : "mock",
    enableSmsReferenceRequests: bool(formData, "enableSmsReferenceRequests")
  });
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applicants");
}

export async function updateJobWorkflowSettingsAction(jobId: string, formData: FormData) {
  const user = await currentUser();
  await updateJobWorkflowSettings(user.organizationId, jobId, {
    autoSendApplicationConfirmation: bool(formData, "autoSendApplicationConfirmation"),
    notifyRecruiterOnSubmission: bool(formData, "notifyRecruiterOnSubmission"),
    autoSendReferenceRequests: bool(formData, "autoSendReferenceRequests"),
    sendReferenceReminder24h: bool(formData, "sendReferenceReminder24h"),
    sendFinalReferenceReminder72h: bool(formData, "sendFinalReferenceReminder72h"),
    notifyRecruiterWhenReferencesComplete: bool(formData, "notifyRecruiterWhenReferencesComplete")
  });
  revalidatePath("/dashboard/jobs");
}

export async function proposeInterviewAction(applicantId: string, formData: FormData) {
  const user = await currentUser();
  await proposeInterview(user.organizationId, applicantId, {
    proposedAt: text(formData, "proposedAt"),
    type: text(formData, "type") as "phone" | "virtual" | "in-person",
    notes: text(formData, "notes"),
    location: text(formData, "location")
  });
  revalidatePath(`/dashboard/applicants/${applicantId}`);
}

export async function updateOnboardingItemAction(applicantId: string, key: keyof Omit<OnboardingChecklist, "applicantId">, formData: FormData) {
  const user = await currentUser();
  await updateOnboardingItem(user.organizationId, applicantId, key, bool(formData, "complete"));
  revalidatePath(`/dashboard/applicants/${applicantId}`);
  revalidatePath("/dashboard");
}

export async function sendTestNotificationAction(channel: "email" | "sms", formData: FormData) {
  const user = await currentUser();
  await sendTestNotification(user.organizationId, channel, text(formData, channel === "email" ? "testEmail" : "testPhone"));
  revalidatePath("/dashboard/settings");
}

export async function respondToInterviewAction(token: string, response: "CONFIRMED" | "RESCHEDULE_REQUESTED") {
  const { respondToInterview } = await import("./data");
  await respondToInterview(token, response);
  redirect(`/interview/${token}/submitted`);
}
