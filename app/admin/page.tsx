import { prisma } from "@/lib/prisma";
import AdminClientUI from "./AdminClientUI"; // We will create this next

export const dynamic = "force-dynamic"; // Ensures data is always fresh

export default async function AdminDashboard() {
  // Fetch REAL data from Supabase
  const devotees = await prisma.devotee.findMany({
    orderBy: { totalCount: "desc" },
  });

  const globalMetrics = (await prisma.globalMetrics.findUnique({
    where: { id: "global" },
  })) || { totalCount: 0, targetCount: 10000000 };

  const recentLogs = await prisma.chantLog.findMany({
    take: 100,
    orderBy: { timestamp: "desc" },
    include: { devotee: true },
  });

  return (
    <AdminClientUI
      devotees={devotees}
      metrics={globalMetrics}
      logs={recentLogs}
    />
  );
}
