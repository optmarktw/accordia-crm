import { GoogleGenAI, Type } from "@google/genai";
import { Task, TeamMember } from "../types.ts";

export interface RebalanceSuggestion {
  taskId: string;
  taskTitle: string;
  fromMemberId: string;
  toMemberId: string;
  reason: string;
}

export class WorkloadIntelligenceService {
  async analyzeAndRebalance(tasks: Task[], team: TeamMember[]): Promise<RebalanceSuggestion[]> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const context = {
        tasks: tasks.filter(t => t.status !== 'completed').map(t => ({
          id: t.id,
          title: t.title,
          priority: t.priority,
          dueDate: t.dueDate,
          assignedToId: t.assignedToId
        })),
        team: team.map(m => ({
          id: m.id,
          name: m.name,
          capacity: m.capacity_hours_weekly,
          velocity: m.historical_velocity
        }))
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analyze accounting workload and suggest reassignments. Context: ${JSON.stringify(context)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                taskId: { type: Type.STRING },
                taskTitle: { type: Type.STRING },
                fromMemberId: { type: Type.STRING },
                toMemberId: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["taskId", "taskTitle", "fromMemberId", "toMemberId", "reason"]
            }
          },
          systemInstruction: "You are a Practice Manager AI for a UK Accounting Firm. Focus on high-priority deadlines and associate burnout."
        }
      });

      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error('Workload analysis failed:', error);
      return [];
    }
  }
}

export const workloadIntelligenceService = new WorkloadIntelligenceService();