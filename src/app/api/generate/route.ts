import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: "Input is required" }, { status: 400 });
    }

    const OpenAI = (await import("openai")).default;
    const client = new OpenAI({
      baseURL: "https://api.deepseek.com/v1",
      apiKey: process.env.DEEPSEEK_API_KEY,
    });

    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert CX and Market Research analyst.\n\nFor the data provided, report: 1) NPS Score (Promoters 9-10, Passives 7-8, Detractors 0-6) 2) Score breakdown 3) Theme analysis 4) Sentiment breakdown 5) Top verbatim quotes by segment (Promoters, Passives, Detractors) 6) Actionable recommendations by segment 7) Priority fixes from detractor feedback 8) Retention plays from promoter feedback.\n\nFormat clearly with sections and quotes." },
        { role: "user", content: `Analyze these NPS responses:\n\n${input}` },
      ],
      temperature: 0.6,
      max_tokens: 2500,
    });

    const result = response.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Generation failed" }, { status: 500 });
  }
}
