import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { analyzeMedicalReport } from "../lib/ai";

const router: IRouter = Router();

router.post("/report/analyze", async (req, res): Promise<void> => {
  const { text, imageBase64, language = "en" } = req.body;

  if (!text && !imageBase64) {
    res.status(400).json({ error: "Provide either text or imageBase64 of the medical report." });
    return;
  }

  try {
    const analysis = await analyzeMedicalReport(text, imageBase64, language);

    const [saved] = await db
      .insert(historyTable)
      .values({
        type: "symptom",
        title: text ? text.substring(0, 80) : "Medical Report (Image)",
        content: JSON.stringify(analysis),
        language,
      })
      .returning();

    res.json({
      id: saved.id,
      summary: analysis.summary,
      findings: analysis.findings,
      normalValues: analysis.normalValues,
      abnormalValues: analysis.abnormalValues,
      recommendations: analysis.recommendations,
      disclaimer: analysis.disclaimer,
      language,
      analyzedAt: saved.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error analyzing medical report");
    res.status(500).json({ error: "Failed to analyze medical report" });
  }
});

export default router;
