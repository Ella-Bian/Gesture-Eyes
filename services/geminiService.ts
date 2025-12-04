import { GoogleGenAI, Type } from "@google/genai";
import { GestureResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeGesture = async (base64Image: string): Promise<GestureResponse> => {
  // We do not wrap this in try-catch here so that App.tsx can detect 429 errors
  // and implement backoff strategies.
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image
          }
        },
        {
          text: `Gesture? ROCK, PAPER, SCISSORS, NONE.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          gesture: {
            type: Type.STRING,
            enum: ["ROCK", "PAPER", "SCISSORS", "NONE"]
          }
        },
        required: ["gesture"]
      }
    }
  });

  const jsonText = response.text;
  if (!jsonText) return { gesture: 'NONE' };
  
  return JSON.parse(jsonText) as GestureResponse;
};