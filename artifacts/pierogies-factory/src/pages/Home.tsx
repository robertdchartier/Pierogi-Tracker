import { useGetDashboardSummary, useGetMe } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EventCard } from "@/components/ui/EventCard";
import { Link } from "wouter";
import { Gift, MapPin, Calendar, ChevronRight, Star } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Home() {
  const { data: user } = useGetMe();
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();

  return (
    <div className="pb-8">
      {/* Hero Section */}
      <div
        className="text-white pt-12 pb-28 px-6 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #8B1A1A 0%, #C8201A 55%, #D63020 100%)" }}
      >
        {/* Diagonal stripe texture */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "repeating-linear-gradient(45deg, white 0px, white 1px, transparent 1px, transparent 12px)",
          }}
        />
        {/* Bottom yellow accent bar */}
        <div className="absolute bottom-0 left-0 right-0 h-3" style={{ background: "#F5C518" }} />

        <div className="relative z-10">
          {/* Logo mark */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-serif font-bold text-lg shrink-0"
              style={{ background: "#F5C518", color: "#1a1a1a" }}
            >
              PF
            </div>
            <div>
              <div className="font-serif font-bold text-xl uppercase tracking-widest leading-tight">
                Pierogies Factory
              </div>
              <div className="text-white/60 text-xs uppercase tracking-widest">
                Authentic Polish Cuisine
              </div>
            </div>
          </div>

          <h1 className="font-serif text-3xl font-bold mb-2 uppercase tracking-wide">
            {user ? `Hello, ${user.displayName.split(" ")[0]}!` : "Welcome Back!"}
          </h1>
          <p className="text-white/80 text-base">
            Homemade. Handcrafted. Hot.
          </p>
        </div>
      </div>

      <div className="px-4 -mt-20 relative z-20 space-y-5">
        {/* Points Snapshot */}
        {summaryLoading ? (
          <Skeleton className="h-28 w-full rounded-xl" />
        ) : (
          <Link href="/rewards">
            <Card
              className="p-5 border-0 shadow-lg cursor-pointer overflow-hidden relative"
              style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)" }}
              data-testid="card-points-snapshot"
            >
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
                style={{ background: "#F5C518", transform: "translate(30%, -30%)" }} />
              <div className="flex justify-between items-center relative z-10">
                <div>
                  <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-1">
                    Loyalty Points
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-bold" style={{ color: "#F5C518" }}>
                      {summary?.pointsBalance ?? 0}
                    </span>
                    <span className="text-white/50 text-sm font-medium">pts</span>
                  </div>
                  <p className="text-white/40 text-xs mt-1">
                    {summary?.lifetimePoints ?? 0} lifetime pts earned
                  </p>
                </div>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "#F5C518" }}
                >
                  <Star size={22} style={{ color: "#1a1a1a" }} fill="#1a1a1a" />
                </div>
              </div>
            </Card>
          </Link>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3">
          <Link href="/rewards">
            <Card
              className="p-4 border-0 shadow-sm cursor-pointer flex flex-col items-center text-center gap-2 hover:shadow-md transition-shadow"
              data-testid="link-quick-rewards"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "#C8201A" }}>
                <Gift size={18} className="text-white" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide">Rewards</span>
            </Card>
          </Link>
          <Link href="/tracker">
            <Card
              className="p-4 border-0 shadow-sm cursor-pointer flex flex-col items-center text-center gap-2 hover:shadow-md transition-shadow"
              data-testid="link-quick-tracker"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "#F5C518" }}>
                <MapPin size={18} style={{ color: "#1a1a1a" }} />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide">Find Truck</span>
            </Card>
          </Link>
          <Link href="/events">
            <Card
              className="p-4 border-0 shadow-sm cursor-pointer flex flex-col items-center text-center gap-2 hover:shadow-md transition-shadow"
              data-testid="link-quick-events"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-foreground/10">
                <Calendar size={18} className="text-foreground" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide">Events</span>
            </Card>
          </Link>
        </div>

        {/* Next Event */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="font-serif text-lg font-bold uppercase tracking-wide">
              Next Stop
            </h2>
            <Link
              href="/events"
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-1"
              style={{ color: "#C8201A" }}
            >
              All Events <ChevronRight size={14} />
            </Link>
          </div>

          {summaryLoading ? (
            <Skeleton className="h-44 w-full rounded-xl" />
          ) : summary?.nextEvent ? (
            <EventCard event={summary.nextEvent} />
          ) : (
            <Card className="p-8 text-center border-0 shadow-sm" data-testid="card-no-events">
              <Calendar className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="font-semibold text-muted-foreground uppercase tracking-wide text-sm">
                No upcoming events
              </p>
              <p className="text-xs text-muted-foreground mt-1">Check back soon!</p>
            </Card>
          )}
        </div>

        {/* Recent Activity */}
        {summary?.recentTransactions && summary.recentTransactions.length > 0 && (
          <div>
            <h2 className="font-serif text-lg font-bold uppercase tracking-wide mb-3 px-1">
              Recent Activity
            </h2>
            <Card className="border-0 shadow-sm divide-y divide-border" data-testid="card-recent-activity">
              {summary.recentTransactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-muted-foreground">{tx.description}</span>
                  <span
                    className={`text-sm font-bold ${tx.amount > 0 ? "text-green-600" : "text-red-500"}`}
                  >
                    {tx.amount > 0 ? "+" : ""}{tx.amount} pts
                  </span>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
