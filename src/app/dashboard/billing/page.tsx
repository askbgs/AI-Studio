import { Coins, CreditCard, History, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getUserCreditBalance } from "@/lib/credits";
import { formatCredits, formatRelativeDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Free Starter",
    price: "$0/mo",
    credits: "100 credits",
    desc: "Explore all studios and prompt tools.",
  },
  {
    name: "Pro Creator",
    price: "$29/mo",
    credits: "1,500 credits / month",
    desc: "Ideal for creators, freelancers, and growing brands.",
  },
  {
    name: "Studio Agency",
    price: "$79/mo",
    credits: "5,000 credits / month",
    desc: "High-volume image, video, and ad campaign production.",
  },
];

export default async function BillingPage() {
  const user = await requireUser();
  const [wallet, transactions, subscription] = await Promise.all([
    getUserCreditBalance(user.id),
    prisma.creditTransaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.subscription.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Coins className="h-6 w-6 text-cyan-400" />
          Credits &amp; Billing
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Monitor your credit balance, reservations, subscription plan, and transaction ledger.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Available Credits</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono text-cyan-400">
              {formatCredits(wallet.balance)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Reserved (In-Flight)</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono">{formatCredits(wallet.reserved)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Lifetime Spent</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono">{formatCredits(wallet.lifetimeSpent)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current Plan</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <p className="text-2xl font-bold">{subscription?.planName ?? "Free"}</p>
            <Badge variant="success">{subscription?.status ?? "ACTIVE"}</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Plans */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-indigo-400" />
            Subscription Plans
          </CardTitle>
          <CardDescription>
            Payment-ready billing architecture — connect Stripe or your preferred gateway to enable self-serve upgrades.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => {
            const isCurrent = (subscription?.planName ?? "Free").includes(plan.name.split(" ")[0]);
            return (
              <div
                key={plan.name}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{plan.name}</h3>
                    {isCurrent && <Badge variant="cyan">Active</Badge>}
                  </div>
                  <p className="text-2xl font-extrabold">{plan.price}</p>
                  <p className="text-xs font-medium text-cyan-400">{plan.credits}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{plan.desc}</p>
                </div>
                <Button variant={isCurrent ? "secondary" : "default"} disabled={isCurrent}>
                  <Sparkles className="h-4 w-4" />
                  {isCurrent ? "Current Plan" : "Contact / Upgrade"}
                </Button>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Transaction Ledger */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-cyan-400" />
            Credit Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No transactions recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 pr-4">Type</th>
                    <th className="py-2.5 pr-4">Description</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Balance After</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4">
                        <Badge variant="outline">{tx.type}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-xs text-[var(--text-secondary)]">
                        {tx.description}
                      </td>
                      <td
                        className={`py-3 pr-4 font-mono font-semibold ${
                          tx.amount >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                      </td>
                      <td className="py-3 pr-4 font-mono">{tx.balanceAfter}</td>
                      <td className="py-3 text-xs text-[var(--text-muted)]">
                        {formatRelativeDate(tx.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
