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
            className="relative bg-[#080808] w-full max-w-md rounded-[2.5rem] p-12 shadow-2xl border border-white/10"
          >
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-black">
                 <Settings size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Configuration</h2>
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">System Preferences</p>
              </div>
            </div>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Primary Engine</label>
                <div className="grid grid-cols-1 gap-2">
                  {(['auto', 'gemini', 'local'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setEngine(m)}
                      className={`flex items-center justify-between px-6 py-4 rounded-[1.25rem] border transition-all ${
                        engine === m 
                          ? 'bg-white/10 border-white/20 text-white' 
                          : 'bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/10'
                      }`}
                    >
                      <div className="text-left">
                        <div className="text-xs font-black uppercase tracking-wider">
                          {m === 'auto' ? 'Hybrid Mode' : m === 'gemini' ? 'Cloud Force' : 'Local Only'}
                        </div>
                        <div className="text-[9px] font-medium opacity-60 mt-0.5">
                          {m === 'auto' && "Smart fallback based on availability"}
                          {m === 'gemini' && "Highest accuracy via Gemini API"}
                          {m === 'local' && "Private analysis on your server"}
                        </div>
                      </div>
                      {engine === m && <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">API Authentication</label>
                <input 
                  type="password" 
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  placeholder="Custom Gemini API Key"
                  className="w-full px-6 py-4 bg-white/[0.03] border border-white/5 rounded-2xl text-white placeholder:text-slate-800 focus:border-white/20 outline-none transition-all font-mono text-sm"
                />
                <p className="text-[9px] text-slate-700 pl-1 leading-relaxed">
                  Leave blank to use the server's default configuration.
                </p>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={onSave}
                  className="flex-1 bg-white text-black font-black py-5 rounded-2xl hover:bg-slate-200 transition-all uppercase text-xs tracking-[0.1em]"
                >
                  Apply Changes
                </button>
                <button 
                  onClick={onClose}
                  className="bg-white/5 text-slate-500 px-6 font-bold py-5 rounded-2xl hover:bg-white/10 transition-all uppercase text-xs"
                >
                  Discard
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
