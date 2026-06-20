import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const CLAUDE_MODEL = "claude-sonnet-4-6";

/** Claude'un döndürdüğü serbest metinden JSON bloğunu güvenle çıkarır. */
export function extractJson<T>(text: string): T {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Yanıtta JSON bulunamadı: " + text.slice(0, 200));
  return JSON.parse(match[0]) as T;
}
