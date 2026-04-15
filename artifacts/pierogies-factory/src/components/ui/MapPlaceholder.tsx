import { MapPin } from "lucide-react";

export function MapPlaceholder() {
  return (
    <div
      className="w-full h-full rounded-xl overflow-hidden relative flex items-center justify-center"
      style={{ background: "#f7f2ec" }}
    >
      {/* Grid lines mimicking a map grid */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(180,140,80,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(180,140,80,0.4) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      {/* Roads */}
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(rgba(180,140,80,0.8) 2px, transparent 2px), linear-gradient(90deg, rgba(180,140,80,0.8) 2px, transparent 2px)",
          backgroundSize: "128px 128px",
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg mb-4"
          style={{ background: "#C8201A" }}
        >
          <MapPin size={28} color="#fff" />
        </div>
        <h3 className="font-serif text-xl font-bold uppercase tracking-wide text-foreground mb-2">
          Denver, Colorado
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          Interactive map coming soon. Switch to list view to see all upcoming stops!
        </p>
        <div
          className="mt-5 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider"
          style={{ background: "#1a1a1a", color: "#F5C518" }}
        >
          Map Integration Pending
        </div>
      </div>
    </div>
  );
}
