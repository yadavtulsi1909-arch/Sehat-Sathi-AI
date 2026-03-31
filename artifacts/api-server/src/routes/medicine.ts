import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { getMedicineInfo, analyzeMedicineFromImage } from "../lib/ai";

const router: IRouter = Router();

router.get("/medicine/search", async (req, res): Promise<void> => {
  const name = req.query.name as string;
  const language = (req.query.language as string) || "en";

  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "name query parameter is required" });
    return;
  }

  try {
    const info = await getMedicineInfo(name, language);

    const [saved] = await db
      .insert(historyTable)
      .values({
        type: "medicine",
        title: name,
        content: JSON.stringify(info),
        language,
      })
      .returning();

    res.json({
      id: saved.id,
      name,
      genericName: info.genericName,
      uses: info.uses,
      dosage: info.dosage,
      sideEffects: info.sideEffects,
      precautions: info.precautions,
      interactions: info.interactions,
      language,
      disclaimer: info.disclaimer,
    });
  } catch (err) {
    req.log.error({ err }, "Error searching medicine");
    res.status(500).json({ error: "Failed to retrieve medicine information" });
  }
});

router.post("/medicine/analyze-image", async (req, res): Promise<void> => {
  const { imageBase64, language = "en" } = req.body;

  if (!imageBase64 || typeof imageBase64 !== "string") {
    res.status(400).json({ error: "imageBase64 is required" });
    return;
  }

  try {
    const info = await analyzeMedicineFromImage(imageBase64, language);

    const [saved] = await db
      .insert(historyTable)
      .values({
        type: "medicine",
        title: info.name,
        content: JSON.stringify(info),
        language,
      })
      .returning();

    res.json({
      id: saved.id,
      name: info.name,
      genericName: info.genericName,
      uses: info.uses,
      dosage: info.dosage,
      sideEffects: info.sideEffects,
      precautions: info.precautions,
      interactions: info.interactions,
      language,
      disclaimer: info.disclaimer,
    });
  } catch (err) {
    req.log.error({ err }, "Error analyzing medicine image");
    res.status(500).json({ error: "Failed to analyze medicine image" });
  }
});

export default router;
