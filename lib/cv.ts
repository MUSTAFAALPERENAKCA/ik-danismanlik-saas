import { anthropic, CLAUDE_MODEL, extractJson } from "./anthropic";

export interface ParsedCv {
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  linkedinUrl: string | null;
  currentTitle: string | null;
  currentCompany: string | null;
  yearsExperience: number | null;
  skills: string[];
  education: string | null;
}

export async function extractCvText(fileBuffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: fileBuffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}

export async function parseCvWithAi(cvText: string): Promise<ParsedCv> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Aşağıdaki CV metninden bilgileri çıkar ve JSON döndür.

CV:
${cvText}

JSON formatı:
{
  "firstName": "...",
  "lastName": "...",
  "email": "...",
  "phone": "...",
  "linkedinUrl": "...",
  "currentTitle": "...",
  "currentCompany": "...",
  "yearsExperience": 0,
  "skills": ["...", "..."],
  "education": "..."
}

Bulunamayan alanlar için null kullan. Sadece JSON döndür.`,
      },
    ],
  });

  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  return extractJson<ParsedCv>(text);
}
