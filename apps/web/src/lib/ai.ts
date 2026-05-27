import "server-only";

import type { ApplicantBundle } from "./types";
import { getLicenseState, missingApplicantItems, nextRecruiterAction } from "./workflow";

export type ApplicantSummary = {
  fit: string;
  missingDocuments: string[];
  riskFlags: string[];
  suggestedNextStep: string;
  licenseIssues: string[];
  referenceStatus: string;
  reliabilityConcerns: string[];
  suggestedRecruiterMessage: string;
};

export async function summarizeApplicant(bundle: ApplicantBundle): Promise<ApplicantSummary> {
  const { applicant, references } = bundle;
  const warningDays = bundle.organization.workflowSettings?.licenseExpirationWarningDays ?? 30;
  const license = getLicenseState(applicant, warningDays);
  const completedReferences = references.filter((reference) => reference.completedAt);
  const missingDocuments = missingApplicantItems(applicant, references);
  const licenseIssues = license.tone === "good" ? [] : [license.label, !applicant.guardCardIssuingState ? "Issuing state missing" : ""].filter(Boolean);
  const referenceStatus = `${completedReferences.length}/${references.length} references complete`;
  const reliabilityConcerns = [
    !applicant.reliableTransportation ? "Transportation not confirmed" : "",
    !applicant.nightsWeekends ? "Night/weekend availability not confirmed" : "",
    references.some((reference) => reference.wouldRehire === false) ? "One completed reference would not rehire" : "",
    completedReferences.some((reference) => (reference.reliabilityRating ?? 5) <= 2) ? "Low reliability rating from a reference" : ""
  ].filter(Boolean);

  const riskFlags = [
    ...licenseIssues,
    ...reliabilityConcerns,
    !applicant.onboardingComplete && applicant.status === "ONBOARDING" ? "Onboarding paperwork incomplete" : ""
  ].filter(Boolean);
  const suggestedNextStep = nextRecruiterAction(applicant, references, warningDays);

  return {
    fit: `${applicant.firstName} has a ${applicant.priorSecurityExperience ? "strong" : "developing"} security hiring profile for ${bundle.job.title}, with ${applicant.shiftAvailability || "availability still to confirm"}.`,
    missingDocuments,
    licenseIssues,
    referenceStatus,
    reliabilityConcerns,
    riskFlags,
    suggestedNextStep,
    suggestedRecruiterMessage: `Hi ${applicant.firstName}, this is Metro Guard Security. We reviewed your application for ${bundle.job.title}. Please send any missing license/reference items so we can keep your application moving.`
  };
}
