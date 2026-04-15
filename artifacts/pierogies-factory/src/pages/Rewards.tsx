import {
  useGetMe,
  useGetRewardsBalance,
  useGetRewardsStatus,
  useListRewardsCatalog,
  useListTransactions,
  useRedeemReward,
} from "@workspace/api-client-react";
import type { MysteryRewardInfo } from "@workspace/api-client-react";
import { LoyaltyCard } from "@/components/ui/LoyaltyCard";
import { RewardCard } from "@/components/ui/RewardCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Gift,
  Star,
  ExternalLink,
  Flame,
  Zap,
  Sparkles,
  X,
  Clock,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "redeem" | "history";

const BOOST_DISMISSED_KEY = "pf_boost_dismissed";

function getMysteryIcon(rewardType: string) {
  if (rewardType === "boost_48h") return <Zap size={24} style={{ color: "#C89B3C" }} />;
  if (rewardType === "free_topping") return <Sparkles size={24} style={{ color: "#C89B3C" }} />;
  return <Gift size={24} style={{ color: "#C89B3C" }} />;
}

function getMysteryLabel(rewardType: string): string {
  if (rewardType === "boost_48h") return "48-Hour Boost";
  if (rewardType === "free_topping") return "Free Topping";
  return "Free Side";
}

export default function Rewards() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("redeem");
  const [boostDismissed, setBoostDismissed] = useState(() => {
    try {
      return localStorage.getItem(BOOST_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [mysteryToReveal, setMysteryToReveal] = useState<MysteryRewardInfo | null>(null);
  const [mysteryRevealed, setMysteryRevealed] = useState(false);

  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: balance, isLoading: balanceLoading } = useGetRewardsBalance();
  const { data: status, isLoading: statusLoading } = useGetRewardsStatus();
  const { data: catalog, isLoading: catalogLoading } = useListRewardsCatalog();
  const { data: transactions, isLoading: transactionsLoading } = useListTransactions({ limit: 20 });
  const redeemMutation = useRedeemReward();

  const isLoading = userLoading || balanceLoading || statusLoading;
  const userPoints = balance?.pointsBalance ?? 0;

  useEffect(() => {
    try {
      if (boostDismissed) {
        localStorage.setItem(BOOST_DISMISSED_KEY, "1");
      } else {
        localStorage.removeItem(BOOST_DISMISSED_KEY);
      }
    } catch {}
  }, [boostDismissed]);

  const handleRedeem = async (rewardId: number) => {
    setRedeemingId(rewardId);
    try {
      const result = await redeemMutation.mutateAsync({ data: { rewardId } });
      if (result.mysteryReward) {
        setMysteryToReveal(result.mysteryReward);
        setMysteryRevealed(false);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/rewards/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards/transactions"] });
    } catch (err: unknown) {
      console.error("Redeem failed:", err);
    } finally {
      setRedeemingId(null);
    }
  };

  const sortedCatalog = catalog
    ? [...catalog].sort((a, b) => {
        const deficitA = a.pointsRequired - userPoints;
        const deficitB = b.pointsRequired - userPoints;
        const keyOf = (deficit: number, pointsRequired: number) => {
          if (deficit <= 0) return 1;
          const pct = deficit / pointsRequired;
          if (pct <= 0.5) return 0;
          return 2;
        };
        const ka = keyOf(deficitA, a.pointsRequired);
        const kb = keyOf(deficitB, b.pointsRequired);
        if (ka !== kb) return ka - kb;
        return a.pointsRequired - b.pointsRequired;
      })
    : [];

  const tier = status?.tier ?? "bronze";
  const tierLabel = status?.tierLabel ?? "Bronze Member";
  const nearestReward = status?.nearestReward ?? null;

  const hasBoost = !!status?.activeBoost && !boostDismissed;
  const boostExpiresAt = status?.activeBoost?.expiresAt
    ? new Date(status.activeBoost.expiresAt)
    : null;
  const boostHoursLeft = boostExpiresAt
    ? Math.ceil((boostExpiresAt.getTime() - Date.now()) / (1000 * 60 * 60))
    : null;
  const boostIsUrgent = boostHoursLeft !== null && boostHoursLeft <= 2;

  const hasStreak = (status?.currentStreak ?? 0) >= 2;
  const hoursUntilReset = status?.hoursUntilReset ?? 0;
  const streakWarning = hasStreak && hoursUntilReset <= 24;

  return (
    <div className="pb-10" style={{ background: "#F7F1E8" }}>
      {/* ── Mystery Reveal Modal ── */}
      <AnimatePresence>
        {mysteryToReveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-5"
            style={{ background: "rgba(0,0,0,0.72)" }}
            onClick={() => {
              if (mysteryRevealed) {
                setMysteryToReveal(null);
                setMysteryRevealed(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              className="w-full max-w-xs rounded-2xl overflow-hidden relative"
              style={{
                background: "linear-gradient(145deg, #2A1A10, #1A1208)",
                boxShadow: "0 0 0 1.5px #C89B3C, 0 24px 48px rgba(0,0,0,0.5)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-1" style={{ background: "linear-gradient(90deg, #C89B3C, #F0C040, #C89B3C)" }} />
              <div className="p-7 flex flex-col items-center text-center gap-5">
                <p
                  className="text-[10px] uppercase tracking-[0.28em] font-semibold"
                  style={{ color: "rgba(200,155,60,0.6)" }}
                >
                  Reward Unlocked
                </p>
                {!mysteryRevealed ? (
                  <>
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{
                        background: "rgba(200,155,60,0.15)",
                        border: "2px solid rgba(200,155,60,0.4)",
                      }}
                    >
                      <span className="text-4xl">🎁</span>
                    </div>
                    <div>
                      <p
                        className="text-xl font-bold text-white leading-tight"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        Mystery Reward!
                      </p>
                      <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                        You earned something special
                      </p>
                    </div>
                    <button
                      onClick={() => setMysteryRevealed(true)}
                      className="w-full py-3.5 rounded-lg font-bold uppercase tracking-wider text-sm"
                      style={{ background: "#C89B3C", color: "#1F1F1F" }}
                    >
                      ✦ Reveal Reward ✦
                    </button>
                  </>
                ) : (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{
                        background: "rgba(200,155,60,0.18)",
                        border: "2px solid #C89B3C",
                      }}
                    >
                      {getMysteryIcon(mysteryToReveal.rewardType)}
                    </div>
                    <div>
                      <p
                        className="text-lg font-bold uppercase tracking-wider"
                        style={{ fontFamily: "'Playfair Display', serif", color: "#C89B3C" }}
                      >
                        {getMysteryLabel(mysteryToReveal.rewardType)}
                      </p>
                      <p
                        className="text-sm mt-2 leading-relaxed"
                        style={{ color: "rgba(255,255,255,0.8)" }}
                      >
                        {mysteryToReveal.rewardValue}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setMysteryToReveal(null);
                        setMysteryRevealed(false);
                      }}
                      className="w-full py-3 rounded-lg font-semibold uppercase tracking-wider text-sm mt-1"
                      style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
                    >
                      Claim & Continue
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div
        className="relative px-5 pt-10 pb-7"
        style={{ background: "#8B2C2C" }}
      >
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: "#C89B3C" }} />
        <p className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>
          My Account
        </p>
        <h1
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Rewards
        </h1>
      </div>

      <div className="px-4 -mt-1">
        {/* ── Loyalty Card ── */}
        <div className="mt-6 mb-5">
          {isLoading || !user || !balance ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <LoyaltyCard
              name={user.displayName}
              points={balance.pointsBalance}
              memberSince={user.createdAt}
              userId={user.id}
              tier={tier}
              tierLabel={tierLabel}
            />
          )}
        </div>

        {/* ── Boost Banner ── */}
        {hasBoost && status?.activeBoost && (
          <div
            className="mb-4 rounded-lg px-4 py-3 flex items-center gap-3"
            style={{
              background: boostIsUrgent
                ? "linear-gradient(90deg, rgba(139,44,44,0.12) 0%, rgba(200,155,60,0.08) 100%)"
                : "linear-gradient(90deg, rgba(200,155,60,0.15) 0%, rgba(200,155,60,0.06) 100%)",
              border: `1px solid ${boostIsUrgent ? "rgba(139,44,44,0.5)" : "rgba(200,155,60,0.4)"}`,
            }}
          >
            <Zap
              size={18}
              style={{ color: boostIsUrgent ? "#8B2C2C" : "#C89B3C", flexShrink: 0 }}
            />
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-bold leading-tight"
                style={{ color: boostIsUrgent ? "#8B2C2C" : "#1F1F1F" }}
              >
                {boostIsUrgent ? "⚠ Boost Expiring Soon!" : `${status.activeBoost.multiplier}× Point Boost Active!`}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "#6B6B6B" }}>
                {boostIsUrgent
                  ? `Only ${boostHoursLeft}h left — visit now to use it!`
                  : `Expires in ${boostHoursLeft}h`}
              </p>
            </div>
            <button
              onClick={() => setBoostDismissed(true)}
              className="opacity-40 hover:opacity-80 transition-opacity shrink-0"
            >
              <X size={14} style={{ color: "#1F1F1F" }} />
            </button>
          </div>
        )}

        {/* ── Streak + Progress Row ── */}
        <div className="mb-5 flex gap-3">
          {/* Streak indicator */}
          {hasStreak && status && (
            <div
              className="rounded-lg p-3 flex flex-col items-center justify-center shrink-0"
              style={{
                background: "#FFFFFF",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                minWidth: 80,
                border: streakWarning ? "1px solid rgba(200,100,30,0.3)" : "none",
              }}
            >
              <Flame size={20} style={{ color: streakWarning ? "#C84B2C" : "#E07830" }} />
              <div
                className="font-bold text-xl leading-tight mt-0.5"
                style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
              >
                {status.currentStreak}×
              </div>
              {status.streakMultiplier > 1 && (
                <div
                  className="mt-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(200,155,60,0.14)", color: "#C89B3C" }}
                >
                  {status.streakMultiplier}× pts
                </div>
              )}
              <p
                className="text-[8px] uppercase tracking-wider text-center leading-tight mt-1"
                style={{ color: streakWarning ? "#C84B2C" : "#6B6B6B" }}
              >
                {streakWarning ? `${hoursUntilReset}h left!` : "This Week"}
              </p>
            </div>
          )}

          {/* Smart progress bar toward nearest reward */}
          {balance && status && (
            <div
              className="flex-1 rounded-lg p-4"
              style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
            >
              {nearestReward ? (
                <>
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-semibold uppercase tracking-wider block" style={{ color: "#6B6B6B" }}>
                        Next Reward
                      </span>
                      <span className="text-[11px] font-medium truncate block leading-tight mt-0.5" style={{ color: "#1F1F1F" }}>
                        {nearestReward.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold shrink-0" style={{ color: "#8B2C2C" }}>
                      {nearestReward.deficit.toLocaleString()} pts
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F4ECE2" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, (userPoints / nearestReward.pointsRequired) * 100)}%`,
                        background: "linear-gradient(90deg, #8B2C2C, #C89B3C)",
                      }}
                    />
                  </div>
                  <p className="text-[10px] mt-2" style={{ color: "#6B6B6B" }}>
                    {userPoints.toLocaleString()} / {nearestReward.pointsRequired.toLocaleString()} pts
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B6B6B" }}>
                      All Rewards Unlocked!
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F4ECE2" }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: "100%", background: "linear-gradient(90deg, #C89B3C, #F0C040)" }}
                    />
                  </div>
                  <p className="text-[10px] mt-2" style={{ color: "#6B6B6B" }}>
                    {userPoints.toLocaleString()} points — ready to redeem!
                  </p>
                </>
              )}
            </div>
          )}

          {/* Skeleton fallback */}
          {!balance || !status ? (
            <div className="flex-1 rounded-lg p-4" style={{ background: "#FFFFFF" }}>
              <Skeleton className="h-3 w-3/4 mb-3 rounded" />
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ) : null}
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-0 mb-5" style={{ borderBottom: "1px solid #E2E2E2" }}>
          {(["redeem", "history"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 text-sm font-bold uppercase tracking-wider transition-colors"
              style={{
                borderBottom: tab === t ? "2px solid #8B2C2C" : "2px solid transparent",
                color: tab === t ? "#8B2C2C" : "#9A9A9A",
                marginBottom: -1,
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Redeem ── */}
        {tab === "redeem" && (
          <div className="space-y-3">
            {catalogLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))
            ) : sortedCatalog.length ? (
              sortedCatalog.map((reward) => (
                <RewardCard
                  key={reward.id}
                  reward={reward}
                  userPoints={userPoints}
                  onRedeem={handleRedeem}
                  isRedeeming={redeemingId === reward.id}
                />
              ))
            ) : (
              <div className="py-14 text-center">
                <Gift className="mx-auto mb-3 h-10 w-10" style={{ color: "#E2E2E2" }} />
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "#6B6B6B" }}>
                  No rewards available
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── History ── */}
        {tab === "history" && (
          <div
            className="rounded-lg overflow-hidden"
            style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
          >
            {transactionsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : transactions?.length ? (
              <div className="divide-y" style={{ borderColor: "#E2E2E2" }}>
                {transactions.map((tx) => (
                  <div key={tx.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="min-w-0 mr-4">
                      <p className="text-sm font-medium truncate" style={{ color: "#1F1F1F" }}>
                        {tx.description}
                      </p>
                      <p className="text-[11px] mt-0.5" style={{ color: "#6B6B6B" }}>
                        {format(new Date(tx.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                    <span
                      className="text-sm font-bold shrink-0"
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        color: tx.amount > 0 ? "#2D7A3A" : "#8B2C2C",
                      }}
                    >
                      {tx.amount > 0 ? "+" : ""}
                      {tx.amount} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "#6B6B6B" }}>
                  No transactions yet
                </p>
                <p className="text-xs mt-1" style={{ color: "#9A9A9A" }}>
                  Visit the food truck to start earning!
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── Google Review Prompt ── */}
        <a
          href="https://maps.app.goo.gl/hgruYvuZRUkJjYk48"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-4 py-3.5 rounded-lg mt-4 transition-opacity hover:opacity-80"
          style={{ background: "#FFFFFF", border: "1px solid #E8D8C3" }}
        >
          <div className="flex items-center gap-3">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={13} fill="#C89B3C" stroke="none" />
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight" style={{ color: "#1F1F1F" }}>
                Love Pierogies Factory?
              </p>
              <p className="text-xs" style={{ color: "#6B6B6B" }}>
                Leave us a Google review
              </p>
            </div>
          </div>
          <ExternalLink size={14} style={{ color: "#8B2C2C", flexShrink: 0 }} />
        </a>
      </div>
    </div>
  );
}
