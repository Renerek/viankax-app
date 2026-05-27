import { notFound } from "next/navigation";
import { completeReferenceAction } from "@/lib/actions";
import { getReferenceByToken } from "@/lib/data";
import { Button, Field, Panel, Select, TextArea } from "@/components/ui";

export default async function ReferencePage({ params }: { params: { token: string } }) {
  const result = await getReferenceByToken(params.token);
  if (!result) notFound();
  const { reference, applicant, organization, job } = result;

  return (
    <main className="min-h-screen bg-[#f6f7f4] px-5 py-8">
      <Panel className="mx-auto max-w-3xl p-5">
        <p className="text-sm font-semibold text-[#607069]">{organization.name}</p>
        <h1 className="mt-1 text-2xl font-bold">Reference check for {applicant.firstName} {applicant.lastName}</h1>
        <p className="mt-2 text-sm leading-6 text-[#4a5b54]">Role: {job.title}. Submitted by {reference.name}.</p>
        {reference.completedAt ? (
          <p className="mt-6 rounded-md bg-[#dff7ea] p-4 text-sm font-semibold text-[#17653c]">This reference has already been completed.</p>
        ) : (
          <form action={completeReferenceAction.bind(null, params.token)} className="mt-6 grid gap-4">
            <Field label="Relationship to applicant" name="relationship" required />
            <Field label="How long have you known them?" name="knownDuration" required />
            <div className="grid gap-4 md:grid-cols-2">
              <Select label="Reliability rating" name="reliabilityRating" defaultValue="4">
                {[1, 2, 3, 4, 5].map((rating) => <option key={rating}>{rating}</option>)}
              </Select>
              <Select label="Professionalism rating" name="professionalismRating" defaultValue="4">
                {[1, 2, 3, 4, 5].map((rating) => <option key={rating}>{rating}</option>)}
              </Select>
            </div>
            <Select label="Would you rehire this person?" name="wouldRehire" defaultValue="yes">
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </Select>
            <TextArea label="Comments" name="comments" rows={5} />
            <Button>Submit reference</Button>
          </form>
        )}
      </Panel>
    </main>
  );
}
