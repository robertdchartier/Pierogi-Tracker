import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { MapPin, Clock, ExternalLink } from "lucide-react";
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

  const getDateLabel = () => {
    if (isToday(startTime)) return "Today";
    if (isTomorrow(startTime)) return "Tomorrow";
    return format(startTime, "MMM d");
  };

  const handleOrder = () => {
    if (event.orderUrl) {
      window.open(event.orderUrl, "_blank");
    } else {
      toast({
        title: "Coming Soon",
        description: "Online ordering coming soon!",
      });
    }
  };

  return (
    <Card className={`overflow-hidden border-0 shadow-sm ${past ? 'opacity-60' : ''}`}>
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={past ? "secondary" : "default"} className={!past ? "bg-primary text-white font-medium px-2 py-0.5" : ""}>
                {getDateLabel()}
              </Badge>
              {!past && (
                <span className="text-xs font-medium text-primary">
                  {format(startTime, "h:mm a")} - {format(endTime, "h:mm a")}
                </span>
              )}
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground">{event.name}</h3>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin size={16} className="shrink-0 mt-0.5 text-accent" />
            <span>{event.locationName}</span>
          </div>
          {past && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Clock size={16} className="shrink-0 mt-0.5" />
              <span>Ended at {format(endTime, "h:mm a")}</span>
            </div>
          )}
          {event.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {event.description}
            </p>
          )}
        </div>

        {!past && showOrder && (
          <Button 
            className="w-full rounded-full font-medium" 
            onClick={handleOrder}
            variant={event.orderUrl ? "default" : "secondary"}
          >
            {event.orderUrl ? (
              <>Order Ahead <ExternalLink size={16} className="ml-2" /></>
            ) : (
              "Order at Truck"
            )}
          </Button>
        )}
      </div>
    </Card>
  );
}
