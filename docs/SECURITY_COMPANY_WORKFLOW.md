# Security Company Workflow

1. Recruiter signs into ViankaX.
2. Recruiter creates an active security job with location, employment type, and required license.
3. Recruiter shares `/apply/{companySlug}/{jobSlug}` through the company website, job boards, or direct messages.
4. Applicant submits contact details, availability, experience, guard card/license details, shift preferences, transportation confirmation, resume placeholder, and 1-3 references.
5. ViankaX creates the applicant under the correct organization and job with status `APPLIED`.
6. Recruiter reviews applicants, filters the pipeline, and opens applicant detail.
7. Recruiter sends mock reference requests. ViankaX logs outbound messages and exposes tokenized reference links.
8. Reference contact completes the secure form without an account.
9. ViankaX logs reference completion, updates activity, and marks reference progress.
10. Recruiter reviews the AI-style summary, missing documents, risk flags, notes, and timeline before moving the applicant to interview or onboarding.
