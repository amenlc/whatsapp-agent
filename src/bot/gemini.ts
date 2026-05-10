import type { Message } from "../db/types";
import { GEMINI_MODEL } from "../lib/constants";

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
  console.log("[gemini] Request → model:", GEMINI_MODEL, "| key:", apiKey.slice(0, 8) + "...");

  async function attempt(isRetry = false): Promise<string | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      console.log(`[gemini] HTTP ${res.status}${isRetry ? " (retry)" : ""}`);

      if (res.status === 429) {
        const errBody = await res.text().catch(() => "(no body)");
        console.error(`[gemini] 429 body: ${errBody}`);
        if (isRetry) {
          console.error("[gemini] Rate limit on retry — giving up");
          return null;
        }
        console.warn("[gemini] Rate limit (429) — retrying in 30s");
        await new Promise((r) => setTimeout(r, 30_000));
        return attempt(true);
      }

      if (!res.ok) {
        const errBody = await res.text().catch(() => "(no body)");
        console.error(`[gemini] API error ${res.status}: ${errBody}`);
        return null;
      }

      const data = (await res.json()) as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
      if (!text) console.error("[gemini] Empty response:", JSON.stringify(data));
      return text;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        console.error("[gemini] Request timeout (30s)");
      } else {
        console.error("[gemini] Fetch error:", err);
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  return attempt();
}
