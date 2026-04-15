import { MapPin } from "lucide-react";

export function MapPlaceholder() {
  return (
    <div className="w-full h-full bg-[#f0eadd] relative overflow-hidden flex items-center justify-center border rounded-xl">
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: 'radial-gradient(#C8581A 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }} />
      <div className="relative z-10 flex flex-col items-center text-center p-6 max-w-sm">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg mb-4 text-primary">
          <MapPin size={32} />
        </div>
        <h3 className="font-serif text-xl font-bold text-foreground mb-2">Denver, Colorado</h3>
        <p className="text-muted-foreground text-sm">
          Interactive map coming soon. Browse the list view to see all our upcoming spots!
        </p>
      </div>
    </div>
  );
}
