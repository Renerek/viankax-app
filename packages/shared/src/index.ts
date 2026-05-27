export const applicantStatuses = [
  "APPLIED",
  "SCREENING",
  "REFERENCE_CHECK",
  "INTERVIEW",
  "ONBOARDING",
  "HIRED",
  "REJECTED"
] as const;

export type ApplicantStatus = (typeof applicantStatuses)[number];

export const userRoles = ["OWNER", "ADMIN", "RECRUITER"] as const;
export type UserRole = (typeof userRoles)[number];

export const messageEvents = [
  "APPLICATION_SUBMITTED",
  "REFERENCE_REQUEST_CREATED",
  "REFERENCE_COMPLETED",
  "REFERENCE_REMINDER_DUE",
  "APPLICANT_STATUS_CHANGED",
  "LICENSE_EXPIRATION_REMINDER_DUE"
] as const;

export type MessageEvent = (typeof messageEvents)[number];

export const messageStatuses = ["PENDING", "SENT", "FAILED"] as const;
export type MessageStatus = (typeof messageStatuses)[number];

export const employmentTypes = ["Full-time", "Part-time", "Contract", "Seasonal"] as const;
export type EmploymentType = (typeof employmentTypes)[number];

export type Rating = 1 | 2 | 3 | 4 | 5;

export const notificationProviders = ["mock", "resend", "twilio"] as const;
export type NotificationProvider = (typeof notificationProviders)[number];
