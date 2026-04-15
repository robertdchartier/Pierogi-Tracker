import type { RewardItem } from "@workspace/api-client-react/src/generated/api.schemas";
import { Gift, Lock, Loader2 } from "lucide-react";

interface RewardCardProps {
  reward: RewardItem;
  userPoints: number;
  onRedeem?: (rewardId: number) => void;
  isRedeeming?: boolean;
}

export function RewardCard({ reward, userPoints, onRedeem, isRedeeming }: RewardCardProps) {
  const canAfford = userPoints >= reward.pointsRequired;
  const deficit = reward.pointsRequired - userPoints;
  const pctToGo = canAfford ? 0 : Math.round((deficit / reward.pointsRequired) * 100);

  const handleRedeem = () => {
    if (onRedeem) {
      onRedeem(reward.id);
    }
  };

  return (
    <div
      className="rounded-lg overflow-hidden flex gap-0"
      style={{
        background: "#FFFFFF",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        opacity: canAfford ? 1 : 0.75,
      }}
    >
      {/* Image or placeholder */}
      <div
        className="w-24 shrink-0 relative flex items-center justify-center"
        style={{ background: canAfford ? "#8B2C2C" : "#E8D8C3", minHeight: 100 }}
      >
        {reward.imageUrl ? (
          <img src={reward.imageUrl} alt={reward.name} className="w-full h-full object-cover" />
        ) : (
          <Gift size={26} color={canAfford ? "rgba(200,155,60,0.7)" : "#9A9A9A"} />
        )}
        {!canAfford && (
          <div
            className="absolute bottom-1 left-1 right-1 rounded text-[8px] font-bold text-center py-0.5"
            style={{ background: "rgba(0,0,0,0.35)", color: "#FFFFFF" }}
          >
            {pctToGo}% away
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4
              className="font-bold text-base leading-tight"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
            >
              {reward.name}
            </h4>
            <div
              className="shrink-0 text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded"
              style={{
                background: canAfford ? "#C89B3C" : "#F4ECE2",
                color: canAfford ? "#1F1F1F" : "#9A9A9A",
              }}
            >
              {reward.pointsRequired} pts
            </div>
          </div>
          {reward.description && (
            <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: "#6B6B6B" }}>
              {reward.description}
            </p>
          )}
        </div>

        <button
          onClick={handleRedeem}
          disabled={!canAfford || isRedeeming || !onRedeem}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-opacity"
          style={
            canAfford && onRedeem
              ? { background: "#8B2C2C", color: "#fff" }
              : { background: "#F4ECE2", color: "#9A9A9A", cursor: "not-allowed" }
          }
        >
          {isRedeeming ? (
            <Loader2 size={11} className="animate-spin" />
          ) : !canAfford ? (
            <Lock size={11} />
          ) : null}
          {isRedeeming
            ? "Redeeming…"
            : canAfford && onRedeem
            ? "Redeem Reward"
            : canAfford
            ? "Tap to Redeem"
            : `Need ${deficit.toLocaleString()} more pts`}
        </button>
      </div>
    </div>
  );
}
