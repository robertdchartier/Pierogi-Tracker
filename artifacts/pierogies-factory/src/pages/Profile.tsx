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
import { LogOut, Loader2, Save, Bell } from "lucide-react";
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
          Account
        </p>
        <h1 className="font-serif text-3xl font-bold uppercase tracking-wide text-white">
          Profile
        </h1>
      </div>

      <div className="px-4 pt-5 space-y-5">
        {/* ── User Card ── */}
        <div className="rounded-xl bg-card shadow-sm p-5 flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 font-serif font-bold text-xl"
            style={{ background: "#C8201A", color: "#fff" }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-lg uppercase tracking-wide leading-tight truncate">
              {user?.displayName}
            </h2>
            <p className="text-sm text-muted-foreground truncate mt-0.5">{user?.email}</p>
          </div>
        </div>

        {/* ── Notifications ── */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-1">
            <Bell size={14} style={{ color: "#C8201A" }} />
            <h3 className="font-serif text-sm font-bold uppercase tracking-widest">
              Truck Alerts
            </h3>
          </div>

          {prefsLoading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <div className="rounded-xl bg-card shadow-sm p-5">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="notificationsEnabled"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <div>
                          <FormLabel className="font-semibold text-sm text-foreground">
                            Notify me when nearby
                          </FormLabel>
                          <p className="text-xs text-muted-foreground mt-0.5">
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
                    <div className="space-y-4 pt-2 border-t border-border">
                      <FormField
                        control={form.control}
                        name="zipCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">
                              Zip Code
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="80202" {...field} />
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
                            <FormLabel className="text-xs uppercase tracking-wider font-bold text-muted-foreground">
                              Alert Radius
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={String(field.value)}
                            >
                              <FormControl>
                                <SelectTrigger>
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
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-bold uppercase tracking-wider disabled:opacity-50 transition-opacity hover:opacity-90"
                    style={{ background: "#C8201A", color: "#fff" }}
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

        {/* ── Sign Out ── */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-bold uppercase tracking-wider border transition-colors hover:bg-red-50"
          style={{ borderColor: "#C8201A", color: "#C8201A" }}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
