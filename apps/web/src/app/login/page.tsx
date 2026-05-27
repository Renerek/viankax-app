import { ShieldCheck } from "lucide-react";
import { loginAction } from "@/lib/actions";
import { Button, Field, Panel, Shell } from "@/components/ui";

export default function LoginPage() {
  return (
    <Shell>
      <main className="mx-auto grid min-h-screen max-w-md content-center px-5">
        <Panel className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-md bg-[#0f766e] text-white">
              <ShieldCheck aria-hidden />
            </span>
            <div>
              <h1 className="text-2xl font-bold">ViankaX recruiter login</h1>
              <p className="text-sm text-[#607069]">Demo tenant: Metro Guard Security</p>
            </div>
          </div>
          <div className="mb-5 rounded-md bg-[#f6f7f4] p-3 text-sm leading-6 text-[#4a5b54]">
            Use the demo account to review applicants, references, license alerts, automation logs, and AI-style summaries.
          </div>
          <form action={loginAction} className="grid gap-4">
            <Field label="Email" name="email" type="email" defaultValue="recruiter@metroguard.test" required />
            <Field label="Password" name="password" type="password" defaultValue="demo-password" required />
            <Button>Sign in</Button>
          </form>
        </Panel>
      </main>
    </Shell>
  );
}
