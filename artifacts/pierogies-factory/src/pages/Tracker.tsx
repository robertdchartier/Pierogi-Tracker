import { useEffect, useState } from "react";
import { useListEvents, useGetNotificationPreferences, useUpdateNotificationPreferences } from "@workspace/api-client-react";
import { EventCard } from "@/components/ui/EventCard";
import { MapPlaceholder } from "@/components/ui/MapPlaceholder";
import { Skeleton } from "@/components/ui/skeleton";
import { Map, List, Bell, Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const prefsSchema = z.object({
  notificationsEnabled: z.boolean(),
  zipCode: z.string().optional(),
  radiusMiles: z.coerce.number().min(1).max(100),
});

type View = "map" | "list" | "alerts";

export default function Tracker() {
  const { data: events, isLoading } = useListEvents({ includePast: false });
  const [view, setView] = useState<View>("map");

  const { data: prefs, isLoading: prefsLoading } = useGetNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferences();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof prefsSchema>>({
    resolver: zodResolver(prefsSchema),
    defaultValues: { notificationsEnabled: false, zipCode: "", radiusMiles: 10 },
  });

  useEffect(() => {
    if (prefs) {
      form.reset({
        notificationsEnabled: prefs.notificationsEnabled,
        zipCode: prefs.zipCode || "",
        radiusMiles: prefs.radiusMiles,
      });
    }
  }, [prefs, form]);

  const onSubmit = (data: z.infer<typeof prefsSchema>) => {
    updatePrefs.mutate(
      { data },
      {
        onSuccess: () => toast({ title: "Alert preferences saved" }),
        onError: () => toast({ title: "Failed to save", variant: "destructive" }),
      }
    );
  };

  const tabs: { key: View; label: string; icon: typeof Map }[] = [
    { key: "map",    label: "Map",    icon: Map },
    { key: "list",   label: "List",   icon: List },
    { key: "alerts", label: "Alerts", icon: Bell },
  ];

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)]">
      {/* ── Header ── */}
      <div className="relative shrink-0" style={{ background: "#8B2C2C" }}>
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: "#C89B3C" }} />
        <div className="px-5 pt-10 pb-4">
          <p
            className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            Denver, CO
          </p>
          <h1
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Find the Truck
          </h1>
        </div>

        {/* View toggle */}
        <div
          className="flex mx-5 mb-4 rounded-lg overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.18)", background: "rgba(0,0,0,0.15)" }}
        >
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all"
              style={
                view === key
                  ? { background: "#C89B3C", color: "#1F1F1F" }
                  : { background: "transparent", color: "rgba(255,255,255,0.55)" }
              }
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 relative overflow-hidden" style={{ background: "#F7F1E8" }}>
        {/* Map */}
        {view === "map" && (
          <div className="absolute inset-0 p-4">
            <MapPlaceholder />
          </div>
        )}

        {/* List */}
        {view === "list" && (
          <div className="absolute inset-0 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-44 w-full rounded-lg" />
              ))
            ) : events?.length ? (
              events.map((event) => <EventCard key={event.id} event={event} />)
            ) : (
              <div className="py-16 text-center">
                <p className="text-sm font-semibold uppercase tracking-wide" style={{ color: "#6B6B6B" }}>
                  No upcoming stops
                </p>
                <p className="text-xs mt-1" style={{ color: "#9A9A9A" }}>
                  Check back soon for new locations!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Alerts */}
        {view === "alerts" && (
          <div className="absolute inset-0 overflow-y-auto px-4 py-5 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold mb-1" style={{ color: "#6B6B6B" }}>
                Truck Alerts
              </p>
              <p className="text-sm" style={{ color: "#6B6B6B" }}>
                Get notified when the truck is heading to your area.
              </p>
            </div>

            {prefsLoading ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : (
              <div
                className="rounded-lg p-5"
                style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
              >
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField
                      control={form.control}
                      name="notificationsEnabled"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <div>
                            <FormLabel className="font-semibold text-sm" style={{ color: "#1F1F1F" }}>
                              Notify me when nearby
                            </FormLabel>
                            <p className="text-xs mt-0.5" style={{ color: "#6B6B6B" }}>
                              Get alerts when the truck is in your area
                            </p>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {form.watch("notificationsEnabled") && (
                      <div className="space-y-4 pt-2" style={{ borderTop: "1px solid #E2E2E2" }}>
                        <FormField
                          control={form.control}
                          name="zipCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs uppercase tracking-wider font-semibold" style={{ color: "#6B6B6B" }}>
                                Zip Code
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="80202"
                                  style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="radiusMiles"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs uppercase tracking-wider font-semibold" style={{ color: "#6B6B6B" }}>
                                Alert Radius
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={String(field.value)}
                              >
                                <FormControl>
                                  <SelectTrigger style={{ background: "#F4ECE2", border: "1px solid #E2E2E2" }}>
                                    <SelectValue placeholder="Select radius" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="5">5 miles</SelectItem>
                                  <SelectItem value="10">10 miles</SelectItem>
                                  <SelectItem value="25">25 miles</SelectItem>
                                  <SelectItem value="50">50 miles</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={updatePrefs.isPending || !form.formState.isDirty}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-semibold uppercase tracking-wider disabled:opacity-50 transition-opacity hover:opacity-90"
                      style={{ background: "#8B2C2C", color: "#fff" }}
                    >
                      {updatePrefs.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save size={14} />
                      )}
                      Save Preferences
                    </button>
                  </form>
                </Form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
