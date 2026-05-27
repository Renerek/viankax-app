import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Clock, FileCheck2, ShieldCheck } from "lucide-react";
import { submitApplicationAction } from "@/lib/actions";
import { getPublicJob } from "@/lib/data";
import { Button, Checkbox, Field, Panel, Select, TextArea } from "@/components/ui";

export default async function ApplyPage({ params }: { params: { companySlug: string; jobSlug: string } }) {
  const result = await getPublicJob(params.companySlug, params.jobSlug);
  if (!result) notFound();
  const { organization, job } = result;

  return (
    <main className="min-h-screen bg-[#f6f7f4]">
      <header className="border-b border-[#d9ded6] bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-5">
          <span className="grid h-11 w-11 place-items-center rounded-md text-white" style={{ background: organization.brandColor }}>
            <ShieldCheck aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#607069]">{organization.name}</p>
            <h1 className="text-2xl font-bold">{job.title}</h1>
          </div>
        </div>
      </header>
      <section className="mx-auto grid max-w-5xl gap-5 px-5 py-6 lg:grid-cols-[280px_1fr] lg:py-8">
        <aside className="lg:sticky lg:top-5 lg:self-start">
          <Panel className="p-4">
            <h2 className="font-semibold">Application checklist</h2>
            <div className="mt-4 grid gap-3 text-sm text-[#4a5b54]">
              <p className="flex gap-2"><Clock size={16} className="mt-0.5 text-[#0f766e]" aria-hidden /> Takes about 5 minutes</p>
              <p className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 text-[#0f766e]" aria-hidden /> Have your guard card/license ready</p>
              <p className="flex gap-2"><FileCheck2 size={16} className="mt-0.5 text-[#0f766e]" aria-hidden /> Add at least one work reference</p>
            </div>
          </Panel>
        </aside>
        <Panel className="p-5">
          <div className="mb-6 rounded-md bg-[#eef2ee] p-4 text-sm leading-6 text-[#4a5b54]">
            {job.description}
            <p className="mt-2 font-semibold">{job.location} · {job.employmentType}</p>
            {job.requiredLicense && <p className="mt-1">Required: {job.requiredLicense}</p>}
          </div>
          <form action={submitApplicationAction.bind(null, params.companySlug, job.id, organization.id)} className="grid gap-7">
            <Section title="Contact information">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="First name" name="firstName" required />
                <Field label="Last name" name="lastName" required />
                <Field label="Email" name="email" type="email" required />
                <Field label="Phone" name="phone" required />
              </div>
              <Field label="Address" name="address" placeholder="Street, city, state" />
            </Section>

            <Section title="Security qualifications">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Guard card/license number" name="guardCardNumber" placeholder="FL-D-000000" />
                <Field label="Issuing state" name="guardCardIssuingState" defaultValue="FL" />
                <Field label="License expiration date" name="licenseExpirationDate" type="date" />
                <Select label="Armed/unarmed preference" name="armedPreference" defaultValue="Unarmed">
                  <option>Unarmed</option>
                  <option>Armed</option>
                  <option>Either</option>
                </Select>
                <Field label="Shift availability" name="shiftAvailability" placeholder="Days, evenings, overnight, weekends" />
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <Checkbox label="Prior security experience" name="priorSecurityExperience" />
                <Checkbox label="Willing to work nights/weekends" name="nightsWeekends" />
                <Checkbox label="Reliable transportation" name="reliableTransportation" />
              </div>
            </Section>

            <Section title="Availability and experience">
              <TextArea label="Availability" name="availability" rows={3} />
              <TextArea label="Relevant experience" name="experience" rows={5} />
              <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35]">
                Resume upload placeholder
                <input className="rounded-md border border-[#cdd5cf] bg-white px-3 py-2 text-sm" name="resume" type="file" />
              </label>
            </Section>

            <Section title="References">
              {[1, 2, 3].map((index) => (
                <div className="grid gap-4 rounded-md border border-[#e2e7e2] p-4 md:grid-cols-3" key={index}>
                  <Field label={`Reference ${index} name`} name={`reference${index}Name`} required={index === 1} />
                  <Field label="Email" name={`reference${index}Email`} type="email" required={index === 1} />
                  <Field label="Phone" name={`reference${index}Phone`} />
                </div>
              ))}
            </Section>

            <div className="flex flex-col gap-3 border-t border-[#e2e7e2] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#607069]">Your application goes directly to the recruiter dashboard.</p>
              <Button>Submit application</Button>
            </div>
          </form>
        </Panel>
      </section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4">
      <legend className="mb-1 text-lg font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}
