import { format, isPast, isToday, isTomorrow } from "date-fns";
import { MapPin, ExternalLink, Clock } from "lucide-react";
import type { Event } from "@workspace/api-client-react/src/generated/api.schemas";
import { useToast } from "@/hooks/use-toast";

interface EventCardProps {
  event: Event;
  showOrder?: boolean;
}

export function EventCard({ event, showOrder = true }: EventCardProps) {
  const { toast } = useToast();
  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);
  const past = isPast(endTime);
  const today = isToday(startTime);
  const tomorrow = isTomorrow(startTime);

  const getDateLabel = () => {
    if (today) return "Today";
    if (tomorrow) return "Tomorrow";
    return format(startTime, "EEE, MMM d");
  };

  const handleOrder = () => {
    if (event.orderUrl) {
      window.open(event.orderUrl, "_blank");
    } else {
      toast({ title: "Order at the Truck", description: "Online ordering coming soon!" });
    }
  };

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        background: "#FFFFFF",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        opacity: past ? 0.62 : 1,
      }}
    >
      {/* Date bar */}
      <div
        className="px-4 py-2.5 flex items-center gap-3"
        style={{
          background: today ? "#8B2C2C" : past ? "#F4ECE2" : "#1F1F1F",
        }}
      >
        <span
          className="font-semibold text-sm uppercase tracking-wider"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: today ? "#C89B3C" : past ? "#9A9A9A" : "#C89B3C",
          }}
        >
          {getDateLabel()}
        </span>
        {!past && (
          <>
            <span style={{ color: "rgba(200,155,60,0.4)" }}>·</span>
            <span
              className="text-xs font-medium"
              style={{ color: today ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.5)" }}
            >
              {format(startTime, "h:mm a")} – {format(endTime, "h:mm a")}
            </span>
          </>
        )}
        {today && (
          <span
            className="ml-auto text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
            style={{ background: "#C89B3C", color: "#1F1F1F" }}
          >
            Live
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3
          className="font-bold text-lg leading-tight mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
        >
          {event.name}
        </h3>

        <div className="space-y-1.5 mb-4">
          <div className="flex items-start gap-2">
            <MapPin size={14} className="shrink-0 mt-0.5" style={{ color: "#8B2C2C" }} />
            <span className="text-sm" style={{ color: "#6B6B6B" }}>{event.locationName}</span>
          </div>
          {past && (
            <div className="flex items-start gap-2">
              <Clock size={14} className="shrink-0 mt-0.5" style={{ color: "#9A9A9A" }} />
              <span className="text-sm" style={{ color: "#9A9A9A" }}>
                Ended at {format(endTime, "h:mm a")}
              </span>
            </div>
          )}
          {event.description && (
            <p className="text-sm line-clamp-2 mt-1 leading-relaxed" style={{ color: "#6B6B6B" }}>
              {event.description}
            </p>
          )}
        </div>

        {!past && showOrder && (
          <button
            onClick={handleOrder}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-semibold uppercase tracking-wider transition-opacity hover:opacity-88"
            style={
              event.orderUrl
                ? { background: "#8B2C2C", color: "#fff" }
                : { background: "#C89B3C", color: "#1F1F1F" }
            }
          >
            {event.orderUrl ? (
              <>
                Order Ahead <ExternalLink size={13} />
              </>
            ) : (
              "Order at Truck"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
