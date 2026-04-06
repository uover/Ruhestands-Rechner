import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, differenceInMonths } from "date-fns";
import { de } from "date-fns/locale";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  TrendingDown,
  TrendingUp,
  HelpCircle,
  Info,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Briefcase,
  Clock,
} from "lucide-react";
import type { RetirementInfo } from "@/lib/pensionLogic";
import {
  calculateEarlyOptions,
  buildComparisonData,
  buildSensitivityData,
  findBreakEvenYear,
  estimateMonthlyPension,
  type EarlyRetirementOption,
} from "@/lib/earlyRetirementLogic";

interface EarlyRetirementCardProps {
  retirementInfo: RetirementInfo;
}

const fmt = (n: number) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtK = (n: number) =>
  (n / 1000).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " T€";

export function EarlyRetirementCard({ retirementInfo }: EarlyRetirementCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [salary, setSalary] = useState<string>(
    () => localStorage.getItem("pension_salary") ?? ""
  );
  const [zuverdienst, setZuverdienst] = useState<string>(
    () => localStorage.getItem("pension_zuverdienst") ?? "0"
  );
  const [zuverdienstMonths, setZuverdienstMonths] = useState<string>(
    () => localStorage.getItem("pension_zuverdienst_months") ?? ""
  );

  // EP aus localStorage lesen (gesetzt vom PensionCalculatorCard)
  const epRaw = localStorage.getItem("pension_ep") ?? "";
  const ep = parseFloat(epRaw.replace(",", "."));
  const hasEp = !isNaN(ep) && ep > 0;

  const options = useMemo(
    () => calculateEarlyOptions(retirementInfo.birthDate, retirementInfo),
    [retirementInfo]
  );

  const salaryNum = Math.max(0, parseFloat(salary.replace(",", ".")) || 0);
  const zuverdienstNum = Math.max(0, parseFloat(zuverdienst.replace(",", ".")) || 0);

  const regularBrutto = hasEp ? estimateMonthlyPension(ep, 1.0) : 0;

  const selectedOption: EarlyRetirementOption | null =
    options.find((o) => o.id === selectedId) ?? null;

  const earlyBrutto = hasEp && selectedOption
    ? estimateMonthlyPension(ep, selectedOption.zugangsfaktor)
    : 0;

  // Standard: Zuverdienst-Dauer = gesamte Lücke bis Regelrente
  const gapMonths = selectedOption
    ? differenceInMonths(retirementInfo.pensionStartDate, selectedOption.startDate)
    : 0;
  const zuverdienstMonthsNum = zuverdienstMonths === ""
    ? gapMonths
    : Math.max(0, parseInt(zuverdienstMonths) || 0);

  const comparisonData = hasEp && selectedOption
    ? buildComparisonData(
        retirementInfo.pensionStartDate,
        selectedOption.startDate,
        regularBrutto,
        earlyBrutto,
        salaryNum,
        zuverdienstNum,
        zuverdienstMonthsNum,
      )
    : [];

  const breakEvenYear = comparisonData.length > 0 ? findBreakEvenYear(comparisonData) : null;

  const sensitivityData = useMemo(() => {
    if (!hasEp || !selectedOption) return [];
    return buildSensitivityData(
      retirementInfo.pensionStartDate,
      selectedOption.startDate,
      regularBrutto,
      earlyBrutto,
      salaryNum,
      zuverdienstMonthsNum,
    );
  }, [hasEp, selectedOption, regularBrutto, earlyBrutto, salaryNum, zuverdienstMonthsNum, retirementInfo]);

  // Zuverdienst-Betrag ab dem Szenario B nach 20 Jahren vorn liegt
  const sensitivityBreakEvenZ = sensitivityData.find(
    (d, i) => i > 0 && sensitivityData[i - 1].advantage20 < 0 && d.advantage20 >= 0,
  )?.zuverdienst ?? null;

  const handleSalary = (v: string) => {
    setSalary(v);
    localStorage.setItem("pension_salary", v);
  };
  const handleZuverdienst = (v: string) => {
    setZuverdienst(v);
    localStorage.setItem("pension_zuverdienst", v);
  };
  const handleZuverdienstMonths = (v: string) => {
    setZuverdienstMonths(v);
    localStorage.setItem("pension_zuverdienst_months", v);
  };

  const colorA = "hsl(var(--primary))";
  const colorB = "#f59e0b";

  return (
    <Card className="bg-card/40 backdrop-blur-md border-white/5 shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-primary" />
          Vorruhestand-Vergleich
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs leading-relaxed">
                <p className="font-semibold mb-1">Frühzeitige Altersrente (§ 36 SGB VI)</p>
                <p>Frühestens ab 63 Jahren mit 35 Versicherungsjahren — dauerhafter Abschlag 0,3 % / Monat (max. 14,4 %).</p>
                <p className="mt-1 font-semibold">Besonders langjährig Versicherte (§ 236b SGB VI)</p>
                <p>Ab 63 Jahren (je nach Jahrgang bis 65) mit 45 Versicherungsjahren — <strong>ohne Abschlag</strong>.</p>
                <p className="mt-1">Seit 2023: <strong>keine Zuverdienstgrenze</strong> für Altersrentner.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">

        {!hasEp && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.03] rounded-lg p-3 border border-white/5">
            <Info className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>
              Bitte zuerst die <strong>Entgeltpunkte</strong> im Renten-Betrag-Rechner oben eintragen —
              dann werden hier die konkreten Rentenbeträge berechnet.
            </span>
          </div>
        )}

        {/* Optionen-Tabelle */}
        {options.length === 0 ? (
          <div className="text-xs text-muted-foreground bg-white/[0.03] rounded-lg p-3 border border-white/5">
            Für Ihren Jahrgang sind keine Frührentenoptionen vor der Regelaltersrente verfügbar.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left px-3 py-2">Szenario</th>
                  <th className="text-center px-3 py-2">Beginn</th>
                  <th className="text-center px-3 py-2">Alter</th>
                  <th className="text-center px-3 py-2">Abschlag</th>
                  {hasEp && <th className="text-right px-3 py-2">Brutto / Mon.</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr className="bg-primary/5 border-l-2 border-primary">
                  <td className="px-3 py-3 font-medium text-foreground">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      Regelaltersrente
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">§ 235 SGB VI</div>
                  </td>
                  <td className="px-3 py-3 text-center font-mono">
                    {format(retirementInfo.pensionStartDate, "MM.yyyy", { locale: de })}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {retirementInfo.retirementAgeYears}J
                    {retirementInfo.retirementAgeMonths > 0 && ` ${retirementInfo.retirementAgeMonths}M`}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="text-emerald-400 font-mono">0 %</span>
                  </td>
                  {hasEp && (
                    <td className="px-3 py-3 text-right font-mono font-bold text-primary">
                      {fmt(regularBrutto)} €
                    </td>
                  )}
                </tr>

                {options.map((opt) => {
                  const isSelected = selectedId === opt.id;
                  const optBrutto = hasEp ? estimateMonthlyPension(ep, opt.zugangsfaktor) : 0;
                  const monthlyLoss = hasEp ? regularBrutto - optBrutto : 0;

                  return (
                    <tr
                      key={opt.id}
                      onClick={() => setSelectedId(isSelected ? null : opt.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-amber-500/10 border-l-2 border-amber-400"
                          : "hover:bg-white/5 border-l-2 border-transparent"
                      }`}
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5 font-medium text-foreground">
                          {opt.requiresLongInsurance
                            ? <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                            : <TrendingDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          }
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {opt.requiresLongInsurance
                            ? "§ 236b SGB VI · 45 Versicherungsjahre"
                            : `§ 36 SGB VI · 35 Versicherungsjahre · ${opt.monthsEarly} Mon. früher`}
                        </div>
                        {hasEp && monthlyLoss > 0 && (
                          <div className="text-[10px] text-red-400 mt-0.5">
                            − {fmt(monthlyLoss)} € / Monat dauerhaft
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-center font-mono">
                        {format(opt.startDate, "MM.yyyy", { locale: de })}
                      </td>
                      <td className="px-3 py-3 text-center">
                        {opt.ageYears}J{opt.ageMonths > 0 && ` ${opt.ageMonths}M`}
                      </td>
                      <td className="px-3 py-3 text-center font-mono">
                        {opt.deductionPercent === 0
                          ? <span className="text-emerald-400">0 %</span>
                          : <span className="text-red-400">−{opt.deductionPercent} %</span>
                        }
                      </td>
                      {hasEp && (
                        <td className="px-3 py-3 text-right font-mono font-bold">
                          <span className={opt.deductionPercent > 0 ? "text-amber-400" : "text-emerald-400"}>
                            {fmt(optBrutto)} €
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Vergleichsparameter + Diagramm */}
        <AnimatePresence>
          {selectedOption && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Eingaben für den Vergleich */}
              <div className="p-4 rounded-xl border border-white/5 bg-white/[0.03] space-y-4">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                    Vergleichsparameter
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Bruttogehalt Szenario A */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Briefcase className="w-3 h-3" />
                      Aktuelles Bruttogehalt / Mon. (€)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs text-xs">
                            <strong>Szenario A:</strong> Wer auf die Regelaltersrente wartet,
                            verdient bis dahin weiterhin dieses Gehalt. Das ist der
                            Opportunitätsvorteil des Wartens gegenüber dem früheren Renteneintritt.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="100"
                      placeholder="z. B. 3500"
                      value={salary}
                      onChange={(e) => handleSalary(e.target.value)}
                      className="h-8 text-xs bg-background/50"
                    />
                    <p className="text-[10px] text-muted-foreground">Szenario A: Gehalt bis Regelrente</p>
                  </div>

                  {/* Zuverdienst Szenario B */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                      Zuverdienst nach Frührenteneintritt (€)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs text-xs">
                            <strong>Szenario B:</strong> Monatliches Brutto-Gehalt aus
                            Weiterbeschäftigung nach dem Frührenteneintritt.
                            Seit 2023 gibt es keine Zuverdienstgrenze mehr (§ 34 Abs. 2 SGB VI).
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="100"
                      placeholder="0 = kein Zuverdienst"
                      value={zuverdienst}
                      onChange={(e) => handleZuverdienst(e.target.value)}
                      className="h-8 text-xs bg-background/50"
                    />
                    <p className="text-[10px] text-emerald-400/70">Seit 2023: keine Grenze</p>
                  </div>

                  {/* Zuverdienst-Dauer */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      Zuverdienst-Dauer (Monate)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="w-3.5 h-3.5 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs text-xs">
                            Wie viele Monate nach dem Frührenteneintritt wird der Zuverdienst
                            gezahlt? Standard ist die volle Lücke bis zur Regelrente
                            ({gapMonths} Monate). Kürzere Dauer = weniger Einnahmen in Szenario B.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      max={gapMonths}
                      step="1"
                      placeholder={`Standard: ${gapMonths} Mon.`}
                      value={zuverdienstMonths}
                      onChange={(e) => handleZuverdienstMonths(e.target.value)}
                      className="h-8 text-xs bg-background/50"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Max. Lücke: {gapMonths} Monate
                    </p>
                  </div>
                </div>

                {/* Kurze Erklärung der Logik */}
                <div className="text-[10px] text-muted-foreground/70 bg-white/[0.03] rounded-lg p-2.5 leading-relaxed">
                  <strong className="text-muted-foreground">Vergleichsbasis:</strong>{" "}
                  Bis zum Frührenteneintritt ({format(selectedOption.startDate, "MM.yyyy", { locale: de })}) verdienen beide Szenarien
                  dasselbe Gehalt — dieser Zeitraum kürzt sich heraus. Der Graf startet daher
                  ab diesem Datum:
                  <br />
                  <span className="text-primary">▬ Szenario A</span> verdient weiter{" "}
                  <strong>{salaryNum > 0 ? salaryNum.toLocaleString("de-DE") + " €/Mon." : "Gehalt (bitte eintragen)"}</strong>{" "}
                  bis zur Regelrente, dann{" "}
                  <strong>{hasEp ? fmt(regularBrutto) + " €/Mon. Rente" : "volle Rente"}</strong>.
                  <br />
                  <span className="text-amber-400">▬ Szenario B</span> erhält sofort{" "}
                  <strong>{hasEp ? fmt(earlyBrutto) + " €/Mon. Rente" : "Frührente"}</strong>
                  {zuverdienstNum > 0
                    ? ` + ${zuverdienstNum.toLocaleString("de-DE")} €/Mon. Zuverdienst für ${zuverdienstMonthsNum} Monate.`
                    : ", ohne Zuverdienst."}
                </div>
              </div>

              {/* Break-Even + Diagramm */}
              {hasEp && (
                <div className="space-y-4">
                  {/* Szenarien-Boxen */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="text-[10px] uppercase tracking-widest text-primary/70 mb-1">Szenario A — Regelrente</div>
                      <div className="text-xl font-bold font-mono text-primary">{fmt(regularBrutto)} €</div>
                      <div className="text-[10px] text-muted-foreground">
                        Rente ab {format(retirementInfo.pensionStartDate, "MM.yyyy")}
                      </div>
                      {salaryNum > 0 && (
                        <div className="text-[10px] text-primary/60 mt-0.5">
                          + {salaryNum.toLocaleString("de-DE")} € Gehalt bis dahin
                        </div>
                      )}
                    </div>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <div className="text-[10px] uppercase tracking-widest text-amber-400/70 mb-1">
                        Szenario B — {selectedOption.label}
                      </div>
                      <div className="text-xl font-bold font-mono text-amber-400">{fmt(earlyBrutto)} €</div>
                      <div className="text-[10px] text-muted-foreground">
                        Rente ab {format(selectedOption.startDate, "MM.yyyy")}
                      </div>
                      {zuverdienstNum > 0 && (
                        <div className="text-[10px] text-emerald-400/70 mt-0.5">
                          + {zuverdienstNum.toLocaleString("de-DE")} € Zuverdienst × {zuverdienstMonthsNum} Mon.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Break-Even Badge */}
                  <div className={`flex items-start gap-3 p-3 rounded-xl border text-xs ${
                    breakEvenYear
                      ? "bg-amber-500/10 border-amber-500/20 text-amber-300"
                      : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                  }`}>
                    {breakEvenYear ? (
                      <>
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>
                          Szenario A (Regelrente) holt Szenario B kumulativ erst im Jahr{" "}
                          <strong>{breakEvenYear}</strong> ein. Bis dahin liegt Szenario B vorn
                          {zuverdienstNum > 0 ? " (Frührente + Zuverdienst)" : " (frühere Rentenzahlungen)"}.
                          Ab {breakEvenYear} lohnt sich das Warten auf die volle Rente finanziell.
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>
                          Szenario B liegt im gesamten 20-Jahres-Zeitraum kumulativ vorn —
                          kein Break-Even.{" "}
                          {salaryNum === 0
                            ? "Tragen Sie das aktuelle Bruttogehalt ein, um Szenario A vollständig zu bewerten."
                            : "Unter Berücksichtigung des Gehalts in Szenario A lohnt sich das Warten langfristig dennoch — prüfen Sie den Grafen."}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Recharts-Diagramm */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                      Kumulatives Brutto-Einkommen ab {format(selectedOption.startDate, "MM.yyyy")}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60 mb-3">
                      A: Gehalt bis Regelrente, dann Regelrente &nbsp;|&nbsp; B: Frührente {zuverdienstNum > 0 ? `+ ${zuverdienstMonthsNum} Mon. Zuverdienst` : ""}
                    </p>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart
                        data={comparisonData}
                        margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                          dataKey="year"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tickFormatter={fmtK}
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                          width={52}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--popover))",
                            border: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "8px",
                            fontSize: "11px",
                          }}
                          formatter={(value: number, name: string) => [
                            value.toLocaleString("de-DE") + " €",
                            name,
                          ]}
                          labelStyle={{ color: "hsl(var(--muted-foreground))", marginBottom: 4 }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                          formatter={(value) => (
                            <span style={{ color: "hsl(var(--muted-foreground))" }}>{value}</span>
                          )}
                        />

                        {/* Regelrente-Start */}
                        <ReferenceLine
                          x={retirementInfo.pensionStartDate.getFullYear()}
                          stroke={colorA}
                          strokeOpacity={0.35}
                          strokeDasharray="3 3"
                          label={{
                            value: "Regelrente",
                            position: "insideTopRight",
                            fontSize: 9,
                            fill: colorA,
                          }}
                        />

                        {/* Break-Even */}
                        {breakEvenYear && (
                          <ReferenceLine
                            x={breakEvenYear}
                            stroke="rgba(255,255,255,0.3)"
                            strokeDasharray="4 4"
                            label={{
                              value: `Break-Even ${breakEvenYear}`,
                              position: "top",
                              fontSize: 9,
                              fill: "rgba(255,255,255,0.4)",
                            }}
                          />
                        )}

                        <Line
                          type="monotone"
                          dataKey="scenarioA"
                          name="A · Regelrente (inkl. Gehalt)"
                          stroke={colorA}
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="scenarioB"
                          name={`B · ${selectedOption.label}`}
                          stroke={colorB}
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Sensitivitätsanalyse */}
                  {sensitivityData.length > 1 && (
                    <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4 space-y-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-0.5">
                          Sensitivitätsanalyse: Ab welchem Zuverdienst lohnt sich der Vorruhestand?
                        </p>
                        <p className="text-[10px] text-muted-foreground/60">
                          Kumulativer Vorteil von Szenario B (Frührente) nach 20 Jahren je Zuverdienst-Betrag.{" "}
                          <span className="text-emerald-400">Grün</span> = Frührente liegt vorn ·{" "}
                          <span className="text-red-400">Rot</span> = Regelrente liegt vorn.
                        </p>
                      </div>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart
                          data={sensitivityData}
                          margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(255,255,255,0.05)"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="zuverdienst"
                            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => `${v}€`}
                          />
                          <YAxis
                            tickFormatter={fmtK}
                            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                            tickLine={false}
                            axisLine={false}
                            width={52}
                          />
                          <RechartsTooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--popover))",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: "8px",
                              fontSize: "11px",
                            }}
                            formatter={(value: number) => [
                              value.toLocaleString("de-DE") + " €",
                              value >= 0 ? "Vorteil Frührente" : "Nachteil Frührente",
                            ]}
                            labelFormatter={(v) => `Zuverdienst: ${v} €/Mon.`}
                          />
                          <ReferenceLine y={0} stroke="rgba(255,255,255,0.25)" strokeWidth={1} />
                          {zuverdienstNum > 0 && (
                            <ReferenceLine
                              x={zuverdienstNum}
                              stroke={colorB}
                              strokeDasharray="3 3"
                              strokeOpacity={0.6}
                              label={{
                                value: "Aktuell",
                                position: "top",
                                fontSize: 9,
                                fill: colorB,
                              }}
                            />
                          )}
                          <Bar dataKey="advantage20" isAnimationActive={false}>
                            {sensitivityData.map((entry, index) => (
                              <Cell
                                key={index}
                                fill={entry.advantage20 >= 0 ? "#10b981" : "#ef4444"}
                                fillOpacity={0.65}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                      <p className="text-[10px] text-muted-foreground/70">
                        {sensitivityBreakEvenZ !== null ? (
                          <>
                            Ab ca.{" "}
                            <strong className="text-emerald-400">
                              {sensitivityBreakEvenZ.toLocaleString("de-DE")} €/Mon. Zuverdienst
                            </strong>{" "}
                            liegt Szenario B (Frührente) nach 20 Jahren kumulativ vorn.
                          </>
                        ) : sensitivityData[0]?.advantage20 >= 0 ? (
                          "Frührente liegt bei jedem Zuverdienst nach 20 Jahren vorn."
                        ) : (
                          "Die Regelrente liegt in diesem Szenario langfristig immer vorn — auch mit Zuverdienst."
                        )}
                      </p>
                    </div>
                  )}

                  <p className="text-[10px] text-muted-foreground/60 flex items-start gap-1">
                    <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    Alle Werte sind Brutto-Schätzungen ohne Gewähr. KV/PV-Abzüge, Steuern,
                    Rentenanpassungen und individuelle Versicherungszeiten sind nicht berücksichtigt.
                    {selectedOption.requiresLongInsurance && (
                      <> · Option „{selectedOption.label}": <strong>45 Versicherungsjahre</strong> erforderlich.</>
                    )}
                  </p>
                </div>
              )}

              {!hasEp && (
                <div className="text-xs text-muted-foreground bg-white/[0.03] rounded-lg p-3 border border-white/5 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  Entgeltpunkte im Renten-Betrag-Rechner oben eingeben, um den Einkommensvergleich zu sehen.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {options.length > 0 && !selectedOption && (
          <p className="text-[10px] text-muted-foreground text-center py-1">
            Klicken Sie auf eine Früh-Option, um den Vergleich mit der Regelaltersrente zu starten.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
