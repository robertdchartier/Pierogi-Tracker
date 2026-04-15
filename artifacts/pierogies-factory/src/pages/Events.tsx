import { useState } from "react";
import { useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "lucide-react";

export default function Events() {
  const [includePast, setIncludePast] = useState(false);
  const { data: events, isLoading } = useListEvents({ includePast });

  return (
    <div className="pb-10" style={{ background: "#F7F1E8" }}>
      {/* ── Header ── */}
      <div className="relative px-5 pt-10 pb-7" style={{ background: "#8B2C2C" }}>
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: "#C89B3C" }} />
        <p className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>
          Schedule
        </p>
        <h1
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Events
        </h1>
      </div>

      <div className="px-4 pt-5">
        {/* ── Toggle ── */}
        <div className="flex items-center justify-between mb-5 px-1">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B6B6B" }}>
            {includePast ? "All events" : "Upcoming only"}
          </span>
          <button
            onClick={() => setIncludePast((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded"
            style={
              includePast
                ? { background: "#1F1F1F", color: "#fff" }
                : { background: "#E8D8C3", color: "#6B6B6B" }
            }
          >
            {includePast ? "Hide Past" : "Show Past"}
          </button>
        </div>

        {/* ── Event list ── */}
        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-lg" />
            ))
          ) : events?.length ? (
            events.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <div className="py-16 text-center">
              <Calendar className="mx-auto mb-3 h-10 w-10" style={{ color: "#C89B3C", opacity: 0.4 }} />
              <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "#6B6B6B" }}>
                No events found
              </p>
              <p className="text-xs mt-1" style={{ color: "#9A9A9A" }}>Check back soon for new stops!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
