"use client";

import { useState } from "react";
import type { Conversation, ConversationMode } from "@/db/types";
import ConversationList from "./ConversationList";
import MessagePanel from "./MessagePanel";
import Header from "./Header";

interface DashboardProps {
  conversations: Conversation[];
  phone: string | null;
  onDisconnect: () => void;
}

export default function Dashboard({
  conversations,
  phone,
  onDisconnect,
}: DashboardProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [localConversations, setLocalConversations] = useState(conversations);

  const selected = localConversations.find((c) => c.id === selectedId) ?? null;

  function handleModeChange(id: number, mode: ConversationMode) {
    setLocalConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, mode } : c))
    );
  }

  function handleDelete(id: number) {
    setLocalConversations((prev) => prev.filter((c) => c.id !== id));
    setSelectedId(null);
  }

  // Sync incoming conversations from polling
  if (conversations !== localConversations) {
    const incoming = new Map(conversations.map((c) => [c.id, c]));
    const merged = localConversations
      .map((c) => {
        const updated = incoming.get(c.id);
        return updated ? { ...updated, mode: c.mode } : null;
      })
      .filter(Boolean) as Conversation[];

    const newOnes = conversations.filter(
      (c) => !localConversations.some((lc) => lc.id === c.id)
    );
    const next = [...merged, ...newOnes].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );

    if (JSON.stringify(next) !== JSON.stringify(localConversations)) {
      setLocalConversations(next);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <Header phone={phone} onDisconnect={onDisconnect} />
      <div className="flex flex-1 overflow-hidden">
        <ConversationList
          conversations={localConversations}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <main className="flex-1 flex overflow-hidden">
          {selected ? (
            <MessagePanel
              key={selected.id}
              conversation={selected}
              onModeChange={(mode) => handleModeChange(selected.id, mode)}
              onDelete={() => handleDelete(selected.id)}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <p className="text-lg">Selecciona una conversación</p>
                <p className="text-sm mt-1">Los mensajes entrantes aparecen automáticamente</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
