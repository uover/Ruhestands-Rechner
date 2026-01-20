import { useEffect, useState } from "react";
import { intervalToDuration, formatDuration, differenceInSeconds } from "date-fns";
import { de } from "date-fns/locale";
import { motion } from "framer-motion";

interface CountdownProps {
  targetDate: Date;
}

export function Countdown({ targetDate }: CountdownProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const totalSeconds = differenceInSeconds(targetDate, now);
  const isPast = totalSeconds <= 0;

  if (isPast) {
    return (
      <div className="text-center p-8 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/20 shadow-2xl animate-in fade-in zoom-in duration-500">
        <h2 className="text-3xl font-bold text-primary mb-2">Herzlichen Glückwunsch!</h2>
        <p className="text-muted-foreground">Sie haben das Rentenalter erreicht.</p>
      </div>
    );
  }

  const duration = intervalToDuration({
    start: now,
    end: targetDate,
  });

  // Pad numbers with leading zeros
  const pad = (n: number = 0) => n.toString().padStart(2, "0");

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-12 w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full text-center">
        
        <TimeUnit value={duration.days || 0} label="Tage" />
        <TimeUnit value={pad(duration.hours)} label="Stunden" />
        <TimeUnit value={pad(duration.minutes)} label="Minuten" />
        <TimeUnit value={pad(duration.seconds)} label="Sekunden" />

      </div>
    </div>
  );
}

function TimeUnit({ value, label }: { value: string | number, label: string }) {
  return (
    <div className="flex flex-col items-center bg-card/40 backdrop-blur-md border border-white/10 p-4 rounded-lg shadow-lg">
      <div className="relative overflow-hidden">
        <motion.span 
          key={String(value)}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-mono font-bold tracking-tighter text-foreground tabular-nums"
        >
          {value}
        </motion.span>
      </div>
      <span className="text-xs md:text-sm uppercase tracking-widest text-muted-foreground mt-2 font-medium">
        {label}
      </span>
    </div>
  );
}
