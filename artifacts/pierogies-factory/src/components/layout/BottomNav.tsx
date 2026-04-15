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
    <div
      className="fixed bottom-0 left-0 right-0 z-50 h-16 flex items-center px-2 border-t md:hidden"
      style={{ background: "#fff", borderColor: "#e5e5e5" }}
    >
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex-1 flex flex-col items-center justify-center gap-1 transition-all"
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <div
              className={`flex flex-col items-center justify-center gap-1 transition-all ${isActive ? "scale-110" : "opacity-50"}`}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                style={{ color: isActive ? "#C8201A" : undefined }}
              />
              <span
                className="text-[9px] font-bold uppercase tracking-wider"
                style={{ color: isActive ? "#C8201A" : undefined }}
              >
                {item.label}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
