"use client";

import { useState, useEffect } from "react";
import type { Conversation } from "@/db/types";
import QRScreen from "./components/QRScreen";
import Dashboard from "./components/Dashboard";

interface PollResponse {
  status: {
    connected: boolean;
    phone: string | null;
    qrAvailable: boolean;
    qr: string | null;
  };
  conversations: Conversation[];
  newMessages: never[];
  timestamp: string;
}

export default function Home() {
  const [pollData, setPollData] = useState<PollResponse | null>(null);

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const res = await fetch("/api/poll");
        if (res.ok && active) {
          const data: PollResponse = await res.json();
          setPollData(data);
        }
      } catch {
        // ignore transient errors
      }
    }

    poll();
    const interval = setInterval(poll, 2000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  async function handleDisconnect() {
    await fetch("/api/disconnect", { method: "DELETE" });
  }

  if (!pollData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-green-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { status, conversations } = pollData;

  if (status.connected) {
    return (
      <Dashboard
        conversations={conversations}
        phone={status.phone}
        onDisconnect={handleDisconnect}
      />
    );
  }

  return (
    <QRScreen
      qr={status.qr}
      qrAvailable={status.qrAvailable}
    />
  );
}
