import { GoogleGenAI } from "@google/genai";
import { RoundHistory, AIAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeGameHistory = async (history: RoundHistory[]): Promise<AIAnalysisResult> => {
  if (!process.env.API_KEY) {
    return {
      message: "AI Advisor unavailable (Missing API Key).",
      mood: 'cautious'
    };
  }

  // Take the last 15 rounds
  const recentHistory = history.slice(-15).map(h => h.multiplier.toFixed(2)).join(', ');

  const prompt = `
    You are a chaotic and funny gambling advisor for a game called "SkyHigh Aviator".
    The game works like this: A plane flies, multiplier goes up. It can crash at 1.00x or go to 100x+.
    
    Here are the last crash points: [${recentHistory}]
    
    Analyze this pattern purely for entertainment. 
    If many crashes happen early (< 2.00), you might be 'bearish' or 'cautious'.
    If there are high multipliers, you might be 'bullish' or 'crazy'.
    
    Return a JSON object with:
    1. "message": A short, witty comment (max 20 words) about the trend. Use emojis.
    2. "mood": One of "bullish", "bearish", "cautious", "crazy".
    
    Remember: This is a random game, so don't actually promise wins. Be like a superstitious gambler.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const result = JSON.parse(text) as AIAnalysisResult;
    return result;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      message: "The spirits are silent... (AI Error)",
      mood: 'cautious'
    };
  }
};