import { useGetMe, useGetRewardsBalance, useListRewardsCatalog, useListTransactions } from "@workspace/api-client-react";
import { LoyaltyCard } from "@/components/ui/LoyaltyCard";
import { RewardCard } from "@/components/ui/RewardCard";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Gift } from "lucide-react";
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
    <div className="pb-10">
      {/* ── Header ── */}
      <div
        className="relative px-5 pt-10 pb-8"
        style={{ background: "linear-gradient(170deg, #7A1515 0%, #C8201A 100%)" }}
      >
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: "#F5C518" }}
        />
        <p className="text-[10px] uppercase tracking-[0.22em] font-semibold mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>
          My Account
        </p>
        <h1 className="font-serif text-3xl font-bold uppercase tracking-wide text-white">
          Rewards
        </h1>
      </div>

      <div className="px-4 -mt-1">
        {/* ── Loyalty Card ── */}
        <div className="mt-6 mb-6">
          {isLoading || !user || !balance ? (
            <Skeleton className="h-48 w-full rounded-2xl" />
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
          <div className="mb-7">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Next reward
              </span>
              <span className="text-xs font-bold" style={{ color: "#C8201A" }}>
                {Math.max(0, 100 - (balance.pointsBalance % 100))} pts away
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "#f0f0f0" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(balance.pointsBalance % 100)}%`,
                  background: "linear-gradient(90deg, #C8201A, #F5C518)",
                }}
              />
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex gap-0 mb-6 border-b border-border">
          {(["redeem", "history"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 text-sm font-bold uppercase tracking-wider transition-colors"
              style={{
                borderBottom: tab === t ? "2px solid #C8201A" : "2px solid transparent",
                color: tab === t ? "#C8201A" : "#aaa",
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
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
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
                <Gift className="mx-auto mb-3 h-10 w-10" style={{ color: "#e5e5e5" }} />
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  No rewards available
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── History ── */}
        {tab === "history" && (
          <div className="rounded-xl overflow-hidden shadow-sm bg-card">
            {transactionsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : transactions?.length ? (
              <div className="divide-y divide-border">
                {transactions.map((tx) => (
                  <div key={tx.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="min-w-0 mr-4">
                      <p className="text-sm font-medium text-foreground truncate">{tx.description}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {format(new Date(tx.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                    <span
                      className="text-sm font-bold shrink-0 font-serif"
                      style={{ color: tx.amount > 0 ? "#16a34a" : "#C8201A" }}
                    >
                      {tx.amount > 0 ? "+" : ""}
                      {tx.amount} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm text-muted-foreground uppercase tracking-wide font-semibold">
                  No transactions yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Visit the food truck to start earning!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
