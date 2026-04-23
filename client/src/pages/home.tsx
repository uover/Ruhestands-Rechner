import { useState, useEffect } from "react";
import { Countdown } from "@/components/Countdown";
import { SettingsForm } from "@/components/SettingsForm";
import { TrayNotification } from "@/components/TrayNotification";
import { WorkdayStats } from "@/components/WorkdayStats";
import { StartupDialog } from "@/components/StartupDialog";
import { ThemeSelector } from "@/components/ThemeSelector";
import { calculateRetirement, type RetirementInfo } from "@/lib/pensionLogic";
import type { Bundesland } from "@/lib/workdayUtils";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Info, RotateCcw, CalendarCheck, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import generatedImage from '@assets/generated_images/abstract_dark_glassmorphism_background_with_subtle_time_elements.webp';

export default function Home() {
  const [retirementInfo, setRetirementInfo] = useState<RetirementInfo | null>(null);
  const [netDays, setNetDays] = useState(0);
  const [name, setName] = useState(() => localStorage.getItem("pension_name") || "");

  // Startup dialog is only shown during initial onboarding or if the profile
  // has not yet been confirmed. It should not interrupt every app launch,
  // especially on Android.
  const [showStartupDialog, setShowStartupDialog] = useState(false);
  // Key bump forces WorkdayStats to re-mount and re-read localStorage after dialog confirm
  const [statsKey, setStatsKey] = useState(0);

  useEffect(() => {
    const savedDate = localStorage.getItem("pension_birthdate");
    if (savedDate) {
      const birthDate = new Date(savedDate);
      if (!isNaN(birthDate.getTime())) {
        setRetirementInfo(calculateRetirement(birthDate));

        const onboardingConfirmed = localStorage.getItem("pension_profile_confirmed") === "true";
        if (!onboardingConfirmed) {
          setShowStartupDialog(true);
        }
      }
    }
  }, []);

  const handleSaveDate = (birthDate: Date) => {
    localStorage.setItem("pension_birthdate", birthDate.toISOString());
    // A newly entered birth date starts or resets onboarding so the user can
    // confirm the profile once with the matching workday settings.
    localStorage.removeItem("pension_profile_confirmed");
    setRetirementInfo(calculateRetirement(birthDate));
    setShowStartupDialog(true);
  };

  const handleStartupConfirm = (
    _bundesland: Bundesland,
    _resturlaub: number,
    confirmedName: string,
  ) => {
    setName(confirmedName);
    setShowStartupDialog(false);
    // Remount WorkdayStats so it picks up the freshly saved localStorage values
    setStatsKey((k) => k + 1);
  };

  const handleReset = () => {
    localStorage.removeItem("pension_birthdate");
    localStorage.removeItem("pension_name");
    localStorage.removeItem("pension_state");
    localStorage.removeItem("pension_vacation_current");
    localStorage.removeItem("pension_vacation_yearly");
    localStorage.removeItem("pension_profile_confirmed");
    setRetirementInfo(null);
    setName("");
    setNetDays(0);
    setShowStartupDialog(false);
    setStatsKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden font-sans selection:bg-primary/30">

      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] z-10" />
        <img src={generatedImage} alt="Background" className="w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50 z-10" />
      </div>

      <main className="relative z-20 flex-1 flex flex-col items-center justify-center p-4 md:p-8">

        <header className="w-full max-w-4xl mx-auto flex justify-between items-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-xl font-bold text-primary">R</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Renten-Countdown</h1>
              {name ? (
                <p className="text-xs text-primary/80 tracking-wide">Hallo, {name}!</p>
              ) : (
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Deutsche Regelaltersrente</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <ThemeSelector />
            {retirementInfo && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleReset}
                      className="hover:bg-destructive/10 hover:text-destructive"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Zurücksetzen</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </header>

        <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 delay-100">

          {!retirementInfo ? (
            <div className="max-w-md mx-auto">
              <SettingsForm onSave={handleSaveDate} />
            </div>
          ) : (
            <div className="space-y-8">

              <div className="text-center space-y-4">
                <div>
                  <span className="inline-block py-1 px-3 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-medium tracking-wider uppercase mb-2">
                    Offizieller Rentenbeginn
                  </span>
                  <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
                    {format(retirementInfo.pensionStartDate, "dd. MMMM yyyy", { locale: de })}
                  </h2>
                </div>

                <div className="flex flex-wrap justify-center gap-4 text-xs">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 border border-white/10">
                    <CalendarCheck className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Vollendung:</span>
                    <span className="font-mono">{format(retirementInfo.completionDate, "dd.MM.yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 border border-white/10">
                    <Info className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Regelaltersgrenze:</span>
                    <span className="font-mono">
                      {retirementInfo.retirementAgeYears}J{" "}
                      {retirementInfo.retirementAgeMonths > 0 && `+${retirementInfo.retirementAgeMonths}M`}
                    </span>
                  </div>
                </div>
              </div>

              <Countdown targetDate={retirementInfo.pensionStartDate} />

              <Card className="bg-primary/10 border-primary/20 overflow-hidden group">
                <CardContent className="p-6 pl-8 flex items-center justify-between gap-6">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium uppercase tracking-widest text-primary/80 mb-2">
                      Netto-Arbeitstage
                    </span>
                    <span className="text-6xl font-bold font-mono tracking-tighter text-primary">{netDays}</span>
                    <span className="text-xs text-primary/60 mt-1 uppercase">bis zum letzten Arbeitstag</span>
                  </div>
                  <Briefcase className="w-16 h-16 text-primary/20 flex-shrink-0 group-hover:scale-110 transition-transform" />
                </CardContent>
              </Card>

              <WorkdayStats
                key={statsKey}
                startDate={new Date()}
                endDate={retirementInfo.pensionStartDate}
                onStatsChange={setNetDays}
              />

              <div className="p-4 rounded-xl border border-white/5 bg-white/5 text-[11px] text-muted-foreground space-y-2">
                <h4 className="font-bold text-foreground uppercase tracking-wider flex items-center gap-1">
                  <Info className="w-3 h-3" /> Info
                </h4>
                <p>
                  Die Nettotage berechnen sich aus allen Arbeitstagen (Mo–Fr) ab heute bis zum
                  Rentenbeginn, abzüglich gesetzlicher Feiertage im gewählten Bundesland und
                  des eingegebenen Resturlaubs.
                </p>
              </div>

            </div>
          )}

        </div>
      </main>

      <footer className="relative z-20 w-full p-6 text-center text-xs text-muted-foreground/60">
        <p>Daten werden nur lokal gespeichert. Berechnung gemäß § 235 &amp; § 99 SGB VI. Alle Angaben ohne Gewähr.</p>
      </footer>

      {/* Legal notice toast (bottom-right) */}
      <TrayNotification />

      {/* Startup dialog: appears on every launch to confirm Bundesland, Resturlaub & Name */}
      <StartupDialog open={showStartupDialog} onConfirm={handleStartupConfirm} />
    </div>
  );
}
