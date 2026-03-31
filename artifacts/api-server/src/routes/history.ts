import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { desc, eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/history", async (req, res): Promise<void> => {
  const type = (req.query.type as string) || "all";
  const limit = Math.min(parseInt((req.query.limit as string) || "20", 10), 100);

  try {
    let query = db.select().from(historyTable).$dynamic();

    if (type === "symptom") {
      query = query.where(eq(historyTable.type, "symptom"));
    } else if (type === "medicine") {
      query = query.where(eq(historyTable.type, "medicine"));
    }

    const entries = await query.orderBy(desc(historyTable.createdAt)).limit(limit);

    const total = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(historyTable)
      .then((rows) => rows[0]?.count || 0);

    res.json({
      entries: entries.map((e) => ({
        id: e.id,
        type: e.type,
        title: e.title,
        content: e.content,
        language: e.language,
        createdAt: e.createdAt,
      })),
      total,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching history");
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

router.post("/history", async (req, res): Promise<void> => {
  const { type, title, content, language = "en" } = req.body;

  if (!type || !title || content == null) {
    res.status(400).json({ error: "type, title, and content are required" });
    return;
  }

  try {
    const [entry] = await db
      .insert(historyTable)
      .values({ type, title, content, language })
      .returning();

    res.status(201).json({
      id: entry.id,
      type: entry.type,
      title: entry.title,
      content: entry.content,
      language: entry.language,
      createdAt: entry.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error adding history entry");
    res.status(500).json({ error: "Failed to add history entry" });
  }
});

router.delete("/history/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const [deleted] = await db
      .delete(historyTable)
      .where(eq(historyTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "History entry not found" });
      return;
    }

    res.json({ success: true, id });
  } catch (err) {
    req.log.error({ err }, "Error deleting history entry");
    res.status(500).json({ error: "Failed to delete history entry" });
  }
});

export default router;
