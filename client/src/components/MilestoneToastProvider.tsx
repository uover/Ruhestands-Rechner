import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { X, PartyPopper } from "lucide-react";
import { checkMilestones, markMilestoneShown, type Milestone } from "@/lib/milestoneUtils";

interface MilestoneToastProviderProps {
  targetDate: Date;
}

// Confetti configurations per intensity
function fireConfetti(intensity: Milestone["confettiIntensity"]) {
  const colors = ["#a855f7", "#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

  if (intensity === "light") {
    confetti({
      particleCount: 60,
      spread: 55,
      origin: { y: 0.75, x: 0.5 },
      colors,
      scalar: 0.9,
    });
    return;
  }

  if (intensity === "medium") {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.7, x: 0.3 }, colors });
    setTimeout(() => confetti({ particleCount: 80, spread: 70, origin: { y: 0.7, x: 0.7 }, colors }), 150);
    return;
  }

  // heavy — multiple bursts
  const burst = (x: number, delay: number) =>
    setTimeout(() =>
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.65, x },
        colors,
        startVelocity: 45,
      }), delay);

  burst(0.3, 0);
  burst(0.7, 100);
  burst(0.5, 250);

  // Star burst in the center for heavy
  setTimeout(() =>
    confetti({
      particleCount: 30,
      spread: 360,
      origin: { y: 0.5, x: 0.5 },
      colors,
      scalar: 1.4,
      shapes: ["star"],
      gravity: 0.6,
    }), 400);
}

export function MilestoneToastProvider({ targetDate }: MilestoneToastProviderProps) {
  const [activeMilestone, setActiveMilestone] = useState<Milestone | null>(null);
  const [queue, setQueue] = useState<Milestone[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check for milestones every 60 seconds (and immediately on mount)
  useEffect(() => {
    const check = () => {
      const milestone = checkMilestones(targetDate);
      if (milestone) {
        setQueue((q) => {
          // Avoid duplicates in queue
          if (q.some((m) => m.key === milestone.key)) return q;
          return [...q, milestone];
        });
        markMilestoneShown(milestone.key);
      }
    };

    check();
    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // Dequeue: show next toast when queue has items and none is active
  useEffect(() => {
    if (activeMilestone || queue.length === 0) return;

    const [next, ...rest] = queue;
    setActiveMilestone(next);
    setQueue(rest);

    // Fire confetti after the toast entrance animation
    setTimeout(() => fireConfetti(next.confettiIntensity), 400);

    // Auto-dismiss after 9 seconds
    timerRef.current = setTimeout(() => setActiveMilestone(null), 9_000);
  }, [activeMilestone, queue]);

  const dismiss = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setActiveMilestone(null);
  };

  const intensityGradient: Record<Milestone["confettiIntensity"], string> = {
    light:  "from-primary/20 to-primary/5",
    medium: "from-violet-500/30 to-primary/10",
    heavy:  "from-yellow-400/30 via-pink-500/20 to-primary/10",
  };

  const intensityBorder: Record<Milestone["confettiIntensity"], string> = {
    light:  "border-primary/30",
    medium: "border-violet-400/40",
    heavy:  "border-yellow-400/50",
  };

  return (
    <AnimatePresence>
      {activeMilestone && (
        <motion.div
          key={activeMilestone.key}
          initial={{ opacity: 0, y: 80, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.92, transition: { duration: 0.3, ease: "easeIn" } }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4"
        >
          <div
            className={`
              relative overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl
              bg-gradient-to-br ${intensityGradient[activeMilestone.confettiIntensity]}
              ${intensityBorder[activeMilestone.confettiIntensity]}
              bg-background/80
            `}
          >
            {/* Shimmer bar at top */}
            <motion.div
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{
                background: activeMilestone.confettiIntensity === "heavy"
                  ? "linear-gradient(90deg, #f59e0b, #ec4899, #6366f1, #10b981)"
                  : "linear-gradient(90deg, var(--primary), var(--primary)/50, var(--primary))",
              }}
              initial={{ scaleX: 0, transformOrigin: "left" }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            />

            <div className="p-5 pr-10">
              <div className="flex items-start gap-4">
                {/* Emoji / Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 400, damping: 20 }}
                  className="text-4xl leading-none select-none flex-shrink-0 mt-0.5"
                >
                  {activeMilestone.emoji}
                </motion.div>

                <div className="flex-1 min-w-0">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center gap-1.5 mb-1"
                  >
                    <PartyPopper className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                      Meilenstein erreicht
                    </span>
                  </motion.div>

                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 }}
                    className="text-lg font-bold leading-tight text-foreground"
                  >
                    {activeMilestone.title}
                  </motion.h3>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 }}
                    className="text-sm text-muted-foreground mt-1 leading-relaxed"
                  >
                    {activeMilestone.message}
                  </motion.p>
                </div>
              </div>

              {/* Progress bar — drains over 9 seconds */}
              <motion.div
                className="mt-4 h-0.5 rounded-full bg-primary/20 overflow-hidden"
              >
                <motion.div
                  className="h-full bg-primary/60 rounded-full"
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 9, ease: "linear" }}
                />
              </motion.div>
            </div>

            {/* Dismiss button */}
            <button
              onClick={dismiss}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
              aria-label="Schließen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
