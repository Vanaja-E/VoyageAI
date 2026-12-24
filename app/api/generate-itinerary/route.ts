import OpenAI from "openai";
import { NextResponse } from "next/server";

type BudgetBreakdown = {
  accommodation: number;
  food: number;
  transport: number;
  activities: number;
  other: number;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { destination, budget, travellers, days, preference } = body;

    if (
      typeof destination !== "string" ||
      !destination.trim() ||
      typeof budget !== "number" ||
      !Number.isFinite(budget) ||
      budget <= 0 ||
      typeof travellers !== "string" ||
      !travellers.trim() ||
      typeof days !== "number" ||
      !Number.isInteger(days) ||
      days < 1 ||
      days > 30 ||
      typeof preference !== "string" ||
      !preference.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide valid travel details." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const response = await openai.responses.create({
      model: "gpt-6-luna",

      instructions: `
You are VoyageAI, an intelligent travel planning assistant.

Create a practical, personalized travel itinerary and a realistic estimated
budget breakdown.

IMPORTANT:
- The total budget is in Indian Rupees (INR).
- Respect the user's total budget as much as possible.
- Consider the number of travellers and trip duration.
- Estimate expenses for the entire group, not per person.
- Include accommodation, food, transport, activities and other expenses.
- Make the category estimates add up to a sensible total.
- Do not invent live prices, hotel availability, transport availability,
  opening hours or verified safety information.
- Clearly explain that all prices are estimates.
- If the budget is unrealistic, explain why and suggest adjustments.
- The itinerary should include a day-by-day plan and practical travel tips.

Return ONLY valid JSON. Do not use Markdown code fences.

Use exactly this structure:

{
  "itinerary": "A complete day-by-day itinerary written in Markdown.",
  "budgetBreakdown": {
    "accommodation": 0,
    "food": 0,
    "transport": 0,
    "activities": 0,
    "other": 0
  }
}

All budget values must be numbers in INR, not strings.
      `,

      input: `
Plan a trip with these details:

Destination: ${destination}
Total budget: ₹${budget}
Travellers: ${travellers}
Duration: ${days} days
Travel preference: ${preference}

Create the itinerary and estimate the total group expenses for the entire trip.
      `,
    });

    const output = response.output_text;

    if (!output) {
      throw new Error("The AI returned an empty response.");
    }

    // Remove code fences if the AI accidentally includes them.
    const cleanedOutput = output
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleanedOutput);

    if (
      typeof parsed.itinerary !== "string" ||
      !parsed.itinerary.trim() ||
      !parsed.budgetBreakdown
    ) {
      throw new Error("The AI response is missing required information.");
    }

    const categories = [
      "accommodation",
      "food",
      "transport",
      "activities",
      "other",
    ] as const;

    const budgetBreakdown = {} as BudgetBreakdown;

    for (const category of categories) {
      const amount = parsed.budgetBreakdown[category];

      if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount < 0
      ) {
        throw new Error(`Invalid budget estimate for ${category}.`);
      }

      budgetBreakdown[category] = Math.round(amount);
    }

    const totalEstimated = Object.values(budgetBreakdown).reduce(
      (total, amount) => total + amount,
      0
    );

    return NextResponse.json({
      success: true,
      itinerary: parsed.itinerary,
      budgetBreakdown,
      totalEstimated,
    });
  } catch (error) {
    console.error("Itinerary generation error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to generate your itinerary and budget. Please try again.",
      },
      { status: 500 }
    );
  }
}