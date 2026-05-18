import React from "react";
import { motion } from "motion/react";
import { Info } from "lucide-react";
import { Detection } from "../types";
import { emotionMap } from "../constants";

interface EmotionResultProps {
  result: Detection;
}

export function EmotionResult({ result }: EmotionResultProps) {
  const currentEmotion = emotionMap[result.emotion] || emotionMap.Neutral;
  const Icon = currentEmotion.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="mt-16"
    >
      <div className="relative p-12 rounded-[2.5rem] bg-[#080808] border border-white/5 overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="flex items-center gap-8">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center bg-white shadow-2xl border border-white/10">
                <Icon size={42} className="text-black" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">Primary Emotion</span>
                   {result.source?.includes('transformer') && (
                     <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 border border-white/5 font-bold">
                        LOCAL ML
                     </span>
                   )}
                </div>
                <h2 className="text-6xl font-black tracking-tighter text-white uppercase">
                  {result.emotion}
                </h2>
              </div>
            </div>
            <div className="flex flex-col items-start md:items-end">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-2">Confidence</span>
              <div className="text-4xl font-mono font-bold text-white tabular-nums">
                {(result.score * 100).toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 pt-8 border-t border-white/5">
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Analyzed Content</span>
              <p className="text-xl text-slate-200 leading-relaxed font-medium">
                "{result.text}"
              </p>
            </div>

            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
                <Info size={12} /> Insight
              </span>
              <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
                {result.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
