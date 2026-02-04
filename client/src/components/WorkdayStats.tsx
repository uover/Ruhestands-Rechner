import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUNDESLAENDER, type Bundesland, calculateNetWorkingDays } from "@/lib/workdayUtils";
import { Briefcase, Info } from "lucide-react";

interface WorkdayStatsProps {
  startDate: Date;
  endDate: Date;
  onStatsChange: (netDays: number) => void;
}

export function WorkdayStats({ startDate, endDate, onStatsChange }: WorkdayStatsProps) {
  const [state, setState] = useState<Bundesland>(() => (localStorage.getItem("pension_state") as Bundesland) || "NW");
  const [vacationCurrent, setVacationCurrent] = useState(() => Number(localStorage.getItem("pension_vacation_current")) || 0);
  const [vacationYearly, setVacationYearly] = useState(() => Number(localStorage.getItem("pension_vacation_yearly")) || 30);

  useEffect(() => {
    localStorage.setItem("pension_state", state);
    localStorage.setItem("pension_vacation_current", vacationCurrent.toString());
    localStorage.setItem("pension_vacation_yearly", vacationYearly.toString());
  }, [state, vacationCurrent, vacationYearly]);

  // Calculate future vacation based on years
  const calculateTotalVacation = () => {
    const currentYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    
    // 1. Full years between current year and end year
    // If retirement is in 2028 and now is 2026, full years are 2027
    const fullYears = Math.max(0, endYear - currentYear - 1);
    const fullYearsVacation = fullYears * vacationYearly;
    
    // 2. Pro-rata vacation for the retirement year
    // Formula: Yearly entitlement / 12 * months until retirement in that year
    const retirementMonths = endDate.getMonth(); // 0-indexed, so Jan = 0 months finished, but we want months until start
    // If retirement is 01.05., user gets 4/12 of the vacation
    const proRataVacation = Math.floor((vacationYearly / 12) * retirementMonths);
    
    return vacationCurrent + fullYearsVacation + proRataVacation;
  };

  const totalVacation = calculateTotalVacation();
  const stats = calculateNetWorkingDays(startDate, endDate, state, totalVacation);

  useEffect(() => {
    onStatsChange(stats.netDays);
  }, [stats.netDays, onStatsChange]);

  const currentYear = startDate.getFullYear();
  const endYear = endDate.getFullYear();
  const fullYears = Math.max(0, endYear - currentYear - 1);
  const retirementMonths = endDate.getMonth();

  return (
    <Card className="bg-card/40 backdrop-blur-md border-white/5 shadow-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-primary" />
          Arbeits- & Urlaubskalkulation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Bundesland</Label>
            <Select value={state} onValueChange={(v) => setState(v as Bundesland)}>
              <SelectTrigger className="h-8 text-xs bg-background/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(BUNDESLAENDER).map(([code, name]) => (
                  <SelectItem key={code} value={code}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Resturlaub {currentYear}</Label>
            <Input 
              type="number" 
              value={vacationCurrent} 
              onChange={(e) => setVacationCurrent(Number(e.target.value))}
              className="h-8 text-xs bg-background/50"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Urlaubstage pro Jahr</Label>
            <Input 
              type="number" 
              value={vacationYearly} 
              onChange={(e) => setVacationYearly(Number(e.target.value))}
              className="h-8 text-xs bg-background/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-2 border-t border-white/5">
          <StatBox label="Kalendertage" value={stats.totalDays} />
          <StatBox label="Wochenende" value={stats.weekendDays} />
          <StatBox label="Feiertage" value={stats.holidayDays} />
          <StatBox label="Arbeitstage" value={stats.workingDays} />
          <StatBox label="Urlaub (Berechnet)" value={totalVacation} highlight />
        </div>
        
        <div className="flex flex-col gap-1 text-[10px] text-muted-foreground bg-white/5 p-2 rounded">
          <div className="flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span className="font-medium">Berechnung des Gesamturlaubs:</span>
          </div>
          <ul className="list-disc list-inside ml-5 space-y-0.5">
            <li>Resturlaub {currentYear}: {vacationCurrent} Tage</li>
            {fullYears > 0 && <li>{fullYears} volle Folgejahre: {fullYears * vacationYearly} Tage</li>}
            <li>Anteilig im Rentenjahr ({retirementMonths}/12): {Math.floor((vacationYearly / 12) * retirementMonths)} Tage</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

function StatBox({ label, value, highlight }: { label: string, value: number, highlight?: boolean }) {
  return (
    <div className={`p-2 rounded bg-white/5 flex flex-col items-center justify-center ${highlight ? 'ring-1 ring-primary/30' : ''}`}>
      <span className="text-[10px] text-muted-foreground uppercase">{label}</span>
      <span className={`text-lg font-bold font-mono ${highlight ? 'text-primary' : ''}`}>{value}</span>
    </div>
  );
}
