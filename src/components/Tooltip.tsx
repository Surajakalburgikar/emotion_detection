import React, { useState, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TooltipProps {
  children: ReactNode;
  text: string;
}

export function Tooltip({ children, text }: TooltipProps) {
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
