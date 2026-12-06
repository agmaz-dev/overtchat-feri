import type { Translation } from "../../catalog";

export const activity: Translation["activity"] = {
  periods: {
    "7d": "7 Tage",
    "30d": "30 Tage",
    all: "Gesamt",
  },
  metrics: {
    loading: "Wird geladen",
    chatTokens: "Chat-Tokens",
    responses: "Antworten",
    activePeople: "Aktive Personen",
    input: "Eingabe",
    output: "Ausgabe",
  },
  leaderboard: {
    title: "Rangliste",
    trackingSince: "Erfasst seit {{date}}",
    waitingForTracking: "Warte auf die erste erfasste Antwort",
    periodLabel: "Zeitraum der Rangliste",
    people: "Personen",
    rankedByChatTokens: "Sortiert nach Chat-Tokens",
    columns: {
      rank: "Platz",
      person: "Person",
    },
    loadError: "Aktivität konnte nicht geladen werden.",
    empty: "Keine Aktivität in diesem Zeitraum.",
    rankLabel: "Platz {{rank}}",
    responsesCompact: "{{responses}} Antworten",
    chatTokensTitle: "{{tokens}} Chat-Tokens",
  },
  profile: {
    loadError: "Dieses Aktivitätsprofil konnte nicht geladen werden.",
    returnToLeaderboard: "Zurück zur Rangliste",
    memberSince: "Mitglied seit {{date}}",
    tokenActivity: "Token-Aktivität",
    trackedSince: "Erfasst seit {{date}}",
    noTrackedResponses: "Noch keine erfassten Antworten",
    pastYear: "Letzte 365 Tage",
    models: {
      title: "Modelle",
      description: "Anteil aller Antworten nach Modell",
      used_one: "{{count}} genutzt",
      used_other: "{{count}} genutzt",
      empty: "Noch keine Modellaktivität.",
      responsesLabel: "Antworten",
    },
  },
  heatmap: {
    gridLabel: "Token-Aktivität von {{name}} im letzten Jahr",
    dayLabel: "{{date}}: {{tokens}} Chat-Tokens, {{responses}} Antworten",
    tooltipTokens: "{{tokens}} Tokens am {{date}}",
    tooltipResponses_one: "{{formatted}} Antwort",
    tooltipResponses_other: "{{formatted}} Antworten",
  },
};
