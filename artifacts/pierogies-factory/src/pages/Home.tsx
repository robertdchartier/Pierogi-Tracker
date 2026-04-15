import { lazy, Suspense } from "react";
import { useGetDashboardSummary, useGetMe } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EventCard } from "@/components/ui/EventCard";
import { Link } from "wouter";
import { Gift, MapPin, Calendar, ChevronRight, Star } from "lucide-react";

const PierogiScene = lazy(() =>
  import("@/components/3d/PierogiScene").then((m) => ({ default: m.PierogiScene }))
);

export default function Home() {
  const { data: user } = useGetMe();
  const { data: summary, isLoading } = useGetDashboardSummary();

  return (
    <div className="pb-8">
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(170deg, #7A1515 0%, #C8201A 60%, #D63020 100%)" }}
      >
        {/* Diagonal texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(55deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 14px)",
          }}
        />
        {/* Bottom gold bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: "#F5C518" }} />

        <div className="relative z-10 px-5 pt-10 pb-4">
          <p className="text-white/50 text-[10px] uppercase tracking-[0.22em] font-semibold mb-1">
            Denver, Colorado
          </p>
          <h1 className="font-serif text-white text-4xl font-bold uppercase leading-none tracking-wide">
            {user ? `Hello,\n${user.displayName.split(" ")[0]}` : "Pierogi\nParadise"}
          </h1>
          <p className="text-white/65 text-sm mt-2 font-medium">
            Homemade. Handcrafted. Hot.
          </p>
        </div>

        {/* 3D Pierogi */}
        <div className="relative h-56 w-full">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div
                  className="w-14 h-14 rounded-full border-4 animate-spin"
                  style={{ borderColor: "rgba(245,197,24,0.3)", borderTopColor: "#F5C518" }}
                />
              </div>
            }
          >
            <PierogiScene className="absolute inset-0" />
          </Suspense>
        </div>
      </div>

      <div className="px-4 space-y-5 pt-5">
        {/* ── Points card ── */}
        {isLoading ? (
          <Skeleton className="h-28 w-full rounded-xl" />
        ) : (
          <Link href="/rewards" data-testid="card-points-snapshot">
            <div
              className="rounded-xl overflow-hidden relative p-5 cursor-pointer"
              style={{ background: "#1a1a1a" }}
            >
              {/* Gold circle decoration */}
              <div
                className="absolute -right-6 -top-6 w-28 h-28 rounded-full opacity-15"
                style={{ background: "#F5C518" }}
              />
              <div className="relative flex items-center justify-between">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] font-bold mb-1"
                    style={{ color: "rgba(255,255,255,0.45)" }}
                  >
                    Loyalty Points
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-bold" style={{ color: "#F5C518" }}>
                      {summary?.pointsBalance ?? 0}
                    </span>
                    <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.35)" }}>
                      pts
                    </span>
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                    {summary?.lifetimePoints ?? 0} lifetime points earned
                  </p>
                </div>
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "#F5C518" }}
                >
                  <Star size={20} fill="#1a1a1a" color="#1a1a1a" />
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* ── Quick Actions ── */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { href: "/rewards", label: "Rewards", icon: Gift, bg: "#C8201A", fg: "#fff" },
            { href: "/tracker", label: "Find Truck", icon: MapPin, bg: "#F5C518", fg: "#1a1a1a" },
            { href: "/events", label: "Events", icon: Calendar, bg: "#f4f4f4", fg: "#1a1a1a" },
          ].map(({ href, label, icon: Icon, bg, fg }) => (
            <Link key={href} href={href} data-testid={`link-quick-${label.toLowerCase().replace(" ", "-")}`}>
              <div className="rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer bg-card shadow-sm hover:shadow-md transition-shadow">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg }}>
                  <Icon size={17} color={fg} />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wide text-foreground">{label}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Next Stop ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-base font-bold uppercase tracking-widest text-foreground">
              Next Stop
            </h2>
            <Link
              href="/events"
              className="flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: "#C8201A" }}
            >
              All Events <ChevronRight size={13} />
            </Link>
          </div>

          {isLoading ? (
            <Skeleton className="h-40 w-full rounded-xl" />
          ) : summary?.nextEvent ? (
            <EventCard event={summary.nextEvent} />
          ) : (
            <div
              className="rounded-xl p-8 text-center border border-dashed"
              style={{ borderColor: "#e5e5e5" }}
              data-testid="card-no-events"
            >
              <Calendar className="mx-auto h-9 w-9 mb-3" style={{ color: "#d0d0d0" }} />
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                No upcoming events
              </p>
              <p className="text-xs text-muted-foreground mt-1">Check back soon!</p>
            </div>
          )}
        </div>

        {/* ── Recent Activity ── */}
        {!!summary?.recentTransactions?.length && (
          <div>
            <h2 className="font-serif text-base font-bold uppercase tracking-widest mb-3">
              Recent Activity
            </h2>
            <div className="rounded-xl overflow-hidden bg-card shadow-sm divide-y divide-border" data-testid="card-recent-activity">
              {summary.recentTransactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-muted-foreground truncate mr-4">{tx.description}</span>
                  <span
                    className="text-sm font-bold shrink-0"
                    style={{ color: tx.amount > 0 ? "#16a34a" : "#C8201A" }}
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
