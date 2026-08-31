import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "./dashboard-sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Belt-and-suspenders: middleware already protects /dashboard, but a
  // Server Component shouldn't assume the caller. Redundant, cheap, safe.
  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div className="marketing-theme flex min-h-full flex-1 bg-background text-foreground">
      <DashboardSidebar userEmail={user.email ?? ""} />
      <main className="flex-1 overflow-x-hidden px-8 py-8">{children}</main>
    </div>
  );
}
