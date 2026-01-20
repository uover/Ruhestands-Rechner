import { useState, useEffect } from "react";
import { Countdown } from "@/components/Countdown";
import { SettingsForm } from "@/components/SettingsForm";
import { TrayNotification } from "@/components/TrayNotification";
import { calculateRetirement, type RetirementInfo } from "@/lib/pensionLogic";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Info, RotateCcw, CalendarCheck, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import generatedImage from '@assets/generated_images/abstract_dark_glassmorphism_background_with_subtle_time_elements.png';

// Import tests to make them available in console
import "@/lib/tests";


export default function Home() {
  const [retirementInfo, setRetirementInfo] = useState<RetirementInfo | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const savedDate = localStorage.getItem("pension_birthdate");
    if (savedDate) {
      const birthDate = new Date(savedDate);
      if (!isNaN(birthDate.getTime())) {
        setRetirementInfo(calculateRetirement(birthDate));
      }
    }
  }, []);

  const handleSaveDate = (birthDate: Date) => {
    localStorage.setItem("pension_birthdate", birthDate.toISOString());
    setRetirementInfo(calculateRetirement(birthDate));
  };

  const handleReset = () => {
    localStorage.removeItem("pension_birthdate");
    setRetirementInfo(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden font-sans selection:bg-primary/30">
      
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] z-10" />
        <img 
          src={generatedImage} 
          alt="Background" 
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50 z-10" />
      </div>

      <main className="relative z-20 flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        
        <header className="w-full max-w-4xl mx-auto flex justify-between items-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-xl font-bold text-primary">R</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Renten-Countdown</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest">Deutsche Regelaltersrente</p>
            </div>
          </div>
          
          {retirementInfo && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={handleReset} className="hover:bg-destructive/10 hover:text-destructive transition-colors">
                    <RotateCcw className="w-5 h-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Zurücksetzen</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </header>

        <div className="w-full max-w-2xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 delay-100">
          
          {!retirementInfo ? (
            <div className="max-w-md mx-auto">
              <SettingsForm onSave={handleSaveDate} />
            </div>
          ) : (
            <div className="space-y-12">
              <div className="text-center space-y-6">
                
                {/* Main Target Date: Rentenbeginn */}
                <div>
                  <span className="inline-block py-1 px-3 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium tracking-wider uppercase mb-2">
                    Offizieller Rentenbeginn
                  </span>
                  <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
                    {format(retirementInfo.pensionStartDate, "dd. MMMM yyyy", { locale: de })}
                  </h2>
                </div>

                {/* Sub-info: Completion Date & Age Rule */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm max-w-lg mx-auto bg-card/30 backdrop-blur-md rounded-lg p-4 border border-white/5">
                  <div className="flex flex-col items-center justify-center gap-1">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CalendarCheck className="w-4 h-4" />
                      <span>Vollendung Altersgrenze</span>
                    </div>
                    <span className="font-medium text-foreground">
                      {format(retirementInfo.completionDate, "dd.MM.yyyy", { locale: de })}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-1 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-3">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Info className="w-4 h-4" />
                      <span>Regelaltersgrenze</span>
                    </div>
                    <span className="font-medium text-foreground">
                       {retirementInfo.retirementAgeYears} Jahre 
                       {retirementInfo.retirementAgeMonths > 0 && ` + ${retirementInfo.retirementAgeMonths} Monate`}
                    </span>
                  </div>
                </div>

              </div>

              {/* Countdown to Rentenbeginn */}
              <Countdown targetDate={retirementInfo.pensionStartDate} />
              
              <div className="text-center">
                <Button variant="outline" onClick={handleReset} className="text-muted-foreground hover:text-foreground bg-black/20 border-white/5 hover:bg-white/5 backdrop-blur-sm">
                  Neues Datum berechnen
                </Button>
              </div>
            </div>
          )}

        </div>
      </main>

      <footer className="relative z-20 w-full p-6 text-center text-xs text-muted-foreground/60">
        <p>Ihre Daten werden nur lokal in diesem Browser gespeichert.</p>
        <p className="mt-1">
          Berechnung gemäß § 235 SGB VI (Altersgrenze) & § 99 SGB VI (Rentenbeginn am Monatsersten nach Vollendung).
        </p>
      </footer>

      <TrayNotification />
    </div>
  );
}
