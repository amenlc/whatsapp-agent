import { NextResponse } from "next/server";
import { listConversations } from "@/db/queries/conversations";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const conversations = listConversations();
    return NextResponse.json(conversations);
  } catch (err) {
    console.error("[api/conversations]", err);
    return NextResponse.json({ error: "Failed to list conversations" }, { status: 500 });
  }
}
