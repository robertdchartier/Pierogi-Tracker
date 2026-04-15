import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BottomNav } from "./BottomNav";
import { useLocation } from "wouter";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] w-full bg-background flex justify-center">
      <div className="w-full max-w-md relative min-h-[100dvh] pb-16 md:pb-0 md:border-x shadow-xl bg-background">
        <AnimatePresence mode="wait">
          <motion.main
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="min-h-[calc(100dvh-4rem)] md:min-h-[100dvh]"
          >
            {children}
          </motion.main>
        </AnimatePresence>
        <BottomNav />
      </div>
    </div>
  );
}
