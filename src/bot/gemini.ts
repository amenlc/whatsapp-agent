import type { Message } from "../db/types.js";
import { GEMINI_MODEL } from "../lib/constants.js";

interface GeminiContent {
  role: "user" | "model";
  parts: [{ text: string }];
}

interface GeminiResponse {
  candidates?: [{
    content: { parts: [{ text: string }] };
  }];
}

export async function generateReply(
  systemPrompt: string,
  history: Message[],
  userMessage: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[gemini] GEMINI_API_KEY not set");
    return null;
  }

  const contents: GeminiContent[] = [];
  for (const msg of history) {
    if (msg.role === "user") {
      contents.push({ role: "user", parts: [{ text: msg.content }] });
    } else if (msg.role === "bot") {
      contents.push({ role: "model", parts: [{ text: msg.content }] });
    }
  }
  contents.push({ role: "user", parts: [{ text: userMessage }] });

  const body = {
    systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
    contents,
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  async function attempt(): Promise<string | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 5_000));
        return retryOnce();
      }

      if (!res.ok) {
        console.error(`[gemini] API error ${res.status}`);
        return null;
      }

      const data = (await res.json()) as GeminiResponse;
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        console.error("[gemini] Request timeout");
      } else {
        console.error("[gemini] Fetch error:", err);
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  let retriedOnce = false;
  async function retryOnce(): Promise<string | null> {
    if (retriedOnce) return null;
    retriedOnce = true;
    return attempt();
  }

  return attempt();
}
