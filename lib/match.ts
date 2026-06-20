import { anthropic, CLAUDE_MODEL, extractJson } from "./anthropic";

export interface MatchResult {
  score: number;
  reasoning: string;
  strengths: string[];
  gaps: string[];
}

interface PositionForMatch {
  title: string;
  requirements: string[];
  niceToHave: string[];
  seniority: string | null;
}

export async function scoreCandidateForPosition(
  position: PositionForMatch,
  candidateCvText: string,
): Promise<MatchResult> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Pozisyon:
- Başlık: ${position.title}
- Gereksinim: ${position.requirements.join(", ")}
- Ek: ${position.niceToHave.join(", ")}
- Seniority: ${position.seniority ?? "belirtilmemiş"}

Aday (CV özeti):
${candidateCvText}

JSON dön:
{
  "score": 0-100,
  "reasoning": "2-3 cümle Türkçe: eşleşen / eksik kısımlar",
  "strengths": ["...", "..."],
  "gaps": ["...", "..."]
}

Gerçekçi skorla. 80+ yüksek uyum, 50-80 orta, 50 altı düşük. Skoru şişirme. Sadece JSON döndür.`,
      },
    ],
  });

  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  return extractJson<MatchResult>(text);
}
