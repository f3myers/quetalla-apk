import { NextResponse } from "next/server";

/** GET / · comprobación rápida de que la API está en marcha. */
export function GET() {
  return NextResponse.json(
    { api: "quetalla", estado: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
