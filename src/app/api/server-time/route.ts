import { NextResponse } from "next/server";

/** Demo route used by the SWR integration slice (TASK-00007). */
export function GET() {
  return NextResponse.json({ iso: new Date().toISOString() });
}
