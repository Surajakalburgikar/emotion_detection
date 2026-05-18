import { Detection, EngineType } from "../types";

export const apiService = {
  async fetchHistory(): Promise<Detection[]> {
    const res = await fetch("/api/history");
    if (!res.ok) throw new Error("Failed to fetch history");
    return res.json();
  },

  async detectEmotion(text: string, userApiKey: string, engine: EngineType): Promise<Detection> {
    const res = await fetch("/api/detect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, userApiKey, engine }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  },

  async deleteHistoryItem(id: number): Promise<void> {
    const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete history item");
  }
};
