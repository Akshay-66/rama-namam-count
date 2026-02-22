"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 1. Delete a devotee and all their chant logs
export async function deleteDevotee(id: string) {
  try {
    // First, delete logs (Postgres requirement for relations)
    await prisma.chantLog.deleteMany({ where: { devoteeId: id } });
    // Then delete the devotee
    await prisma.devotee.delete({ where: { id } });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

// 2. Manually edit/correct a devotee's count
export async function manualUpdateCount(id: string, newTotal: number) {
  try {
    await prisma.devotee.update({
      where: { id },
      data: { totalCount: newTotal },
    });

    // We also need to recalculate the Global Total to keep it accurate
    const allDevotees = await prisma.devotee.findMany();
    const sum = allDevotees.reduce((acc, curr) => acc + curr.totalCount, 0);

    await prisma.globalMetrics.update({
      where: { id: "global" },
      data: { totalCount: sum },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function addDevotee(
  nameEn: string,
  nameTa: string,
  initialCount: number,
) {
  try {
    await prisma.devotee.create({
      data: {
        nameEn,
        nameTa,
        totalCount: initialCount,
      },
    });
    revalidatePath("/admin"); // Refreshes the admin page
    revalidatePath("/"); // Refreshes the main devotee page
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false };
  }
}

export async function updateTarget(newTarget: number) {
  try {
    await prisma.globalMetrics.upsert({
      where: { id: "global" },
      update: { targetCount: newTarget },
      create: { id: "global", targetCount: newTarget, totalCount: 0 },
    });
    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}
