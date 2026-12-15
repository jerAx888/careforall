import { NextResponse } from "next/server";
import { readAiConfig } from "@/lib/ai";

export const dynamic = "force-dynamic";

// For uptime monitors. Reports whether the AI integration is configured,
// never the key or model.
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      aiConfigured: readAiConfig(process.env) !== null,
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
