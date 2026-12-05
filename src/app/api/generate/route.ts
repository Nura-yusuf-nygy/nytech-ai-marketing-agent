import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";
import { getEntitlement } from "@/lib/billing";
import { supabaseEnvironment } from "@/lib/supabase-env";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const allowedOperations = new Set([
  "content",
  "campaign",
  "repurpose",
  "hashtags",
  "lead",
  "assistant",
]);

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServer();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database is not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const supabaseUrl = supabaseEnvironment().url;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { success: false, error: "Subscription verification is not configured." },
        { status: 503 }
      );
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const entitlement = await getEntitlement(admin, user.id);
    if (!entitlement) {
      return NextResponse.json(
        { success: false, error: "An active Starter or Growth subscription is required." },
        { status: 402 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error:
            "GEMINI_API_KEY is not configured. Add it to .env.local and restart the development server.",
        },
        { status: 503 }
      );
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Supabase session is required." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "A valid request body is required." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;
    const operation =
      typeof payload.operation === "string"
        ? payload.operation
        : "content";
    const prompt =
      typeof payload.prompt === "string" ? payload.prompt.trim() : "";

    if (!allowedOperations.has(operation)) {
      return NextResponse.json(
        { success: false, error: "Unsupported generation operation." },
        { status: 400 }
      );
    }
    if (!prompt || prompt.length > 12000) {
      return NextResponse.json(
        { success: false, error: "Prompt must contain between 1 and 12,000 characters." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 2500,
      },
    });

    const result = response.text?.trim();
    if (!result) {
      return NextResponse.json(
        { success: false, error: "Nytech AI returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, result, operation });
  } catch (error) {
    console.error("Generate API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? `Gemini request failed: ${error.message}`
            : "An unexpected Gemini error occurred.",
      },
      { status: 502 }
    );
  }
}
