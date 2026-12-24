
import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      startingLocation,
      destination,
      budget,
      travellers,
      days,
      transport,
      interest,
    } = body;

    // Validate locations
    if (
      typeof startingLocation !== "string" ||
      typeof destination !== "string" ||
      !startingLocation.trim() ||
      !destination.trim() ||
      startingLocation.length > 100 ||
      destination.length > 100
    ) {
      return NextResponse.json(
        { error: "Please enter valid starting and destination locations." },
        { status: 400 }
      );
    }

    // Validate numbers
    const budgetNumber = Number(budget);
    const travellersNumber = Number(travellers);
    const daysNumber = Number(days);

    if (
      !Number.isFinite(budgetNumber) ||
      !Number.isFinite(travellersNumber) ||
      !Number.isFinite(daysNumber) ||
      budgetNumber <= 0 ||
      budgetNumber > 100000000 ||
      !Number.isInteger(travellersNumber) ||
      travellersNumber < 1 ||
      travellersNumber > 100 ||
      !Number.isInteger(daysNumber) ||
      daysNumber < 1 ||
      daysNumber > 365
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide valid budget, traveller and travel day values.",
        },
        { status: 400 }
      );
    }

    // Validate transport and interest
    const allowedTransport = [
      "Train",
      "Bus",
      "Car",
      "Bike",
      "Flight",
      "Any economical option",
    ];

    const allowedInterests = [
      "Sightseeing",
      "Adventure",
      "Nature",
      "Historical Places",
      "Food and Culture",
      "Relaxation",
    ];

    const selectedTransport =
      typeof transport === "string" &&
      allowedTransport.includes(transport)
        ? transport
        : "Any economical option";

    const selectedInterest =
      typeof interest === "string" &&
      allowedInterests.includes(interest)
        ? interest
        : "Sightseeing";

    // Validate API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "OpenAI API key is not configured. Please check your .env.local file.",
        },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = `
You are VoyageAI, an intelligent AI travel planning and optimization assistant.

Your task is to create a detailed, realistic, practical and budget-conscious travel plan.

Use the following travel details:

STARTING LOCATION: ${startingLocation}
DESTINATION: ${destination}
TOTAL GROUP BUDGET: ₹${budgetNumber}
NUMBER OF TRAVELLERS: ${travellersNumber}
TRAVEL DURATION: ${daysNumber} days
PREFERRED TRANSPORT: ${selectedTransport}
TRAVEL INTEREST: ${selectedInterest}

IMPORTANT BUDGET RULES:

1. The given budget of ₹${budgetNumber} is the TOTAL budget for the entire group, not for one person.
2. Calculate the per-person budget as the total group budget divided by ${travellersNumber}.
3. Show both group expenses and per-person expenses.
4. Make sure all budget calculations are mathematically consistent.
5. The total estimated expenses must equal the sum of all budget categories.
6. Remaining budget = Total group budget - Total estimated group expenses.
7. If expenses exceed the available budget, clearly explain the shortage.
8. Do not make the trip appear affordable by ignoring necessary expenses.
9. Explain your assumptions about accommodation, meals and transport.
10. Do not invent exact live ticket prices or hotel prices.

GENERATE THE FOLLOWING SECTIONS:

# Smart Travel Optimization: ${startingLocation} to ${destination}

## 1. Journey Overview

Explain:
- The journey from the starting location to the destination.
- General travel considerations.
- The main strategy for optimizing time and money.
- Any important assumptions.

## 2. Transport Comparison

Compare suitable transport options.

Use a properly formatted Markdown table with these columns:

| Transport | Estimated Group Cost | Approximate Travel Time | Advantages | Disadvantages |
|---|---:|---|---|---|

Include relevant options such as train, bus, car or flight where suitable.

Explain that costs and journey times are estimates requiring verification.

## 3. Recommended Travel Option

Recommend the most suitable transport based on:
- The selected preference: ${selectedTransport}
- Total group budget.
- Number of travellers.
- Convenience and journey duration.

If another option offers significantly better value, explain why.

Do not recommend a train or flight as the map's road route.

## 4. Estimated Budget Breakdown

Create a properly formatted Markdown table:

| Expense Category | Estimated Group Cost | Estimated Per-Person Cost |
|---|---:|---:|
| Main transportation | ₹... | ₹... |
| Local transportation | ₹... | ₹... |
| Accommodation | ₹... | ₹... |
| Food | ₹... | ₹... |
| Activities and sightseeing | ₹... | ₹... |
| Miscellaneous expenses | ₹... | ₹... |
| Total Estimated Expenses | ₹... | ₹... |

After the table, clearly show:

- Total available group budget.
- Total estimated group expenses.
- Estimated expense per person.
- Remaining group budget.
- Budget status: Within Budget or Over Budget.

Ensure that all figures add up correctly.

## 5. Optimized Day-by-Day Itinerary

Create a practical ${daysNumber}-day itinerary.

For each day:
- Give a clear day heading.
- Mention morning, afternoon and evening activities.
- Group nearby attractions together.
- Consider travel time between activities.
- Include reasonable rest and meal breaks.
- Focus on the selected interest: ${selectedInterest}.

Avoid repeating the same attractions unnecessarily.

Do not invent specific attraction names if you are uncertain whether they exist.

## 6. Time-Saving Suggestions

Explain how travellers can:
- Reduce unnecessary travel.
- Group nearby destinations.
- Plan transport efficiently.
- Avoid wasting time.
- Organize sightseeing.

## 7. Money-Saving Recommendations

Provide practical suggestions for:
- Transportation.
- Accommodation.
- Food.
- Sightseeing.
- Group discounts.
- Advance planning.

## 8. Alternative Travel Options

Suggest alternative transportation choices if the preferred option is expensive or inconvenient.

Explain the cost and convenience trade-offs.

## 9. Important Travel Tips

Include:
- Packing suggestions.
- Travel documents.
- Personal safety.
- Weather preparation.
- Local transport advice.
- Emergency preparation.

## 10. Final Optimization Summary

Summarize:
- Recommended transport.
- Estimated group expenses.
- Estimated per-person expenses.
- Whether the budget is sufficient.
- The most effective way to save money and time.

FORMATTING INSTRUCTIONS:

- Use simple, understandable English.
- Use proper Markdown headings.
- Use bullet points, with each bullet on a separate line.
- Use valid Markdown tables.
- Put every table row on a separate line.
- Never escape Markdown table pipes with backslashes.
- Leave a blank line before and after every table.
- Do not put an entire table on one line.
- Use Indian Rupees (₹) for all expenses.
- Clearly distinguish group costs from per-person costs.
- Do not output raw HTML or SVG.
- Do not repeat the same information unnecessarily.

ACCURACY INSTRUCTIONS:

- Do not invent live ticket prices, transport schedules, hotel availability or traffic conditions.
- Do not claim to have checked live routes or booked anything.
- Treat all unverified prices and journey times as approximate estimates.
- If exact information is unavailable, clearly tell the user to verify it before travelling.
- Never recommend unsafe or illegal travel arrangements.
- Keep the itinerary realistic for the selected number of days.
`;

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      input: prompt,
    });

    const result = response.output_text?.trim();

    if (!result) {
      throw new Error("The AI returned an empty travel plan.");
    }

    return NextResponse.json({
      result,
    });
  } catch (error) {
    console.error("Travel optimization API error:", error);

    return NextResponse.json(
      {
        error: "Unable to optimize your journey. Please try again.",
      },
      { status: 500 }
    );
  }
}
