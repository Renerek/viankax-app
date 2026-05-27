import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getExportData } from "@/lib/data";

function csv(rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n");
}

export async function GET(_: Request, { params }: { params: { kind: string } }) {
  const user = await currentUser();
  const data = await getExportData(user.organizationId);
  const kind = params.kind;
  const rows =
    kind === "applicants"
      ? data.applicants.map((item) => ({ id: item.id, name: `${item.firstName} ${item.lastName}`, status: item.status, job: item.job?.title, license: item.licenseState.label, nextAction: item.nextAction }))
      : kind === "references"
        ? data.references.map((item) => ({ id: item.id, applicantId: item.applicantId, name: item.name, email: item.email, status: item.status, completedAt: item.completedAt ?? "" }))
        : kind === "messages"
          ? data.messages.map((item) => ({ id: item.id, event: item.event, channel: item.channel, recipient: item.recipient, status: item.status, provider: item.provider, response: item.providerResponse ?? "", createdAt: item.createdAt }))
          : kind === "onboarding"
            ? data.onboarding
            : [];

  if (!["applicants", "references", "messages", "onboarding"].includes(kind)) {
    return NextResponse.json({ error: "Unknown export" }, { status: 404 });
  }

  return new NextResponse(csv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="viankax-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`
    }
  });
}
