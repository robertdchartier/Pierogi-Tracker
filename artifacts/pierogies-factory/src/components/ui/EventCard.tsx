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
      className="rounded-xl bg-card shadow-sm overflow-hidden"
      style={{ opacity: past ? 0.6 : 1 }}
    >
      {/* Date bar */}
      <div
        className="px-4 py-2 flex items-center gap-3"
        style={{
          background: today ? "#C8201A" : past ? "#f0f0f0" : "#1a1a1a",
        }}
      >
        <span
          className="font-serif font-bold text-sm uppercase tracking-wider"
          style={{ color: today || !past ? "#fff" : "#888" }}
        >
          {getDateLabel()}
        </span>
        {!past && (
          <>
            <span style={{ color: "rgba(255,255,255,0.35)" }}>·</span>
            <span
              className="text-xs font-medium"
              style={{ color: today ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.55)" }}
            >
              {format(startTime, "h:mm a")} – {format(endTime, "h:mm a")}
            </span>
          </>
        )}
        {today && (
          <span
            className="ml-auto text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{ background: "#F5C518", color: "#1a1a1a" }}
          >
            Live
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-serif font-bold text-lg text-foreground leading-tight mb-2">
          {event.name}
        </h3>

        <div className="space-y-1.5 mb-4">
          <div className="flex items-start gap-2">
            <MapPin size={14} className="shrink-0 mt-0.5" style={{ color: "#C8201A" }} />
            <span className="text-sm text-muted-foreground">{event.locationName}</span>
          </div>
          {past && (
            <div className="flex items-start gap-2">
              <Clock size={14} className="shrink-0 mt-0.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Ended at {format(endTime, "h:mm a")}</span>
            </div>
          )}
          {event.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
              {event.description}
            </p>
          )}
        </div>

        {!past && showOrder && (
          <button
            onClick={handleOrder}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-bold uppercase tracking-wider transition-opacity hover:opacity-90"
            style={
              event.orderUrl
                ? { background: "#C8201A", color: "#fff" }
                : { background: "#F5C518", color: "#1a1a1a" }
            }
          >
            {event.orderUrl ? (
              <>
                Order Ahead <ExternalLink size={14} />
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
