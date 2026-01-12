
import { GoogleGenAI } from "@google/genai";

// Always use process.env.API_KEY directly for initialization
export const createGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
};
