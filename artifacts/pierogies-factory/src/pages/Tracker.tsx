import { useState } from "react";
import { useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { MapPlaceholder } from "@/components/ui/MapPlaceholder";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Tracker() {
  const { data: events, isLoading } = useListEvents({ includePast: false });
  const [view, setView] = useState<"map" | "list">("map");

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] md:h-[100dvh]">
      <div className="px-4 py-4 shrink-0 bg-background z-10 border-b">
        <h1 className="font-serif text-2xl font-bold mb-4">Find Our Truck</h1>
        <Tabs value={view} onValueChange={(v) => setView(v as "map" | "list")} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 relative overflow-hidden bg-muted/30">
        {view === "map" ? (
          <div className="absolute inset-0 p-4 pb-8">
            <MapPlaceholder />
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto p-4 pb-8 space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
              </div>
            ) : events?.length ? (
              events.map(event => <EventCard key={event.id} event={event} />)
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No upcoming locations scheduled.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
