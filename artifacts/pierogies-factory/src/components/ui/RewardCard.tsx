import { useToast } from "@/hooks/use-toast";
import type { RewardItem } from "@workspace/api-client-react/src/generated/api.schemas";
import { Gift, Lock } from "lucide-react";

interface RewardCardProps {
  reward: RewardItem;
  userPoints: number;
}

export function RewardCard({ reward, userPoints }: RewardCardProps) {
  const { toast } = useToast();
  const canAfford = userPoints >= reward.pointsRequired;
  const deficit = reward.pointsRequired - userPoints;

  const handleRedeem = () => {
    toast({
      title: "Coming Soon",
      description: "POS integration is in progress — you'll be able to redeem at the register soon!",
    });
  };

  return (
    <div
      className="rounded-lg overflow-hidden flex gap-0"
      style={{
        background: "#FFFFFF",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        opacity: canAfford ? 1 : 0.68,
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
          disabled={!canAfford}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-opacity"
          style={
            canAfford
              ? { background: "#8B2C2C", color: "#fff" }
              : { background: "#F4ECE2", color: "#9A9A9A", cursor: "not-allowed" }
          }
        >
          {!canAfford && <Lock size={11} />}
          {canAfford ? "Redeem Reward" : `Need ${deficit} more pts`}
        </button>
      </div>
    </div>
  );
}
