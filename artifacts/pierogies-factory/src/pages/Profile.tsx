import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useGetNotificationPreferences, useUpdateNotificationPreferences } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, Loader2, Save } from "lucide-react";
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
    defaultValues: {
      notificationsEnabled: false,
      zipCode: "",
      radiusMiles: 10,
    },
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
        onSuccess: () => toast({ title: "Preferences updated" }),
        onError: () => toast({ title: "Failed to update", variant: "destructive" }),
      }
    );
  };

  const initials = user?.displayName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <div className="pb-8 px-4 pt-8">
      <h1 className="font-serif text-3xl font-bold mb-6">Profile</h1>

      <Card className="p-6 mb-6 border-0 shadow-sm flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user?.avatarUrl || ""} />
          <AvatarFallback className="bg-primary text-primary-foreground text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-bold text-lg">{user?.displayName}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </Card>

      <h3 className="font-serif text-xl font-bold mb-4">Notifications</h3>
      
      {prefsLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <Card className="p-6 border-0 shadow-sm mb-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField control={form.control} name="notificationsEnabled" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Truck Alerts</FormLabel>
                    <p className="text-sm text-muted-foreground">Notify me when the truck is nearby</p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />

              {form.watch("notificationsEnabled") && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                  <FormField control={form.control} name="zipCode" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zip Code</FormLabel>
                      <FormControl><Input placeholder="e.g. 80202" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  <FormField control={form.control} name="radiusMiles" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alert Radius</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select radius" /></SelectTrigger>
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
                  )} />
                </div>
              )}

              <Button type="submit" className="w-full rounded-full" disabled={updatePrefs.isPending || !form.formState.isDirty}>
                {updatePrefs.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save Preferences
              </Button>
            </form>
          </Form>
        </Card>
      )}

      <Button variant="outline" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20" onClick={logout}>
        <LogOut className="mr-2 h-4 w-4" /> Log Out
      </Button>
    </div>
  );
}
