import { Scale, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function TrayNotification() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
        className="fixed bottom-4 right-4 z-50 max-w-sm w-full md:w-auto"
      >
        <div className="bg-popover text-popover-foreground border border-border p-4 rounded-lg shadow-2xl flex items-start gap-3 relative overflow-hidden ring-1 ring-white/5">
          <div className="bg-primary/10 p-2 rounded-full shrink-0">
            <Scale className="w-5 h-5 text-primary" />
          </div>
          <div className="pr-6">
            <h4 className="font-semibold text-sm mb-1">Rechtlicher Hinweis</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Alle Angaben ohne Gewähr. Das tatsächliche Renteneintrittsalter
              und der genaue Rentenbeginn sind stets dem offiziellen
              Rentenbescheid der Deutschen Rentenversicherung zu entnehmen.
            </p>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground transition-colors rounded-sm hover:bg-white/5"
            aria-label="Schließen"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary/20" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
