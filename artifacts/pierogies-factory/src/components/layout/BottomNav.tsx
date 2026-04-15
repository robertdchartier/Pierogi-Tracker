import { Link, useLocation } from "wouter";
import { Home, MapPin, Calendar, User, Gift } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/rewards", label: "Rewards", icon: Gift },
    { href: "/tracker", label: "Tracker", icon: MapPin },
    { href: "/events", label: "Events", icon: Calendar },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t pb-safe border-border z-50 h-16 flex items-center px-2 shadow-[0_-4px_16px_-4px_rgba(0,0,0,0.05)] md:hidden">
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
