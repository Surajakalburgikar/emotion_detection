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
      <header className="fixed top-0 w-full z-40 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 px-8 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black shadow-lg">
            <BrainCircuit size={18} strokeWidth={2.5} />
          </div>
          <h1 className="text-sm font-black uppercase tracking-[0.3em] text-white">Sentiments</h1>
        </div>
        <div className="flex items-center gap-2">
          <Tooltip text="View History">
            <button 
              onClick={() => setShowHistory(true)}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              <HistoryIcon size={18} />
            </button>
          </Tooltip>
          <Tooltip text="Settings">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              <SettingsIcon size={18} />
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="max-w-4xl mx-auto pt-40 pb-32 px-8 relative z-10">
        <div className="mb-14 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter"
          >
            Emotion detection <span className="text-slate-700 font-normal italic">from text.</span>
          </motion.h2>
        </div>

        <div className="relative max-w-2xl mx-auto pt-4">
          <div className="relative">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your text here..."
              className={`w-full h-56 p-8 text-lg bg-[#0A0A0A] border rounded-3xl text-white placeholder:text-slate-800 outline-none transition-all ${
                text.length > MAX_CHARS ? 'border-rose-500' : 'border-white/10 focus:border-white/20'
              }`}
            />
            <div className="absolute top-4 right-8 text-[10px] font-black tracking-widest text-slate-700">
              <span className={text.length > MAX_CHARS ? 'text-rose-500' : ''}>{text.length}</span> / {MAX_CHARS}
            </div>
            <div className="absolute bottom-6 right-6">
              <button
                onClick={handleDetect}
                disabled={loading || !text.trim() || text.length > MAX_CHARS}
                className="bg-white text-black hover:bg-slate-200 disabled:bg-slate-900 disabled:text-slate-700 px-8 py-3 rounded-2xl font-black transition-all active:scale-95 flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                <span>ANALYZE</span>
              </button>
            </div>
          </div>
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

