import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { calculateTimeLeft } from "@/lib/timeUtils";

interface CountdownProps {
  targetDate: Date;
}

export function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    // Update immediately
    setTimeLeft(calculateTimeLeft(targetDate));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const isPast = 
    timeLeft.days === 0 && 
    timeLeft.hours === 0 && 
    timeLeft.minutes === 0 && 
    timeLeft.seconds === 0;

  if (isPast) {
    return (
      <div className="text-center p-8 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/20 shadow-2xl animate-in fade-in zoom-in duration-500">
        <h2 className="text-3xl font-bold text-primary mb-2">Herzlichen Glückwunsch!</h2>
        <p className="text-muted-foreground">Sie haben das Rentenalter erreicht.</p>
      </div>
    );
  }

  // Pad numbers with leading zeros
  const pad = (n: number = 0) => n.toString().padStart(2, "0");

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-12 w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full text-center">
        
        <TimeUnit value={timeLeft.days} label="Tage" />
        <TimeUnit value={pad(timeLeft.hours)} label="Stunden" />
        <TimeUnit value={pad(timeLeft.minutes)} label="Minuten" />
        <TimeUnit value={pad(timeLeft.seconds)} label="Sekunden" />

      </div>
    </div>
  );
}

/** Scale font size based on how many characters the value has. */
function valueFontClass(value: string | number): string {
  const len = String(value).length;
  if (len >= 4) return "text-2xl md:text-3xl lg:text-4xl";
  if (len === 3) return "text-3xl md:text-4xl lg:text-5xl";
  return "text-4xl md:text-5xl lg:text-6xl";
}

function TimeUnit({ value, label }: { value: string | number, label: string }) {
  return (
    <div className="flex flex-col items-center bg-card/40 backdrop-blur-md border border-white/10 p-4 rounded-lg shadow-lg min-w-0 w-full">
      <div className="relative w-full flex justify-center">
        <motion.span
          key={String(value)}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={`${valueFontClass(value)} font-mono font-bold tracking-tighter text-foreground tabular-nums block`}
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
