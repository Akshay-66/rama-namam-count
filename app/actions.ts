"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addChant(devoteeId: string, count: number) {
  try {
    // 1. Update the Devotee's individual total
    await prisma.devotee.update({
      where: { id: devoteeId },
      data: { totalCount: { increment: count } },
    });

    // 2. Create a log entry for the admin graph
    await prisma.chantLog.create({
      data: {
        devoteeId: devoteeId,
        countAdded: count,
      },
    });

    // 3. Update the Global Group Count
    await prisma.globalMetrics.update({
      where: { id: "global" },
      data: { totalCount: { increment: count } },
    });

    // 4. Refresh the page data automatically
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false };
  }
}
