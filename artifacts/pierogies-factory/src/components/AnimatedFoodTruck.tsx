import logoSrc from "@assets/Pierogies_Logo_1776230550078.avif";

export default function AnimatedFoodTruck() {
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 320, margin: "0 auto" }}>
      <style>{`
        @keyframes truckBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes wheelSpin {
          from { transform-box: fill-box; transform-origin: center; transform: rotate(0deg); }
          to { transform-box: fill-box; transform-origin: center; transform: rotate(360deg); }
        }
        @keyframes steamRise1 {
          0%   { opacity: 0; transform: translateY(0px) scale(0.6); }
          20%  { opacity: 0.85; }
          80%  { opacity: 0.4; }
          100% { opacity: 0; transform: translateY(-28px) scale(1.4); }
        }
        @keyframes steamRise2 {
          0%   { opacity: 0; transform: translateY(0px) scale(0.5); }
          20%  { opacity: 0.7; }
          80%  { opacity: 0.3; }
          100% { opacity: 0; transform: translateY(-24px) scale(1.2); }
        }
        @keyframes steamRise3 {
          0%   { opacity: 0; transform: translateY(0px) scale(0.4); }
          20%  { opacity: 0.6; }
          80%  { opacity: 0.2; }
          100% { opacity: 0; transform: translateY(-20px) scale(1.0); }
        }
        .truck-group {
          animation: truckBob 2.8s ease-in-out infinite;
        }
        .wheel-front {
          animation: wheelSpin 3s linear infinite;
        }
        .wheel-back {
          animation: wheelSpin 3s linear infinite;
        }
        .steam-puff-1 {
          animation: steamRise1 2.2s ease-out infinite;
        }
        .steam-puff-2 {
          animation: steamRise2 2.2s ease-out 0.7s infinite;
        }
        .steam-puff-3 {
          animation: steamRise3 2.2s ease-out 1.4s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .truck-group { animation: none; }
          .wheel-front { animation: none; }
          .wheel-back { animation: none; }
          .steam-puff-1 { animation: none; opacity: 0.5; }
          .steam-puff-2 { animation: none; opacity: 0.35; }
          .steam-puff-3 { animation: none; opacity: 0.25; }
        }
      `}</style>

      <svg
        viewBox="0 0 300 175"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "100%", height: "auto", overflow: "visible" }}
        aria-label="Animated Pierogies Factory food truck"
      >
        {/* Drop shadow filter */}
        <defs>
          <filter id="truckShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="rgba(0,0,0,0.35)" />
          </filter>
          <radialGradient id="wheelGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#555" />
            <stop offset="100%" stopColor="#222" />
          </radialGradient>
          <clipPath id="logoClip">
            <rect x="58" y="44" width="78" height="68" rx="4" />
          </clipPath>
        </defs>

        {/* Steam puffs (above serving window, behind truck in z-order) */}
        <g>
          <circle className="steam-puff-1" cx="108" cy="38" r="7" fill="rgba(255,255,255,0.75)" />
          <circle className="steam-puff-2" cx="122" cy="40" r="5.5" fill="rgba(255,255,255,0.65)" />
          <circle className="steam-puff-3" cx="97" cy="41" r="4.5" fill="rgba(255,255,255,0.55)" />
        </g>

        {/* Entire truck group bobs up and down */}
        <g className="truck-group" filter="url(#truckShadow)">

          {/* === TRUCK BODY === */}
          {/* Main body (kitchen section) */}
          <rect x="18" y="52" width="212" height="98" rx="8" fill="#8B2C2C" />

          {/* Roof accent stripe */}
          <rect x="18" y="52" width="212" height="14" rx="8" fill="#7A2424" />
          <rect x="18" y="60" width="212" height="6" fill="#7A2424" />

          {/* Gold trim along bottom of body */}
          <rect x="18" y="138" width="212" height="7" rx="2" fill="#C89B3C" />

          {/* Gold trim along top of body */}
          <rect x="18" y="52" width="212" height="4" rx="2" fill="#C89B3C" />

          {/* === SERVING WINDOW AREA === */}
          {/* Window frame (gold) */}
          <rect x="54" y="42" width="86" height="77" rx="6" fill="#C89B3C" />
          {/* Window opening (dark inside) */}
          <rect x="58" y="46" width="78" height="68" rx="4" fill="#1C0F0F" />
          {/* Window sill / counter */}
          <rect x="50" y="108" width="94" height="9" rx="3" fill="#C89B3C" />

          {/* Logo image inside window */}
          <image
            href={logoSrc}
            x="58" y="46"
            width="78"
            height="68"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#logoClip)"
          />

          {/* === CAB SECTION (right side) === */}
          {/* Cab body */}
          <rect x="225" y="68" width="58" height="82" rx="6" fill="#9B3232" />
          {/* Cab roof (rounded) */}
          <rect x="220" y="57" width="50" height="20" rx="6" fill="#7A2424" />
          {/* Connect roof to body */}
          <rect x="230" y="65" width="40" height="10" fill="#9B3232" />

          {/* Windshield */}
          <rect x="232" y="71" width="44" height="44" rx="4" fill="#A8D8F0" opacity="0.85" />
          {/* Windshield glare */}
          <line x1="237" y1="75" x2="250" y2="100" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.4" />

          {/* Cab door handle */}
          <rect x="272" y="105" width="8" height="3" rx="1.5" fill="#C89B3C" />

          {/* Cab door line */}
          <line x1="230" y1="80" x2="230" y2="148" stroke="#7A2424" strokeWidth="2" />

          {/* Exhaust pipe */}
          <rect x="264" y="48" width="8" height="18" rx="3" fill="#555" />
          <ellipse cx="268" cy="48" rx="5" ry="3" fill="#444" />

          {/* === SIDE DETAILS === */}
          {/* Restaurant name banner below window */}
          <rect x="155" y="80" width="64" height="22" rx="4" fill="#C89B3C" />
          <text
            x="187"
            y="95"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="bold"
            fontFamily="serif"
            fill="#8B2C2C"
            letterSpacing="0.5"
          >
            PIEROGIES
          </text>

          {/* Small decorative dots / rivets */}
          <circle cx="30" cy="84" r="2.5" fill="#C89B3C" opacity="0.6" />
          <circle cx="30" cy="122" r="2.5" fill="#C89B3C" opacity="0.6" />

          {/* === UNDERCARRIAGE === */}
          <rect x="22" y="144" width="208" height="8" rx="3" fill="#5C1A1A" />

          {/* Axles */}
          <rect x="60" y="148" width="4" height="12" rx="2" fill="#333" />
          <rect x="206" y="148" width="4" height="12" rx="2" fill="#333" />

          {/* === WHEELS === */}
          {/* Back wheel */}
          <g className="wheel-back" style={{ transformOrigin: "64px 162px" }}>
            <circle cx="64" cy="162" r="22" fill="url(#wheelGrad)" />
            <circle cx="64" cy="162" r="15" fill="#333" />
            <circle cx="64" cy="162" r="6" fill="#888" />
            {/* Spokes */}
            <line x1="64" y1="147" x2="64" y2="177" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="49" y1="162" x2="79" y2="162" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="53.4" y1="151.4" x2="74.6" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="74.6" y1="151.4" x2="53.4" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            {/* Hubcap */}
            <circle cx="64" cy="162" r="5" fill="#C89B3C" />
          </g>

          {/* Front wheel (right side / cab side) */}
          <g className="wheel-front" style={{ transformOrigin: "210px 162px" }}>
            <circle cx="210" cy="162" r="22" fill="url(#wheelGrad)" />
            <circle cx="210" cy="162" r="15" fill="#333" />
            <circle cx="210" cy="162" r="6" fill="#888" />
            {/* Spokes */}
            <line x1="210" y1="147" x2="210" y2="177" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="195" y1="162" x2="225" y2="162" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="199.4" y1="151.4" x2="220.6" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="220.6" y1="151.4" x2="199.4" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            {/* Hubcap */}
            <circle cx="210" cy="162" r="5" fill="#C89B3C" />
          </g>

          {/* Headlight */}
          <rect x="276" y="110" width="8" height="14" rx="3" fill="#FFF9C4" opacity="0.9" />
          <rect x="276" y="110" width="8" height="14" rx="3" fill="none" stroke="#C89B3C" strokeWidth="1" />

        </g>
      </svg>
    </div>
  );
}
