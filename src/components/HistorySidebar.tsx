import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { History, ChevronRight, Trash2 } from "lucide-react";
import { Detection } from "../types";
import { emotionMap } from "../constants";
import { Tooltip } from "./Tooltip";

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: Detection[];
  onSelectItem: (item: Detection) => void;
  onDeleteItem: (id: number) => void;
}

export function HistorySidebar({ isOpen, onClose, history, onSelectItem, onDeleteItem }: HistorySidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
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
                onClick={onClose}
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
                    onClick={() => onSelectItem(item)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2.5 rounded-xl ${data.bg} border ${data.border} ${data.color}`}>
                        <Icon size={18} />
                      </div>
                      <Tooltip text="Delete scan">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteItem(item.id);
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
  );
}
