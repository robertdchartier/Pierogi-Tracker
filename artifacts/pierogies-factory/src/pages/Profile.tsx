import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useGetNotificationPreferences, useUpdateNotificationPreferences } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogOut, Loader2, Save, Bell, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const prefsSchema = z.object({
  notificationsEnabled: z.boolean(),
  zipCode: z.string().optional(),
  radiusMiles: z.coerce.number().min(1).max(100),
});

export default function Profile() {
  const { user, logout } = useAuth();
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
        onSuccess: () => toast({ title: "Preferences saved" }),
        onError: () => toast({ title: "Failed to update", variant: "destructive" }),
      }
    );
  };

  const initials =
    user?.displayName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="pb-10" style={{ background: "#F7F1E8" }}>
      {/* ── Header ── */}
      <div className="relative px-5 pt-10 pb-7" style={{ background: "#8B2C2C" }}>
        <div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: "#C89B3C" }} />
        <p className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>
          Account
        </p>
        <h1
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Profile
        </h1>
      </div>

      <div className="px-4 pt-5 space-y-4">
        {/* ── User Card ── */}
        <div
          className="rounded-lg p-5 flex items-center gap-4"
          style={{ background: "#FFFFFF", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
        >
          <div
            className="w-14 h-14 rounded-lg flex items-center justify-center shrink-0 text-xl font-bold"
            style={{
              background: "#8B2C2C",
              color: "#fff",
              fontFamily: "'Playfair Display', serif",
            }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h2
              className="font-bold text-lg leading-tight truncate"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
            >
              {user?.displayName}
            </h2>
            <p className="text-sm truncate mt-0.5" style={{ color: "#6B6B6B" }}>
              {user?.email}
            </p>
          </div>
        </div>

        {/* ── Notifications ── */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-1">
            <Bell size={14} style={{ color: "#8B2C2C" }} />
            <h3
              className="text-sm font-bold uppercase tracking-widest"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1F1F1F" }}
            >
              Truck Alerts
            </h3>
          </div>

          {prefsLoading ? (
            <Skeleton className="h-48 w-full rounded-lg" />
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

        {/* ── Follow Us ── */}
        <div className="rounded-lg px-4 py-4" style={{ background: "#FFFFFF", border: "1px solid #E2E2E2" }}>
          <p className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: "#6B6B6B" }}>
            Follow us for updates &amp; specials
          </p>
          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/pierogiesfactory/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-sm font-semibold transition-opacity hover:opacity-80"
              style={{ background: "#F4ECE2", color: "#1F1F1F", border: "1px solid #E2E2E2" }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <circle cx="12" cy="12" r="4"/>
                <circle cx="17.5" cy="6.5" r="0.1" fill="currentColor" strokeWidth="2.5"/>
              </svg>
              Instagram
            </a>
            <a
              href="https://www.facebook.com/pierogiesfactory"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-sm font-semibold transition-opacity hover:opacity-80"
              style={{ background: "#F4ECE2", color: "#1F1F1F", border: "1px solid #E2E2E2" }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
              Facebook
            </a>
          </div>
        </div>

        {/* ── Sign Out ── */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-semibold uppercase tracking-wider transition-colors hover:opacity-80"
          style={{ border: "1.5px solid #8B2C2C", color: "#8B2C2C", background: "transparent" }}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
