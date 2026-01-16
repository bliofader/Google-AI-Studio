
import { Injectable } from '@angular/core';
import { GoogleGenAI, Type, SchemaType } from "@google/genai";

export interface TutorialResponse {
  title: string;
  scenarioDescription: string;
  mockTableHtml: string;
  formulaConcept: string;
  appliedFormula: string;
  steps: string[];
}

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY'] });
  }

  async generateTutorial(excelFunction: string, area: string): Promise<TutorialResponse> {
    const prompt = `
      Act as an expert Excel instructor.
      Create a step-by-step tutorial for the Excel function "${excelFunction}" specifically applied to the field of "${area}".

      Requirements:
      1. Create a realistic business scenario relevant to ${area}.
      2. Generate a small mock dataset in an HTML table format (styled with class="w-full text-sm text-left border-collapse" and th/td with appropriate Tailwind border classes if possible, or just simple HTML table tags) that illustrates the problem.
      3. Provide the conceptual syntax of the formula.
      4. Provide the exact formula used to solve the scenario based on the mock data.
      5. List clear, numbered steps to achieve the result.
    `;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A catchy title for the tutorial" },
            scenarioDescription: { type: Type.STRING, description: "Description of the business problem" },
            mockTableHtml: { type: Type.STRING, description: "HTML string of the table representing data. Use <thead>, <tbody>, <tr>, <th>, <td> tags." },
            formulaConcept: { type: Type.STRING, description: "The general syntax of the function" },
            appliedFormula: { type: Type.STRING, description: "The specific formula applied to the mock data" },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Step by step instructions"
            }
          },
          required: ["title", "scenarioDescription", "mockTableHtml", "formulaConcept", "appliedFormula", "steps"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as TutorialResponse;
    }
    
    throw new Error('No response from AI');
  }
}
