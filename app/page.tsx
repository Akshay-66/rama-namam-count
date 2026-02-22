import { prisma } from "@/lib/prisma";
import DevoteeClientUI from "./DevoteeClientUI";

export const dynamic = "force-dynamic"; // Ensures counts update instantly on refresh

export default async function HomePage() {
  // 1. Fetch real devotees from Supabase
  const devotees = await prisma.devotee.findMany({
    orderBy: { nameEn: "asc" },
  });

  // 2. Fetch global progress (with safety fallback)
  const globalMetrics = (await prisma.globalMetrics.findUnique({
    where: { id: "global" },
  })) || { totalCount: 0, targetCount: 10000000 };

  return (
    <DevoteeClientUI initialDevotees={devotees} globalMetrics={globalMetrics} />
  );
}
