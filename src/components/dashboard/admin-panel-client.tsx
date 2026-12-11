"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Coins, Search, Shield, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  role: string;
  status: string;
  balance: number;
  generationCount: number;
}

interface AdminModelRow {
  id: string;
  modelKey: string;
  displayName: string;
  capability: string;
  creditCost: number;
  isEnabled: boolean;
}

interface ProviderStatusRow {
  name: string;
  displayName: string;
  configured: boolean;
  capabilities: string[];
}

interface ErrorLogRow {
  id: string;
  generationType: string;
  model: string;
  errorMessage: string | null;
  createdAt: string;
}

export function AdminPanelClient({
  users,
  models,
  providers,
  errorLogs,
  stats,
}: {
  users: AdminUserRow[];
  models: AdminModelRow[];
  providers: ProviderStatusRow[];
  errorLogs: ErrorLogRow[];
  stats: { totalUsers: number; totalGenerations: number; failedGenerations: number };
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      u.email.toLowerCase().includes(q) ||
      (u.name ?? "").toLowerCase().includes(q)
    );
  });

  const adjustCredits = async (targetUserId: string, delta: number) => {
    setBusyId(targetUserId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId,
          creditDelta: delta,
          reason: `Admin grant (${delta > 0 ? `+${delta}` : delta})`,
        }),
      });
      if (res.ok) {
        toast.success(`Adjusted credits by ${delta}`);
        router.refresh();
      } else {
        toast.error("Failed to adjust credits.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = async (u: AdminUserRow) => {
    const nextStatus = u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setBusyId(u.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: u.id, status: nextStatus }),
      });
      if (res.ok) {
        toast.success(`User marked ${nextStatus}`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const toggleModel = async (m: AdminModelRow) => {
    const res = await fetch("/api/admin/models", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modelId: m.id, isEnabled: !m.isEnabled }),
    });
    if (res.ok) {
      toast.success(`${m.displayName} ${!m.isEnabled ? "enabled" : "disabled"}`);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-pink-400" />
            Admin Control Panel
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage users, credits, AI providers, models, and generation health.
          </p>
        </div>
        <Badge variant="magenta">Admin Role Verified</Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono">{stats.totalUsers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Generations</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono">{stats.totalGenerations}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Failed Generations</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold font-mono text-rose-400">
              {stats.failedGenerations}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Provider Status */}
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Configuration Status</CardTitle>
          <CardDescription>
            Server environment key checks (API keys are never exposed to the browser)
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {providers.map((p) => (
            <div
              key={p.name}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{p.displayName}</p>
                <Badge variant={p.configured ? "success" : "warning"}>
                  {p.configured ? "Configured" : "Not Set"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{p.capabilities.join(" • ")}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* User Management */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-cyan-400" />
              User Management &amp; Credits
            </CardTitle>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              type="search"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Credits</th>
                  <th className="py-2.5 pr-4">Generations</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{u.name || "Unnamed"}</p>
                      <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.role === "ADMIN" ? "magenta" : "outline"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.status === "ACTIVE" ? "success" : "destructive"}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-mono">{u.balance}</td>
                    <td className="py-3 pr-4 font-mono">{u.generationCount}</td>
                    <td className="py-3 flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busyId === u.id}
                        onClick={() => adjustCredits(u.id, 100)}
                      >
                        <Coins className="h-3.5 w-3.5 text-cyan-400" />
                        +100
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === u.id}
                        onClick={() => toggleStatus(u)}
                      >
                        {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Model Configuration & Error Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Model Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {models.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">{m.displayName}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {m.capability} • {m.creditCost} credits
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={m.isEnabled ? "secondary" : "outline"}
                  onClick={() => toggleModel(m)}
                >
                  {m.isEnabled ? "Enabled" : "Disabled"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Generation Error Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {errorLogs.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No failed generations logged.</p>
            ) : (
              errorLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-rose-300">
                      {log.generationType} ({log.model})
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[var(--text-secondary)]">{log.errorMessage}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
