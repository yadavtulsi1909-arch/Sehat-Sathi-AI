import OpenAI, { toFile } from "openai";

if (!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || !process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
  throw new Error("OpenAI AI integration env vars are not set.");
}

export const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  cg: "Chhattisgarhi",
  bh: "Bhojpuri",
};

export async function analyzeSymptoms(
  symptoms: string,
  language: string = "en",
  age?: number | null,
  gender?: string | null
): Promise<{
  possibleConditions: Array<{ name: string; probability: "low" | "medium" | "high"; description: string }>;
  severity: "low" | "medium" | "high";
  recommendation: string;
  disclaimer: string;
}> {
  const langName = LANGUAGE_NAMES[language] || "English";
  const demographicInfo = [
    age ? `Age: ${age}` : null,
    gender ? `Gender: ${gender}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const prompt = `You are a helpful health information assistant. A user is describing their symptoms. Provide general health information in ${langName}.

User symptoms: "${symptoms}"
${demographicInfo ? `Demographics: ${demographicInfo}` : ""}

Respond ONLY with valid JSON in this exact format:
{
  "possibleConditions": [
    {
      "name": "condition name in ${langName}",
      "probability": "low|medium|high",
      "description": "brief description in ${langName}"
    }
  ],
  "severity": "low|medium|high",
  "recommendation": "general health recommendation in ${langName}",
  "disclaimer": "important medical disclaimer in ${langName}"
}

Rules:
- List 2-4 possible conditions
- severity should reflect urgency (high = seek immediate care, medium = see doctor soon, low = monitor at home)
- recommendation should be practical and caring
- Always include a disclaimer to consult a certified doctor
- All text content MUST be in ${langName}
- Return ONLY the JSON, no markdown, no extra text`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  try {
    const parsed = JSON.parse(content);
    return {
      possibleConditions: parsed.possibleConditions || [],
      severity: parsed.severity || "low",
      recommendation: parsed.recommendation || "",
      disclaimer: parsed.disclaimer || "Please consult a certified doctor for proper diagnosis.",
    };
  } catch {
    return {
      possibleConditions: [
        {
          name: "Unable to analyze",
          probability: "low" as const,
          description: "Please try describing your symptoms more clearly.",
        },
      ],
      severity: "low" as const,
      recommendation: "Please consult a healthcare professional.",
      disclaimer: "This is not medical advice. Please consult a certified doctor.",
    };
  }
}

export async function getMedicineInfo(
  medicineName: string,
  language: string = "en"
): Promise<{
  genericName: string;
  uses: string[];
  dosage: string;
  sideEffects: string[];
  precautions: string[];
  interactions: string[];
  disclaimer: string;
}> {
  const langName = LANGUAGE_NAMES[language] || "English";

  const prompt = `You are a helpful pharmacy information assistant. Provide general information about the medicine "${medicineName}" in ${langName}.

Respond ONLY with valid JSON in this exact format:
{
  "genericName": "generic/chemical name",
  "uses": ["use 1", "use 2", "use 3"],
  "dosage": "general dosage information",
  "sideEffects": ["side effect 1", "side effect 2", "side effect 3"],
  "precautions": ["precaution 1", "precaution 2"],
  "interactions": ["interaction 1", "interaction 2"],
  "disclaimer": "medical disclaimer in ${langName}"
}

Rules:
- All text content MUST be in ${langName}
- Provide accurate, helpful medical information
- Include 3-6 uses, 3-5 side effects, 2-4 precautions, 2-3 interactions
- Always include a disclaimer to consult a doctor or pharmacist
- Return ONLY the JSON, no markdown, no extra text`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  try {
    const parsed = JSON.parse(content);
    return {
      genericName: parsed.genericName || medicineName,
      uses: parsed.uses || [],
      dosage: parsed.dosage || "Consult your doctor for dosage.",
      sideEffects: parsed.sideEffects || [],
      precautions: parsed.precautions || [],
      interactions: parsed.interactions || [],
      disclaimer: parsed.disclaimer || "Please consult a certified doctor or pharmacist.",
    };
  } catch {
    return {
      genericName: medicineName,
      uses: [],
      dosage: "Consult your doctor.",
      sideEffects: [],
      precautions: [],
      interactions: [],
      disclaimer: "Unable to retrieve medicine information. Please consult a certified pharmacist or doctor.",
    };
  }
}

export async function analyzeMedicineFromImage(
  imageBase64: string,
  language: string = "en"
): Promise<{
  name: string;
  genericName: string;
  uses: string[];
  dosage: string;
  sideEffects: string[];
  precautions: string[];
  interactions: string[];
  disclaimer: string;
}> {
  const langName = LANGUAGE_NAMES[language] || "English";

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
          },
          {
            type: "text",
            text: `You are a helpful pharmacy information assistant. Look at this medicine image and identify the medicine. Then provide complete information in ${langName}.

Respond ONLY with valid JSON in this exact format:
{
  "name": "medicine name as visible on image",
  "genericName": "generic/chemical name",
  "uses": ["use 1", "use 2"],
  "dosage": "general dosage information",
  "sideEffects": ["side effect 1", "side effect 2"],
  "precautions": ["precaution 1", "precaution 2"],
  "interactions": ["interaction 1", "interaction 2"],
  "disclaimer": "medical disclaimer in ${langName}"
}

Rules:
- All content MUST be in ${langName}
- If medicine cannot be identified, say "Unknown Medicine" for name and provide general advice
- Return ONLY valid JSON, no markdown`,
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    const parsed = JSON.parse(content);
    return {
      name: parsed.name || "Unknown Medicine",
      genericName: parsed.genericName || "",
      uses: parsed.uses || [],
      dosage: parsed.dosage || "Consult your doctor.",
      sideEffects: parsed.sideEffects || [],
      precautions: parsed.precautions || [],
      interactions: parsed.interactions || [],
      disclaimer: parsed.disclaimer || "Please consult a certified pharmacist or doctor.",
    };
  } catch {
    return {
      name: "Unknown Medicine",
      genericName: "",
      uses: [],
      dosage: "Consult your doctor.",
      sideEffects: [],
      precautions: [],
      interactions: [],
      disclaimer: "Could not analyze the image. Please consult a pharmacist.",
    };
  }
}

export async function analyzeMedicalReport(
  text: string | null | undefined,
  imageBase64: string | null | undefined,
  language: string = "en"
): Promise<{
  summary: string;
  findings: Array<{ name: string; value: string; status: "normal" | "abnormal" | "borderline"; explanation: string }>;
  normalValues: string[];
  abnormalValues: string[];
  recommendations: string;
  disclaimer: string;
}> {
  const langName = LANGUAGE_NAMES[language] || "English";

  const jsonFormat = `{
  "summary": "brief overall summary in ${langName}",
  "findings": [
    {
      "name": "test/parameter name",
      "value": "reported value",
      "status": "normal|abnormal|borderline",
      "explanation": "what this means in ${langName}"
    }
  ],
  "normalValues": ["parameter 1 is normal", "parameter 2 is normal"],
  "abnormalValues": ["parameter X is high/low - brief note"],
  "recommendations": "what the patient should do next in ${langName}",
  "disclaimer": "disclaimer in ${langName}"
}`;

  let messages: OpenAI.ChatCompletionMessageParam[];

  if (imageBase64) {
    messages = [
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
          },
          {
            type: "text",
            text: `You are a helpful medical report interpreter. Look at this medical report image and explain it to the patient in simple ${langName} language.
${text ? `Additional context from the patient: "${text}"` : ""}

Respond ONLY with valid JSON:
${jsonFormat}

Rules:
- Use simple, easy-to-understand language in ${langName}
- Explain medical terms clearly
- Highlight any concerning values
- Always recommend consulting a doctor
- Return ONLY valid JSON, no markdown`,
          },
        ],
      },
    ];
  } else {
    messages = [
      {
        role: "user",
        content: `You are a helpful medical report interpreter. Explain this medical report to the patient in simple ${langName} language.

Medical report text:
"${text}"

Respond ONLY with valid JSON:
${jsonFormat}

Rules:
- Use simple, easy-to-understand language in ${langName}
- Explain medical terms clearly
- Highlight any concerning values
- Always recommend consulting a doctor
- Return ONLY valid JSON, no markdown`,
      },
    ];
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  try {
    const parsed = JSON.parse(content);
    return {
      summary: parsed.summary || "Unable to analyze report.",
      findings: parsed.findings || [],
      normalValues: parsed.normalValues || [],
      abnormalValues: parsed.abnormalValues || [],
      recommendations: parsed.recommendations || "Please consult your doctor.",
      disclaimer: parsed.disclaimer || "This is AI-generated analysis. Please consult a certified doctor.",
    };
  } catch {
    return {
      summary: "Could not analyze the report. Please try again.",
      findings: [],
      normalValues: [],
      abnormalValues: [],
      recommendations: "Please consult your doctor.",
      disclaimer: "This is AI-generated analysis. Please consult a certified doctor.",
    };
  }
}

export async function voiceChatHealth(
  audioBuffer: Buffer,
  audioFormat: "wav" | "mp3" | "webm",
  language: string = "en"
): Promise<{
  transcription: string;
  response: string;
  audioBase64: string;
}> {
  const langName = LANGUAGE_NAMES[language] || "English";

  const file = await toFile(audioBuffer, `audio.${audioFormat}`, { type: `audio/${audioFormat}` });
  let transcription = "";
  try {
    const transcribeRes = await openai.audio.transcriptions.create({
      file,
      model: "gpt-4o-mini-transcribe",
      response_format: "json",
    });
    transcription = transcribeRes.text || "";
  } catch {
    transcription = "";
  }

  const textToProcess = transcription || "Hello, I have a health question.";

  const healthResponse = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "system",
        content: `You are Sehat Saathi, a caring and knowledgeable health companion. Respond in ${langName} language. Keep responses concise (2-4 sentences), warm, and helpful. Always remind users to consult a doctor for serious concerns.`,
      },
      { role: "user", content: textToProcess },
    ],
  });
  const responseText = healthResponse.choices[0]?.message?.content || "I'm here to help with your health questions.";

  let audioBase64 = "";
  try {
    const ttsResponse = await openai.chat.completions.create({
      model: "gpt-audio",
      modalities: ["text", "audio"],
      audio: { voice: "nova", format: "mp3" },
      messages: [
        {
          role: "system",
          content: `You are a text-to-speech assistant. Repeat the following text exactly as given in ${langName}.`,
        },
        { role: "user", content: `Please say this: ${responseText}` },
      ],
    } as Parameters<typeof openai.chat.completions.create>[0]);
    const audioData = (ttsResponse.choices[0]?.message as unknown as { audio?: { data?: string } })?.audio?.data;
    audioBase64 = audioData || "";
  } catch {
    audioBase64 = "";
  }

  return { transcription, response: responseText, audioBase64 };
}
