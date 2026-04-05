import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Euro,
  Info,
  TrendingDown,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CircleCheckBig,
  AlertCircle,
} from "lucide-react";
import {
  RENTENWERT,
  RENTENWERT_STAND,
  estimateMonthlyPension,
  calculateDeductions,
} from "@/lib/earlyRetirementLogic";

interface PensionCalculatorCardProps {
  pensionStartYear: number;
}

const fmt = (n: number) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PensionCalculatorCard({ pensionStartYear }: PensionCalculatorCardProps) {
  const [ep, setEp] = useState<string>(
    () => localStorage.getItem("pension_ep") ?? ""
  );
  const [zusatzbeitrag, setZusatzbeitrag] = useState<string>(
    () => localStorage.getItem("pension_zb") ?? "1.7"
  );
  const [kinderlos, setKinderlos] = useState<boolean>(
    () => localStorage.getItem("pension_kinderlos") === "true"
  );
  const [showDetails, setShowDetails] = useState(false);

  const epNum = parseFloat(ep.replace(",", "."));
  const zbNum = parseFloat(zusatzbeitrag.replace(",", "."));
  const validEp = !isNaN(epNum) && epNum > 0;
  const validZb = !isNaN(zbNum) && zbNum >= 0 && zbNum <= 5;

  const brutto = validEp ? estimateMonthlyPension(epNum, 1.0) : 0;
  const deductions =
    validEp && validZb
      ? calculateDeductions(brutto, zbNum, kinderlos, pensionStartYear)
      : null;

  const handleEpChange = (v: string) => {
    setEp(v);
    localStorage.setItem("pension_ep", v);
  };
  const handleZbChange = (v: string) => {
    setZusatzbeitrag(v);
    localStorage.setItem("pension_zb", v);
  };
  const handleKinderlosChange = (v: boolean) => {
    setKinderlos(v);
    localStorage.setItem("pension_kinderlos", String(v));
  };

  return (
    <Card className="bg-card/40 backdrop-blur-md border-white/5 shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Euro className="w-4 h-4 text-primary" />
          Renten-Betrag (Schätzung)
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* ── Eingaben ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Entgeltpunkte */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              Entgeltpunkte
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs text-xs leading-relaxed">
                    <p className="font-semibold mb-1">Wo finde ich meinen Wert?</p>
                    <p>
                      In Ihrer jährlichen <strong>Renteninformation</strong> der DRV
                      (Seite 2 / 3) steht unter „Bisher erreichte Entgeltpunkte" Ihr
                      aktueller Stand. Tragen Sie diesen hier ein — die Hochrechnung
                      erfolgt mit dem aktuellen Rentenwert ({RENTENWERT} €, Stand {RENTENWERT_STAND}).
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="z. B. 42.50"
              value={ep}
              onChange={(e) => handleEpChange(e.target.value)}
              className="h-8 text-xs bg-background/50"
            />
          </div>

          {/* Zusatzbeitrag */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              KK-Zusatzbeitrag %
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs text-xs">
                    Der kassenindividuelle Zusatzbeitrag Ihrer gesetzlichen
                    Krankenkasse (meist 1,5–2,2 %). Durchschnitt 2025: ca. 1,7 %.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={zusatzbeitrag}
              onChange={(e) => handleZbChange(e.target.value)}
              className="h-8 text-xs bg-background/50"
            />
          </div>

          {/* Kinderlos */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              Kinderlos
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs text-xs">
                    Kinderlose zahlen einen Zuschlag von 0,6 % auf die
                    Pflegeversicherung.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <div className="flex items-center gap-2 h-8">
              <Switch
                checked={kinderlos}
                onCheckedChange={handleKinderlosChange}
                id="kinderlos-switch"
              />
              <Label htmlFor="kinderlos-switch" className="text-xs text-muted-foreground cursor-pointer">
                {kinderlos ? "Ja (Zuschlag +0,6 %)" : "Nein"}
              </Label>
            </div>
          </div>
        </div>

        {/* ── Ergebnis ── */}
        <AnimatePresence>
          {deductions && brutto > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              {/* Haupt-Ergebnis */}
              <div className="rounded-xl border border-primary/20 bg-primary/5 overflow-hidden">
                <div className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-primary/70 mb-0.5">
                      Geschätzte Nettorente / Monat
                    </p>
                    <p className="text-4xl font-bold font-mono text-primary tracking-tight">
                      {fmt(deductions.nettoVorSteuer)} €
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      vor Einkommensteuer · Brutto: {fmt(brutto)} €
                    </p>
                  </div>
                  <Euro className="w-12 h-12 text-primary/15 flex-shrink-0" />
                </div>

                {/* Aufklapp-Zeile */}
                <button
                  onClick={() => setShowDetails((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-2 text-[10px] uppercase tracking-widest text-muted-foreground hover:bg-white/5 transition-colors border-t border-white/5"
                >
                  <span>Aufschlüsselung {showDetails ? "ausblenden" : "anzeigen"}</span>
                  {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Detail-Tabelle */}
              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.03] divide-y divide-white/5 text-sm">
                      <DeductionRow
                        label="Bruttorente"
                        sublabel={`${epNum.toFixed(2)} EP × ${RENTENWERT} € (${RENTENWERT_STAND})`}
                        value={brutto}
                        sign="neutral"
                      />
                      <DeductionRow
                        label="KVdR (Krankenversicherung)"
                        sublabel={`${((14.6 + zbNum) / 2).toFixed(2)} % (allg. Satz + Zusatz) / 2`}
                        value={deductions.kvAbzug}
                        sign="minus"
                      />
                      <DeductionRow
                        label="PVdR (Pflegeversicherung)"
                        sublabel={`${(1.7 + (kinderlos ? 0.6 : 0)).toFixed(1)} %${kinderlos ? " inkl. Kinderlosenzuschlag" : ""}`}
                        value={deductions.pvAbzug}
                        sign="minus"
                      />
                      <DeductionRow
                        label="Nettorente (vor Steuer)"
                        value={deductions.nettoVorSteuer}
                        sign="result"
                      />
                    </div>

                    {/* Steuer-Info */}
                    <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.03] p-4 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <TrendingDown className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                          Steuerliche Einschätzung ({pensionStartYear})
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-white/5 rounded-lg p-2">
                          <p className="text-muted-foreground text-[10px] mb-0.5">Besteuerungsanteil</p>
                          <p className="font-mono font-bold">{deductions.besteuerungsanteil} %</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2">
                          <p className="text-muted-foreground text-[10px] mb-0.5">Steuerpflicht. p. a.</p>
                          <p className="font-mono font-bold">{deductions.steuerpflichtigJahr.toLocaleString("de-DE")} €</p>
                        </div>
                      </div>

                      {deductions.grundfreibetragUeberschritten ? (
                        <div className="flex items-start gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                          <span>
                            Der Grundfreibetrag ({(11_784).toLocaleString("de-DE")} €) wird überschritten.
                            Geschätzte Einkommensteuer: <strong>ca. {fmt(deductions.geschaetzteEst)} € / Monat</strong>.
                            Bitte einen Steuerberater konsultieren.
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                          <CircleCheckBig className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                          <span>
                            Das steuerpflichtige Einkommen liegt voraussichtlich unter dem
                            Grundfreibetrag ({(11_784).toLocaleString("de-DE")} €/Jahr) —
                            <strong> wahrscheinlich keine Einkommensteuer.</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Rechtlicher Hinweis */}
                    <p className="mt-2 flex items-start gap-1 text-[10px] text-muted-foreground/60">
                      <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      Alle Werte sind Schätzungen ohne Gewähr. Rentenwert {RENTENWERT} € ({RENTENWERT_STAND}).
                      Maßgeblich ist Ihr persönlicher Rentenbescheid und ggf. eine steuerliche Beratung.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Placeholder wenn noch keine EP eingegeben */}
        {!validEp && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.03] rounded-lg p-3 border border-white/5">
            <Info className="w-4 h-4 flex-shrink-0" />
            <span>
              Tragen Sie Ihre <strong>Entgeltpunkte</strong> aus der jährlichen
              Renteninformation der DRV ein, um Ihre Rente zu schätzen.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DeductionRow({
  label,
  sublabel,
  value,
  sign,
}: {
  label: string;
  sublabel?: string;
  value: number;
  sign: "neutral" | "minus" | "result";
}) {
  const valueColor =
    sign === "minus"
      ? "text-red-400"
      : sign === "result"
      ? "text-primary font-bold"
      : "text-foreground";

  return (
    <div className="flex items-center justify-between px-4 py-2.5 gap-2">
      <div className="min-w-0">
        <p className="text-xs truncate">{label}</p>
        {sublabel && <p className="text-[10px] text-muted-foreground truncate">{sublabel}</p>}
      </div>
      <span className={`text-sm font-mono flex-shrink-0 ${valueColor}`}>
        {sign === "minus" ? "− " : sign === "result" ? "= " : ""}
        {fmt(value)} €
      </span>
    </div>
  );
}
