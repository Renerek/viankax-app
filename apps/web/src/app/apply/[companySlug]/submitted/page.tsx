import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function ApplicationSubmittedPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f4] px-5">
      <section className="max-w-md rounded-lg border border-[#d9ded6] bg-white p-6 text-center shadow-sm">
        <CheckCircle2 className="mx-auto text-[#0f766e]" size={42} aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">Application received</h1>
        <p className="mt-2 text-[#607069]">The recruiting team has your application and reference contacts. You can close this page.</p>
        <Link className="mt-6 inline-flex h-10 items-center rounded-md bg-[#0f766e] px-4 text-sm font-semibold text-white" href="/">
          Done
        </Link>
      </section>
    </main>
  );
}
