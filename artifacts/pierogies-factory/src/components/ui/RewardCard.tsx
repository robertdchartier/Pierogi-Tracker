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
      className="rounded-xl overflow-hidden bg-card shadow-sm flex gap-0"
      style={{ opacity: canAfford ? 1 : 0.72 }}
    >
      {/* Image or placeholder */}
      <div
        className="w-24 shrink-0 relative flex items-center justify-center"
        style={{ background: canAfford ? "#C8201A" : "#e5e5e5" }}
      >
        {reward.imageUrl ? (
          <img src={reward.imageUrl} alt={reward.name} className="w-full h-full object-cover" />
        ) : (
          <Gift size={28} color={canAfford ? "rgba(255,255,255,0.5)" : "#aaa"} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="font-serif font-bold text-base leading-tight text-foreground">{reward.name}</h4>
            <div
              className="shrink-0 text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded"
              style={{
                background: canAfford ? "#F5C518" : "#f0f0f0",
                color: canAfford ? "#1a1a1a" : "#888",
              }}
            >
              {reward.pointsRequired} pts
            </div>
          </div>
          {reward.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {reward.description}
            </p>
          )}
        </div>

        <button
          onClick={handleRedeem}
          disabled={!canAfford}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors"
          style={
            canAfford
              ? { background: "#C8201A", color: "#fff" }
              : { background: "#f0f0f0", color: "#aaa", cursor: "not-allowed" }
          }
        >
          {!canAfford && <Lock size={11} />}
          {canAfford ? "Redeem Reward" : `Need ${deficit} more pts`}
        </button>
      </div>
    </div>
  );
}
