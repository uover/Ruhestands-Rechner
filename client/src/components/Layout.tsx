import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useRetirement } from "@/lib/retirementContext";
import { ThemeSelector } from "@/components/ThemeSelector";
import { TrayNotification } from "@/components/TrayNotification";
import { StartupDialog } from "@/components/StartupDialog";
import { MilestoneToastProvider } from "@/components/MilestoneToastProvider";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RotateCcw, Home, Calculator, TrendingDown, CheckSquare } from "lucide-react";
import generatedImage from "@assets/generated_images/abstract_dark_glassmorphism_background_with_subtle_time_elements.png";

const navItems = [
  { path: "/", label: "Dashboard", icon: Home },
  { path: "/rechner", label: "Rentenrechner", icon: Calculator },
  { path: "/vorruhestand", label: "Vorruhestand", icon: TrendingDown },
  { path: "/checkliste", label: "Checkliste", icon: CheckSquare },
];

export function Layout({ children }: { children: ReactNode }) {
  const { retirementInfo, name, showStartupDialog, handleStartupConfirm, handleReset } =
    useRetirement();
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden font-sans selection:bg-primary/30">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] z-10" />
        <img
          src={generatedImage}
          alt=""
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50 z-10" />
      </div>

      <main className="relative z-20 flex-1 flex flex-col items-center p-4 md:p-8">
        {/* Header */}
        <header className="w-full max-w-4xl mx-auto flex justify-between items-center mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-xl font-bold text-primary">R</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Renten-Countdown</h1>
              {name ? (
                <p className="text-xs text-primary/80 tracking-wide">Hallo, {name}!</p>
              ) : (
                <p className="text-xs text-muted-foreground uppercase tracking-widest">
                  Deutsche Regelaltersrente
                </p>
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

        {/* Tab Navigation */}
        {retirementInfo && (
          <nav className="w-full max-w-4xl mx-auto mb-6 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex gap-1 p-1 bg-white/[0.04] border border-white/5 rounded-xl">
              {navItems.map(({ path, label, icon: Icon }) => {
                const isActive = location === path;
                return (
                  <Link key={path} href={path}>
                    <button
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-primary/20 text-primary border border-primary/30"
                          : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

        {/* Page Content */}
        <div className="w-full max-w-4xl mx-auto animate-in fade-in zoom-in duration-500 delay-100">
          {children}
        </div>
      </main>

      <footer className="relative z-20 w-full p-6 text-center text-xs text-muted-foreground/60">
        <p>
          Daten werden nur lokal gespeichert. Berechnung gemäß § 235 &amp; § 99 SGB VI. Alle
          Angaben ohne Gewähr.
        </p>
      </footer>

      <TrayNotification />
      {retirementInfo && (
        <MilestoneToastProvider targetDate={retirementInfo.pensionStartDate} />
      )}
      <StartupDialog open={showStartupDialog} onConfirm={handleStartupConfirm} />
    </div>
  );
}
