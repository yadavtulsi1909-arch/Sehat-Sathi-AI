import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { eq, sql, desc, gte } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  try {
    const [totals] = await db
      .select({
        totalSymptomChecks: sql<number>`cast(count(*) filter (where ${historyTable.type} = 'symptom') as int)`,
        totalMedicineSearches: sql<number>`cast(count(*) filter (where ${historyTable.type} = 'medicine') as int)`,
      })
      .from(historyTable);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [recentRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(historyTable)
      .where(gte(historyTable.createdAt, sevenDaysAgo));

    const mostCommonSymptomRow = await db
      .select({ title: historyTable.title, count: sql<number>`cast(count(*) as int)` })
      .from(historyTable)
      .where(eq(historyTable.type, "symptom"))
      .groupBy(historyTable.title)
      .orderBy(desc(sql`count(*)`))
      .limit(1);

    const mostSearchedMedicineRow = await db
      .select({ title: historyTable.title, count: sql<number>`cast(count(*) as int)` })
      .from(historyTable)
      .where(eq(historyTable.type, "medicine"))
      .groupBy(historyTable.title)
      .orderBy(desc(sql`count(*)`))
      .limit(1);

    res.json({
      totalSymptomChecks: totals?.totalSymptomChecks || 0,
      totalMedicineSearches: totals?.totalMedicineSearches || 0,
      recentChecks: recentRow?.count || 0,
      mostCommonSymptom: mostCommonSymptomRow[0]?.title || null,
      mostSearchedMedicine: mostSearchedMedicineRow[0]?.title || null,
    });
  } catch (err) {
    _req.log?.error?.({ err }, "Error fetching dashboard summary");
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

router.get("/dashboard/symptom-frequency", async (_req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        symptom: historyTable.title,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(historyTable)
      .where(eq(historyTable.type, "symptom"))
      .groupBy(historyTable.title)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    res.json({
      data: rows.map((r) => ({ symptom: r.symptom, count: r.count })),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch symptom frequency" });
  }
});

router.get("/dashboard/medicine-history", async (_req, res): Promise<void> => {
  try {
    const rows = await db
      .select({
        medicine: historyTable.title,
        count: sql<number>`cast(count(*) as int)`,
        lastSearched: sql<Date>`max(${historyTable.createdAt})`,
      })
      .from(historyTable)
      .where(eq(historyTable.type, "medicine"))
      .groupBy(historyTable.title)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    res.json({
      data: rows.map((r) => ({
        medicine: r.medicine,
        count: r.count,
        lastSearched: r.lastSearched,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch medicine history" });
  }
});

export default router;
