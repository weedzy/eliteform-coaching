import { useState } from "react";
import { MessageCircle } from "lucide-react";
import AssistantChat from "@/components/assistant/AssistantChat";

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      {open ? <AssistantChat onClose={() => setOpen(false)} /> : null}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir l’assistant ÉLAN"
          className="flex h-[52px] items-center gap-2 rounded-full bg-pulse px-4 text-white shadow-xl transition-colors hover:bg-pulse/85"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Une question ?</span>
        </button>
      ) : null}
    </div>
  );
}