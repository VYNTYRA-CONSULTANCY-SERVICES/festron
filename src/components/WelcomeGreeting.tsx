"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '@/contexts/AuthContext';

const greetings = [
  { text: "Welcome", lang: "English" },
  { text: "नमस्ते", lang: "Hindi" },
  { text: "স্বাগতম", lang: "Bengali" },
  { text: "வரவேற்கிறோம்", lang: "Tamil" },
  { text: "స్వాగతం", lang: "Telugu" },
  { text: "स्वागत आहे", lang: "Marathi" },
  { text: "સ્વાગત છે", lang: "Gujarati" },
  { text: "ಸ್ವಾಗತ", lang: "Kannada" },
  { text: "സ്വാഗതം", lang: "Malayalam" },
  { text: "ਜੀ ਆਇਆਂ ਨੂੰ", lang: "Punjabi" }
];

export default function WelcomeGreeting() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { user } = useAuth();
  const userName = user?.displayName || user?.email?.split('@')[0] || "Guest";

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % greetings.length);
    }, 5000); // 5 seconds delay
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden p-8 rounded-3xl bg-black/40 border border-white/10 backdrop-blur-xl shadow-[0_0_50px_-12px_rgba(230,0,0,0.2)] flex items-center justify-center min-h-[160px]">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10 opacity-50" />
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center z-10"
        >
          <span className="text-sm font-medium text-primary tracking-widest uppercase mb-2">
            {greetings[currentIndex].lang}
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-headline text-transparent bg-clip-text bg-gradient-to-r from-white via-red-200 to-white drop-shadow-[0_0_15px_rgba(255,0,0,0.5)]">
            {greetings[currentIndex].text}, {userName}!
          </h1>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
