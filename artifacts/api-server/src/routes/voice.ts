import { Router, type IRouter } from "express";
import { db, historyTable } from "@workspace/db";
import { voiceChatHealth } from "../lib/ai";

const router: IRouter = Router();

router.post("/voice/chat", async (req, res): Promise<void> => {
  const { audioBase64, audioFormat = "webm", language = "en" } = req.body;

  if (!audioBase64 || typeof audioBase64 !== "string") {
    res.status(400).json({ error: "audioBase64 is required" });
    return;
  }

  try {
    const audioBuffer = Buffer.from(audioBase64, "base64");
    const validFormat = (["wav", "mp3", "webm"].includes(audioFormat) ? audioFormat : "webm") as "wav" | "mp3" | "webm";
    const result = await voiceChatHealth(audioBuffer, validFormat, language);

    await db.insert(historyTable).values({
      type: "symptom",
      title: result.transcription ? result.transcription.substring(0, 100) : "Voice Query",
      content: JSON.stringify({ transcription: result.transcription, response: result.response }),
      language,
    });

    res.json({
      transcription: result.transcription,
      response: result.response,
      audioBase64: result.audioBase64,
      language,
    });
  } catch (err) {
    req.log.error({ err }, "Error processing voice chat");
    res.status(500).json({ error: "Failed to process voice message" });
  }
});

export default router;
