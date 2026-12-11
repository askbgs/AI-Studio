import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { TemplatesBrowser } from "@/components/dashboard/templates-browser";

export default async function TemplatesPage() {
  await requireUser();
  const templates = await prisma.template.findMany({
    where: { isActive: true },
    orderBy: [{ isTrending: "desc" }, { createdAt: "desc" }],
  });

  return <TemplatesBrowser templates={templates} />;
}
