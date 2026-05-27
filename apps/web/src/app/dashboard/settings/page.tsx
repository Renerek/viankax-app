import { sendTestNotificationAction, updateCompanyAction, updateWorkflowSettingsAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getOrganization } from "@/lib/data";
import { Button, Checkbox, Field, Panel, Select } from "@/components/ui";
import { defaultWorkflowSettings } from "@/lib/workflow";

export default async function SettingsPage() {
  const user = await requireUser();
  const organization = await getOrganization(user.organizationId);
  const settings = { ...defaultWorkflowSettings, ...organization.workflowSettings };

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[0.9fr_1.1fr]">
      <Panel className="p-5">
        <h1 className="text-2xl font-bold">Company setup</h1>
        <p className="mt-1 text-sm text-[#607069]">Branding basics for hosted application portals.</p>
        <form action={updateCompanyAction} className="mt-5 grid gap-4">
          <Field label="Company name" name="name" defaultValue={organization.name} required />
          <Field label="Slug" name="slug" defaultValue={organization.slug} required />
          <Field label="Logo URL" name="logoUrl" defaultValue={organization.logoUrl} />
          <Field label="Brand color" name="brandColor" type="color" defaultValue={organization.brandColor} />
          <Field label="Industry" name="industry" defaultValue="security" />
          <Button>Save company</Button>
        </form>
      </Panel>
      <Panel className="p-5">
        <h1 className="text-2xl font-bold">Workflow automation</h1>
        <p className="mt-1 text-sm text-[#607069]">Pilot-safe defaults for applicant follow-up, reference reminders, and license expiration tracking.</p>
        <form action={updateWorkflowSettingsAction} className="mt-5 grid gap-5">
          <div className="grid gap-3 rounded-md border border-[#e2e7e2] p-4">
            <Checkbox label="Send application confirmation emails" name="autoSendApplicationConfirmation" defaultChecked={settings.autoSendApplicationConfirmation} />
            <Checkbox label="Notify recruiter when a new application arrives" name="notifyRecruiterOnSubmission" defaultChecked={settings.notifyRecruiterOnSubmission} />
            <Checkbox label="Automatically send reference requests after application" name="autoSendReferenceRequests" defaultChecked={settings.autoSendReferenceRequests} />
            <Checkbox label="Send reference reminder after 24 hours" name="sendReferenceReminder24h" defaultChecked={settings.sendReferenceReminder24h} />
            <Checkbox label="Send final reference reminder after 72 hours" name="sendFinalReferenceReminder72h" defaultChecked={settings.sendFinalReferenceReminder72h} />
            <Checkbox label="Notify recruiter when all references are complete" name="notifyRecruiterWhenReferencesComplete" defaultChecked={settings.notifyRecruiterWhenReferencesComplete} />
            <Checkbox label="Send SMS reference requests when phone is provided" name="enableSmsReferenceRequests" defaultChecked={settings.enableSmsReferenceRequests} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="License warning window (days)" name="licenseExpirationWarningDays" type="number" defaultValue={String(settings.licenseExpirationWarningDays)} />
            <Field label="Recruiter digest email" name="recruiterDigestEmail" type="email" defaultValue={settings.recruiterDigestEmail} />
            <Select label="Email provider" name="emailProvider" defaultValue={settings.emailProvider}>
              <option value="mock">Mock logger</option>
              <option value="resend">Resend-ready</option>
            </Select>
            <Select label="SMS provider" name="smsProvider" defaultValue={settings.smsProvider}>
              <option value="mock">Mock logger</option>
              <option value="twilio">Twilio-ready</option>
            </Select>
          </div>
          <div className="rounded-md bg-[#f6f7f4] p-4 text-sm leading-6 text-[#4a5b54]">
            <span className="font-semibold text-[#0f766e]">TEST MODE.</span> Resend and Twilio adapters are wired behind provider interfaces. Without API keys, they safely log as mock messages. Test buttons send one message only and never expose secrets.
          </div>
          <Button>Save workflow</Button>
        </form>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <form action={sendTestNotificationAction.bind(null, "email")} className="grid gap-3 rounded-md border border-[#e2e7e2] p-4">
            <p className="font-semibold">Send Test Email</p>
            <Field label="Recipient email" name="testEmail" type="email" defaultValue={settings.recruiterDigestEmail} />
            <Button variant="secondary">Send Test Email</Button>
          </form>
          <form action={sendTestNotificationAction.bind(null, "sms")} className="grid gap-3 rounded-md border border-[#e2e7e2] p-4">
            <p className="font-semibold">Send Test SMS</p>
            <Field label="Recipient phone" name="testPhone" defaultValue="+14075550100" />
            <Button variant="secondary">Send Test SMS</Button>
          </form>
        </div>
      </Panel>
      <Panel className="p-5 lg:col-span-2">
        <h2 className="text-xl font-bold">Exports</h2>
        <p className="mt-1 text-sm text-[#607069]">Tenant-scoped CSV downloads for pilot reporting.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className="rounded-md border border-[#cbd5cf] px-4 py-2 text-sm font-semibold" href="/api/export/applicants">Applicants CSV</a>
          <a className="rounded-md border border-[#cbd5cf] px-4 py-2 text-sm font-semibold" href="/api/export/references">References CSV</a>
          <a className="rounded-md border border-[#cbd5cf] px-4 py-2 text-sm font-semibold" href="/api/export/messages">Message logs CSV</a>
          <a className="rounded-md border border-[#cbd5cf] px-4 py-2 text-sm font-semibold" href="/api/export/onboarding">Onboarding CSV</a>
        </div>
      </Panel>
    </main>
  );
}
