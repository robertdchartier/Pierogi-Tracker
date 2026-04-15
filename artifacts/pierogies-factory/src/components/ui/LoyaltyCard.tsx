import { useState } from "react";
import { motion } from "framer-motion";
import QRCode from "react-qr-code";
import { format } from "date-fns";
import { Scan } from "lucide-react";

interface LoyaltyCardProps {
  name: string;
  points: number;
  memberSince: string;
  userId: number;
}

export function LoyaltyCard({ name, points, memberSince, userId }: LoyaltyCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="w-full select-none" style={{ perspective: "1200px" }}>
      <motion.div
        className="relative cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.52, ease: [0.4, 0, 0.2, 1] }}
        onClick={() => setFlipped((f) => !f)}
      >
        {/* ── FRONT ── */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            minHeight: 192,
            background: "linear-gradient(140deg, #1a1a1a 0%, #2a1a10 60%, #1a1208 100%)",
          }}
        >
          {/* Gold accent stripe */}
          <div
            className="h-[3px]"
            style={{ background: "linear-gradient(90deg, #F5C518 0%, #E09A10 50%, #F5C518 100%)" }}
          />
          {/* Subtle diagonal texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.035]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(48deg, #F5C518 0, #F5C518 1px, transparent 1px, transparent 20px)",
            }}
          />

          <div className="relative p-6">
            <div className="flex justify-between items-start mb-7">
              <div>
                <p
                  className="font-serif font-bold uppercase tracking-widest text-sm leading-tight"
                  style={{ color: "#F5C518" }}
                >
                  Pierogies Factory
                </p>
                <p
                  className="text-[10px] uppercase tracking-[0.22em] mt-0.5"
                  style={{ color: "rgba(255,255,255,0.38)" }}
                >
                  Loyalty Member
                </p>
              </div>
              <div className="text-right">
                <div className="font-serif font-bold text-4xl leading-none" style={{ color: "#F5C518" }}>
                  {points}
                </div>
                <p
                  className="text-[10px] uppercase tracking-widest mt-1"
                  style={{ color: "rgba(255,255,255,0.38)" }}
                >
                  Points
                </p>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-white font-semibold text-base leading-tight">{name}</p>
                <p
                  className="text-[10px] uppercase tracking-wider mt-0.5"
                  style={{ color: "rgba(255,255,255,0.32)" }}
                >
                  Member since {format(new Date(memberSince), "MMM yyyy")}
                </p>
              </div>
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{ background: "rgba(245,197,24,0.14)", color: "#F5C518" }}
              >
                <Scan size={11} />
                Tap for QR
              </div>
            </div>
          </div>
        </div>

        {/* ── BACK ── */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-4"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "#ffffff",
          }}
        >
          <p className="font-serif text-sm font-bold uppercase tracking-widest text-foreground">
            Scan at Register
          </p>
          <div className="p-3 rounded-xl border-2" style={{ borderColor: "#C8201A" }}>
            <QRCode value={String(userId)} size={136} fgColor="#1a1a1a" bgColor="#ffffff" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.22em]" style={{ color: "#aaa" }}>
            #{String(userId).padStart(8, "0")}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
