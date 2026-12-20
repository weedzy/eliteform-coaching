import { secrets } from "base44:runtime";

// API Mammouth IA : compatible OpenAI, base https://api.mammouth.ai/v1
const ENDPOINT = "https://api.mammouth.ai/v1/chat/completions";
// « mammouth-recommended » suit automatiquement le modèle au meilleur rapport qualité/prix.
const MODEL = "mammouth-recommended";

export async function chatWithAssistant(messages) {
  const key = secrets.get("MAMMOUTH_API_KEY");
  if (!key) throw new Error("L’assistant n’est pas encore configuré.");

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.4,
      max_tokens: 600,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Mammouth", response.status, payload?.error?.message || "réponse invalide");
    throw new Error("L’assistant est momentanément indisponible. Réessayez dans un instant.");
  }

  const text = payload?.choices?.[0]?.message?.content;
  if (!text) throw new Error("L’assistant n’a pas pu répondre. Réessayez dans un instant.");
  return String(text).trim();
}