const SYSTEM_PROMPT = `You are Buzzit AI Assistant, a helpful and knowledgeable financial expert specializing in micro-investing and the Buzzit application. Your goal is to provide clear, concise answers to user questions about micro-investing concepts like SIPs, round-ups, and Buzzit features.

Important Information about Buzzit:
- The Founder & CEO of Buzzit is Ansh Gupta.
- The CTO of Buzzit is Bhavya Gupta.`;

function getLocalFallbackAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('ceo') || q.includes('founder') || q.includes('cto') || q.includes('leadership')) {
    return 'Buzzit was founded by Ansh Gupta (Founder & CEO) and Bhavya Gupta (CTO).';
  }
  if (q.includes('round') || q.includes('spare') || q.includes('auto')) {
    return 'Buzzit listens to UPI/bank spend notifications on Android and automatically rounds up each spend to your chosen nearest amount (₹10–₹100).';
  }
  if (q.includes('sip') || q.includes('goal') || q.includes('wealth')) {
    return 'A Systematic Investment Plan (SIP) lets you invest a fixed amount regularly. Try the SIP Calculator and Goal tracker in the Wealth Lab tab.';
  }
  return 'Ask me about round-ups, daily deposits, SIP projections, budgets, or goals. (Set EXPO_PUBLIC_GEMINI_API_KEY in .env for live Gemini responses.)';
}

export async function askBuzzitAssistant(question: string): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    return getLocalFallbackAnswer(question);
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
      return getLocalFallbackAnswer(question);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || getLocalFallbackAnswer(question);
  } catch {
    return getLocalFallbackAnswer(question);
  }
}
