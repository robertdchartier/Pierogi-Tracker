import {
  useGetMe,
  useGetRewardsBalance,
  useGetRewardsStatus,
  useListRewardsCatalog,
  useListTransactions,
} from "@workspace/api-client-react";
import { LoyaltyCard } from "@/components/ui/LoyaltyCard";
import { RewardCard } from "@/components/ui/RewardCard";
import { Skeleton } from "@/components/ui/skeleton";
import { format, formatDistanceToNow } from "date-fns";
import { Gift, Star, ExternalLink, Flame, Zap, Trophy, Sparkles, X } from "lucide-react";
import { useState } from "react";

type Tab = "redeem" | "history";

const TIER_THRESHOLDS: Record<string, number> = {
  bronze: 0,
  silver: 2000,
  gold: 5000,
  black: 10000,
};

const TIER_ORDER = ["bronze", "silver", "gold", "black"];

function getTierProgress(lifetimePoints: number, tier: string) {
  const idx = TIER_ORDER.indexOf(tier);
  if (tier === "black") return { pct: 100, from: 10000, to: null };
  const from = TIER_THRESHOLDS[tier];
  const to = TIER_THRESHOLDS[TIER_ORDER[idx + 1]];
  const pct = Math.min(100, ((lifetimePoints - from) / (to - from)) * 100);
  return { pct, from, to };
}

function getMysteryIcon(rewardType: string) {
  if (rewardType === "boost_48h") return <Zap size={20} style={{ color: "#C89B3C" }} />;
  if (rewardType === "free_topping") return <Sparkles size={20} style={{ color: "#C89B3C" }} />;
  return <Gift size={20} style={{ color: "#C89B3C" }} />;
}

