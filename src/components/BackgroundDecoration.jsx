export default function BackgroundDecoration() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Soft color blob top-left */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[80px]" />
      
      {/* Soft color blob bottom-right */}
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[100px]" />

      {/* Floating Leaf Motif Top-Right */}
      <div className="absolute top-[12%] right-[5%] w-36 h-36 opacity-[0.08] text-primary animate-float">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 90 C 30 70, 70 70, 90 10" />
          <path d="M90 10 C 60 40, 40 50, 10 90" />
          <path d="M90 10 C 70 30, 60 50, 10 90" />
          <path d="M50 42 C 40 40, 35 30, 30 28" />
          <path d="M65 30 C 58 26, 55 18, 52 14" />
          <path d="M35 58 C 25 60, 20 58, 15 62" />
        </svg>
      </div>

      {/* Floating Leaf Motif Left Middle */}
      <div className="absolute top-[48%] left-[3%] w-28 h-28 opacity-[0.06] text-primary animate-float-delayed">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M90 90 C 70 70, 30 70, 10 10" />
          <path d="M10 10 C 40 40, 60 50, 90 90" />
          <path d="M10 10 C 30 30, 40 50, 90 90" />
          <path d="M50 42 C 60 40, 65 30, 70 28" />
          <path d="M35 30 C 42 26, 45 18, 48 14" />
          <path d="M65 58 C 75 60, 80 58, 85 62" />
        </svg>
      </div>

      {/* Floating Small Leaf Bottom-Left */}
      <div className="absolute bottom-[10%] left-[8%] w-24 h-24 opacity-[0.07] text-accent animate-float">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 80 C 40 50, 70 50, 80 20 C 60 35, 30 50, 20 80" />
          <path d="M20 80 L 80 20" />
          <path d="M45 55 C 38 45, 30 42, 28 35" />
          <path d="M55 45 C 50 35, 45 28, 48 20" />
        </svg>
      </div>
      
      {/* Floating Small Leaf Bottom-Right */}
      <div className="absolute bottom-[20%] right-[10%] w-20 h-20 opacity-[0.05] text-accent animate-float-delayed">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 80 C 40 50, 70 50, 80 20 C 60 35, 30 50, 20 80" />
          <path d="M20 80 L 80 20" />
        </svg>
      </div>
    </div>
  );
}
