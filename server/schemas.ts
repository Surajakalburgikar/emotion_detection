import { z } from "zod";

export const detectSchema = z.object({
  text: z.string().min(1, "Text is too short").max(1000, "Text exceeds 1000 character limit"),
  userApiKey: z.string().optional(),
  engine: z.enum(["auto", "gemini", "local"]).optional().default("auto")
});

export type DetectRequest = z.infer<typeof detectSchema>;

export interface DetectionResult {
  emotion: string;
  score: number;
  explanation: string;
  source: string;
  text?: string;
  id?: number | bigint;
}
