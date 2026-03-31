import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { analyzeSymptoms } from "../lib/ai";

const router: IRouter = Router();

router.post("/symptoms/analyze", async (req, res): Promise<void> => {
  const { symptoms, language = "en", age, gender } = req.body;

  if (!symptoms || typeof symptoms !== "string") {
    res.status(400).json({ error: "symptoms field is required" });
    return;
  }

  try {
    const analysis = await analyzeSymptoms(symptoms, language, age, gender);

    const [saved] = await db
      .insert(historyTable)
      .values({
        type: "symptom",
        title: symptoms.substring(0, 100),
        content: JSON.stringify(analysis),
        language,
      })
      .returning();

    res.json({
      id: saved.id,
      symptoms,
      possibleConditions: analysis.possibleConditions,
      severity: analysis.severity,
      recommendation: analysis.recommendation,
      disclaimer: analysis.disclaimer,
      language,
      analyzedAt: saved.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error analyzing symptoms");
    res.status(500).json({ error: "Failed to analyze symptoms" });
  }
});

export default router;
