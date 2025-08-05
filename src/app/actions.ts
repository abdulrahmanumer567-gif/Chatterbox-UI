"use server";

import { generateChatResponse } from "@/ai/flows/generate-chat-response";
import { z } from "zod";

const inputSchema = z.object({
  userInput: z.string(),
});

export async function getAiResponse(input: { userInput: string }): Promise<{ response?: string; error?: string }> {
  const parsedInput = inputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { error: "Invalid input" };
  }

  try {
    const output = await generateChatResponse(parsedInput.data);
    return { response: output.response };
  } catch (e) {
    console.error(e);
    return { error: "Failed to get AI response." };
  }
}
