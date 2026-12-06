# OvertChat Feri – Projektstand

Fork von yoloyash/overtchat (MIT), angepasst für Feridun. Ziel-Repo: agmaz-dev/overtchat-feri (privat).

## Stand (2026-12-06)
- Deutsch komplett als neue Sprache `de` ergänzt und als Standard gesetzt (`packages/shared/src/i18n/`).
  - Alle 21 Namensräume in `resources/de/` übersetzt (Web, Desktop, Handy-App teilen dieselben Texte).
  - Fallback bei unbekannter Systemsprache: Deutsch.
  - Android/iOS-Berechtigungstexte in `apps/mobile/app.json` auf Deutsch.
- Tests angepasst (Englisch-Wortlaut-Tests setzen `en` explizit); `packages/shared` 61/61 grün, `npm run typecheck` (alle 10 Pakete) grün.
- Basis-Version: Upstream-Commit 33b714f3 (App 0.38.0).

## Versionen
- Node 24 (Docker-Image node:24-bookworm zum Testen, lokal kein Node installiert), npm 10.9.8 laut packageManager.

## Offene Punkte
- (erledigt 2026-12-06) Repo agmaz-dev/overtchat-feri privat angelegt und gepusht (Branch main), Upstream als Remote `upstream`.
- Claude und ChatGPT als normale Chat-Modelle über die Abos (Claude Code / Codex CLI) – keine Agenten.
- Experimentelle Antigravity-Brücke (macOS-Bedienungshilfen).
- Server-Image, Desktop-App und APK aus diesem Repo bauen.
