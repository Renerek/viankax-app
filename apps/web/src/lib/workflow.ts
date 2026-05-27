import "server-only";

import type { Applicant, LicenseState, ReferenceCheck, WorkflowSettings } from "./types";

export const defaultWorkflowSettings: WorkflowSettings = {
  autoSendApplicationConfirmation: true,
  notifyRecruiterOnSubmission: true,
  autoSendReferenceRequests: false,
  sendReferenceReminder24h: true,
  sendFinalReferenceReminder72h: true,
  notifyRecruiterWhenReferencesComplete: true,
  referenceReminderHours: 24,
  finalReferenceReminderHours: 72,
  licenseExpirationWarningDays: 30,
  recruiterDigestEmail: "recruiter@metroguard.test",
  emailProvider: "mock",
  smsProvider: "mock",
  enableSmsReferenceRequests: false
};

export function getLicenseState(applicant: Pick<Applicant, "guardCardNumber" | "licenseExpirationDate">, warningDays = 45): LicenseState {
  if (!applicant.guardCardNumber) return { label: "License missing", tone: "bad" };
  if (!applicant.licenseExpirationDate) return { label: "Expiration missing", tone: "warn" };

  const expires = new Date(`${applicant.licenseExpirationDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilExpiration = Math.ceil((expires.getTime() - today.getTime()) / 86400000);

  if (daysUntilExpiration < 0) return { label: "License expired", tone: "bad", daysUntilExpiration };
  if (daysUntilExpiration <= warningDays) return { label: `Expires in ${daysUntilExpiration} days`, tone: "warn", daysUntilExpiration };
  return { label: "License current", tone: "good", daysUntilExpiration };
}

export function missingApplicantItems(applicant: Applicant, references: ReferenceCheck[]) {
  return [
    !applicant.resumeFileName ? "Resume" : "",
    !applicant.guardCardNumber ? "Guard card/license" : "",
    !applicant.licenseExpirationDate ? "License expiration" : "",
    references.length === 0 ? "Reference contact" : "",
    references.some((reference) => !reference.completedAt) ? "Completed references" : "",
    !applicant.reliableTransportation ? "Transportation confirmation" : "",
    !applicant.onboardingComplete ? "Onboarding paperwork" : ""
  ].filter(Boolean);
}

export function nextRecruiterAction(applicant: Applicant, references: ReferenceCheck[], warningDays: number) {
  const license = getLicenseState(applicant, warningDays);
  if (license.tone === "bad") return "Collect valid guard card";
  if (!applicant.resumeFileName) return "Request resume";
  if (references.some((reference) => !reference.completedAt)) return "Follow up on references";
  if (license.tone === "warn") return "Verify license renewal timing";
  if (!applicant.onboardingComplete && applicant.status === "ONBOARDING") return "Collect onboarding paperwork";
  if (applicant.status === "APPLIED") return "Start screening";
  if (applicant.status === "REFERENCE_CHECK") return "Review completed references";
  return "Keep pipeline updated";
}
