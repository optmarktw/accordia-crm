
import { GoogleGenAI, Type } from "@google/genai";
import { BankTransaction } from "../types";

export class BankExtractionService {
  async extractFromImage(base64Data: string, mimeType: string): Promise<BankTransaction[]> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data.split(',')[1] || base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: "Extract all bank transactions from this document. Return a JSON array of objects with keys: date (ISO format), description, amount (absolute number), type ('In' or 'Out'), category (one of: Software, Travel, Utilities, HMRC, Salary, General), and confidence (0-1)."
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                description: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                type: { type: Type.STRING },
                category: { type: Type.STRING },
                confidence: { type: Type.NUMBER }
              },
              required: ["date", "description", "amount", "type", "category", "confidence"]
            }
          },
          systemInstruction: "You are an expert UK accounting OCR agent. You extract bank transactions with high precision. Ensure amounts are numbers and dates are ISO format. If you can't be sure of a field, provide your best guess and lower the confidence."
        }
      });

      const text = response.text;
      if (!text) return [];
      return JSON.parse(text);
    } catch (error) {
      console.error('Extraction failed:', error);
      throw error;
    }
  }
}

export const bankExtractionService = new BankExtractionService();
