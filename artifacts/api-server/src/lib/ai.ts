import OpenAI from "openai";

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
