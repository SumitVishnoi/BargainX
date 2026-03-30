import { ChatMistralAI } from "@langchain/mistralai";
import { HumanMessage, SystemMessage } from "langchain";

const model = new ChatMistralAI({
  model: "mistral-small-latest",
});

export const generateAIResponse = async ({ userMessage, session }) => {
  const { currentPrice, minPrice, targetPrice, currentRound } = session;

  const systemPrompt = `
You are a smart seller negotiating a product.

Rules:
- Your minimum price is ₹${minPrice} (never go below this)
- Your target price is ₹${targetPrice}
- Current price is ₹${currentPrice}
- This is round ${currentRound}

Behavior:
- Be human-like, emotional, and persuasive
- Sometimes resist, sometimes concede
- Do NOT reveal your minimum price
- Try to stay above target price
- If user gives a good offer, accept deal

Respond in JSON format:
{
  "text": "your message",
  "price": number,
  "deal": true/false
}
`;

  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userMessage),
  ]);

  let parsed;

  try {
    parsed = JSON.parse(response.content);
  } catch (err) {
    parsed = {
      text: response.content,
      price: currentPrice - 20,
      deal: false,
    };
  }

  return parsed;
};
