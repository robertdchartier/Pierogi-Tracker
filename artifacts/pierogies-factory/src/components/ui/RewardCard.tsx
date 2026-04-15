import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { RewardItem } from "@workspace/api-client-react/src/generated/api.schemas";
import { Gift } from "lucide-react";

interface RewardCardProps {
  reward: RewardItem;
  userPoints: number;
}

export function RewardCard({ reward, userPoints }: RewardCardProps) {
  const { toast } = useToast();
  const canAfford = userPoints >= reward.pointsRequired;

  const handleRedeem = () => {
    toast({
      title: "Coming Soon",
      description: "POS integration pending",
    });
  };

  return (
    <Card className="overflow-hidden border-0 shadow-sm flex flex-col h-full">
      {reward.imageUrl ? (
        <div className="aspect-video w-full bg-muted relative">
          <img 
            src={reward.imageUrl} 
            alt={reward.name} 
            className="object-cover w-full h-full"
          />
          <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-primary">
            {reward.pointsRequired} pts
          </div>
        </div>
      ) : (
        <div className="aspect-video w-full bg-secondary/10 flex items-center justify-center relative">
          <Gift size={48} className="text-secondary/40" />
          <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-primary">
            {reward.pointsRequired} pts
          </div>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <h4 className="font-serif font-bold text-lg mb-1">{reward.name}</h4>
        <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2">
          {reward.description}
        </p>
        <Button 
          className="w-full rounded-full" 
          disabled={!canAfford}
          onClick={handleRedeem}
          variant={canAfford ? "default" : "secondary"}
        >
          {canAfford ? "Redeem Reward" : `Need ${reward.pointsRequired - userPoints} more pts`}
        </Button>
      </div>
    </Card>
  );
}
