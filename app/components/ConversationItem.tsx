"use client";

import type { Conversation } from "@/db/types";

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export default function ConversationItem({
  conversation,
  isActive,
  onClick,
}: ConversationItemProps) {
  const name = conversation.display_name ?? conversation.jid.split("@")[0];
  const updatedAt = new Date(conversation.updated_at + "Z").toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors flex items-center justify-between gap-2 ${
        isActive ? "bg-green-50 border-l-4 border-l-green-500" : ""
      }`}
    >
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 truncate">{name}</p>
        <p className="text-xs text-gray-400 truncate">{conversation.jid.split("@")[0]}</p>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            conversation.mode === "AI"
              ? "bg-blue-100 text-blue-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {conversation.mode}
        </span>
        <span className="text-xs text-gray-400">{updatedAt}</span>
      </div>
    </button>
  );
}
