import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

interface LoyaltyCardProps {
  name: string;
  points: number;
  memberSince: string;
  userId: number;
}

export function LoyaltyCard({ name, points, memberSince, userId }: LoyaltyCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card 
      className="relative overflow-hidden border-0 shadow-lg cursor-pointer"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#2C2C2C] to-[#1a1a1a] z-0" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/10 rounded-full -ml-8 -mb-8 blur-xl pointer-events-none" />
      
      <div className="relative z-10 p-6 flex flex-col h-full text-white">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="font-serif text-xl text-[#D4A032]">Pierogies Factory</h3>
            <p className="text-xs text-white/60 tracking-wider uppercase mt-1">Loyalty Member</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold font-serif text-[#D4A032]">{points}</div>
            <p className="text-xs text-white/60 uppercase">Points</p>
          </div>
        </div>

        <div className="flex items-end justify-between mt-auto">
          <div>
            <p className="text-lg font-medium">{name}</p>
            <p className="text-xs text-white/60 mt-0.5">
              Member since {format(new Date(memberSince), "MMM yyyy")}
            </p>
          </div>
          <div className="bg-white/10 rounded-full p-2 backdrop-blur-sm">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-6 pb-2 flex flex-col items-center">
                <div className="bg-white p-3 rounded-xl">
                  {/* Future: This QR will be scanned by Square/Toast POS */}
                  <QRCode value={String(userId)} size={160} />
                </div>
                <p className="text-xs text-white/60 mt-4 tracking-widest font-mono">
                  ID: {String(userId).padStart(8, '0')}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
