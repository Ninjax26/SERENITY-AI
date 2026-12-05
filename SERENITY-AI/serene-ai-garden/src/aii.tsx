import { supabase } from "./supabaseClient";

interface ChatResult {
  text: string;
  crisis: boolean;
}

async function requestAI<T>(body: Record<string, unknown>): Promise<T> {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.access_token) {
    throw new Error("Please sign in before using the AI Companion.");
  }

  const response = await fetch("/api/ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const messages: Record<number, string> = {
      400: 'Shorten your message and try again.', 401: 'Sign in again to continue.',
      429: 'You have reached the minute limit. Retry in one minute.',
      502: 'The AI provider could not reply. Try again shortly.',
      503: 'The AI service is temporarily unavailable. Try again shortly.',
    };
    throw new Error(messages[response.status] ?? 'The connection failed. Please try again.');
  }
  return response.json() as Promise<T>;
}

export async function detectMood(userMessage: string): Promise<string> {
  const result = await requestAI<{ mood: string }>({ action: "mood", userMessage });
  return result.mood;
}

export async function getGeminiAIResponse({
  userMessage,
  contextMessages,
  mood,
}: {
  userMessage: string;
  contextMessages: { role: "user" | "ai"; content: string }[];
  mood?: string;
}): Promise<ChatResult> {
  return requestAI<ChatResult>({ action: "chat", userMessage, contextMessages, mood });
}

export async function getDailyAffirmation(): Promise<string> {
  const result = await requestAI<{ affirmation: string }>({ action: "affirmation" });
  return result.affirmation;
}
