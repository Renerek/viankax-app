import type { ReactNode } from "react";
import { RecruiterNav } from "@/components/nav";
import { getOrganization } from "@/lib/data";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const organization = await getOrganization(user.organizationId);

  return (
    <div className="min-h-screen bg-[#f6f7f4]">
      <RecruiterNav organization={organization} user={user} />
      {children}
    </div>
  );
}
