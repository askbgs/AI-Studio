import { requireAdmin } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getProviderStatusSummary } from "@/lib/ai/registry";
import { AdminPanelClient } from "@/components/dashboard/admin-panel-client";

export default async function AdminPage() {
  await requireAdmin();

  const [users, models, totalUsers, totalGenerations, failedGenerations, errorLogs] =
    await Promise.all([
      prisma.user.findMany({
        include: {
          creditWallet: { select: { balance: true } },
          _count: { select: { generations: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.aIModel.findMany({ orderBy: { capability: "asc" } }),
      prisma.user.count(),
      prisma.generation.count(),
      prisma.generation.count({ where: { status: "FAILED" } }),
      prisma.generation.findMany({
        where: { status: "FAILED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          generationType: true,
          model: true,
          errorMessage: true,
          createdAt: true,
        },
      }),
    ]);

  const providers = getProviderStatusSummary();

  return (
    <AdminPanelClient
      users={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        balance: u.creditWallet?.balance ?? 0,
        generationCount: u._count.generations,
      }))}
      models={models}
      providers={providers}
      errorLogs={errorLogs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      }))}
      stats={{ totalUsers, totalGenerations, failedGenerations }}
    />
  );
}
