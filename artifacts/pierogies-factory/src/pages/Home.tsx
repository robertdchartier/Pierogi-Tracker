import { useGetDashboardSummary, useGetMe } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EventCard } from "@/components/ui/EventCard";
import { Link } from "wouter";
import { Gift, MapPin, Calendar, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Home() {
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();

  const isLoading = userLoading || summaryLoading;

  return (
    <div className="pb-8">
      {/* Hero Section */}
      <div className="bg-primary text-primary-foreground pt-12 pb-24 px-6 rounded-b-[2.5rem] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }} />
        <div className="relative z-10">
          <h1 className="font-serif text-4xl font-bold mb-2">
            Cześć{user ? `, ${user.displayName.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-primary-foreground/80 text-lg">Craving some authentic Polish comfort food?</p>
        </div>
      </div>

      <div className="px-4 -mt-16 relative z-20 space-y-6">
        {/* Points Snapshot */}
        {isLoading ? (
          <Skeleton className="h-32 w-full rounded-2xl" />
        ) : (
          <Link href="/rewards">
            <Card className="p-6 border-0 shadow-lg cursor-pointer bg-white relative overflow-hidden group">
              <div className="flex justify-between items-center relative z-10">
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Your Balance</p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-bold text-accent">{summary?.pointsBalance || 0}</span>
                    <span className="text-sm font-medium text-muted-foreground">pts</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <Gift size={24} />
                </div>
              </div>
            </Card>
          </Link>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/tracker">
            <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col items-center justify-center text-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <MapPin size={20} />
              </div>
              <span className="font-medium text-sm">Find Our Truck</span>
            </Card>
          </Link>
          <Link href="/events">
            <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col items-center justify-center text-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <Calendar size={20} />
              </div>
              <span className="font-medium text-sm">Upcoming Events</span>
            </Card>
          </Link>
        </div>

        {/* Next Event */}
        <div>
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="font-serif text-xl font-bold">Where we'll be next</h2>
            <Link href="/events" className="text-sm font-medium text-primary flex items-center">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          
          {isLoading ? (
            <Skeleton className="h-48 w-full rounded-2xl" />
          ) : summary?.nextEvent ? (
            <EventCard event={summary.nextEvent} />
          ) : (
            <Card className="p-8 text-center border-0 shadow-sm">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground font-medium">No upcoming events right now.</p>
              <p className="text-sm text-muted-foreground mt-1">Check back later!</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
