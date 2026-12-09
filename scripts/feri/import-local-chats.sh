#!/bin/bash
set -euo pipefail
umask 077

backup=${1:?Pfad für einen neuen Sicherungsordner angeben}
docker=${OVERTCHAT_DOCKER_BIN:-/usr/local/bin/docker}
node=/opt/homebrew/opt/node@22/bin/node
root=$(cd "$(dirname "$0")/../.." && pwd)

mkdir "$backup"
backup=$(cd "$backup" && pwd)
# SQLite's online backup includes committed WAL data while Docker remains up.
"$docker" exec overtchat-app node -e '
const fs = require("node:fs");
const path = require("node:path");
const Database = require(require.resolve("better-sqlite3", { paths: ["/app/apps/web", "/app"] }));
const directory = fs.mkdtempSync("/tmp/overtchat-local-backup-");
const output = path.join(directory, "chat.db");
new Database("/app/data/chat.db", { readonly: true, fileMustExist: true })
  .backup(output)
  .then(() => fs.createReadStream(output).pipe(process.stdout))
  .catch(error => { console.error(error.message); process.exitCode = 1; });
' > "$backup/chat.db"

for item in uploads feri-settings.json; do
  if "$docker" exec overtchat-app test -e "/app/data/$item"; then
    "$docker" cp "overtchat-app:/app/data/$item" "$backup/$item"
  fi
done

cd "$root"
"$node" - "$backup/chat.db" <<'JS'
const Database = require("better-sqlite3");
const db = new Database(process.argv[2], { readonly: true, fileMustExist: true });
if (db.pragma("integrity_check", { simple: true }) !== "ok") throw Error("SQLite-Sicherung beschädigt");
const owners = db.prepare("SELECT role, banned FROM user").all();
if (owners.length !== 1 || owners[0].role !== "admin" || owners[0].banned) {
  throw Error("Die Sicherung muss genau einen aktiven Administrator enthalten");
}
JS
