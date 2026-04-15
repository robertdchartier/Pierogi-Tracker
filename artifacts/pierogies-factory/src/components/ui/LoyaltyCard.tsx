import { useState } from "react";
import { motion } from "framer-motion";
import QRCode from "react-qr-code";
import { format } from "date-fns";
import { Scan } from "lucide-react";
import logoSrc from "@assets/Pierogies_Logo_1776221793914.JPG";

interface TierDef {
  key: string;
  label: string;
  memberLabel: string;
  minLifetime: number;
  bg: string;
  color: string;
  border: string;
}

const TIERS: TierDef[] = [
  {
    key: "black",
    label: "Black Card",
    memberLabel: "Black Card",
    minLifetime: 10000,
    bg: "rgba(255,255,255,0.12)",
    color: "#FFFFFF",
    border: "rgba(255,255,255,0.55)",
  },
  {
    key: "gold",
    label: "Gold",
    memberLabel: "Gold Member",
    minLifetime: 5000,
    bg: "rgba(200,155,60,0.22)",
    color: "#C89B3C",
    border: "#C89B3C",
  },
  {
    key: "silver",
    label: "Silver",
    memberLabel: "Silver Member",
    minLifetime: 2000,
    bg: "rgba(168,169,173,0.18)",
    color: "#C0C0C0",
    border: "#C0C0C0",
  },
  {
    key: "bronze",
    label: "Bronze",
    memberLabel: "Bronze Member",
    minLifetime: 0,
    bg: "rgba(205,127,50,0.18)",
    color: "#CD7F32",
    border: "#CD7F32",
  },
];

function deriveTier(lifetimePoints: number): TierDef {
  return TIERS.find((t) => lifetimePoints >= t.minLifetime) ?? TIERS[TIERS.length - 1];
}

interface LoyaltyCardProps {
  name: string;
  points: number;
  lifetimePoints: number;
  memberSince: string;
  userId: number;
}

export function LoyaltyCard({
  name,
  points,
  lifetimePoints,
  memberSince,
  userId,
}: LoyaltyCardProps) {
  const [flipped, setFlipped] = useState(false);
  const tierDef = deriveTier(lifetimePoints);
  const tierCfg = tierDef;
  const tierLabel = tierDef.memberLabel;

  return (
    <div className="w-full select-none" style={{ perspective: "1200px" }}>
      <motion.div
        className="relative cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        onClick={() => setFlipped((f) => !f)}
      >
        {/* ── FRONT ── */}
        <div
          className="rounded-xl overflow-hidden"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            minHeight: 196,
            background: "linear-gradient(140deg, #1F1F1F 0%, #2A1A10 55%, #1A1208 100%)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.24)",
          }}
        >
          {/* Gold accent stripe */}
          <div
            className="h-[3px]"
            style={{ background: "linear-gradient(90deg, #C89B3C 0%, #A87828 50%, #C89B3C 100%)" }}
          />

          {/* Subtle diagonal texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.03]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(48deg, #C89B3C 0, #C89B3C 1px, transparent 1px, transparent 20px)",
            }}
          />

          <div className="relative p-5">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <img
                  src={logoSrc}
                  alt="Pierogies Factory"
                  className="h-10 w-10 rounded object-cover"
                  style={{ objectPosition: "center" }}
                />
                <div>
                  <p
                    className="font-bold uppercase tracking-wide text-sm leading-tight"
                    style={{ fontFamily: "'Playfair Display', serif", color: "#C89B3C" }}
                  >
                    Pierogies Factory
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.18em] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                    Loyalty Member
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div
                  className="font-bold text-4xl leading-none"
                  style={{ fontFamily: "'Playfair Display', serif", color: "#C89B3C" }}
                >
                  {points.toLocaleString()}
                </div>
                <p className="text-[10px] uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Points
                </p>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-white font-semibold text-base leading-tight">{name}</p>
                <p className="text-[10px] uppercase tracking-wider mt-0.5" style={{ color: "rgba(255,255,255,0.30)" }}>
                  Member since {format(new Date(memberSince), "MMM yyyy")}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                {/* Tier badge */}
                <div
                  className="text-[9px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full"
                  style={{
                    background: tierCfg.bg,
                    color: tierCfg.color,
                    border: `1px solid ${tierCfg.border}`,
                  }}
                >
                  {tierLabel}
                </div>
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: "rgba(200,155,60,0.14)", color: "#C89B3C" }}
                >
                  <Scan size={11} />
                  Tap for QR
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── BACK ── */}
        <div
          className="absolute inset-0 rounded-xl flex flex-col items-center justify-center gap-4"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "#FFFFFF",
            boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
          }}
        >
          {/* Gold top stripe */}
          <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-xl" style={{ background: "#C89B3C" }} />

          <p
            className="text-sm font-bold uppercase tracking-widest"
            style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
          >
            Scan at Register
          </p>
          <div className="p-3 rounded-lg" style={{ border: "2px solid #8B2C2C" }}>
            <QRCode value={String(userId)} size={132} fgColor="#1F1F1F" bgColor="#ffffff" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.22em]" style={{ color: "#9A9A9A" }}>
            #{String(userId).padStart(8, "0")}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
