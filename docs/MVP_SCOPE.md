# MVP Scope

## Included

- Organization tenant model with user roles: OWNER, ADMIN, RECRUITER.
- Company setup: name, slug, logo URL, industry default, brand color.
- Job postings with active/inactive state and public application URLs.
- Public applicant form with security-company fields.
- Applicant dashboard with search, status filter, missing license indicators, and reference progress.
- Applicant detail page with notes, activity timeline, status changes, messages, reference links, and AI mock summary.
- Reference check records with secure tokenized links.
- Mock automation service behavior stored as outbound messages.
- Prisma Postgres schema for production database implementation.

## Deferred

- Real authentication provider.
- Real file storage.
- Real email/SMS providers.
- Real OpenAI integration.
- Workflow builder.
- Payroll and scheduling.
- Background check and HRIS integrations.
