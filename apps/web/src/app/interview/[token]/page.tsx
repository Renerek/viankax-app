import { notFound } from "next/navigation";
import { respondToInterviewAction } from "@/lib/actions";
import { getInterviewByToken } from "@/lib/data";
import { Badge, Button, Panel } from "@/components/ui";
import { formatDate } from "@/lib/format";

export default async function InterviewPage({ params }: { params: { token: string } }) {
  const result = await getInterviewByToken(params.token);
  if (!result) notFound();
  const { interview, applicant, organization } = result;

  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f4] px-5 py-8">
      <Panel className="max-w-xl p-6">
        <Badge tone={interview.status === "CONFIRMED" ? "good" : interview.status === "RESCHEDULE_REQUESTED" ? "warn" : "neutral"}>{interview.status}</Badge>
        <h1 className="mt-4 text-2xl font-bold">{organization.name} interview confirmation</h1>
        <p className="mt-3 text-sm leading-6 text-[#4a5b54]">
          {applicant.firstName}, your {interview.type} interview is proposed for {formatDate(interview.proposedAt)}.
        </p>
        {interview.location && <p className="mt-2 text-sm text-[#607069]">Location/details: {interview.location}</p>}
        {interview.notes && <p className="mt-2 rounded-md bg-[#f6f7f4] p-3 text-sm text-[#4a5b54]">{interview.notes}</p>}
        {interview.status === "PROPOSED" ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <form action={respondToInterviewAction.bind(null, params.token, "CONFIRMED")}>
              <Button>Confirm interview</Button>
            </form>
            <form action={respondToInterviewAction.bind(null, params.token, "RESCHEDULE_REQUESTED")}>
              <Button variant="secondary">Request reschedule</Button>
            </form>
          </div>
        ) : (
          <p className="mt-6 rounded-md bg-[#e3f3ee] p-4 text-sm font-semibold text-[#175c52]">Your response has been recorded. The recruiter can see it in ViankaX.</p>
        )}
      </Panel>
    </main>
  );
}
