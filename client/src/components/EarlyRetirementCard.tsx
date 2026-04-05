import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import {
  LineChart,
  Line,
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
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";
import type { RetirementInfo } from "@/lib/pensionLogic";
import {
  calculateEarlyOptions,
  buildComparisonData,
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
  const [zuverdienst, setZuverdienst] = useState<string>(
    () => localStorage.getItem("pension_zuverdienst") ?? "0"
  );

  // EP aus localStorage lesen (gesetzt vom PensionCalculatorCard)
  const epRaw = localStorage.getItem("pension_ep") ?? "";
  const ep = parseFloat(epRaw.replace(",", "."));
  const hasEp = !isNaN(ep) && ep > 0;

  const options = useMemo(
    () => calculateEarlyOptions(retirementInfo.birthDate, retirementInfo),
    [retirementInfo]
  );

  const zuverdienstNum = Math.max(0, parseFloat(zuverdienst.replace(",", ".")) || 0);

  const regularBrutto = hasEp ? estimateMonthlyPension(ep, 1.0) : 0;

  const selectedOption: EarlyRetirementOption | null =
    options.find((o) => o.id === selectedId) ?? null;

  const earlyBrutto = hasEp && selectedOption
    ? estimateMonthlyPension(ep, selectedOption.zugangsfaktor)
    : 0;

  const comparisonData = hasEp && selectedOption
    ? buildComparisonData(
        retirementInfo.pensionStartDate,
        selectedOption.startDate,
        regularBrutto,
        earlyBrutto,
        zuverdienstNum,
      )
    : [];

  const breakEvenYear = comparisonData.length > 0 ? findBreakEvenYear(comparisonData) : null;

  const handleZuverdienst = (v: string) => {
    setZuverdienst(v);
    localStorage.setItem("pension_zuverdienst", v);
  };

  // Chart-Farben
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
                <p>Frühestens ab 63 Jahren mit 35 Versicherungsjahren möglich — mit dauerhaftem Abschlag von 0,3 % pro Vormonat (max. 14,4 %).</p>
                <p className="mt-1 font-semibold">Besonders langjährig Versicherte (§ 236b SGB VI)</p>
                <p>Ab 63 Jahren (je nach Jahrgang bis 65) mit 45 Versicherungsjahren — <strong>ohne Abschlag</strong>.</p>
                <p className="mt-1">Seit 2023: <strong>keine Zuverdienstgrenze</strong> für Rentner.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">

        {/* EP-Hinweis wenn nicht gesetzt */}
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
                  <th className="text-center px-3 py-2">Rentenbeginn</th>
                  <th className="text-center px-3 py-2">Alter</th>
                  <th className="text-center px-3 py-2">Abschlag</th>
                  {hasEp && <th className="text-right px-3 py-2">Brutto / Monat</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {/* Regelaltersrente */}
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

                {/* Frührentenoptionen */}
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
                          {opt.requiresLongInsurance && (
                            <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          )}
                          {!opt.requiresLongInsurance && (
                            <TrendingDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          )}
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {opt.requiresLongInsurance
                            ? "§ 236b SGB VI · 45 Versicherungsjahre erforderlich"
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
                        {opt.deductionPercent === 0 ? (
                          <span className="text-emerald-400">0 %</span>
                        ) : (
                          <span className="text-red-400">−{opt.deductionPercent} %</span>
                        )}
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

        {/* Zuverdienst + Vergleichsberechnung */}
        <AnimatePresence>
          {selectedOption && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Zuverdienst-Eingabe */}
              <div className="p-4 rounded-xl border border-white/5 bg-white/[0.03] space-y-3">
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                    Zuverdienst bei Weiterbeschäftigung
                  </span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Seit dem 01.01.2023 gibt es keine Hinzuverdienstgrenze mehr für
                        Altersrentner (§ 34 Abs. 2 SGB VI). Sie können unbegrenzt
                        dazuverdienen — allerdings sind Zuverdienste weiterhin
                        sozialversicherungs- und steuerpflichtig.
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Monatl. Brutto-Gehalt (€) — 0 = keine Weiterbeschäftigung
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="100"
                      value={zuverdienst}
                      onChange={(e) => handleZuverdienst(e.target.value)}
                      className="h-8 text-xs bg-background/50 max-w-48"
                    />
                  </div>
                  <div className="text-[10px] text-emerald-400/80 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2 py-1 leading-relaxed">
                    Seit 2023:<br />
                    <strong>keine Grenze</strong>
                  </div>
                </div>
              </div>

              {/* Break-Even + Diagramm */}
              {hasEp && (
                <div className="space-y-4">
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
                          Die Regelaltersrente (Szenario A) holt das Früh-Szenario erst
                          im Jahr <strong>{breakEvenYear}</strong> ein — bis dahin liegt das
                          Früh-Szenario kumulativ vorn (durch frühere Auszahlung
                          {zuverdienstNum > 0 ? " + Zuverdienst" : ""}).
                          Ab {breakEvenYear} rentiert sich das Warten auf die volle Rente.
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>
                          Das Früh-Szenario liegt im gesamten Betrachtungszeitraum (20 Jahre)
                          kumulativ vorn — kein Break-Even. Das frühere Eintreten lohnt sich
                          rein monetär{zuverdienstNum > 0 ? " durch die Kombination aus Frührente und Zuverdienst" : " über einen langen Zeitraum nicht, da der Abschlag dauerhaft wirkt. Prüfen Sie die monatliche Differenz"}.
                        </span>
                      </>
                    )}
                  </div>

                  {/* Szenarien-Zusammenfassung */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="text-[10px] uppercase tracking-widest text-primary/70 mb-1">Szenario A — Regelrente</div>
                      <div className="text-xl font-bold font-mono text-primary">{fmt(regularBrutto)} €</div>
                      <div className="text-[10px] text-muted-foreground">ab {format(retirementInfo.pensionStartDate, "MM.yyyy")}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <div className="text-[10px] uppercase tracking-widest text-amber-400/70 mb-1">Szenario B — {selectedOption.label}</div>
                      <div className="text-xl font-bold font-mono text-amber-400">{fmt(earlyBrutto)} €</div>
                      <div className="text-[10px] text-muted-foreground">
                        ab {format(selectedOption.startDate, "MM.yyyy")}
                        {zuverdienstNum > 0 && ` + ${zuverdienstNum.toLocaleString("de-DE")} € Zuverdienst`}
                      </div>
                    </div>
                  </div>

                  {/* Recharts-Diagramm */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Kumulatives Einkommen (Brutto) — 20-Jahres-Vergleich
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

                        {/* Break-Even-Linie */}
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

                        {/* Regelrente-Start */}
                        <ReferenceLine
                          x={retirementInfo.pensionStartDate.getFullYear()}
                          stroke={colorA}
                          strokeOpacity={0.3}
                          strokeDasharray="3 3"
                        />

                        <Line
                          type="monotone"
                          dataKey="scenarioA"
                          name="A · Regelaltersrente"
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

                  <p className="text-[10px] text-muted-foreground/60 flex items-start gap-1">
                    <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    Alle Werte sind Brutto-Schätzungen ohne Gewähr. Abzüge (KV, PV, Steuer),
                    Rentenanpassungen und individuelle Versicherungszeiten sind nicht berücksichtigt.
                    {selectedOption.requiresLongInsurance && (
                      <> Die Option „{selectedOption.label}" erfordert <strong>45 Versicherungsjahre</strong>.</>
                    )}
                  </p>
                </div>
              )}

              {/* Kein EP gesetzt aber Option ausgewählt */}
              {!hasEp && (
                <div className="text-xs text-muted-foreground bg-white/[0.03] rounded-lg p-3 border border-white/5 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  Entgeltpunkte im Renten-Betrag-Rechner oben eingeben, um den Einkommensvergleich zu sehen.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hinweis wenn keine Option ausgewählt */}
        {options.length > 0 && !selectedOption && (
          <p className="text-[10px] text-muted-foreground text-center py-1">
            Klicken Sie auf eine Früh-Option, um den Vergleich mit der Regelaltersrente zu starten.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
