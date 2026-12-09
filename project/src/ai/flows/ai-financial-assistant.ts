'use server';

import { z } from 'zod';

const AiFinancialAssistantInputSchema = z.object({
  question: z.string().min(1),
});
export type AiFinancialAssistantInput = z.infer<typeof AiFinancialAssistantInputSchema>;

export interface AiFinancialAssistantOutput {
  answer: string;
}

const SYSTEM_PROMPT = `You are Buzzit AI Assistant, a helpful and knowledgeable financial expert specializing in micro-investing and the Buzzit application. Your goal is to provide clear, concise, and personalized answers to user questions about micro-investing concepts like SIPs (Systematic Investment Plans), round-ups, and all functionalities of the Buzzit app.

Important Information about Buzzit:
- The Founder & CEO of Buzzit is Ansh Gupta.
- The CTO of Buzzit is Bhavya Gupta.`;

function getLocalFallbackAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('ceo') || q.includes('founder') || q.includes('cto') || q.includes('who created') || q.includes('leadership')) {
    return 'Buzzit was founded by Ansh Gupta (Founder & CEO) and Bhavya Gupta (CTO).';
  }
  if (q.includes('round') || q.includes('spare')) {
    return 'Round-Ups automatically round your everyday expenses up to your chosen nearest amount (₹10–₹100) and set the spare change aside for micro-investing.';
  }
  if (q.includes('sip') || q.includes('goal') || q.includes('wealth')) {
    return 'A Systematic Investment Plan (SIP) lets you invest a fixed amount regularly. You can simulate SIP growth and create savings goals in the WealthLab tab.';
  }
  return 'I can help explain round-ups, daily deposits, SIP projections, budgets, and goals in Buzzit. (Add a valid GEMINI_API_KEY in .env for live Gemini responses.)';
}

export async function aiFinancialAssistant(
  input: AiFinancialAssistantInput
): Promise<AiFinancialAssistantOutput> {
  const { question } = AiFinancialAssistantInputSchema.parse(input);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return { answer: getLocalFallbackAnswer(question) };
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: question }] }],
        }),
      }
    );

    if (!response.ok) {
      return { answer: getLocalFallbackAnswer(question) };
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return { answer: text || getLocalFallbackAnswer(question) };
  } catch {
    return { answer: getLocalFallbackAnswer(question) };
  }
}
