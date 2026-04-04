# 🕐 Ruhestands-Rechner

**Wie viele Tage noch bis zur Rente?**

Ein persönlicher Countdown-Rechner für den Rentenbeginn — verfügbar als Web-App, Windows-Anwendung und Android-App. Alle Daten werden ausschließlich lokal gespeichert.

---

## ✨ Features

- **Countdown** — Live-Anzeige der verbleibenden Tage, Stunden, Minuten und Sekunden bis zum offiziellen Rentenbeginn
- **Rentenbeginn-Berechnung** — Automatische Berechnung gemäß § 235 & § 99 SGB VI (Regelaltersgrenze je nach Geburtsjahrgang)
- **Netto-Arbeitstage** — Verbleibende Arbeitstage abzüglich Wochenenden, gesetzlicher Feiertage und Urlaub
- **Bundesland-spezifische Feiertage** — Alle 16 Bundesländer mit korrekten Feiertagen
- **Urlaubskalkulation** — Resturlaub + volle Folgejahre + anteiliger Urlaub im Rentenjahr
- **Personalisierung** — Name, Bundesland, Urlaubstage — alles individuell einstellbar
- **Design-Themes** — 4 Farbthemen: Deep Space, Waldnacht, Sonnenuntergang, Tageslicht
- **Datenschutz** — Keine Server, kein Login, keine Tracking — alle Daten nur lokal (localStorage)

---

## 📱 Plattformen

| Plattform | Status | Technologie |
|-----------|--------|-------------|
| Web-Browser | ✅ | React / Vite |
| Windows (Installer) | ✅ | Electron + electron-builder |
| Android | ✅ | Capacitor |
| iOS | 🔜 | Capacitor (erfordert Mac/Xcode) |

---

## 🖥️ Screenshots

> *Deep Space Theme — Windows-Anwendung*

```
┌─────────────────────────────────────────────────────────┐
│  R  Renten-Countdown          Hallo, Eva!       🎨  ↺  │
├─────────────────────────────────────────────────────────┤
│              OFFIZIELLER RENTENBEGINN                   │
│              01. Februar 2032                           │
│   📅 Vollendung: 28.01.2032   ℹ Regelaltersgrenze: 67J  │
│                                                         │
│   ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐          │
│   │  2128  │ │   08   │ │   28   │ │   27   │          │
│   │  TAGE  │ │STUNDEN │ │MINUTEN │ │SEKUNDEN│          │
│   └────────┘ └────────┘ └────────┘ └────────┘          │
│                                                         │
│   NETTO-ARBEITSTAGE                        [🧳]         │
│   1292                                                  │
│   BIS ZUM LETZTEN ARBEITSTAG                            │
└─────────────────────────────────────────────────────────┘
```

---

## 🧮 Berechnung

### Rentenbeginn (§ 235 SGB VI)

| Geburtsjahrgang | Regelaltersgrenze |
|----------------|-------------------|
| vor 1947 | 65 Jahre |
| 1947–1958 | 65 Jahre + 1–12 Monate (stufenweise) |
| 1959–1963 | 66 Jahre + 2–10 Monate (stufenweise) |
| 1964 und später | 67 Jahre |

Der **offizielle Rentenbeginn** ist der erste Tag des Monats, der auf die Vollendung des Rentenalters folgt.

### Netto-Arbeitstage

```
Netto-Arbeitstage = Arbeitstage (Mo–Fr) − Feiertage (Bundesland) − Gesamturlaub

Gesamturlaub = Resturlaub aktuelles Jahr
             + (volle Folgejahre × Jahresurlaub)
             + (anteilig im Rentenjahr: Monate/12 × Jahresurlaub)
```

Feiertage werden auf Basis des [Meeus/Jones/Butcher-Algorithmus](https://en.wikipedia.org/wiki/Date_of_Easter) für bewegliche Feiertage (Ostern, Pfingsten etc.) sowie fixer gesetzlicher Feiertage berechnet.

---

## 🚀 Installation & Entwicklung

### Voraussetzungen

- [Node.js](https://nodejs.org/) ≥ 18
- npm ≥ 9

### Projekt starten

```bash
# Repository klonen
git clone https://github.com/uover/Ruhestands-Rechner.git
cd Ruhestands-Rechner

# Abhängigkeiten installieren
npm install

# Web-App bauen
npm run build
```

---

## 🖥️ Windows-App bauen

```bash
# Voraussetzung: Electron-Abhängigkeiten sind bereits in package.json enthalten

# Installer bauen (erzeugt release/Ruhestands-Rechner Setup x.x.x.exe)
npm run electron:build
```

Der fertige NSIS-Installer befindet sich anschließend im Ordner `release/`.

---

## 📱 Android-App bauen

### Voraussetzungen

- [Android Studio](https://developer.android.com/studio) installiert
- Android SDK (wird von Android Studio automatisch heruntergeladen)

```bash
# Web-Assets bauen und in Android-Projekt synchronisieren
npm run android:sync

# Android-Projekt in Android Studio öffnen
npm run android:open
```

In Android Studio dann: **Run ▶** zum Starten auf einem Gerät/Emulator
oder **Build → Generate Signed Bundle / APK** für eine release-APK.

---

## 🏗️ Projektstruktur

```
Ruhestands-Rechner/
├── client/                   # React-Frontend (Vite + TypeScript)
│   └── src/
│       ├── components/       # UI-Komponenten
│       │   ├── Countdown.tsx
│       │   ├── WorkdayStats.tsx
│       │   ├── StartupDialog.tsx
│       │   └── ThemeSelector.tsx
│       ├── lib/
│       │   ├── pensionLogic.ts   # Rentenberechnung (§235/§99 SGB VI)
│       │   ├── workdayUtils.ts   # Feiertagsberechnung (alle 16 BL)
│       │   └── theme.tsx         # Theme-Provider
│       └── pages/
│           └── home.tsx          # Hauptseite
├── electron/                 # Electron-Wrapper (Windows-App)
│   ├── main.js
│   └── preload.js
├── android/                  # Capacitor Android-Projekt
├── capacitor.config.ts       # Capacitor-Konfiguration
└── package.json
```

---

## 🛠️ Technologien

| Bereich | Technologie |
|---------|------------|
| Frontend | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build | [Vite 7](https://vite.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| UI-Komponenten | [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) |
| Animationen | [Framer Motion](https://www.framer.motion.com/) |
| Routing | [Wouter](https://github.com/molefrog/wouter) |
| Desktop | [Electron 41](https://www.electronjs.org/) + [electron-builder](https://www.electron.build/) |
| Mobil | [Capacitor 8](https://capacitorjs.com/) |
| Datums-Lib | [date-fns](https://date-fns.org/) |

---

## 🔒 Datenschutz

Alle eingegebenen Daten (Geburtsdatum, Name, Bundesland, Urlaubstage) werden **ausschließlich im localStorage des Browsers bzw. Geräts** gespeichert. Es findet **keine Übertragung an Server** statt. Die App funktioniert vollständig offline.

---

## ⚠️ Rechtlicher Hinweis

Alle Angaben ohne Gewähr. Das tatsächliche Renteneintrittsalter und der genaue Rentenbeginn sind stets dem offiziellen Rentenbescheid der **Deutschen Rentenversicherung** zu entnehmen.

---

## 📄 Lizenz

MIT License — siehe [LICENSE](LICENSE)
