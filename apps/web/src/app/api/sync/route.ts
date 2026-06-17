import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = request.headers.get("X-API-Key");
  if (!apiKey) return NextResponse.json({ error: "Missing X-API-Key" }, { status: 401 });

  const body = await request.json();
  const syncUrl = process.env.SYNC_WORKER_URL ?? "http://localhost:3002";

  const endpoint = body.csv ? "/import/csv" : "/sync/prices";
  const res = await fetch(`${syncUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
