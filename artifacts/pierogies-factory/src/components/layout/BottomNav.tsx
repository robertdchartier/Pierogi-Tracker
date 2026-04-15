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
      className="fixed bottom-0 left-0 right-0 z-50 h-16 flex items-center px-1"
      style={{
        background: "#FFFFFF",
        borderTop: "1px solid #E2E2E2",
        boxShadow: "0 -2px 12px rgba(0,0,0,0.06)",
      }}
    >
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-all"
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <div
              className="flex flex-col items-center justify-center gap-0.5 transition-all"
              style={{ transform: isActive ? "translateY(-1px)" : "none" }}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.2 : 1.8}
                style={{ color: isActive ? "#8B2C2C" : "#9A9A9A" }}
              />
              <span
                className="text-[9px] font-semibold uppercase tracking-wider"
                style={{ color: isActive ? "#8B2C2C" : "#9A9A9A" }}
              >
                {item.label}
              </span>
            </div>
            {isActive && (
              <div
                className="absolute bottom-0 w-8 h-0.5 rounded-t-full"
                style={{ background: "#8B2C2C" }}
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}
