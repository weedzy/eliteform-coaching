import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUp, X } from "lucide-react";
import { askAssistant } from "@/lib/server-fns";

const GREETING =
  "Bonjour, je suis l’assistant ÉLAN. Une question sur les séances, les tarifs ou les programmes ? Je vous réponds.";

const SUGGESTIONS = [
  "Quel est le tarif d’une séance ?",
  "Je débute, par où commencer ?",
  "Comment réserver un bilan ?",
];

export default function AssistantChat({ onClose }) {
  const ask = useServerFn(askAssistant);
  const [messages, setMessages] = useState([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, pending]);

  const send = async (text) => {
    const content = (text || "").trim();
    if (!content || pending) return;
    setError("");
    setInput("");
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setPending(true);
    try {
      const history = next
        .filter((message) => message.content)
        .slice(-8)
        .map(({ role, content: body }) => ({ role, content: body }));
      const { answer } = await ask({ data: { messages: history } });
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (err) {
      setError(
        err?.message || "L’assistant est momentanément indisponible. Réessayez dans un instant.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex h-[min(70vh,520px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-lg border border-line bg-card shadow-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-pulse">Assistant ÉLAN</p>
          <p className="text-[11px] text-steel">Réponses instantanées, 24h/24</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l’assistant"
          className="rounded-md p-1 text-steel transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[85%] whitespace-pre-wrap rounded-md px-3 py-2 text-[13px] leading-relaxed ${
              message.role === "user"
                ? "ml-auto bg-pulse text-white"
                : "bg-mist text-ink/90"
            }`}
          >
            {message.content}
          </div>
        ))}

        {pending ? (
          <div className="max-w-[85%] rounded-md bg-mist px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
              L’assistant écrit…
            </span>
          </div>
        ) : null}

        {messages.length === 1 && !pending ? (
          <div className="space-y-2 pt-1">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="block w-full rounded-md border border-line px-3 py-2 text-left text-[12px] text-ink/80 transition-colors hover:border-pulse hover:text-ink"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}

        {error ? (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-[12px] leading-relaxed text-ink/80">
            {error}
          </p>
        ) : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-line p-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Votre question…"
          maxLength={500}
          className="min-h-[44px] flex-1 rounded-md border border-input bg-paper px-3 text-[13px] text-ink placeholder:text-steel focus:outline-none focus:ring-1 focus:ring-pulse"
        />
        <button
          type="submit"
          disabled={pending || !input.trim()}
          aria-label="Envoyer"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-md bg-pulse text-white transition-colors hover:bg-pulse/85 disabled:opacity-40"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}