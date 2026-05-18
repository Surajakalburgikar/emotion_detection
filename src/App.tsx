import React, { useState, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  History, 
  Trash2, 
  Smile, 
  Frown, 
  Flame, 
  Zap, 
  Ghost, 
  Skull, 
  Minus,
  Settings,
  Info,
  ChevronRight,
  Loader2,
  Cpu,
  BrainCircuit,
  Sparkles
} from "lucide-react";

interface Detection {
  id: number;
  text: string;
  emotion: string;
  score: number;
  explanation: string;
  created_at: string;
  source?: string;
}

const emotionMap: Record<string, { icon: any; color: string; bg: string; border: string }> = {
  Happiness: { icon: Smile, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Sadness: { icon: Frown, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Anger: { icon: Flame, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Surprise: { icon: Zap, color: "text-white", bg: "bg-white/10", border: "border-white/10" },
  Fear: { icon: Ghost, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Disgust: { icon: Skull, color: "text-slate-400", bg: "bg-slate-400/5", border: "border-slate-400/10" },
  Neutral: { icon: Minus, color: "text-slate-500", bg: "bg-white/5", border: "border-white/10" },
};

const MAX_CHARS = 1000;

function Tooltip({ children, text }: { children: ReactNode, text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative flex items-center justify-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 px-3 py-1.5 bg-[#1A1A1A] border border-white/10 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest whitespace-nowrap z-[100] shadow-2xl pointer-events-none"
          >
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-t-[#1A1A1A]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Detection | null>(null);
  const [history, setHistory] = useState<Detection[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [userApiKey, setUserApiKey] = useState(localStorage.getItem("sentiments_api_key") || "");
  const [engine, setEngine] = useState<"auto" | "gemini" | "local">((localStorage.getItem("sentiments_engine") as any) || "auto");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDetect = async () => {
    if (!text.trim() || text.length > MAX_CHARS) return;
    setLoading(true);
    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, userApiKey, engine }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setText("");
      fetchHistory();
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const deleteHistoryItem = async (id: number) => {
    try {
      await fetch(`/api/history/${id}`, { method: "DELETE" });
      setHistory(history.filter(item => item.id !== id));
      if (result?.id === id) setResult(null);
    } catch (err) {
      console.error(err);
    }
  };

  const saveSettings = () => {
    localStorage.setItem("sentiments_api_key", userApiKey);
    localStorage.setItem("sentiments_engine", engine);
    setShowSettings(false);
  };

  const currentEmotion = result ? emotionMap[result.emotion] || emotionMap.Neutral : null;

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
              onClick={() => setShowHistory(!showHistory)}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              <History size={18} />
            </button>
          </Tooltip>
          <Tooltip text="Settings">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            >
              <Settings size={18} />
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="max-w-4xl mx-auto pt-40 pb-32 px-8 relative z-10">
        {/* Intro */}
        <div className="mb-14 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter"
          >
            Emotion detection <span className="text-slate-700 font-normal italic">from text.</span>
          </motion.h2>
        </div>

        {/* Input Area */}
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

        {/* Results Card */}
        <AnimatePresence mode="wait">
          {result && (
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
                        {currentEmotion && (
                          <currentEmotion.icon size={42} className="text-black" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">Primary Emotion</span>
                           {result.source === 'transformer' && (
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
          )}
        </AnimatePresence>

      </main>

      {/* Sidebar History */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xl z-40"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-[#080808] border-l border-white/5 shadow-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    History
                  </h2>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Previous Detections</p>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-white/5 rounded-xl transition-all"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {history.map((item) => {
                  const data = emotionMap[item.emotion] || emotionMap.Neutral;
                  const Icon = data.icon;
                  return (
                    <div 
                      key={item.id} 
                      className="group p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl transition-all cursor-pointer relative"
                      onClick={() => {
                        setResult(item);
                        setShowHistory(false);
                      }}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className={`p-2.5 rounded-xl ${data.bg} border ${data.border} ${data.color}`}>
                          <Icon size={18} />
                        </div>
                        <Tooltip text="Delete scan">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteHistoryItem(item.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </Tooltip>
                      </div>
                      <p className="text-slate-300 line-clamp-2 mb-4 font-medium leading-relaxed group-hover:text-white transition-colors">"{item.text}"</p>
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-600">
                        <span className={data.color}>{item.emotion} • {(item.score * 100).toFixed(0)}%</span>
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
                {history.length === 0 && (
                  <div className="text-center py-20 text-slate-700">
                    <History size={48} className="mx-auto mb-4 opacity-10" />
                    <p className="text-sm font-bold uppercase tracking-widest">Archive Empty</p>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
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
                    onClick={saveSettings}
                    className="flex-1 bg-white text-black font-black py-5 rounded-2xl hover:bg-slate-200 transition-all uppercase text-xs tracking-[0.1em]"
                  >
                    Apply Changes
                  </button>
                  <button 
                    onClick={() => setShowSettings(false)}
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

