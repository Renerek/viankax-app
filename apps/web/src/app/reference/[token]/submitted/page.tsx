import { CheckCircle2 } from "lucide-react";

export default function ReferenceSubmittedPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f4] px-5">
      <section className="max-w-md rounded-lg border border-[#d9ded6] bg-white p-6 text-center shadow-sm">
        <CheckCircle2 className="mx-auto text-[#0f766e]" size={42} aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">Reference submitted</h1>
        <p className="mt-2 text-[#607069]">Thank you. The recruiter has been notified in ViankaX.</p>
      </section>
    </main>
  );
}
