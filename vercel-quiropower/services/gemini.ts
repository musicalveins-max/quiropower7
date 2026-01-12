
import { GoogleGenAI } from "@google/genai";

export const createGeminiClient = () => {
  const apiKey = process.env.API_KEY || "";
  return new GoogleGenAI({ apiKey });
};
