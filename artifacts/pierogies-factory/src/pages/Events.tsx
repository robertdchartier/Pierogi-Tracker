import { useState } from "react";
import { useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "lucide-react";

export default function Events() {
  const [includePast, setIncludePast] = useState(false);
  const { data: events, isLoading } = useListEvents({ includePast });

  return (
    <div className="pb-10">
      {/* ── Header ── */}
      <div
        className="relative px-5 pt-10 pb-8"
        style={{ background: "linear-gradient(170deg, #7A1515 0%, #C8201A 100%)" }}
      >
        <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: "#F5C518" }} />
        <p
          className="text-[10px] uppercase tracking-[0.22em] font-semibold mb-1"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          Schedule
        </p>
        <h1 className="font-serif text-3xl font-bold uppercase tracking-wide text-white">
          Events
        </h1>
      </div>

      <div className="px-4 pt-5">
        {/* ── Toggle ── */}
        <div className="flex items-center justify-between mb-5 px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {includePast ? "All events" : "Upcoming only"}
          </span>
          <button
            onClick={() => setIncludePast((v) => !v)}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded"
            style={
              includePast
                ? { background: "#1a1a1a", color: "#fff" }
                : { background: "#f0f0f0", color: "#666" }
            }
          >
            {includePast ? "Hide Past" : "Show Past"}
          </button>
        </div>

        {/* ── Event list ── */}
        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-xl" />
            ))
          ) : events?.length ? (
            events.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <div className="py-16 text-center">
              <Calendar className="mx-auto mb-3 h-10 w-10" style={{ color: "#e5e5e5" }} />
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                No events found
              </p>
              <p className="text-xs text-muted-foreground mt-1">Check back soon for new stops!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
