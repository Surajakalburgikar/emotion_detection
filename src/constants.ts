import { 
  Smile, 
  Frown, 
  Flame, 
  Zap, 
  Ghost, 
  Skull, 
  Minus 
} from "lucide-react";

export const MAX_CHARS = 1000;

export const emotionMap: Record<string, { icon: any; color: string; bg: string; border: string }> = {
  Happiness: { icon: Smile, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Sadness: { icon: Frown, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Anger: { icon: Flame, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Surprise: { icon: Zap, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Fear: { icon: Ghost, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Disgust: { icon: Skull, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Neutral: { icon: Minus, color: "text-slate-500", bg: "bg-white/5", border: "border-white/10" },
};
