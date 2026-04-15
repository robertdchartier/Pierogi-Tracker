import { useState } from "react";
import { useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { MapPlaceholder } from "@/components/ui/MapPlaceholder";
import { Skeleton } from "@/components/ui/skeleton";
import { Map, List } from "lucide-react";

export default function Tracker() {
  const { data: events, isLoading } = useListEvents({ includePast: false });
  const [view, setView] = useState<"map" | "list">("map");

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] md:h-[100dvh]">
      {/* ── Header ── */}
      <div
        className="relative shrink-0"
        style={{ background: "linear-gradient(170deg, #7A1515 0%, #C8201A 100%)" }}
      >
        <div className="px-5 pt-10 pb-4">
          <p
            className="text-[10px] uppercase tracking-[0.22em] font-semibold mb-1"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            Denver, CO
          </p>
          <h1 className="font-serif text-2xl font-bold uppercase tracking-wide text-white">
            Find the Truck
          </h1>
        </div>

        {/* View toggle */}
        <div className="flex mx-5 mb-4 rounded-lg overflow-hidden border" style={{ borderColor: "rgba(255,255,255,0.2)" }}>
          {[
            { key: "map", label: "Map", icon: Map },
            { key: "list", label: "List", icon: List },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key as "map" | "list")}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-wider transition-all"
              style={
                view === key
                  ? { background: "#F5C518", color: "#1a1a1a" }
                  : { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }
              }
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: "#F5C518" }} />
      </div>

      {/* ── Content ── */}
      <div className="flex-1 relative overflow-hidden bg-background">
        {view === "map" ? (
          <div className="absolute inset-0 p-4">
            <MapPlaceholder />
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-44 w-full rounded-xl" />
              ))
            ) : events?.length ? (
              events.map((event) => <EventCard key={event.id} event={event} />)
            ) : (
              <div className="py-16 text-center">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  No upcoming stops
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Check back soon for new locations!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
