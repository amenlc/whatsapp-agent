"use client";

import { useState, useEffect, useRef } from "react";
import type { Conversation, Message, ConversationMode } from "@/db/types";
import MessageBubble from "./MessageBubble";
import ModeToggle from "./ModeToggle";
import ManualInput from "./ManualInput";

interface MessagePanelProps {
  conversation: Conversation;
  onModeChange: (mode: ConversationMode) => void;
  onDelete: () => void;
}

export default function MessagePanel({
  conversation,
  onModeChange,
  onDelete,
}: MessagePanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<ConversationMode>(conversation.mode);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastTimestampRef = useRef<string>("");

  useEffect(() => {
    setMode(conversation.mode);
  }, [conversation.mode]);

  useEffect(() => {
    setMessages([]);
    lastTimestampRef.current = "";
    fetchMessages();
  }, [conversation.id]);

  useEffect(() => {
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, [conversation.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function fetchMessages() {
    try {
      const params = lastTimestampRef.current
        ? `?since=${encodeURIComponent(lastTimestampRef.current)}&limit=100`
        : "?limit=100";
      const res = await fetch(`/api/conversations/${conversation.id}/messages${params}`);
      if (!res.ok) return;
      const newMsgs: Message[] = await res.json();
      if (newMsgs.length > 0) {
        setMessages((prev) => {
          if (!lastTimestampRef.current) return newMsgs;
          const ids = new Set(prev.map((m) => m.id));
          const merged = [...prev, ...newMsgs.filter((m) => !ids.has(m.id))];
          return merged;
        });
        lastTimestampRef.current = newMsgs[newMsgs.length - 1].timestamp;
      }
    } catch {
      // ignore
    }
  }

  function handleModeChange(newMode: ConversationMode) {
    setMode(newMode);
    onModeChange(newMode);
  }

  async function handleDelete() {
    if (!window.confirm("¿Borrar esta conversación y todos sus mensajes?")) return;
    await fetch(`/api/conversations/${conversation.id}`, { method: "DELETE" });
    onDelete();
  }

  const name = conversation.display_name ?? conversation.jid.split("@")[0];

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800">{name}</h3>
          <p className="text-xs text-gray-400">{conversation.jid}</p>
        </div>
        <div className="flex items-center gap-4">
          <ModeToggle
            conversationId={conversation.id}
            currentMode={mode}
            onModeChange={handleModeChange}
          />
          <button
            onClick={handleDelete}
            className="text-xs text-red-500 hover:text-red-700 transition-colors"
          >
            Borrar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            Sin mensajes aún
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      <ManualInput conversationId={conversation.id} mode={mode} />
    </div>
  );
}
