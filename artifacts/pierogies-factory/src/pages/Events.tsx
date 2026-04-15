import { useState } from "react";
import { useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function Events() {
  const [includePast, setIncludePast] = useState(false);
  const { data: events, isLoading } = useListEvents({ includePast });

  return (
    <div className="pb-8 px-4 pt-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl font-bold">Events</h1>
      </div>
      
      <div className="flex items-center space-x-2 mb-6 bg-card p-3 rounded-lg border border-card-border">
        <Switch 
          id="past-events" 
          checked={includePast} 
          onCheckedChange={setIncludePast} 
        />
        <Label htmlFor="past-events" className="font-medium">Show past events</Label>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
          </div>
        ) : events?.length ? (
          events.map(event => <EventCard key={event.id} event={event} />)
        ) : (
          <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-dashed border-border">
            No events found.
          </div>
        )}
      </div>
    </div>
  );
}
