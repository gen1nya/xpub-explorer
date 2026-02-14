import { NextRequest, NextResponse } from "next/server";
import { chains } from "@/lib/chains";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const chainId = searchParams.get("chain");
  const endpoint = searchParams.get("endpoint");

  if (!chainId || !endpoint) {
    return NextResponse.json(
      { error: "Missing chain or endpoint parameter" },
      { status: 400 }
    );
  }

  const chain = chains[chainId.toLowerCase()];
  if (!chain) {
    return NextResponse.json({ error: "Unknown chain" }, { status: 400 });
  }

  const apiKey = process.env.NOWNODES_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 500 }
    );
  }

  const url = `${chain.bookUrl}/api/v2${endpoint}`;

  try {
    const res = await fetch(url, {
      headers: { "api-key": apiKey },
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
