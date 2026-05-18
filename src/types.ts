export interface Detection {
  id: number;
  text: string;
  emotion: string;
  score: number;
  explanation: string;
  created_at: string;
  source?: string;
}

export type EngineType = "auto" | "gemini" | "local";
