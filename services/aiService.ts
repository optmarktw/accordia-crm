import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { clientStorage } from "./clientStorage.ts";

export class AIService {
  private getClient() {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateSchemaSQL() {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Generate a COMPREHENSIVE Firestore Collection Schema and Security Rules for a UK Accounting CRM. 
        Define: 'business_clients', 'individual_clients', 'tasks', 'team_members', 'practice_services', 'settings'.`,
      });
      return response.text || "-- Error generating schema.";
    } catch (error) {
      console.error('Error generating schema:', error);
      return "-- Error: AI Gateway unavailable. Verify API_KEY.";
    }
  }

  async getDailyBriefing() {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Summarize the most important UK tax and accounting regulatory updates from the last 7 days. Focus on HMRC policy changes. Provide 3-4 bullet points.",
        config: { tools: [{ googleSearch: {} }] }
      });
      return {
        text: response.text || "No briefing available.",
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    } catch (error) {
      console.error('Error fetching briefing:', error);
      return { text: "Unable to reach live regulatory feed. Practice operating on baseline statutory knowledge.", sources: [] };
    }
  }

  async *streamPracticeIntelligence(prompt: string) {
    try {
      const ai = this.getClient();
      const biz = await clientStorage.getBusinessClients();
      const ind = await clientStorage.getIndividualClients();
      
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
          systemInstruction: `You are Accordia AI, a world-class UK Tax Advisor. Context: ${biz.length} companies, ${ind.length} individuals.`
        }
      });

      for await (const chunk of responseStream) {
        yield (chunk as GenerateContentResponse).text;
      }
    } catch (error) {
      console.error('Error in streaming intelligence:', error);
      yield "Communication with reasoning engine failed.";
    }
  }

  async askPracticeIntelligence(prompt: string) {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
          systemInstruction: "You are Accordia AI, a UK Tax Advisor."
        }
      });
      return response.text || "No response received.";
    } catch (error) {
      console.error('Error in practice intelligence:', error);
      return "Unable to reach reasoning engine.";
    }
  }

  async draftProfessionalEmail(context: string, recipientName: string) {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Draft a professional email to ${recipientName} regarding: ${context}`,
      });
      return response.text || "Failed to draft email.";
    } catch (error) {
      console.error('Error drafting email:', error);
      return "AI Composition failed.";
    }
  }
}

export const aiService = new AIService();