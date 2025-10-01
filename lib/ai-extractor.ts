import OpenAI from "openai";
import { SkillMatrix, SkillMatrixSchema } from "./schema";

const SYSTEM_PROMPT = `You are an expert job description analyzer. Extract structured information from job descriptions and return ONLY valid JSON matching this exact schema:

{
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
}

Guidelines:
- Extract the job title from the description
- Determine seniority level based on experience requirements
- Categorize technical skills appropriately
- Identify Web3/blockchain skills (solidity, ethereum, defi, etc.) in the web3 category
- Extract must-have vs nice-to-have requirements
- Parse salary information if present
- Create a concise summary (≤60 words)
- Return ONLY the JSON object, no additional text`;

const FIX_PROMPT = `The previous JSON response was invalid. Please fix it to match the exact schema requirements and return ONLY valid JSON:

{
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
}

Return ONLY the corrected JSON object.`;

export async function extractWithAI(
  jobDescription: string
): Promise<SkillMatrix> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OpenAI API key not found");
  }

  const openai = new OpenAI({
    apiKey: apiKey,
  });

  try {
    // First attempt
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: jobDescription },
      ],
      temperature: 0.1,
      max_tokens: 1500,
    });

    let content = response.choices[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("No response from AI");
    }

    // Try to parse the JSON
    let parsedResult;
    try {
      // Clean the response - remove any markdown formatting
      content = content
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      parsedResult = JSON.parse(content);

      // Validate with Zod schema
      const validatedResult = SkillMatrixSchema.parse(parsedResult);
      return validatedResult;
    } catch (parseError) {
      console.log("First attempt failed, retrying with fix prompt...");

      // Second attempt with fix prompt
      const fixResponse = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: FIX_PROMPT },
          {
            role: "user",
            content: `Original job description: ${jobDescription}\n\nInvalid JSON response: ${content}\n\nError: ${
              parseError instanceof Error ? parseError.message : "Parse error"
            }`,
          },
        ],
        temperature: 0,
        max_tokens: 1500,
      });

      const fixedContent = fixResponse.choices[0]?.message?.content?.trim();

      if (!fixedContent) {
        throw new Error("No response from AI on retry");
      }

      // Clean and parse the fixed response
      const cleanedContent = fixedContent
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      const fixedResult = JSON.parse(cleanedContent);

      // Validate with Zod schema
      const validatedResult = SkillMatrixSchema.parse(fixedResult);
      return validatedResult;
    }
  } catch (error) {
    console.error("AI extraction failed:", error);
    throw new Error(
      `AI extraction failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
