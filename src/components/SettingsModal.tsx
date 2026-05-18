import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Settings } from "lucide-react";
import { EngineType } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  engine: EngineType;
  setEngine: (engine: EngineType) => void;
  userApiKey: string;
  setUserApiKey: (key: string) => void;
  onSave: () => void;
}

export function SettingsModal({ 
  isOpen, 
  onClose, 
  engine, 
  setEngine, 
  userApiKey, 
  setUserApiKey, 
  onSave 
}: SettingsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative bg-[#0A0A0A] w-full max-w-md rounded-[3rem] p-14 shadow-[0_0_80px_-20px_rgba(255,255,255,0.1)] border border-white/5"
          >
            <div className="flex items-center gap-6 mb-12">
              <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-black shadow-2xl">
                 <Settings size={28} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Config</h2>
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">Global Environment</p>
              </div>
            </div>
            
            <div className="space-y-12">
              <div className="space-y-5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] pl-1">Neural Engine Selection</label>
                <div className="grid grid-cols-1 gap-3">
                  {(['auto', 'gemini', 'local'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setEngine(m)}
                      className={`flex items-center justify-between px-8 py-5 rounded-2xl border transition-all ${
                        engine === m 
                          ? 'bg-white/10 border-white/20 text-white' 
                          : 'bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/10'
                      }`}
                    >
                      <div className="text-left">
                        <div className="text-[11px] font-black uppercase tracking-widest">
                          {m === 'auto' ? 'Hybrid Cascade' : m === 'gemini' ? 'Direct Neural' : 'Edge Inference'}
                        </div>
                        <div className="text-[10px] font-medium opacity-40 mt-1">
                          {m === 'auto' && "Cloud-priority with local failback"}
                          {m === 'gemini' && "Top-tier accuracy via Gemini"}
                          {m === 'local' && "Strictly local transformer processing"}
                        </div>
                      </div>
                      {engine === m && <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,1)]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] pl-1">Private Auth Key</label>
                <input 
                  type="password" 
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  placeholder="Paste secure token..."
                  className="w-full px-8 py-5 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-800 focus:border-white/20 outline-none transition-all font-mono text-xs tracking-wider"
                />
                <p className="text-[10px] text-slate-700 pl-1 leading-relaxed font-medium">
                  Defaulting to system-level credentials if null.
                </p>
              </div>
              
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={onSave}
                  className="flex-1 bg-white text-black font-black py-5 rounded-2xl hover:bg-slate-100 transition-all uppercase text-[11px] tracking-[0.2em] shadow-2xl"
                >
                  Sync Logic
                </button>
                <button 
                  onClick={onClose}
                  className="bg-white/5 text-slate-600 px-8 font-black py-5 rounded-2xl hover:bg-white/10 transition-all uppercase text-[11px] tracking-[0.1em] border border-white/5"
                >
                  Nullify
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
