import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { query, documentContent, documentName } = await req.json();

    if (!query || !documentContent) {
      return NextResponse.json(
        { error: "Missing query or document content" },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: `You are a helpful assistant that answers questions about a document the user has uploaded.
Answer based ONLY on the document content provided. If the answer is not in the document, say so clearly.
Keep answers concise and conversational since they will be spoken aloud.

Document name: ${documentName || "Uploaded document"}

Document content:
${documentContent}`,
      messages: [
        {
          role: "user",
          content: query,
        },
      ],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    const answer = textBlock ? textBlock.text : "I could not generate an answer.";

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Ask endpoint error:", error);
    return NextResponse.json(
      { error: "Failed to process question" },
      { status: 500 }
    );
  }
}
