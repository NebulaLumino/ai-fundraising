import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { campaignGoal, donorSegments, history, channelMix, timeline } = await req.json();

  if (!campaignGoal) {
    return NextResponse.json({ error: "Campaign goal is required" }, { status: 400 });
  }

  const prompt = `You are an expert nonprofit fundraising strategist. Optimize the following fundraising campaign based on the provided information.

CAMPAIGN GOAL: ${campaignGoal}
DONOR SEGMENTS: ${donorSegments || "General donor base"}
HISTORICAL DATA: ${history || "No historical data provided"}
CHANNEL MIX: ${channelMix || "Email, social media, events"}
TIMELINE: ${timeline || "Standard 4-6 week campaign"}

Respond with a structured JSON object:
{
  "campaignPlan": {
    "fundraisingGoal": "<specific goal interpretation>",
    "optimalAskAmounts": {
      "monthlyGivers": "<recommended ask amount range and rationale>",
      "midTierDonors": "<recommended ask amount range and rationale>",
      "majorDonors": "<recommended ask amount range and rationale>",
      "lapsedDonors": "<recommended ask amount range and rationale>",
      "newDonors": "<recommended ask amount range and rationale>"
    },
    "emailSequences": {
      "preCampaign": [<array of 3 pre-campaign email subjects and descriptions>],
      "launchDay": [<array of 2 launch day email templates with subject lines>],
      "midCampaign": [<array of 3 mid-campaign urgency emails>],
      "finalPush": [<array of 2 final push emails with countdown angle>],
      "thankYou": "<thank you email template>"
    },
    "abSubjectLines": [<array of 6 A/B subject line pairs with open rate predictions>],
    "channelRecommendations": {
      "email": "<percentage allocation and rationale>",
      "socialMedia": "<percentage allocation and rationale>",
      "events": "<percentage allocation and rationale>",
      "peerToPeer": "<percentage allocation and rationale>"
    },
    "recommendedTimeline": [<array of key milestone dates>]
  },
  "predictedConversions": {
    "email": "<predicted conversion rate range>",
    "socialMedia": "<predicted conversion rate range>",
    "events": "<predicted conversion rate range>",
    "overall": "<overall campaign ROI estimate>"
  },
  "postCampaignAnalysis": {
    "kpis": [<array of 5-6 KPIs to track during campaign>],
    "optimizationTips": [<array of 4-5 real-time optimization recommendations>]
  }
}

Return ONLY valid JSON.`;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ raw: content });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