export default function Rewards() {
  const [tab, setTab] = useState<Tab>("redeem");
  const [mysteryDismissed, setMysteryDismissed] = useState(false);
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: balance, isLoading: balanceLoading } = useGetRewardsBalance();
  const { data: status, isLoading: statusLoading } = useGetRewardsStatus();
  const { data: catalog, isLoading: catalogLoading } = useListRewardsCatalog();
  const { data: transactions, isLoading: transactionsLoading } = useListTransactions({ limit: 20 });

  const isLoading = userLoading || balanceLoading || statusLoading;

  const userPoints = balance?.pointsBalance ?? 0;

  const sortedCatalog = catalog
    ? [...catalog].sort((a, b) => {
        const aCanAfford = userPoints >= a.pointsRequired ? 0 : 1;
        const bCanAfford = userPoints >= b.pointsRequired ? 0 : 1;
        if (aCanAfford !== bCanAfford) return aCanAfford - bCanAfford;
        return a.pointsRequired - b.pointsRequired;
      })
    : [];

  const tier = status?.tier ?? "bronze";
  const tierLabel = status?.tierLabel ?? "Bronze Member";
  const lifetimePoints = status?.lifetimePoints ?? 0;
  const tierProgress = getTierProgress(lifetimePoints, tier);

  const hasBoost = !!status?.activeBoost;
  const hasMystery = !!status?.unclaimedMystery && !mysteryDismissed;
  const hasStreak = (status?.currentStreak ?? 0) >= 2;

  return (
    <div className="pb-10" style={{ background: "#F7F1E8" }}>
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

        {/* ── Mystery Reward Reveal ── */}
        {hasMystery && status?.unclaimedMystery && (
          <div
            className="relative mb-5 rounded-xl overflow-hidden p-4"
            style={{
              background: "linear-gradient(135deg, #2A1A10 0%, #1F1F1F 100%)",
              boxShadow: "0 0 0 1.5px #C89B3C, 0 8px 24px rgba(200,155,60,0.18)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(48deg, rgba(200,155,60,0.06) 0, rgba(200,155,60,0.06) 1px, transparent 1px, transparent 20px)",
              }}
            />
            <button
              onClick={() => setMysteryDismissed(true)}
              className="absolute top-3 right-3 opacity-50 hover:opacity-100 transition-opacity"
            >
              <X size={14} color="#C89B3C" />
            </button>
            <div className="relative flex items-start gap-3">
              <div
                className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "rgba(200,155,60,0.18)", border: "1px solid rgba(200,155,60,0.4)" }}
              >
                {getMysteryIcon(status.unclaimedMystery.rewardType)}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-bold uppercase tracking-wider mb-0.5"
                  style={{ fontFamily: "'Playfair Display', serif", color: "#C89B3C" }}
                >
                  Mystery Reward Unlocked!
                </p>
                <p className="text-sm leading-snug" style={{ color: "rgba(255,255,255,0.85)" }}>
                  {status.unclaimedMystery.rewardValue}
                </p>
                <p className="text-[10px] mt-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Applied automatically •{" "}
                  {formatDistanceToNow(new Date(status.unclaimedMystery.grantedAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Boost Banner ── */}
        {hasBoost && status?.activeBoost && (
          <div
            className="mb-4 rounded-lg px-4 py-3 flex items-center gap-3"
            style={{
              background: "linear-gradient(90deg, rgba(200,155,60,0.15) 0%, rgba(200,155,60,0.06) 100%)",
              border: "1px solid rgba(200,155,60,0.4)",
            }}
          >
            <Zap size={18} style={{ color: "#C89B3C", flexShrink: 0 }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold leading-tight" style={{ color: "#1F1F1F" }}>
                {status.activeBoost.multiplier}× Point Boost Active!
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "#6B6B6B" }}>
                Expires {formatDistanceToNow(new Date(status.activeBoost.expiresAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        )}

        {/* ── Streak + Progress Row ── */}
        <div className={`mb-5 flex gap-3 ${hasStreak ? "" : ""}`}>
          {/* Streak indicator */}
          {hasStreak && status && (
            <div
              className="rounded-lg p-3 flex flex-col items-center justify-center shrink-0"
              style={{
                background: "#FFFFFF",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                minWidth: 76,
              }}
            >
              <Flame size={20} style={{ color: "#C84B2C" }} />
              <div
                className="font-bold text-xl leading-tight mt-0.5"
                style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
              >
                {status.currentStreak}
              </div>
              <p className="text-[9px] uppercase tracking-wider text-center leading-tight mt-0.5" style={{ color: "#6B6B6B" }}>
                This Week
              </p>
              {status.streakMultiplier > 1 && (
                <div
                  className="mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(200,155,60,0.14)", color: "#C89B3C" }}
                >
                  {status.streakMultiplier}×
                </div>
              )}
            </div>
          )}

          {/* Tier progress bar */}
          {balance && status && (
            <div
              className="flex-1 rounded-lg p-4"
              style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
            >
              {tier === "black" ? (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy size={14} style={{ color: "#C89B3C" }} />
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: "#1F1F1F" }}
                    >
                      Max Tier Achieved
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F4ECE2" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: "100%",
                        background: "linear-gradient(90deg, #C89B3C, #F0C040)",
                      }}
                    />
                  </div>
                  <p className="text-[10px] mt-2" style={{ color: "#6B6B6B" }}>
                    {lifetimePoints.toLocaleString()} lifetime points earned
                  </p>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B6B6B" }}>
                      {TIER_ORDER[TIER_ORDER.indexOf(tier) + 1]?.charAt(0).toUpperCase() +
                        TIER_ORDER[TIER_ORDER.indexOf(tier) + 1]?.slice(1)}{" "}
                      tier
                    </span>
                    <span className="text-xs font-bold" style={{ color: "#8B2C2C" }}>
                      {(status.nextTierPoints ?? 0).toLocaleString()} pts away
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F4ECE2" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${tierProgress.pct}%`,
                        background: "linear-gradient(90deg, #8B2C2C, #C89B3C)",
                      }}
                    />
                  </div>
                  <p className="text-[10px] mt-2" style={{ color: "#6B6B6B" }}>
                    {lifetimePoints.toLocaleString()} / {tierProgress.to?.toLocaleString()} lifetime pts
                  </p>
                </>
              )}
            </div>
          )}

          {/* Progress fallback when no streak */}
          {!hasStreak && balance && !status && (
            <div
              className="flex-1 rounded-lg p-4"
              style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
            >
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          )}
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
