import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getUserCreditBalance } from "@/lib/credits";
import { formatCredits, formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { Settings } from "lucide-react";

export default async function SettingsPage() {
  const authUser = await requireUser();
  const [user, wallet, subscription] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: authUser.id } }),
    getUserCreditBalance(authUser.id),
    prisma.subscription.findFirst({
      where: { userId: authUser.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6 text-cyan-400" />
          Account Settings
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your profile, subscription overview, and studio preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Profile Summary</CardTitle>
            <CardDescription>Account metadata and plan details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-secondary)]">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-secondary)]">Role</span>
              <Badge variant={user.role === "ADMIN" ? "magenta" : "default"}>
                {user.role}
              </Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-secondary)]">Member Since</span>
              <span>{formatDate(user.createdAt)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-secondary)]">Subscription Plan</span>
              <Badge variant="cyan">{subscription?.planName ?? "Free"}</Badge>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[var(--text-secondary)]">Available Credits</span>
              <span className="font-mono font-bold text-cyan-400">
                {formatCredits(wallet.balance)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Update Profile</CardTitle>
            <CardDescription>Changes are persisted to PostgreSQL</CardDescription>
          </CardHeader>
          <CardContent>
            <SettingsForm initialName={user.name || ""} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
