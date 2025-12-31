
import { GoogleGenAI, Type } from "@google/genai";

export interface RegionalRisk {
  regionId: string;
  regionName: string;
  riskScore: number; // 0-100
  legislativeUpdates: string[];
  taxVariations: string;
  recommendation: string;
}

export class LegislativeRiskService {
  async getRegionalAnalysis(regionName: string): Promise<RegionalRisk> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analyze current UK legislative risks and tax variations for the region: ${regionName}. Consider Scottish Parliament variations, Welsh tax powers, regional investment zones, and local authority business rate changes.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              regionId: { type: Type.STRING },
              regionName: { type: Type.STRING },
              riskScore: { type: Type.NUMBER },
              legislativeUpdates: { type: Type.ARRAY, items: { type: Type.STRING } },
              taxVariations: { type: Type.STRING },
              recommendation: { type: Type.STRING }
            },
            required: ["regionId", "regionName", "riskScore", "legislativeUpdates", "taxVariations", "recommendation"]
          },
          systemInstruction: "You are a UK Regulatory Compliance Officer. Provide high-density professional analysis of regional tax and legislative differences."
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text);
    } catch (error) {
      console.error('Regional analysis failed:', error);
      return {
        regionId: regionName.toLowerCase().replace(/\s+/g, '-'),
        regionName,
        riskScore: 10,
        legislativeUpdates: ["System unable to fetch live data."],
        taxVariations: "Standard UK Rates apply.",
        recommendation: "Review latest HMRC manuals manually."
      };
    }
  }
}

export const legislativeRiskService = new LegislativeRiskService();
