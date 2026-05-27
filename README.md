# ViankaX

ViankaX is a web-based AI hiring and workforce automation MVP for security companies.

## Quick start

```bash
npm install
npm run seed:demo
npm run dev
```

Open `http://localhost:3000`.

Reset local demo data at any time:

```bash
npm run reset:demo
```

Demo recruiter logins:

- Email: `recruiter@metroguard.test`
- Password: any value
- Email: `admin@metroguard.test`
- Password: any value

Demo URLs:

- Recruiter dashboard: `/dashboard`
- Demo walkthrough: `/demo`
- Internal sales script: `/demo/script`
- `/apply/metro-guard/security-officer`
- `/apply/metro-guard/event-security-guard`
- `/apply/metro-guard/security-shift-supervisor`
- Export applicants: `/api/export/applicants`
- Export references: `/api/export/references`
- Export message logs: `/api/export/messages`
- Export onboarding: `/api/export/onboarding`

## Demo Flow

1. Open `/demo/script` for the live talk track.
2. Open `/dashboard` to show the recruiter queue, license alerts, and pending references.
3. Open `/dashboard/applicants` and filter by license attention or pending references.
4. Open an applicant detail page to show AI summary, references, interview scheduling, onboarding checklist, message logs, and timeline.
5. Open `/dashboard/settings` to show workflow automation, TEST MODE messaging, and CSV exports.

## 10-Minute Brother Demo Script

1. Start at `/demo`.
   Say: “ViankaX helps a security company keep hiring from turning into spreadsheets, texts, and missed follow-ups.”

2. Click `Start demo` to open `/dashboard`.
   Say: “This is the recruiter home base. The first thing they see is applicant volume, open jobs, missing licenses, pending references, and today’s queue.”

3. Open `/dashboard/applicants`.
   Action: filter by `License attention`, then `Pending references`.
   Say: “Security hiring has special risk: expired guard cards, missing license info, no transportation confirmation, and references that stall.”

4. Open `Jordan Miles` or `Priya Nair`.
   Say: “The applicant detail page pulls together the whole hiring file: application, guard-card status, references, notes, timeline, message logs, onboarding, and AI-style summary.”

5. In the applicant detail page, show References.
   Action: point to `Secure reference link`, `Send reminder`, and `Final reminder`.
   Say: “References do not need accounts. ViankaX creates secure links and logs every mocked email/SMS action.”

6. Show Interview scheduling.
   Action: point to date/time, interview type, and confirmation link.
   Say: “This is intentionally lightweight. No calendar integration yet, just enough to propose and confirm interviews during a pilot.”

7. Show Onboarding checklist.
   Action: toggle one item if useful.
   Say: “Before someone is marked hired, recruiters can see what is blocking readiness: ID, references, background check, uniform size, availability, emergency contact.”

8. Show AI summary.
   Say: “No real OpenAI integration yet. This local mock summary is deterministic and explains fit, missing documents, license issues, reliability concerns, and the next recruiter action.”

9. Open `/dashboard/settings`.
   Action: show workflow automation, TEST MODE email/SMS, and export buttons.
   Say: “Mock providers are default for safety, but Resend/Twilio test mode can be enabled with environment variables. CSV exports make pilot reporting easy.”

10. End at `/demo/script`.
   Say: “The pilot value is faster follow-up, fewer dropped applicants, better license visibility, and a clearer path from applied to ready-to-work.”

## Test Mode Messaging

Mock providers are the default. To test real provider wiring locally, set:

```bash
RESEND_API_KEY=""
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""
```

Then select `Resend-ready` or `Twilio-ready` in `/dashboard/settings` and use `Send Test Email` or `Send Test SMS`. Test actions send a single message, log sanitized provider status only, and never display secrets.

## Interview Workflow

From an applicant detail page, recruiters can propose a phone, virtual, or in-person interview. ViankaX logs a mocked invite and creates a secure `/interview/{token}` page where applicants can confirm or request a reschedule.

## CSV Exports

CSV exports are tenant-scoped and available from `/dashboard/settings`:

- applicants
- references
- message logs
- onboarding checklist status

## MVP scope

- Multi-tenant organization model with role-ready users
- Company profile and branded public application pages
- Job creation and active/inactive controls
- Security-specific applicant intake
- Recruiter applicant dashboard, statuses, notes, timeline
- Tokenized reference response flow
- Mock email/SMS automation logs
- Mock AI applicant summary panel
- Prisma schema for the Postgres production model

The local demo uses a JSON-backed repository at `apps/web/.data/viankax-demo.json` so the MVP runs without requiring a database server. The Prisma schema in `apps/web/prisma/schema.prisma` is the intended database contract for the Postgres cutover.
