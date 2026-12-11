import { requireUser } from "@/lib/auth-helpers";
import { getUserCreditBalance } from "@/lib/credits";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const wallet = await getUserCreditBalance(user.id);

  return (
    <DashboardShell user={user} creditBalance={wallet.balance}>
      {children}
    </DashboardShell>
  );
}
