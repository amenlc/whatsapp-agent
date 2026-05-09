"use client";

import { useState, useRef } from "react";
import type { ConversationMode } from "@/db/types";

interface ManualInputProps {
  conversationId: number;
  mode: ConversationMode;
}

export default function ManualInput({ conversationId, mode }: ManualInputProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDisabled = mode === "AI" || sending;

  async function handleSend() {
    if (!text.trim() || isDisabled) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${conversationId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Error al enviar");
      } else {
        setText("");
        textareaRef.current?.focus();
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="p-4 bg-white border-t border-gray-200">
      {mode === "AI" && (
        <p className="text-xs text-gray-400 mb-2 text-center">
          Cambia a modo HUMAN para responder manualmente
        </p>
      )}
      {error && (
        <p className="text-xs text-red-500 mb-2 text-center">{error}</p>
      )}
      <div className="flex gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          placeholder={mode === "AI" ? "Modo IA activo..." : "Escribe una respuesta (Enter para enviar)"}
          rows={2}
          className="flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 disabled:bg-gray-50 disabled:text-gray-400"
        />
        <button
          onClick={handleSend}
          disabled={isDisabled || !text.trim()}
          className="bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold px-4 rounded-xl transition-colors text-sm"
        >
          {sending ? "..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}
