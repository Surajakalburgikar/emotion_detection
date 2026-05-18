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
      initial={{ opacity: 0, scale: 0.95, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="mt-20 relative"
    >
      <div className="absolute -inset-4 bg-white/5 blur-3xl rounded-[4rem] opacity-20 pointer-events-none" />
      <div className="relative p-14 rounded-[3rem] bg-[#0A0A0A] border border-white/5 shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-white/10 to-transparent blur-[120px] -mr-48 -mt-48 opacity-30 group-hover:opacity-50 transition-opacity duration-1000" />
        
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 mb-16">
            <div className="flex items-center gap-10">
              <motion.div 
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                className="w-24 h-24 rounded-[2rem] flex items-center justify-center bg-white shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)]"
              >
                <Icon size={48} className="text-black" />
              </motion.div>
              <div>
                <div className="flex items-center gap-3 mb-3">
                   <span className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500">Analysis Result</span>
                   {result.source?.includes('transformer') && (
                     <span className="text-[10px] bg-white/5 px-2.5 py-1 rounded-full text-slate-400 border border-white/10 font-bold tracking-wider">
                        LOCAL ML
                     </span>
                   )}
                </div>
                <h2 className="text-7xl font-black tracking-tighter text-white uppercase leading-none">
                  {result.emotion}
                </h2>
              </div>
            </div>
            
            <div className="flex flex-col items-start lg:items-end">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-2">Accuracy Confidence</span>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-mono font-bold text-white tracking-tighter">
                  {(result.score * 100).toFixed(0)}
                </span>
                <span className="text-2xl font-bold text-slate-700 italic">%</span>
              </div>
            </div>
          </div>
          
          <div className="grid lg:grid-cols-5 gap-16 pt-12 border-t border-white/5">
            <div className="lg:col-span-3 space-y-5">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-white/20" /> Input Payload
              </span>
              <p className="text-2xl text-slate-200 leading-tight font-semibold tracking-tight">
                "{result.text}"
              </p>
            </div>

            <div className="lg:col-span-2 space-y-5">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <Info size={14} className="opacity-50" /> Intelligence Insight
              </span>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                {result.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
