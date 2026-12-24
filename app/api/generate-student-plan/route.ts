
import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      destination,
      budget,
      students,
      days,
      transport,
      interests,
    } = body;

    // Validate inputs
    if (!destination || !destination.trim()) {
      return NextResponse.json(
        { error: "Please enter a destination." },
        { status: 400 }
      );
    }

    if (
      Number(budget) <= 0 ||
      Number(students) <= 0 ||
      Number(days) <= 0
    ) {
      return NextResponse.json(
        { error: "Please enter valid travel details." },
        { status: 400 }
      );
    }

    // Check API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Generate student travel plan
    const response = await openai.responses.create({
      model: "gpt-6-luna",
      input: `
You are VoyageAI, an intelligent student travel planning assistant.

Create a detailed, affordable and practical student travel plan.

TRAVEL DETAILS:

Destination: ${destination}
Total Budget: ₹${budget}
Number of Students: ${students}
Number of Days: ${days}
Preferred Transport: ${transport}
Travel Interests: ${interests}

Create the plan using these sections:

# 🎓 Student Travel Plan: ${destination}

## 1. Trip Overview
Explain the trip and the expected experience.

## 2. Estimated Budget Breakdown
Provide estimated costs for:
- Transportation
- Accommodation
- Food
- Activities and sightseeing
- Miscellaneous expenses

Show both the total group cost and approximate per-student cost.
Keep the estimates within the given budget where reasonably possible.
If the budget is insufficient, clearly explain why.

## 3. Affordable Accommodation
Suggest suitable types of student-friendly accommodation, such as hostels,
budget hotels and homestays.

## 4. Transportation Suggestions
Explain economical transport options based on the selected preference.

## 5. Day-by-Day Itinerary
Create an itinerary for ${days} days with affordable activities.

## 6. Student-Friendly Activities
Recommend experiences matching the selected interests.

## 7. Affordable Food Options
Suggest economical food choices and ways to save money.

## 8. Student Discounts and Savings Tips
Suggest ways students can reduce travel expenses.
Do not invent specific discounts or claim eligibility without verification.

## 9. Essential Packing Checklist
List useful items students should carry.

## 10. Final Recommendations
Give practical advice for a safe and affordable student trip.

IMPORTANT RULES:
- Use simple and understandable English.
- Use proper Markdown headings and bullet points.
- Give each bullet on a separate line.
- Provide realistic estimated costs in Indian Rupees.
- Clearly distinguish group costs from per-student costs.
- Do not claim that accommodation or transport is booked.
- Do not invent live prices, discounts or availability.
- Mention that prices are estimates and must be verified.
- Make recommendations relevant to the destination.
      `,
    });

    return NextResponse.json({
      plan: response.output_text,
    });

  } catch (error) {
    console.error("Student travel API error:", error);

    return NextResponse.json(
      {
        error: "Unable to generate the student travel plan. Please try again.",
      },
      { status: 500 }
    );
  }
}
