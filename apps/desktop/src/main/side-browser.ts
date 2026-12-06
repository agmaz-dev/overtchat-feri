// OvertChat Feri: a browser panel on the right side of the main window. Links
// from the chat open here, and the Mac tools MCP server asks for pages by
// writing their address to `browser-open` in its folder.
import { app, shell, WebContentsView, type BrowserWindow } from "electron";
import { existsSync, readFileSync, rmSync, watch, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const BAR_HEIGHT = 48;
const TOOLS_DIR = path.join(os.homedir(), ".local", "share", "overtchat", "mac-tools");
const REQUEST = path.join(TOOLS_DIR, "browser-open");
/** Tells the MCP server that this app shows pages itself. */
const MARKER = path.join(TOOLS_DIR, "browser-panel");

const BAR_HTML = `<!doctype html><meta charset="utf-8"><style>
:root{color-scheme:light dark}
body{margin:0;height:${BAR_HEIGHT}px;display:flex;gap:6px;align-items:center;padding:0 8px;
box-sizing:border-box;font:13px system-ui;background:Canvas;color:CanvasText;
border-left:1px solid GrayText;border-bottom:1px solid GrayText}
a{color:inherit;text-decoration:none;padding:4px 8px;border-radius:6px}
a:hover{background:#8883}
form{flex:1;display:flex}
input{flex:1;min-width:0;padding:5px 10px;border-radius:8px;border:1px solid #8886;background:transparent;color:inherit}
</style>
<a href="feri:back" title="Zurück">←</a><a href="feri:reload" title="Neu laden">↻</a>
<form action="feri:go"><input name="u" id="u" spellcheck="false"></form>
<a href="feri:external" title="Im Browser öffnen">↗</a><a href="feri:close" title="Schließen">✕</a>`;

interface Panel {
  win: BrowserWindow;
  bar: WebContentsView;
  page: WebContentsView;
  cssKey: string | null;
  layout: () => void;
}

let panel: Panel | null = null;

const secure = { sandbox: true, contextIsolation: true, nodeIntegration: false } as const;

function panelWidth(win: BrowserWindow): number {
  return Math.round(win.getContentBounds().width * 0.46);
}

/** Narrows the chat so the panel sits beside it instead of covering it. */
async function narrowChat(current: Panel): Promise<void> {
  const contents = current.win.webContents;
  const width = Math.ceil(panelWidth(current.win) / contents.getZoomFactor());
  const previous = current.cssKey;
  // The transform makes body the containing block for fixed overlays too.
  current.cssKey = await contents.insertCSS(
    `body{width:calc(100vw - ${width}px)!important;height:100vh!important;overflow:hidden;transform:translateZ(0)}`,
  );
  if (previous) await contents.removeInsertedCSS(previous);
}

function close(): void {
  const current = panel;
  if (!current) return;
  panel = null;
  if (current.win.isDestroyed()) return;
  current.win.off("resize", current.layout);
  current.win.contentView.removeChildView(current.bar);
  current.win.contentView.removeChildView(current.page);
  current.bar.webContents.close();
  current.page.webContents.close();
  if (current.cssKey) void current.win.webContents.removeInsertedCSS(current.cssKey);
}

function barCommand(current: Panel, url: URL): void {
  const contents = current.page.webContents;
  if (url.pathname === "close") close();
  if (url.pathname === "reload") contents.reload();
  if (url.pathname === "back" && contents.navigationHistory.canGoBack()) contents.navigationHistory.goBack();
  if (url.pathname === "external") {
    const address = contents.getURL();
    if (/^(https?|file):/.test(address)) void shell.openExternal(address);
  }
  if (url.pathname === "go") {
    const typed = (url.searchParams.get("u") ?? "").trim();
    if (!typed) return;
    const address = /^https?:\/\//i.test(typed) ? typed : `https://${typed}`;
    void contents.loadURL(address).catch(() => undefined);
  }
}

function create(win: BrowserWindow): Panel {
  const bar = new WebContentsView({ webPreferences: { ...secure, partition: "feri-bar" } });
  // Its own session: pages never see the sign-in for the OvertChat server.
  const page = new WebContentsView({ webPreferences: { ...secure, partition: "persist:feri-browser" } });
  page.setBackgroundColor("#ffffff");
  page.webContents.session.setPermissionRequestHandler((_contents, _permission, done) => done(false));
  page.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void page.webContents.loadURL(url).catch(() => undefined);
    return { action: "deny" };
  });

  const current: Panel = {
    win,
    bar,
    page,
    cssKey: null,
    layout: () => {
      const { width, height } = win.getContentBounds();
      const w = panelWidth(win);
      bar.setBounds({ x: width - w, y: 0, width: w, height: BAR_HEIGHT });
      page.setBounds({ x: width - w, y: BAR_HEIGHT, width: w, height: height - BAR_HEIGHT });
      void narrowChat(current);
    },
  };

  bar.webContents.on("will-navigate", (event, url) => {
    event.preventDefault();
    if (url.startsWith("feri:")) barCommand(current, new URL(url));
  });
  const showAddress = () => {
    const address = JSON.stringify(page.webContents.getURL());
    void bar.webContents.executeJavaScript(`document.getElementById("u").value=${address}`).catch(() => undefined);
  };
  page.webContents.on("did-navigate", showAddress);
  page.webContents.on("did-navigate-in-page", showAddress);
  bar.webContents.on("did-finish-load", showAddress);
  void bar.webContents.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(BAR_HTML)}`);

  win.contentView.addChildView(bar);
  win.contentView.addChildView(page);
  win.on("resize", current.layout);
  win.webContents.once("did-navigate", close);
  win.once("closed", () => {
    if (panel === current) panel = null;
  });
  current.layout();
  return current;
}

export const TOGGLE_URL = "feri-browser://toggle";

/** Opens the panel with a start page, or closes it when it is open. */
export function toggleSideBrowser(win: BrowserWindow): void {
  if (panel) close();
  else showInSideBrowser(win, "https://duckduckgo.com/");
}

/** A button in the chat window that opens and closes the panel. */
export function addPanelButton(win: BrowserWindow): void {
  const script = `(() => {
    if (document.getElementById("feri-browser-button")) return;
    const b = document.createElement("button");
    b.id = "feri-browser-button";
    b.textContent = "🌐 Browser";
    b.title = "Browser rechts öffnen/schließen";
    b.style.cssText = "position:fixed;top:10px;right:14px;z-index:2147483647;padding:5px 12px;border-radius:8px;border:1px solid #8886;background:Canvas;color:CanvasText;font:13px system-ui;cursor:pointer;-webkit-app-region:no-drag";
    b.onclick = () => window.open("${TOGGLE_URL}");
    document.body.appendChild(b);
  })()`;
  const inject = () => void win.webContents.executeJavaScript(script).catch(() => undefined);
  win.webContents.on("did-finish-load", inject);
  inject();
}

/** Opens an http(s) or local page in the panel of this window. */
export function showInSideBrowser(win: BrowserWindow, url: string): void {
  if (!/^(https?|file):/i.test(url)) return;
  if (panel && panel.win !== win) close();
  panel ??= create(win);
  void panel.page.webContents.loadURL(url).catch(() => undefined);
}

/** Shows the pages the Mac tools server asks for. */
export function watchSideBrowserRequests(window: () => BrowserWindow | null): void {
  if (process.platform !== "darwin" || !existsSync(TOOLS_DIR)) return;
  writeFileSync(MARKER, String(process.pid));
  app.on("will-quit", () => rmSync(MARKER, { force: true }));
  rmSync(REQUEST, { force: true });
  watch(TOOLS_DIR, (_event, name) => {
    if (name !== path.basename(REQUEST) || !existsSync(REQUEST)) return;
    const url = readFileSync(REQUEST, "utf8").trim();
    rmSync(REQUEST, { force: true });
    const win = window();
    if (!win) return;
    win.show();
    showInSideBrowser(win, url);
  });
}
