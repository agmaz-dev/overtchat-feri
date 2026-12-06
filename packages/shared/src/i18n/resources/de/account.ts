import type { Translation } from "../../catalog";

export const account: Translation["account"] = {
  title: "Sicherheit",
  signedInAs: "Angemeldet als <email>{{email}}</email>.",
  sso: {
    title: "Anmeldung",
    descriptionWithProvider:
      "Du meldest dich über {{provider}} an. Passwort und Anmeldeschutz werden dort verwaltet.",
    descriptionDefault:
      "Du meldest dich über deinen Identitätsanbieter an. Passwort und Anmeldeschutz werden dort verwaltet.",
  },
  password: {
    title: "Passwort",
    description: "Wenn du dein Passwort änderst, wirst du in allen anderen Sitzungen abgemeldet.",
    currentLabel: "Aktuelles Passwort",
    newLabel: "Neues Passwort",
    newDescription: "Mindestens 8 Zeichen.",
    updated: "Passwort geändert",
    submit: "Passwort ändern",
    changeFailed: "Passwort konnte nicht geändert werden",
  },
  twoFactor: {
    title: "Zwei-Faktor-Authentifizierung",
    descriptionRequired: "Administratoren auf diesem Server müssen die Zwei-Faktor-Authentifizierung nutzen.",
    descriptionRecommended:
      "Empfohlen. Nach dem Passwort fragt die Anmeldung zusätzlich nach einem Code aus einer Authenticator-App.",
    statusTitle: "Status",
    loadError: "Zwei-Faktor-Status konnte nicht geladen werden.",
    backupCodesIntro: "Deine alten Backup-Codes funktionieren nicht mehr. Bewahre diese sicher auf.",
    authenticatorTitle: "Authenticator-App",
    enabledDescription:
      "An. Wenn du dich irgendwo neu anmeldest, kannst du das auch auf einem Gerät bestätigen, auf dem du bereits angemeldet bist. Bewahre deine Backup-Codes sicher auf, falls du dein Gerät verlierst.",
    newBackupCodes: "Neue Backup-Codes",
    turnOff: "Ausschalten",
    enabledToast: "Zwei-Faktor-Authentifizierung ist an",
    off: "Aus",
    setUp: "Einrichten",
    disabledToast: "Zwei-Faktor-Authentifizierung ist aus",
    confirm: {
      passwordLabel: "Dein Passwort",
      backupCodes: {
        title: "Neue Backup-Codes",
        description: "Deine aktuellen Backup-Codes funktionieren dann nicht mehr.",
        submit: "Neue Codes erstellen",
        pending: "Wird erstellt…",
        error: "Backup-Codes konnten nicht erstellt werden.",
      },
      disable: {
        title: "Zwei-Faktor ausschalten",
        description:
          "Zur Anmeldung reicht dann dein Passwort. Dein Authenticator-Eintrag und die Backup-Codes funktionieren nicht mehr.",
        submit: "Ausschalten",
        pending: "Wird ausgeschaltet…",
        error: "Zwei-Faktor konnte nicht ausgeschaltet werden.",
      },
    },
  },
  mobile: {
    sso: {
      defaultProvider: "deinen Identitätsanbieter",
      description: "Passwort und Anmeldeschutz werden dort verwaltet.",
      signedInWith: "Du meldest dich an über",
    },
    password: {
      newHint: "8–128 Zeichen.",
      confirmLabel: "Neues Passwort bestätigen",
      errors: {
        currentRequired: "Gib dein aktuelles Passwort ein.",
        invalidLength: "Das neue Passwort muss 8–128 Zeichen haben.",
        mismatch: "Die neuen Passwörter stimmen nicht überein.",
        changeFailed: "Passwort konnte nicht geändert werden.",
      },
    },
    twoFactor: {
      on: "An",
      manageTitle: "Zwei-Faktor verwalten",
      manageDetail: "Authenticator-App im Browser einrichten oder ausschalten.",
    },
    emailLabel: "E-Mail",
  },
};
