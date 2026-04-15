import { useGetMe, useGetRewardsBalance, useListRewardsCatalog, useListTransactions } from "@workspace/api-client-react";
import { LoyaltyCard } from "@/components/ui/LoyaltyCard";
import { RewardCard } from "@/components/ui/RewardCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";

export default function Rewards() {
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: balance, isLoading: balanceLoading } = useGetRewardsBalance();
  const { data: catalog, isLoading: catalogLoading } = useListRewardsCatalog();
  const { data: transactions, isLoading: transactionsLoading } = useListTransactions({ limit: 20 });

  const isLoading = userLoading || balanceLoading;

  return (
    <div className="pb-8">
      <div className="px-4 pt-8 pb-6">
        <h1 className="font-serif text-3xl font-bold mb-6">My Rewards</h1>
        
        {isLoading || !user || !balance ? (
          <Skeleton className="h-[220px] w-full rounded-2xl" />
        ) : (
          <LoyaltyCard 
            name={user.displayName}
            points={balance.pointsBalance}
            memberSince={user.createdAt}
            userId={user.id}
          />
        )}
      </div>

      <div className="px-4">
        <Tabs defaultValue="redeem" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="redeem">Redeem</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="redeem" className="space-y-4 outline-none">
            {catalogLoading ? (
              <div className="grid gap-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
              </div>
            ) : catalog?.length ? (
              <div className="grid gap-4">
                {catalog.map(reward => (
                  <RewardCard 
                    key={reward.id} 
                    reward={reward} 
                    userPoints={balance?.pointsBalance || 0} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No rewards currently available.
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="history" className="outline-none">
            <div className="bg-card rounded-xl shadow-sm border border-card-border overflow-hidden">
              {transactionsLoading ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : transactions?.length ? (
                <div className="divide-y">
                  {transactions.map(tx => (
                    <div key={tx.id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{tx.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(tx.createdAt), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className={`font-bold font-serif ${tx.amount > 0 ? "text-green-600" : "text-foreground"}`}>
                        {tx.amount > 0 ? "+" : ""}{tx.amount}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No transaction history yet.
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
