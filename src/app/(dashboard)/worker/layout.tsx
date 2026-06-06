import { requireWorker } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/shell";

export default async function WorkerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireWorker();
  return (
    <DashboardShell role="WORKER" fullName={user.fullName} username={user.username}>
      {children}
    </DashboardShell>
  );
}
