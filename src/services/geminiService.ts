import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const getAI = () => {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey });
};

export const extractionSchema = {
  type: Type.OBJECT,
  properties: {
    bankName: { type: Type.STRING },
    accountNumber: { type: Type.STRING },
    period: { type: Type.STRING },
    currency: { type: Type.STRING },
    transactions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          description: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          type: { type: Type.STRING, description: "DEBIT or CREDIT" },
          category: { type: Type.STRING },
          balance: { type: Type.NUMBER },
        },
        required: ["date", "description", "amount", "type"],
      },
    },
    summary: {
      type: Type.OBJECT,
      properties: {
        totalIncome: { type: Type.NUMBER },
        totalExpense: { type: Type.NUMBER },
        netCashFlow: { type: Type.NUMBER },
        openingBalance: { type: Type.NUMBER },
        closingBalance: { type: Type.NUMBER },
      },
    },
    insights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    }
  },
  required: ["bankName", "transactions", "summary"],
};

export async function extractFinancialData(fileData: string, mimeType: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API Key is missing. Please set GEMINI_API_KEY in your environment.");
  }
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: fileData,
              mimeType: mimeType,
            },
          },
          {
            text: "IMPORTANT: This is a multi-page bank statement. You MUST extract EVERY SINGLE transaction from ALL pages of the document. Do not skip any pages. Extract all transactions and financial summary. Detect the currency (e.g., INR, USD, EUR). Categorize each transaction. Provide insights on spending patterns and anomalies.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: extractionSchema,
      maxOutputTokens: 64000,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from AI");
  }

  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Invalid response format from AI");
  }
}

export async function chatWithAI(history: any[], message: string, context: any) {
  const ai = getAI();
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: `You are a professional financial AI assistant for FinExtract AI. 
      You help users analyze their bank statements. 
      Current Context (Extracted Data): ${JSON.stringify(context)}
      Be professional, concise, and insightful. If asked about trends, use the provided data.`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}
