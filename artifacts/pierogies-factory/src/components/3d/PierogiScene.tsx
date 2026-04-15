import logoSrc from "@assets/Pierogies_Logo_1776229852425.avif";

export function PierogiScene({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex flex-col items-center justify-center`}>
      <style>{`
        @keyframes pgCoinSpin {
          from { transform: rotateY(0deg); }
          to   { transform: rotateY(-360deg); }
        }
        @keyframes pgCoinFloat {
          0%, 100% { transform: translateY(0px); }
          50%      { transform: translateY(-12px); }
        }
        @keyframes pgCoinShadow {
          0%, 50%, 100% { transform: scaleX(1);    opacity: 0.28; }
          25%, 75%      { transform: scaleX(0.12); opacity: 0.07; }
        }
      `}</style>

      <div style={{ perspective: "600px", animation: "pgCoinFloat 3s ease-in-out infinite" }}>
        <div style={{
          width: 170,
          height: 170,
          position: "relative",
          transformStyle: "preserve-3d",
          animation: "pgCoinSpin 3.5s linear infinite",
          borderRadius: "50%",
          border: "6px solid #C89B3C",
          boxShadow: "0 6px 28px rgba(0,0,0,0.38), 0 0 0 2px rgba(200,155,60,0.28)",
        }}>

          {/* Front face */}
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            overflow: "hidden",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "#F7F1E8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <img src={logoSrc} alt="" style={{ width: "92%", height: "92%", objectFit: "contain" }} />
          </div>

          {/* Back face — logo mirrored horizontally */}
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            overflow: "hidden",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "#F7F1E8",
            transform: "rotateY(180deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <img
              src={logoSrc}
              alt=""
              style={{ width: "92%", height: "92%", objectFit: "contain", transform: "scaleX(-1)" }}
            />
          </div>
        </div>
      </div>

      <div style={{
        width: 116,
        height: 12,
        marginTop: 10,
        background: "radial-gradient(ellipse, rgba(0,0,0,0.24) 0%, transparent 70%)",
        animation: "pgCoinShadow 3.5s linear infinite",
      }} />
    </div>
  );
}
