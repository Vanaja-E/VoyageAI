
import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Get the travel details from the frontend
    const body = await request.json();

    const {
      destination,
      days,
      transport,
      accommodation,
    } = body;

    // Validate the destination
    if (!destination || !destination.trim()) {
      return NextResponse.json(
        { error: "Please enter your travel destination." },
        { status: 400 }
      );
    }

    // Check whether the API key is available
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured." },
        { status: 500 }
      );
    }

    // Create OpenAI client
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Generate destination-specific safety guidance
    const response = await openai.responses.create({
      model: "gpt-6-luna",
      input: `
You are VoyageAI, an intelligent travel safety assistant.

Create a detailed and practical solo travel safety guide using these travel details:

Destination: ${destination}
Travel duration: ${days || "Not specified"} days
Transport: ${transport || "Not specified"}
Accommodation: ${accommodation || "Not specified"}

Write the response in clear Markdown format.

Include these sections:

# Solo Travel Safety Guide: ${destination}

## 1. General Destination Safety
Explain important safety precautions for someone travelling alone.

## 2. Transportation Safety
Give practical advice based on the selected transport.

## 3. Accommodation Safety
Explain how to choose and stay safely in accommodation.

## 4. Personal Safety Tips
Include advice about belongings, strangers, communication, and travelling alone.

## 5. Emergency Preparation
Explain what the traveller should prepare before and during the trip.

## 6. Important Documents
List the documents the traveller should carry and keep securely.

## 7. Important Emergency Contacts
Explain which official emergency services and local contacts the traveller should identify.

## 8. Final Safety Checklist
Provide a useful checklist before starting the journey.

IMPORTANT FORMATTING RULES:
- Use proper Markdown headings.
- Use **bold** for important points.
- Put every bullet point on a separate line.
- Leave a blank line between headings and paragraphs.
- Do not escape Markdown symbols with backslashes.
- Do not put the entire response into one paragraph.
- Use simple, understandable English.
- Give practical and destination-relevant advice.
- Do not invent emergency phone numbers, addresses, or official services.
- Tell the traveller to verify current information through official local sources.
- Clearly mention that conditions can change and that this guide is not a substitute for official travel advisories.
      `,
    });

    // Return the generated guidance
    return NextResponse.json({
      guidance: response.output_text,
    });

  } catch (error) {
    console.error("Safety generation error:", error);

    return NextResponse.json(
      {
        error: "Unable to generate safety guidance. Please try again.",
      },
      { status: 500 }
    );
  }
}
