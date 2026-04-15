import { lazy, Suspense } from "react";
import { useGetDashboardSummary, useGetMe } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EventCard } from "@/components/ui/EventCard";
import { Link } from "wouter";
import { Gift, MapPin, Calendar, ChevronRight, Star } from "lucide-react";
import truckSrc from "@assets/Truck_1776221821381.jpg";

const PierogiScene = lazy(() =>
  import("@/components/3d/PierogiScene").then((m) => ({ default: m.PierogiScene }))
);

export default function Home() {
  const { data: user } = useGetMe();
  const { data: summary, isLoading } = useGetDashboardSummary();

  return (
    <div className="pb-8" style={{ background: "#F7F1E8" }}>
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden"
        style={{ background: "#8B2C2C" }}
      >
        {/* Subtle texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(48deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 18px)",
          }}
        />
        {/* Bottom gold accent */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: "#C89B3C" }} />

        <div className="relative z-10 px-5 pt-10 pb-3">
          <p className="text-[10px] uppercase tracking-[0.24em] font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>
            Denver, Colorado
          </p>
          <h1
            className="text-white text-4xl font-bold leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {user ? `Hello,\n${user.displayName.split(" ")[0]}` : "Pierogi\nParadise"}
          </h1>
          <p className="text-sm mt-2 font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>
            Homemade. Handcrafted. Hot.
          </p>
        </div>

        {/* Pierogi illustration */}
        <div className="relative h-52 w-full">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div
                  className="w-12 h-12 rounded-full border-4 animate-spin"
                  style={{ borderColor: "rgba(200,155,60,0.3)", borderTopColor: "#C89B3C" }}
                />
              </div>
            }
          >
            <PierogiScene className="absolute inset-0" />
          </Suspense>
        </div>
      </div>

      <div className="px-4 space-y-5 pt-5">
        {/* ── Points snapshot card ── */}
        {isLoading ? (
          <Skeleton className="h-28 w-full rounded-lg" />
        ) : (
          <Link href="/rewards" data-testid="card-points-snapshot">
            <div
              className="rounded-lg overflow-hidden relative p-5 cursor-pointer"
              style={{
                background: "#1F1F1F",
                boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
              }}
            >
              <div
                className="absolute -right-5 -top-5 w-24 h-24 rounded-full opacity-10"
                style={{ background: "#C89B3C" }}
              />
              <div className="relative flex items-center justify-between">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-1"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    Loyalty Points
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-4xl font-bold"
                      style={{ fontFamily: "'Playfair Display', serif", color: "#C89B3C" }}
                    >
                      {summary?.pointsBalance ?? 0}
                    </span>
                    <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.3)" }}>
                      pts
                    </span>
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.28)" }}>
                    {summary?.lifetimePoints ?? 0} lifetime points earned
                  </p>
                </div>
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "#C89B3C" }}
                >
                  <Star size={18} fill="#1F1F1F" color="#1F1F1F" />
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* ── Quick Actions ── */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { href: "/rewards", label: "Rewards", icon: Gift, bg: "#8B2C2C", fg: "#fff" },
            { href: "/tracker", label: "Find Truck", icon: MapPin, bg: "#C89B3C", fg: "#1F1F1F" },
            { href: "/events", label: "Events", icon: Calendar, bg: "#F4ECE2", fg: "#1F1F1F" },
          ].map(({ href, label, icon: Icon, bg, fg }) => (
            <Link key={href} href={href} data-testid={`link-quick-${label.toLowerCase().replace(" ", "-")}`}>
              <div
                className="rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer"
                style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg }}>
                  <Icon size={17} color={fg} />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#1F1F1F" }}>
                  {label}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Food truck photo section ── */}
        <div className="rounded-lg overflow-hidden relative" style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
          <img
            src={truckSrc}
            alt="Pierogies Factory Food Truck"
            className="w-full h-40 object-cover"
            style={{ objectPosition: "center 40%" }}
          />
          <div
            className="absolute inset-0 flex flex-col justify-end p-4"
            style={{ background: "linear-gradient(0deg, rgba(31,31,31,0.82) 0%, rgba(31,31,31,0) 55%)" }}
          >
            <p className="text-white text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: "#C89B3C" }}>
              On the Road
            </p>
            <p className="text-white text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>
              Homemade Polish Dumplings — Denver, CO
            </p>
          </div>
        </div>

        {/* ── Next Stop ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-sm font-bold uppercase tracking-widest"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
            >
              Next Stop
            </h2>
            <Link
              href="/events"
              className="flex items-center gap-0.5 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "#8B2C2C" }}
            >
              All Events <ChevronRight size={13} />
            </Link>
          </div>

          {isLoading ? (
            <Skeleton className="h-40 w-full rounded-lg" />
          ) : summary?.nextEvent ? (
            <EventCard event={summary.nextEvent} />
          ) : (
            <div
              className="rounded-lg p-8 text-center border border-dashed"
              style={{ borderColor: "#E2E2E2", background: "#FFFFFF" }}
              data-testid="card-no-events"
            >
              <Calendar className="mx-auto h-9 w-9 mb-3" style={{ color: "#C89B3C", opacity: 0.5 }} />
              <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "#6B6B6B" }}>
                No upcoming events
              </p>
              <p className="text-xs mt-1" style={{ color: "#6B6B6B" }}>Check back soon!</p>
            </div>
          )}
        </div>

        {/* ── Recent Activity ── */}
        {!!summary?.recentTransactions?.length && (
          <div>
            <h2
              className="text-sm font-bold uppercase tracking-widest mb-3"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
            >
              Recent Activity
            </h2>
            <div
              className="rounded-lg overflow-hidden divide-y"
              style={{
                background: "#FFFFFF",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                borderColor: "#E2E2E2",
              }}
              data-testid="card-recent-activity"
            >
              {summary.recentTransactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm truncate mr-4" style={{ color: "#6B6B6B" }}>{tx.description}</span>
                  <span
                    className="text-sm font-bold shrink-0"
                    style={{ color: tx.amount > 0 ? "#2D7A3A" : "#8B2C2C" }}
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
