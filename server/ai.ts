import { GoogleGenAI } from "@google/genai";
import { DetectionResult } from "./schemas";

const MODELS = ["gemini-3.1-flash-lite", "gemma-4-31b", "gemini-1.5-flash"];

export async function analyzeWithGeminiChain(text: string, userApiKey?: string): Promise<DetectionResult> {
  const key = userApiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("API Key missing. Please set GEMINI_API_KEY in the Secrets panel or Settings.");
  }

  const client = new GoogleGenAI({ 
    apiKey: key, 
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
  });
  
  let lastError: any = null;
  
  for (const modelId of MODELS) {
    try {
      console.log(`Attempting analysis with model: ${modelId}`);
      const response = await client.models.generateContent({
        model: modelId,
        contents: `Analyze the sentiment of this text: "${text}"\nDetect the primary emotion and return ONLY a valid JSON object with these keys: "emotion" (one of Happiness, Sadness, Anger, Surprise, Fear, Disgust, Neutral), "score" (a float between 0 and 1), and "explanation" (a brief string).`,
        config: { responseMimeType: "application/json" }
      });

      if (!response.text) {
        console.warn(`Model ${modelId} returned empty response. Trying next...`);
        continue;
      }

      console.log(`Success with model ${modelId}:`, response.text);
      
      // Clean the response in case it has markdown blocks
      let cleanJson = response.text.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const parsed = JSON.parse(cleanJson);
      return { ...parsed, source: `gemini (${modelId})` };
    } catch (err: any) {
      console.error(`Error with model ${modelId}:`, err.message || err);
      lastError = err;
    }
  }

  throw lastError || new Error("All cloud models failed to analyze sentiment");
}
