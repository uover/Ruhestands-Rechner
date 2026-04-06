import { useRetirement } from "@/lib/retirementContext";
import { SettingsForm } from "@/components/SettingsForm";
import { Countdown } from "@/components/Countdown";
import { WorkdayStats } from "@/components/WorkdayStats";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarCheck, Info, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

import "@/lib/tests";

export default function Home() {
  const { retirementInfo, statsKey, handleSaveDate, netDays, setNetDays } = useRetirement();

  if (!retirementInfo) {
    return (
      <div className="max-w-md mx-auto">
        <SettingsForm onSave={handleSaveDate} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Rentenbeginn */}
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
            <span className="font-mono">
              {format(retirementInfo.completionDate, "dd.MM.yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 border border-white/10">
            <Info className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Regelaltersgrenze:</span>
            <span className="font-mono">
              {retirementInfo.retirementAgeYears}J{" "}
              {retirementInfo.retirementAgeMonths > 0 &&
                `+${retirementInfo.retirementAgeMonths}M`}
            </span>
          </div>
        </div>
      </div>

      {/* Countdown */}
      <Countdown targetDate={retirementInfo.pensionStartDate} />

      {/* Netto-Arbeitstage */}
      <Card className="bg-primary/10 border-primary/20 overflow-hidden group">
        <CardContent className="p-6 pl-8 flex items-center justify-between gap-6">
          <div className="flex flex-col">
            <span className="text-sm font-medium uppercase tracking-widest text-primary/80 mb-2">
              Netto-Arbeitstage
            </span>
            <span className="text-6xl font-bold font-mono tracking-tighter text-primary">
              {netDays}
            </span>
            <span className="text-xs text-primary/60 mt-1 uppercase">
              bis zum letzten Arbeitstag
            </span>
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
          Rentenbeginn, abzüglich gesetzlicher Feiertage im gewählten Bundesland und des
          eingegebenen Resturlaubs.
        </p>
      </div>
    </div>
  );
}
