import { useGetMe, useGetRewardsBalance, useListRewardsCatalog, useListTransactions } from "@workspace/api-client-react";
import { LoyaltyCard } from "@/components/ui/LoyaltyCard";
import { RewardCard } from "@/components/ui/RewardCard";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Gift, Star, ExternalLink } from "lucide-react";
import { useState } from "react";

type Tab = "redeem" | "history";

export default function Rewards() {
  const [tab, setTab] = useState<Tab>("redeem");
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: balance, isLoading: balanceLoading } = useGetRewardsBalance();
  const { data: catalog, isLoading: catalogLoading } = useListRewardsCatalog();
  const { data: transactions, isLoading: transactionsLoading } = useListTransactions({ limit: 20 });

  const isLoading = userLoading || balanceLoading;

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
            />
          )}
        </div>

        {/* ── Progress bar ── */}
        {balance && (
          <div className="mb-6 bg-white rounded-lg p-4" style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B6B6B" }}>
                Next reward
              </span>
              <span className="text-xs font-bold" style={{ color: "#8B2C2C" }}>
                {Math.max(0, 100 - (balance.pointsBalance % 100))} pts away
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "#F4ECE2" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(balance.pointsBalance % 100)}%`,
                  background: "linear-gradient(90deg, #8B2C2C, #C89B3C)",
                }}
              />
            </div>
            <p className="text-[10px] mt-2" style={{ color: "#6B6B6B" }}>
              {balance.pointsBalance} points earned • {Math.floor(balance.pointsBalance / 100)} rewards redeemed
            </p>
          </div>
        )}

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
            ) : catalog?.length ? (
              catalog.map((reward) => (
                <RewardCard
                  key={reward.id}
                  reward={reward}
                  userPoints={balance?.pointsBalance ?? 0}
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
          className="flex items-center justify-between px-4 py-3.5 rounded-lg mt-2 transition-opacity hover:opacity-80"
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
