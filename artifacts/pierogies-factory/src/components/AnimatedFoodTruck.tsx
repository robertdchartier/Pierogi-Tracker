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
        .truck-group {
          animation: truckBob 2.8s ease-in-out infinite;
        }
        .wheel-front {
          animation: wheelSpin 3s linear infinite;
        }
        .wheel-back {
          animation: wheelSpin 3s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .truck-group { animation: none; }
          .wheel-front { animation: none; }
          .wheel-back { animation: none; }
        }
      `}</style>

      <svg
        viewBox="0 0 300 175"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "100%", height: "auto", overflow: "visible", pointerEvents: "none" }}
        aria-label="Animated Pierogies Factory food truck"
      >
        <defs>
          <filter id="truckShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="rgba(0,0,0,0.35)" />
          </filter>
          <radialGradient id="wheelGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#555" />
            <stop offset="100%" stopColor="#222" />
          </radialGradient>
          <clipPath id="bodyClipRed">
            <rect x="18" y="52" width="212" height="98" rx="8" />
          </clipPath>
          <clipPath id="cabClip">
            <rect x="220" y="57" width="63" height="93" rx="6" />
          </clipPath>
          <clipPath id="logoClip">
            <rect x="143" y="53" width="84" height="95" rx="4" />
          </clipPath>
        </defs>

        {/* Entire truck group bobs up and down */}
        <g className="truck-group" filter="url(#truckShadow)">

          {/* === TRUCK BODY (kitchen section) === */}

          {/* White upper body */}
          <rect x="18" y="52" width="212" height="98" rx="8" fill="#EFEFEF" />

          {/* Red lower band with jagged lightning bolt divider */}
          <path
            d="M 18,102
               L 40,102 L 49,116 L 58,102
               L 82,102 L 91,116 L 100,102
               L 124,102 L 133,116 L 142,102
               L 166,102 L 175,116 L 184,102
               L 230,102
               L 230,155 L 18,155 Z"
            fill="#CC2222"
            clipPath="url(#bodyClipRed)"
          />

          {/* Silver trim along top of body */}
          <rect x="18" y="52" width="212" height="5" rx="2" fill="#C8C8C8" />

          {/* Silver trim along bottom of body */}
          <rect x="18" y="143" width="212" height="7" rx="2" fill="#BBBBBB" />

          {/* === SERVING HATCH (center-upper area) === */}
          <rect x="68" y="56" width="60" height="44" rx="3" fill="#CCCCCC" />
          <rect x="71" y="59" width="54" height="38" rx="2" fill="#A8D8F0" opacity="0.7" />
          {/* Hatch sill */}
          <rect x="64" y="98" width="68" height="6" rx="2" fill="#BBBBBB" />

          {/* === "Homemade Polish Dumplings" text — left side of body === */}
          {/* Dark outline behind text for legibility */}
          <text
            x="21"
            y="119"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="#880000"
            stroke="#880000"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            Homemade
          </text>
          <text
            x="21"
            y="132"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="#880000"
            stroke="#880000"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            Polish
          </text>
          <text
            x="21"
            y="145"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="#880000"
            stroke="#880000"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            Dumplings
          </text>
          {/* White text on top */}
          <text
            x="21"
            y="119"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="white"
          >
            Homemade
          </text>
          <text
            x="21"
            y="132"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="white"
          >
            Polish
          </text>
          <text
            x="21"
            y="145"
            fontSize="11"
            fontWeight="bold"
            fontStyle="italic"
            fontFamily="'Segoe Script', 'Brush Script MT', 'Comic Sans MS', cursive"
            fill="white"
          >
            Dumplings
          </text>

          {/* === LOGO — right side of body, near the cab (spans white/red boundary) === */}
          <image
            href={logoSrc}
            x="143"
            y="53"
            width="84"
            height="95"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#logoClip)"
          />

          {/* === CAB SECTION (right side) === */}
          <rect x="225" y="68" width="58" height="82" rx="6" fill="#EFEFEF" />

          {/* Red lower cab section */}
          <path
            d="M 225,102 L 283,102 L 283,152 L 225,152 Z"
            fill="#CC2222"
            clipPath="url(#cabClip)"
          />

          {/* Cab roof */}
          <rect x="220" y="57" width="50" height="20" rx="6" fill="#DDDDDD" />
          <rect x="230" y="65" width="40" height="10" fill="#EFEFEF" />

          {/* Windshield */}
          <rect x="232" y="71" width="44" height="44" rx="4" fill="#A8D8F0" opacity="0.85" />
          <line x1="237" y1="75" x2="250" y2="100" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.4" />

          {/* Cab door handle */}
          <rect x="272" y="105" width="8" height="3" rx="1.5" fill="#BBBBBB" />

          {/* Cab door line */}
          <line x1="230" y1="80" x2="230" y2="148" stroke="#CCCCCC" strokeWidth="1.5" />

          {/* Exhaust chimney */}
          <rect x="248" y="44" width="9" height="20" rx="3" fill="#888" />
          <ellipse cx="252" cy="44" rx="6" ry="3.5" fill="#666" />

          {/* === UNDERCARRIAGE === */}
          <rect x="22" y="144" width="208" height="8" rx="3" fill="#999" />

          {/* Axles */}
          <rect x="60" y="148" width="4" height="12" rx="2" fill="#444" />
          <rect x="206" y="148" width="4" height="12" rx="2" fill="#444" />

          {/* === WHEELS === */}
          {/* Back wheel */}
          <g className="wheel-back" style={{ transformOrigin: "64px 162px" }}>
            <circle cx="64" cy="162" r="22" fill="url(#wheelGrad)" />
            <circle cx="64" cy="162" r="15" fill="#333" />
            <circle cx="64" cy="162" r="6" fill="#888" />
            <line x1="64" y1="147" x2="64" y2="177" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="49" y1="162" x2="79" y2="162" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="53.4" y1="151.4" x2="74.6" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="74.6" y1="151.4" x2="53.4" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="64" cy="162" r="5" fill="#CCCCCC" />
          </g>

          {/* Front wheel (cab side) */}
          <g className="wheel-front" style={{ transformOrigin: "210px 162px" }}>
            <circle cx="210" cy="162" r="22" fill="url(#wheelGrad)" />
            <circle cx="210" cy="162" r="15" fill="#333" />
            <circle cx="210" cy="162" r="6" fill="#888" />
            <line x1="210" y1="147" x2="210" y2="177" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="195" y1="162" x2="225" y2="162" stroke="#666" strokeWidth="3" strokeLinecap="round" />
            <line x1="199.4" y1="151.4" x2="220.6" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="220.6" y1="151.4" x2="199.4" y2="172.6" stroke="#666" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="210" cy="162" r="5" fill="#CCCCCC" />
          </g>

          {/* Headlight */}
          <rect x="276" y="110" width="8" height="14" rx="3" fill="#FFF9C4" opacity="0.9" />
          <rect x="276" y="110" width="8" height="14" rx="3" fill="none" stroke="#BBBBBB" strokeWidth="1" />

        </g>
      </svg>
    </div>
  );
}
