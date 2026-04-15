import logoSrc from "@assets/Pierogies_Logo_1776229852425.avif";

export function PierogiScene({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex flex-col items-center justify-center`}>
      <style>{`
        @keyframes pgCoinSpin {
          from { transform: rotateY(0deg); }
          to   { transform: rotateY(-360deg); }
        }
      `}</style>

      <img
        src={logoSrc}
        alt=""
        style={{
          width: 170,
          height: 170,
          objectFit: "contain",
          animation: "pgCoinSpin 3.5s linear infinite",
        }}
      />
    </div>
  );
}
