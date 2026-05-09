import { NextRequest, NextResponse } from "next/server";
import { getConversation } from "@/db/queries/conversations";
import { BOT_IPC_URL, IPC_SECRET } from "@/lib/constants";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json() as { text: string };

    if (!body.text?.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const conv = getConversation(Number(id));
    if (!conv) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5_000);

    try {
      const ipcRes = await fetch(`${BOT_IPC_URL}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Token": IPC_SECRET,
        },
        body: JSON.stringify({
          jid: conv.jid,
          text: body.text.trim(),
          conversationId: conv.id,
        }),
        signal: controller.signal,
      });

      if (!ipcRes.ok) {
        const err = await ipcRes.json();
        return NextResponse.json(
          { error: err.error ?? "Bot error" },
          { status: ipcRes.status }
        );
      }

      return NextResponse.json({ success: true });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        return NextResponse.json({ error: "Bot not responding" }, { status: 503 });
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    console.error("[api/conversations/[id]/send]", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
