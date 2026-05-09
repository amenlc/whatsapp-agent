"use client";

import type { Message } from "@/db/types";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isIncoming = message.role === "user";
  const time = new Date(message.timestamp + "Z").toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex ${isIncoming ? "justify-start" : "justify-end"} mb-2`}>
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-2 shadow-sm ${
          isIncoming
            ? "bg-white text-gray-800 rounded-tl-sm"
            : message.role === "bot"
            ? "bg-blue-500 text-white rounded-tr-sm"
            : "bg-green-500 text-white rounded-tr-sm"
        }`}
      >
        {!isIncoming && (
          <p className="text-xs font-semibold mb-1 opacity-80">
            {message.role === "bot" ? "IA" : "Operador"}
          </p>
        )}
        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        <p className={`text-xs mt-1 ${isIncoming ? "text-gray-400" : "opacity-70"}`}>
          {time}
        </p>
      </div>
    </div>
  );
}
