import { NextResponse } from "next/server";

const VOCAL_BRIDGE_API_KEY = process.env.VOCAL_BRIDGE_API_KEY!;

async function getToken() {
  try {
    const response = await fetch("https://vocalbridgeai.com/api/v1/token", {
      method: "POST",
      headers: {
        "X-API-Key": VOCAL_BRIDGE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        participant_name: "Web User",
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Token fetch failed:", response.status, text);
      return NextResponse.json(
        { error: "Failed to get voice token" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Token endpoint error:", error);
    return NextResponse.json(
      { error: "Failed to get voice token" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return getToken();
}

export async function POST() {
  return getToken();
}
