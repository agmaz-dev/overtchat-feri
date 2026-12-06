import type { Translation } from "../../catalog";

export const users: Translation["users"] = {
  page: {
    title: "Benutzer",
    description: "Verwalte, wer sich an diesem Server anmelden darf.",
    addUser: "Benutzer hinzufügen",
  },
  list: {
    title: "Personen",
    configured_one: "{{count}} Benutzer eingerichtet.",
    configured_other: "{{count}} Benutzer eingerichtet.",
    columns: {
      name: "Name",
      email: "E-Mail",
      role: "Rolle",
      twoFactor: "Zwei-Faktor",
      created: "Erstellt",
      actions: "Aktionen",
    },
    roleForLabel: "Rolle für {{email}}",
    twoFactorOn: "An",
    twoFactorOff: "Aus",
    currentUser: "Aktueller Benutzer",
    resetPassword: "Passwort zurücksetzen",
    resetTwoFactor: "Zwei-Faktor zurücksetzen",
  },
  roles: {
    user: "Benutzer",
    admin: "Admin",
  },
  toast: {
    deletedTitle: "Benutzer gelöscht",
    deleteErrorFallback: "Benutzer konnte nicht gelöscht werden.",
    adminGrantedTitle: "Administratorrechte vergeben",
    adminRemovedTitle: "Administratorrechte entzogen",
    roleChangeErrorFallback: "Die Rolle konnte nicht geändert werden.",
    createdTitle: "Benutzer erstellt",
    createErrorFallback: "Benutzer konnte nicht erstellt werden",
    passwordResetTitle: "Passwort zurückgesetzt",
    passwordResetDescription: "{{email}} wurde auf allen Geräten abgemeldet.",
    twoFactorResetTitle: "Zwei-Faktor zurückgesetzt",
    twoFactorResetDescription: "{{email}} kann sich mit dem Passwort anmelden und es neu einrichten.",
  },
  roleDialog: {
    grantTitle: "Administratorrechte vergeben?",
    removeTitle: "Administratorrechte entziehen?",
    grantDescription:
      "<email>{{email}}</email> kann dann Benutzer, Modelle und Agent-Arbeitsbereiche verwalten, einschließlich Code ausführen und SSH-Verbindungen von diesem Server aus öffnen. Die Person wird auf allen Geräten abgemeldet.",
    removeDescription:
      "<email>{{email}}</email> verliert die Administratorfunktionen. Laufende Agent-Ausführungen werden gestoppt. Die Person wird auf allen Geräten abgemeldet.",
    makeAdmin: "Zum Admin machen",
    makeUser: "Zum Benutzer machen",
  },
  deleteDialog: {
    title: "Benutzer löschen?",
    description:
      "<email>{{email}}</email> kann sich dann nicht mehr anmelden. Vorhandene Chats und Projekte werden nicht gelöscht.",
  },
  addDialog: {
    ssoDescription: "Die Person meldet sich über {{provider}} mit dieser E-Mail-Adresse an.",
    passwordDescription: "Teile das Passwort auf anderem Weg mit. Es kann später geändert werden.",
    passwordLabel: "Passwort",
    nameLabel: "Name",
    emailLabel: "E-Mail",
    roleLabel: "Rolle",
    roleAriaLabel: "Rolle",
  },
  resetPasswordDialog: {
    description:
      "Lege ein neues Passwort für {{email}} fest. Die Person wird auf allen Geräten abgemeldet. Teile das Passwort vertraulich mit; es kann in den Sicherheitseinstellungen geändert werden.",
    currentPasswordLabel: "Dein aktuelles Passwort",
    replacementPasswordLabel: "Neues Passwort",
    confirmPasswordLabel: "Neues Passwort bestätigen",
    mismatchError: "Die neuen Passwörter stimmen nicht überein.",
    errorFallback: "Passwort konnte nicht zurückgesetzt werden.",
    networkError: "Passwort konnte nicht zurückgesetzt werden. Prüfe deine Verbindung und versuch es erneut.",
    resetting: "Wird zurückgesetzt…",
    title: "Passwort zurücksetzen",
    submit: "Passwort zurücksetzen",
  },
  resetTwoFactorDialog: {
    description:
      "Authenticator und Backup-Codes von {{email}} entfernen, zum Beispiel nach dem Verlust des Handys. Die Person wird auf allen Geräten abgemeldet und kann Zwei-Faktor in den Sicherheitseinstellungen neu einrichten.",
    errorFallback: "Zwei-Faktor konnte nicht zurückgesetzt werden.",
    networkError: "Zwei-Faktor konnte nicht zurückgesetzt werden. Prüfe deine Verbindung und versuch es erneut.",
    title: "Zwei-Faktor zurücksetzen",
    submit: "Zwei-Faktor zurücksetzen",
    currentPasswordLabel: "Dein aktuelles Passwort",
    resetting: "Wird zurückgesetzt…",
  },
  mobile: {
    roles: {
      administrator: "Administrator",
    },
    list: {
      searchLabel: "Personen suchen",
      emptyTitle: "Keine passenden Personen",
      emptyDetail: "Versuch einen anderen Namen oder eine andere E-Mail-Adresse.",
    },
    detail: {
      fallbackTitle: "Benutzer",
      notFound: "Benutzer existiert nicht mehr.",
      roleSelfAdmin: "Administrator · Du",
      selfPasswordHint: "Dein eigenes Passwort änderst du in den Sicherheitseinstellungen.",
      accountSection: "Konto",
      createdLabel: "Erstellt",
      roleLabel: "Rolle",
    },
    create: {
      passwordDescription:
        "Teile das Startpasswort vertraulich mit. Es kann in den Sicherheitseinstellungen geändert werden.",
      initialPasswordLabel: "Startpasswort",
      submit: "Benutzer erstellen",
      backToUsers: "Zurück zu den Benutzern",
      errors: {
        nameAndEmailRequired: "Gib einen Namen und eine E-Mail-Adresse ein.",
        invalidPasswordLength: "Das Startpasswort muss 8–128 Zeichen haben.",
        createFailed: "Benutzer konnte nicht erstellt werden.",
      },
      created: "Benutzer erstellt",
    },
    roleDialog: {
      grantMessage:
        "{{email}} kann dann diesen Server, Benutzer und Coding-Agenten verwalten. Die Person wird auf allen Geräten abgemeldet.",
      removeMessage:
        "{{email}} verliert die Administratorfunktionen, laufende Agent-Ausführungen werden gestoppt und die Person wird auf allen Geräten abgemeldet.",
      confirm: "Rolle ändern",
      updated: "Rolle aktualisiert",
    },
    resetPassword: {
      description:
        "Der Benutzer wird auf allen Geräten abgemeldet. Teile das neue Passwort vertraulich mit.",
      submit: "Benutzerpasswort zurücksetzen",
      errors: {
        invalidLength: "Das Passwort muss 8–128 Zeichen haben.",
        mismatch: "Die neuen Passwörter stimmen nicht überein.",
        failed: "Passwort konnte nicht zurückgesetzt werden.",
        currentRequired: "Gib dein aktuelles Passwort ein.",
      },
    },
    deleteDialog: {
      action: "Benutzer löschen",
      message:
        "{{email}} kann sich dann nicht mehr anmelden. Vorhandene Chats und Projekte werden nicht gelöscht.",
      failed: "Benutzer konnte nicht gelöscht werden.",
    },
  },
};
