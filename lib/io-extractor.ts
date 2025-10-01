import { SkillMatrix, SkillMatrixSchema } from "./schema";

const SYSTEM_PROMPT = `You are an expert job description analyzer. Extract structured information from job descriptions and return ONLY valid JSON matching this exact schema:\n\n{
  "title": "string",
  "seniority": "junior" | "mid" | "senior" | "lead" | "unknown",
  "skills": {
    "frontend": ["string"],
    "backend": ["string"],
    "devops": ["string"],
    "web3": ["string"],
    "other": ["string"]
  },
  "mustHave": ["string"],
  "niceToHave": ["string"],
  "salary": {
    "currency": "USD" | "EUR" | "PLN" | "GBP",
    "min": number,
    "max": number
  } | null,
  "summary": "string (max 60 words)"
}\n\nReturn ONLY the JSON object, no prose.`;

const FIX_PROMPT = `The previous JSON was invalid. Fix it to match the schema above and return ONLY valid JSON.`;

type IoNetCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  output_text?: string;
  text?: string;
  content?: string;
};

export async function extractWithIoNet(
  jobDescription: string
): Promise<SkillMatrix> {
  const token = process.env.IO_BEARER_TOKEN;
  if (!token) {
    throw new Error("IO_BEARER_TOKEN is not set");
  }

  const endpoint =
    "https://api.intelligence.io.solutions/api/v1/chat/completions";

  // First attempt
  const first = await fetch(endpoint, {
    method: "POST",
    headers: {
      accept: "application/json",
      "Bearer Token": token,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: jobDescription },
      ],
      temperature: 0.1,
      max_tokens: 1500,
    }),
  });

  if (!first.ok) {
    throw new Error(`io.net request failed: ${first.status}`);
  }

  const firstJson = (await first.json()) as IoNetCompletionResponse;
  const content =
    firstJson?.choices?.[0]?.message?.content ??
    firstJson?.output_text ??
    firstJson?.text ??
    firstJson?.content ??
    "";

  try {
    const clean = content
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const parsed = JSON.parse(clean);
    return SkillMatrixSchema.parse(parsed);
  } catch (e) {
    const second = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        "Bearer Token": token,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: FIX_PROMPT },
          {
            role: "user",
            content: `Original JD:\n${jobDescription}\n\nInvalid JSON:\n${content}\n\nError: ${
              (e as Error).message
            }`,
          },
        ],
        temperature: 0,
        max_tokens: 1500,
      }),
    });

    if (!second.ok) {
      throw new Error(`io.net fix request failed: ${second.status}`);
    }

    const secondJson = (await second.json()) as IoNetCompletionResponse;
    const fixedContent =
      secondJson?.choices?.[0]?.message?.content ??
      secondJson?.output_text ??
      secondJson?.text ??
      secondJson?.content ??
      "";

    const cleaned = fixedContent
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const parsed = JSON.parse(cleaned);
    return SkillMatrixSchema.parse(parsed);
  }
}
