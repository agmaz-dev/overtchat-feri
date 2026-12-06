import type { Translation } from "../../catalog";

export const profile: Translation["profile"] = {
  title: "Profil",
  description: "Lege fest, wie andere Personen auf diesem Server dich sehen.",
  viewActivity: "Aktivitätsprofil ansehen",
  identity: {
    title: "Identität",
    description: "Dein Profil ist in der Rangliste und auf den Aktivitätsseiten sichtbar.",
  },
  preview: {
    title: "Vorschau",
    description: "Aktualisiert sich beim Bearbeiten.",
    subtitle: "Aktivitätsprofil",
  },
  displayName: {
    title: "Anzeigename",
    description: "Der Name, unter dem andere dich erkennen sollen.",
  },
  avatarUrl: {
    title: "Avatar-URL",
    description: "Optional. Direkter Link zu einem Bild.",
  },
  updated: "Profil aktualisiert",
  save: "Profil speichern",
  errors: {
    nameRequired: "Anzeigename ist erforderlich.",
    invalidAvatarUrl: "Die Avatar-URL muss mit http:// oder https:// beginnen.",
    updateFailed: "Profil konnte nicht aktualisiert werden.",
  },
  mobile: {
    identityDescription: "Für Personen auf diesem Server sichtbar.",
    avatarUrlHint: "Optionaler direkter Link zu einem Bild.",
    saved: "Profil gespeichert",
    errors: {
      nameRequired: "Gib einen Anzeigenamen ein.",
      invalidAvatarUrl: "Verwende eine HTTP- oder HTTPS-Bild-URL.",
      saveFailed: "Dein Profil konnte nicht gespeichert werden.",
    },
  },
};
