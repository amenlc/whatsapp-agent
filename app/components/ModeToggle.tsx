"use client";

import { useState } from "react";
import type { ConversationMode } from "@/db/types";

interface ModeToggleProps {
  conversationId: number;
  currentMode: ConversationMode;
  onModeChange: (mode: ConversationMode) => void;
}

export default function ModeToggle({
  conversationId,
  currentMode,
  onModeChange,
}: ModeToggleProps) {
  const [loading, setLoading] = useState(false);

  async function toggle() {
    const newMode: ConversationMode = currentMode === "AI" ? "HUMAN" : "AI";
    onModeChange(newMode);
    setLoading(true);
    try {
      await fetch(`/api/conversations/${conversationId}/mode`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: newMode }),
      });
    } catch {
      onModeChange(currentMode);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500">Modo:</span>
      <button
        onClick={toggle}
        disabled={loading}
        className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors focus:outline-none ${
          currentMode === "AI" ? "bg-blue-500" : "bg-green-500"
        } ${loading ? "opacity-60" : ""}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            currentMode === "AI" ? "translate-x-1" : "translate-x-7"
          }`}
        />
      </button>
      <span
        className={`text-xs font-semibold ${
          currentMode === "AI" ? "text-blue-600" : "text-green-600"
        }`}
      >
        {currentMode}
      </span>
    </div>
  );
}
