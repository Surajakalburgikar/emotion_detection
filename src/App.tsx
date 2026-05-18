import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  History as HistoryIcon, 
  Settings as SettingsIcon,
  Loader2,
  BrainCircuit,
  Sparkles
} from "lucide-react";

import { Detection, EngineType } from "./types";
import { MAX_CHARS } from "./constants";
import { apiService } from "./services/api";

import { Tooltip } from "./components/Tooltip";
import { HistorySidebar } from "./components/HistorySidebar";
import { SettingsModal } from "./components/SettingsModal";
import { EmotionResult } from "./components/EmotionResult";

export default function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Detection | null>(null);
  const [history, setHistory] = useState<Detection[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [userApiKey, setUserApiKey] = useState(localStorage.getItem("sentiments_api_key") || "");
  const [engine, setEngine] = useState<EngineType>((localStorage.getItem("sentiments_engine") as EngineType) || "auto");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await apiService.fetchHistory();
      setHistory(data);
    } catch (err) {
      console.error("Fetch history error:", err);
    }
  };

  const handleDetect = async () => {
    if (!text.trim() || text.length > MAX_CHARS) return;
    setLoading(true);
    try {
      const data = await apiService.detectEmotion(text, userApiKey, engine);
      setResult(data);
      setText("");
      fetchHistory();
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistoryItem = async (id: number) => {
    try {
      await apiService.deleteHistoryItem(id);
      setHistory(prev => prev.filter(item => item.id !== id));
      if (result?.id === id) setResult(null);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleSaveSettings = () => {
    localStorage.setItem("sentiments_api_key", userApiKey);
    localStorage.setItem("sentiments_engine", engine);
    setShowSettings(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-400 font-sans selection:bg-white/10 overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-[#050505]/60 backdrop-blur-2xl border-b border-white/5 px-10 py-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-black shadow-[0_0_30px_-5px_rgba(255,255,255,0.5)]">
            <BrainCircuit size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xs font-black uppercase tracking-[0.4em] text-white">Sentiments</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Tooltip text="History Archive">
            <button 
              onClick={() => setShowHistory(true)}
              className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10"
            >
              <HistoryIcon size={20} />
            </button>
          </Tooltip>
          <Tooltip text="Engine Config">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10"
            >
              <SettingsIcon size={20} />
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="max-w-5xl mx-auto pt-48 pb-40 px-10 relative z-10">
        <div className="mb-20 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter"
          >
            Emotion <span className="text-slate-800 font-normal italic">detection.</span>
          </motion.h2>
        </div>

        <div className="relative max-w-3xl mx-auto pt-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-white/10 to-transparent rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200 pointer-events-none"></div>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your thoughts, a story, or a simple sentence..."
                className={`w-full h-72 p-10 text-xl font-medium bg-[#0A0A0A] border rounded-[2.5rem] text-white placeholder:text-slate-800 outline-none transition-all resize-none shadow-2xl leading-relaxed ${
                  text.length > MAX_CHARS ? 'border-rose-500/50' : 'border-white/5 focus:border-white/20 focus:bg-[#0C0C0C]'
                }`}
              />
              <div className="absolute top-6 right-10 text-[10px] font-black tracking-widest text-slate-700 flex items-center gap-2">
                <span className={text.length > MAX_CHARS ? 'text-rose-500' : ''}>{text.length}</span>
                <div className="w-px h-2 bg-white/10" />
                <span>{MAX_CHARS}</span>
              </div>
              <div className="absolute bottom-8 right-8">
                <button
                  onClick={handleDetect}
                  disabled={loading || !text.trim() || text.length > MAX_CHARS}
                  className="group/btn relative bg-white text-black hover:bg-slate-100 disabled:bg-white/5 disabled:text-slate-700 px-10 py-4 rounded-2xl font-black transition-all active:scale-95 flex items-center gap-2.5 overflow-hidden shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] disabled:shadow-none"
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/5 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <Sparkles className="group-hover/btn:rotate-12 transition-transform" size={20} />
                  )}
                  <span className="relative z-10 text-xs tracking-[0.15em]">ANALYZE SENTIMENT</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {result && <EmotionResult result={result} />}
        </AnimatePresence>
      </main>

      <HistorySidebar 
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onSelectItem={(item) => {
          setResult(item);
          setShowHistory(false);
        }}
        onDeleteItem={handleDeleteHistoryItem}
      />

      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        engine={engine}
        setEngine={setEngine}
        userApiKey={userApiKey}
        setUserApiKey={setUserApiKey}
        onSave={handleSaveSettings}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        :root {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}

