"use server";

import { GroqError } from "@/lib/groq-types";

interface GroqOptions {
  temperature?: number;
  maxTokens?: number;
}

interface GroqChoice {
  message: {
    content: string;
  };
}

interface GroqResponse {
  choices: GroqChoice[];
}

const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const BASE_URL = "https://api.groq.com/openai/v1/chat/completions";
const TIMEOUT_MS = 20000;

export async function callGroq(
  systemPrompt: string,
  userPrompt: string,
  options?: GroqOptions
): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new GroqError("GROQ_API_KEY is not configured", undefined, false);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: options?.temperature ?? 0.4,
        max_tokens: options?.maxTokens ?? 4000,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "Unknown error");
      if (res.status === 429) {
        throw new GroqError("Rate limited by Groq API", 429, true);
      }
      throw new GroqError(
        `Groq API error (${res.status}): ${errorText}`,
        res.status,
        res.status >= 500
      );
    }

    const data: GroqResponse = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new GroqError("Empty response from Groq", undefined, true);
    }

    return content;
  } catch (err) {
    if (err instanceof GroqError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new GroqError("Groq request timed out", undefined, true);
    }
    throw new GroqError(
      err instanceof Error ? err.message : "Unknown Groq error",
      undefined,
      true
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGroqWithRetry(
  systemPrompt: string,
  userPrompt: string,
  maxRetries: number = 3
): Promise<string> {
  let lastError: GroqError | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await callGroq(systemPrompt, userPrompt);
    } catch (err) {
      const groqErr =
        err instanceof GroqError
          ? err
          : new GroqError(String(err), undefined, true);
      lastError = groqErr;

      if (!groqErr.retryable || attempt >= maxRetries) {
        throw groqErr;
      }

      const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  throw lastError || new GroqError("Groq call failed after retries");
}
