// Vorschau-Skripte (in die laufende OvertChat-Seite eingespielt), chronologisch.
// Enthalten die exakten App-Klassen/Bausteine als Vorlage für den Einbau.

const nav=document.querySelector('nav[aria-label="Einstellungen"]');
const tpl=nav.querySelector('a[href="/settings/services"]');
const icons={
 hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
 cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'};
function mk(label,href,icon){const a=tpl.cloneNode(true);a.setAttribute('href',href);a.removeAttribute('aria-current');a.dataset.vorschau='1';
 const svg=a.querySelector('svg');svg.innerHTML=icons[icon];svg.setAttribute('class','lucide size-3.5 shrink-0');
 a.querySelectorAll('span').forEach((s,i)=>{if(i>0)s.remove()});a.querySelector('span').textContent=label;
 a.addEventListener('click',e=>e.preventDefault());return a;}
nav.querySelectorAll('[data-vorschau]').forEach(x=>x.remove());
const models=nav.querySelector('a[href="/settings/models"]');
const l1=mk('Lokale Modelle','#lokal','hdd'), l2=mk('OpenRouter','#openrouter','globe');
models.after(l1); l1.after(l2);
const fz=mk('Fernzugriff','#fernzugriff','cloud'); tpl.after(fz);
[...nav.querySelectorAll('a')].map(a=>a.textContent.trim()).join(' | ')

// ---------------------------------------------

const main=document.querySelector('main');const sec=[...main.querySelectorAll('section, [role=region], header')].map(e=>e.tagName+' '+e.className.slice(0,200));
const row=[...main.querySelectorAll('*')].find(e=>e.textContent.trim().startsWith('nemotron-3.5-super-vl:free')&&e.querySelector('button')&&e.children.length>1);
JSON.stringify({sec, scrollParent: main.querySelector('h1')?.closest('div[class*=overflow]')?.className, h1: main.querySelector('h1')?.parentElement?.parentElement?.outerHTML.slice(0,1800), row: row?.outerHTML.length})

// ---------------------------------------------

const main=document.querySelector('main');const sec=[...main.querySelectorAll('section, [role=region], header')].map(e=>e.tagName+' '+e.className.slice(0,200));
const row=[...main.querySelectorAll('*')].find(e=>e.textContent.trim().startsWith('nemotron-3.5-super-vl:free')&&e.querySelector('button')&&e.children.length>1);
JSON.stringify({sec, scrollParent: main.querySelector('h1')?.closest('div[class*=overflow]')?.className, h1: main.querySelector('h1')?.parentElement?.parentElement?.outerHTML.slice(0,1800), row: row?.outerHTML.length})

// ---------------------------------------------

const strip=h=>h.replace(/<path[^>]*>|<\/path>|<rect[^>]*>|<\/rect>|<circle[^>]*>|<\/circle>|<line[^>]*>|<\/line>|<polyline[^>]*>|<\/polyline>/g,'');
const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const inp=sc.querySelector('input[placeholder="Modelle suchen"]');
const sw=sc.querySelector('[role=switch], button[data-slot=switch]');
const name=[...sc.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='nemotron-3.5-super-vl:free');
let row=name;while(row&&!(row.parentElement&&row.parentElement.className.includes('divide-y'))&&row!==sc)row=row.parentElement;
JSON.stringify({inp:strip(inp.parentElement.outerHTML), cnt:strip(sc.querySelector('input[placeholder="Modelle suchen"]').closest('div').parentElement.parentElement.outerHTML).slice(0,800), row:strip(row.outerHTML).slice(0,7000)})

// ---------------------------------------------

const strip=h=>h.replace(/<(path|rect|circle|line|polyline|polygon|ellipse)[^>]*>(<\/\1>)?/g,'');
const b=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()==='Bearbeiten');
let r=b;for(let i=0;i<12&&r;i++){if(r.textContent.includes('nemotron')&&r.textContent.includes('Löschen')&&r.textContent.includes('Aufgabe'))break;r=r.parentElement}
const top=r.parentElement;JSON.stringify({parentCls:top.className, row:strip(r.outerHTML)})

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',down:'<path d="m6 9 6 6 6-6"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/80">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50">${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive">${ic?svg(ic):''}${t}</button>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2 @2xl:min-w-16"><span class="hidden text-xs text-muted-foreground @2xl:inline">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const sel=t=>`<button type="button" data-slot="select-trigger" data-size="default" class="flex items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap motion-colors outline-none select-none data-[size=default]:h-8 dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 w-full"><span class="flex flex-1 text-left">${t}</span>${svg('down','size-4 text-muted-foreground')}</button>`;
const inp=(ph,v,mono)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base motion-colors outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 ${mono?'font-mono':''}">`;
const search=ph=>`<div class="flex flex-wrap items-center justify-between gap-3"><div class="relative max-w-md flex-1">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base motion-colors outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div></div>`;
const mrow=(ini,name,chips,meta,id,right)=>`<div class="grid gap-3 py-3 @xl:grid-cols-[minmax(0,1fr)_auto] @xl:items-center"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${ini}</div><div class="min-w-0 flex-1"><div class="flex min-w-0 flex-wrap items-center gap-2"><span class="min-w-0 truncate text-sm font-medium text-foreground">${name}</span>${chips}</div><div class="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">${meta}</div><div class="mt-1 truncate font-mono text-xs text-muted-foreground">${id}</div></div></div><div class="flex flex-wrap items-center gap-2 justify-self-end @xl:flex-nowrap">${right}</div></div>`;
const mlist=(...r)=>`<div class="@container divide-y divide-border/70 border-y">${r.join('')}</div>`;
const sep='<div class="h-6 w-px bg-border" aria-hidden="true"></div>';
const G='#4ade80',Y='#fbbf24',N='rgba(160,160,170,.45)';
const meta=(a,b)=>`<span>${a}</span><span aria-hidden="true" class="text-muted-foreground/50">/</span><span>${b}</span>`;
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',mlist(
mrow('QW','Qwen3 30B A3B',chip('Werkzeuge')+chip('Denkt nach')+chip('Code'),meta('Qwen','huggingface.co')+'<span>· 17 GB</span>','mlx-community/Qwen3-30B-A3B-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('GE','Gemma 3 27B',chip('Bilder sehen')+chip('Werkzeuge'),meta('Google','huggingface.co')+'<span>· 16 GB</span>','mlx-community/gemma-3-27b-it-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('OA','gpt-oss 120B',chip('Werkzeuge')+chip('Denkt nach')+chip('Code'),meta('OpenAI','huggingface.co')+'<span>· 63 GB</span>','mlx-community/gpt-oss-120b-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')))),
sec('Geladen','Diese Modelle stehen im Chat zur Auswahl.',mlist(
mrow('QW','Qwen2.5 VL 7B',chip('Bilder sehen'),meta('Qwen','lokal')+'<span>· 5 GB</span>','mlx-community/Qwen2.5-VL-7B-Instruct-4bit',sw(true)+sep+bG('Löschen','trash')))),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+mlist(
mrow('MI','Mistral Small 3.2 24B',chip('Bilder sehen')+chip('Werkzeuge'),meta('Mistral','huggingface.co')+'<span>· 14 GB</span>','mlx-community/Mistral-Small-3.2-24B-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('WH','Whisper Large v3 Turbo',chip('Sprache → Text'),meta('OpenAI','huggingface.co')+'<span>· 1,6 GB</span>','mlx-community/whisper-large-v3-turbo',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('DS','DeepSeek V3.1',chip('Werkzeuge')+chip('Denkt nach'),meta('DeepSeek','huggingface.co')+'<span>· 380 GB</span>','mlx-community/DeepSeek-V3.1-4bit',pill('Zu groß',N)+sep+bO('Trotzdem laden','dl'))))],
openrouter:[head('OpenRouter','Hunderte Online-Modelle über einen API-Schlüssel. Du zahlst nur, was du nutzt.'),
sec('Verbindung','Der Schlüssel bleibt auf diesem Server.',rows(row('API-Schlüssel','Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a',1)),row('Status','',pill('Verbunden',G)))+`<div class="flex flex-wrap items-center justify-end gap-2 py-1">${bO('Verbindung testen')}${bP('Speichern')}</div>`),
sec('Werkzeuge','Gilt für alle Modelle, online und lokal.',rows(row('Ohne Rückfrage ausführen','An: Modelle nutzen Dateien, Browser, Mac-Befehle und MCP sofort, ohne Freigabe.',sw(true)))),
sec('Modelle','Eingeschaltete Modelle erscheinen in der Modellauswahl im Chat.',search('OpenRouter-Modelle suchen, z. B. claude, gemini')+mlist(
mrow('AN','claude-sonnet-4.5',chip('Werkzeuge')+chip('Bilder sehen')+chip('Denkt nach'),meta('OpenRouter','anthropic')+'<span>· $3 / $15 pro 1 Mio. Token</span>','anthropic/claude-sonnet-4.5',sw(true)),
mrow('GO','gemini-2.5-pro',chip('Werkzeuge')+chip('Bilder sehen')+chip('Denkt nach'),meta('OpenRouter','google')+'<span>· $1,25 / $10 pro 1 Mio. Token</span>','google/gemini-2.5-pro',sw(true)),
mrow('OA','gpt-5',chip('Werkzeuge')+chip('Bilder sehen')+chip('Code'),meta('OpenRouter','openai')+'<span>· $1,25 / $10 pro 1 Mio. Token</span>','openai/gpt-5',sw(false)),
mrow('DS','deepseek-chat-v3.1',chip('Werkzeuge')+chip('Code'),meta('OpenRouter','deepseek')+'<span>· $0,20 / $0,80 pro 1 Mio. Token</span>','deepseek/deepseek-chat-v3.1',sw(false)),
mrow('NV','nemotron-3.5-super-vl:free',chip('Bilder sehen')+chip('Werkzeuge'),meta('OpenRouter','nvidia')+'<span>· kostenlos</span>','nvidia/nemotron-3.5-super-vl:free',sw(true))))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const act=nav.querySelector('a[aria-current="page"]');const ACT=act.className, OFF=nav.querySelector('a:not([aria-current])').className;
nav.querySelectorAll('[data-vorschau]').forEach(x=>x.remove());sc.querySelectorAll('[data-vorschau-page]').forEach(x=>x.remove());
const tpl=nav.querySelector('a[href="/settings/services"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const m=nav.querySelector('a[href="/settings/models"]');const a1=mk('Lokale Modelle','lokal','hdd'),a2=mk('OpenRouter','openrouter','globe'),a3=mk('Fernzugriff','fernzugriff','cloud');m.after(a1);a1.after(a2);tpl.after(a3);
const page=document.createElement('div');page.dataset.vorschauPage='1';page.className=orig.className;sc.appendChild(page);page.style.display='none';
window.__show=show;function show(k){orig.style.display='none';page.style.display='';page.innerHTML=P[k].join('');sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});}
show('lokal');return 'ok';})()

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',down:'<path d="m6 9 6 6 6-6"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/80">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50">${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive">${ic?svg(ic):''}${t}</button>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2 @2xl:min-w-16"><span class="hidden text-xs text-muted-foreground @2xl:inline">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const sel=t=>`<button type="button" data-slot="select-trigger" data-size="default" class="flex items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap motion-colors outline-none select-none data-[size=default]:h-8 dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 w-full"><span class="flex flex-1 text-left">${t}</span>${svg('down','size-4 text-muted-foreground')}</button>`;
const inp=(ph,v,mono)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base motion-colors outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 ${mono?'font-mono':''}">`;
const search=ph=>`<div class="flex flex-wrap items-center justify-between gap-3"><div class="relative max-w-md flex-1">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base motion-colors outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div></div>`;
const mrow=(ini,name,chips,meta,id,right)=>`<div class="grid gap-3 py-3 @xl:grid-cols-[minmax(0,1fr)_auto] @xl:items-center"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${ini}</div><div class="min-w-0 flex-1"><div class="flex min-w-0 flex-wrap items-center gap-2"><span class="min-w-0 truncate text-sm font-medium text-foreground">${name}</span>${chips}</div><div class="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">${meta}</div><div class="mt-1 truncate font-mono text-xs text-muted-foreground">${id}</div></div></div><div class="flex flex-wrap items-center gap-2 justify-self-end @xl:flex-nowrap">${right}</div></div>`;
const mlist=(...r)=>`<div class="@container divide-y divide-border/70 border-y">${r.join('')}</div>`;
const sep='<div class="h-6 w-px bg-border" aria-hidden="true"></div>';
const G='#4ade80',Y='#fbbf24',N='rgba(160,160,170,.45)';
const meta=(a,b)=>`<span>${a}</span><span aria-hidden="true" class="text-muted-foreground/50">/</span><span>${b}</span>`;
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',mlist(
mrow('QW','Qwen3 30B A3B',chip('Werkzeuge')+chip('Denkt nach')+chip('Code'),meta('Qwen','huggingface.co')+'<span>· 17 GB</span>','mlx-community/Qwen3-30B-A3B-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('GE','Gemma 3 27B',chip('Bilder sehen')+chip('Werkzeuge'),meta('Google','huggingface.co')+'<span>· 16 GB</span>','mlx-community/gemma-3-27b-it-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('OA','gpt-oss 120B',chip('Werkzeuge')+chip('Denkt nach')+chip('Code'),meta('OpenAI','huggingface.co')+'<span>· 63 GB</span>','mlx-community/gpt-oss-120b-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')))),
sec('Geladen','Diese Modelle stehen im Chat zur Auswahl.',mlist(
mrow('QW','Qwen2.5 VL 7B',chip('Bilder sehen'),meta('Qwen','lokal')+'<span>· 5 GB</span>','mlx-community/Qwen2.5-VL-7B-Instruct-4bit',sw(true)+sep+bG('Löschen','trash')))),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+mlist(
mrow('MI','Mistral Small 3.2 24B',chip('Bilder sehen')+chip('Werkzeuge'),meta('Mistral','huggingface.co')+'<span>· 14 GB</span>','mlx-community/Mistral-Small-3.2-24B-4bit',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('WH','Whisper Large v3 Turbo',chip('Sprache → Text'),meta('OpenAI','huggingface.co')+'<span>· 1,6 GB</span>','mlx-community/whisper-large-v3-turbo',pill('Läuft flüssig',G)+sep+bO('Laden','dl')),
mrow('DS','DeepSeek V3.1',chip('Werkzeuge')+chip('Denkt nach'),meta('DeepSeek','huggingface.co')+'<span>· 380 GB</span>','mlx-community/DeepSeek-V3.1-4bit',pill('Zu groß',N)+sep+bO('Trotzdem laden','dl'))))],
openrouter:[head('OpenRouter','Hunderte Online-Modelle über einen API-Schlüssel. Du zahlst nur, was du nutzt.'),
sec('Verbindung','Der Schlüssel bleibt auf diesem Server.',rows(row('API-Schlüssel','Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a',1)),row('Status','',pill('Verbunden',G)))+`<div class="flex flex-wrap items-center justify-end gap-2 py-1">${bO('Verbindung testen')}${bP('Speichern')}</div>`),
sec('Werkzeuge','Gilt für alle Modelle, online und lokal.',rows(row('Ohne Rückfrage ausführen','An: Modelle nutzen Dateien, Browser, Mac-Befehle und MCP sofort, ohne Freigabe.',sw(true)))),
sec('Modelle','Eingeschaltete Modelle erscheinen in der Modellauswahl im Chat.',search('OpenRouter-Modelle suchen, z. B. claude, gemini')+mlist(
mrow('AN','claude-sonnet-4.5',chip('Werkzeuge')+chip('Bilder sehen')+chip('Denkt nach'),meta('OpenRouter','anthropic')+'<span>· $3 / $15 pro 1 Mio. Token</span>','anthropic/claude-sonnet-4.5',sw(true)),
mrow('GO','gemini-2.5-pro',chip('Werkzeuge')+chip('Bilder sehen')+chip('Denkt nach'),meta('OpenRouter','google')+'<span>· $1,25 / $10 pro 1 Mio. Token</span>','google/gemini-2.5-pro',sw(true)),
mrow('OA','gpt-5',chip('Werkzeuge')+chip('Bilder sehen')+chip('Code'),meta('OpenRouter','openai')+'<span>· $1,25 / $10 pro 1 Mio. Token</span>','openai/gpt-5',sw(false)),
mrow('DS','deepseek-chat-v3.1',chip('Werkzeuge')+chip('Code'),meta('OpenRouter','deepseek')+'<span>· $0,20 / $0,80 pro 1 Mio. Token</span>','deepseek/deepseek-chat-v3.1',sw(false)),
mrow('NV','nemotron-3.5-super-vl:free',chip('Bilder sehen')+chip('Werkzeuge'),meta('OpenRouter','nvidia')+'<span>· kostenlos</span>','nvidia/nemotron-3.5-super-vl:free',sw(true))))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const act=nav.querySelector('a[aria-current="page"]');const ACT=act.className, OFF=nav.querySelector('a:not([aria-current])').className;
nav.querySelectorAll('[data-vorschau]').forEach(x=>x.remove());sc.querySelectorAll('[data-vorschau-page]').forEach(x=>x.remove());
const tpl=nav.querySelector('a[href="/settings/services"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const m=nav.querySelector('a[href="/settings/models"]');const a1=mk('Lokale Modelle','lokal','hdd'),a2=mk('OpenRouter','openrouter','globe'),a3=mk('Fernzugriff','fernzugriff','cloud');m.after(a1);a1.after(a2);tpl.after(a3);
const page=document.createElement('div');page.dataset.vorschauPage='1';page.className=orig.className;sc.appendChild(page);page.style.display='none';
window.__show=show;function show(k){orig.style.display='none';page.style.display='';page.innerHTML=P[k].join('');sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});}
show('lokal');return 'ok';})()

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2"><span class="text-xs text-muted-foreground">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const inp=(ph,v)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 font-mono">`;
const search=ph=>`<div class="relative max-w-md">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div>`;
const G='#4ade80',N='rgba(160,160,170,.45)';
function table(capCols,valLabel,actW,items){
 const cols=`minmax(0,1fr) repeat(${capCols.length},72px) 84px ${actW}px`;
 const g=`display:grid;grid-template-columns:${cols};column-gap:10px;align-items:center`;
 const hd=`<div class="py-2 text-[11px] font-medium text-muted-foreground" style="${g}"><span>Modell</span>${capCols.map(c=>`<span class="text-center">${c[1]}</span>`).join('')}<span class="text-right">${valLabel}</span><span></span></div>`;
 const body=items.map(m=>`<div class="py-3" style="${g}"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${m.ini}</div><div class="min-w-0"><div class="flex min-w-0 items-center gap-2"><span class="min-w-0 truncate text-sm font-medium text-foreground">${m.n}</span>${m.st||''}</div><div class="mt-1 truncate text-xs text-muted-foreground">${m.o}</div><div class="mt-0.5 truncate font-mono text-xs text-muted-foreground">${m.id}</div></div></div>${capCols.map(c=>`<div class="flex justify-center">${m.c.includes(c[0])?chip(c[1]):'<span class="text-xs text-muted-foreground/40">–</span>'}</div>`).join('')}<div class="text-right text-xs text-muted-foreground tabular-nums">${m.v}</div><div class="flex justify-end">${m.a}</div></div>`).join('');
 return `<div class="divide-y divide-border/70 border-y">${hd}${body}</div>`;}
const LC=[['v','Bilder'],['t','Werkzeuge'],['d','Denken'],['c','Code'],['s','Sprache']];
const OC=LC.slice(0,4);
const lm=(ini,n,o,id,c,gb,fit,a)=>({ini,n,o:o+' · huggingface.co',id,c,v:gb,st:pill(fit?'Läuft flüssig':'Zu groß',fit?G:N),a});
const load=bO('Laden','dl',118), big=bO('Trotzdem laden','dl',118);
const om=(ini,n,o,c,p,on)=>({ini,n,o:'OpenRouter · '+o,id:o+'/'+n,c,v:p,a:sw(on)});
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',table(LC,'Größe',118,[
lm('QW','Qwen3 30B A3B','Qwen','mlx-community/Qwen3-30B-A3B-4bit','tdc','17 GB',1,load),
lm('GE','Gemma 3 27B','Google','mlx-community/gemma-3-27b-it-4bit','vt','16 GB',1,load),
lm('OA','gpt-oss 120B','OpenAI','mlx-community/gpt-oss-120b-4bit','tdc','63 GB',1,load)])),
sec('Geladen','Diese Modelle stehen im Chat zur Auswahl.',table(LC,'Größe',118,[{ini:'QW',n:'Qwen2.5 VL 7B',o:'Qwen · lokal',id:'mlx-community/Qwen2.5-VL-7B-Instruct-4bit',c:'v',v:'5 GB',a:bG('Löschen','trash',118)}])),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+table(LC,'Größe',118,[
lm('MI','Mistral Small 3.2 24B','Mistral','mlx-community/Mistral-Small-3.2-24B-4bit','vt','14 GB',1,load),
lm('WH','Whisper Large v3 Turbo','OpenAI','mlx-community/whisper-large-v3-turbo','s','1,6 GB',1,load),
lm('DS','DeepSeek V3.1','DeepSeek','mlx-community/DeepSeek-V3.1-4bit','td','380 GB',0,big)]))],
openrouter:[head('OpenRouter','Hunderte Online-Modelle über einen API-Schlüssel. Du zahlst nur, was du nutzt.'),
sec('Verbindung','Der Schlüssel bleibt auf diesem Server.',rows(row('API-Schlüssel','Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a')),row('Status','',pill('Verbunden',G)))+`<div class="flex flex-wrap items-center justify-end gap-2 py-1">${bO('Verbindung testen')}${bP('Speichern')}</div>`),
sec('Werkzeuge','Gilt für alle Modelle, online und lokal.',rows(row('Ohne Rückfrage ausführen','An: Modelle nutzen Dateien, Browser, Mac-Befehle und MCP sofort, ohne Freigabe.',sw(true)))),
sec('Modelle','Eingeschaltete Modelle erscheinen in der Modellauswahl im Chat. Preis pro 1 Mio. Token, Eingabe / Ausgabe.',search('OpenRouter-Modelle suchen, z. B. claude, gemini')+table(OC,'Preis',70,[
om('AN','claude-sonnet-4.5','anthropic','vtdc','$3 / $15',true),
om('GO','gemini-2.5-pro','google','vtd','$1,25 / $10',true),
om('OA','gpt-5','openai','vtdc','$1,25 / $10',false),
om('DS','deepseek-chat-v3.1','deepseek','tdc','$0,20 / $0,80',false),
om('NV','nemotron-3.5-super-vl:free','nvidia','vt','kostenlos',true)]))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const ACT=nav.querySelector('a[aria-current="page"]').className, OFF=nav.querySelector('a:not([aria-current])').className;
const tpl=nav.querySelector('a[href="/settings/services"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const m=nav.querySelector('a[href="/settings/models"]');const a1=mk('Lokale Modelle','lokal','hdd'),a2=mk('OpenRouter','openrouter','globe'),a3=mk('Fernzugriff','fernzugriff','cloud');m.after(a1);a1.after(a2);tpl.after(a3);
const page=document.createElement('div');page.className=orig.className;sc.appendChild(page);
window.__show=show;function show(k){orig.style.display='none';page.innerHTML=P[k].join('');sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});document.activeElement&&document.activeElement.blur();}
show('lokal');return 'ok';})()

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2"><span class="text-xs text-muted-foreground">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const inp=(ph,v)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 font-mono">`;
const search=ph=>`<div class="relative max-w-md">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div>`;
const G='#4ade80',N='rgba(160,160,170,.45)';
function table(capCols,valLabel,valW,actW,items){
 const g=`display:grid;grid-template-columns:minmax(0,1fr) repeat(${capCols.length},62px) ${valW}px ${actW}px;column-gap:8px;align-items:center`;
 const hd=`<div class="py-2 text-[11px] font-medium text-muted-foreground" style="${g}"><span>Modell</span>${capCols.map(c=>`<span class="text-center">${c[1]}</span>`).join('')}<span class="text-right">${valLabel}</span><span></span></div>`;
 const body=items.map(m=>`<div class="py-3" style="${g}"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${m.ini}</div><div class="min-w-0"><div class="truncate text-sm font-medium text-foreground">${m.n}</div><div class="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">${m.st||''}<span class="truncate">${m.o}</span></div><div class="mt-0.5 truncate font-mono text-xs text-muted-foreground">${m.id}</div></div></div>${capCols.map(c=>`<div class="flex justify-center">${m.c.includes(c[0])?chip(c[1]):'<span class="text-xs text-muted-foreground/40">–</span>'}</div>`).join('')}<div class="text-right text-xs text-muted-foreground tabular-nums">${m.v}</div><div class="flex justify-end">${m.a}</div></div>`).join('');
 return `<div class="divide-y divide-border/70 border-y">${hd}${body}</div>`;}
const LC=[['v','Bilder'],['t','Werkzeuge'],['d','Denken'],['c','Code'],['s','Sprache']];
const OC=LC.slice(0,4);
const lm=(ini,n,o,id,c,gb,fit,a)=>({ini,n,o,id,c,v:gb,st:pill(fit?'Läuft flüssig':'Zu groß',fit?G:N),a});
const load=bO('Laden','dl',118), big=bO('Trotzdem laden','dl',118);
const om=(ini,n,o,c,p,on)=>({ini,n,o:'OpenRouter · '+o,id:o+'/'+n,c,v:p,a:sw(on)});
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',table(LC,'Größe',56,118,[
lm('QW','Qwen3 30B A3B','Qwen','mlx-community/Qwen3-30B-A3B-4bit','tdc','17 GB',1,load),
lm('GE','Gemma 3 27B','Google','mlx-community/gemma-3-27b-it-4bit','vt','16 GB',1,load),
lm('OA','gpt-oss 120B','OpenAI','mlx-community/gpt-oss-120b-4bit','tdc','63 GB',1,load)])),
sec('Geladen','Diese Modelle stehen im Chat zur Auswahl.',table(LC,'Größe',56,118,[{ini:'QW',n:'Qwen2.5 VL 7B',o:'Qwen · lokal',id:'mlx-community/Qwen2.5-VL-7B-Instruct-4bit',c:'v',v:'5 GB',a:bG('Löschen','trash',118)}])),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+table(LC,'Größe',56,118,[
lm('MI','Mistral Small 3.2 24B','Mistral','mlx-community/Mistral-Small-3.2-24B-4bit','vt','14 GB',1,load),
lm('WH','Whisper Large v3 Turbo','OpenAI','mlx-community/whisper-large-v3-turbo','s','1,6 GB',1,load),
lm('DS','DeepSeek V3.1','DeepSeek','mlx-community/DeepSeek-V3.1-4bit','td','380 GB',0,big)]))],
openrouter:[head('OpenRouter','Hunderte Online-Modelle über einen API-Schlüssel. Du zahlst nur, was du nutzt.'),
sec('Verbindung','Der Schlüssel bleibt auf diesem Server.',rows(row('API-Schlüssel','Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a')),row('Status','',pill('Verbunden',G)))+`<div class="flex flex-wrap items-center justify-end gap-2 py-1">${bO('Verbindung testen')}${bP('Speichern')}</div>`),
sec('Werkzeuge','Gilt für alle Modelle, online und lokal.',rows(row('Ohne Rückfrage ausführen','An: Modelle nutzen Dateien, Browser, Mac-Befehle und MCP sofort, ohne Freigabe.',sw(true)))),
sec('Modelle','Eingeschaltete Modelle erscheinen in der Modellauswahl im Chat. Preis pro 1 Mio. Token, Eingabe / Ausgabe.',search('OpenRouter-Modelle suchen, z. B. claude, gemini')+table(OC,'Preis',96,64,[
om('AN','claude-sonnet-4.5','anthropic','vtdc','$3 / $15',true),
om('GO','gemini-2.5-pro','google','vtd','$1,25 / $10',true),
om('OA','gpt-5','openai','vtdc','$1,25 / $10',false),
om('DS','deepseek-chat-v3.1','deepseek','tdc','$0,20 / $0,80',false),
om('NV','nemotron-3.5-super-vl:free','nvidia','vt','kostenlos',true)]))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const ACT=nav.querySelector('a[aria-current="page"]').className, OFF=nav.querySelector('a:not([aria-current])').className;
const tpl=nav.querySelector('a[href="/settings/services"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const m=nav.querySelector('a[href="/settings/models"]');const a1=mk('Lokale Modelle','lokal','hdd'),a2=mk('OpenRouter','openrouter','globe'),a3=mk('Fernzugriff','fernzugriff','cloud');m.after(a1);a1.after(a2);tpl.after(a3);
const page=document.createElement('div');page.className=orig.className;sc.appendChild(page);
window.__show=show;function show(k){orig.style.display='none';page.innerHTML=P[k].join('');sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});document.activeElement&&document.activeElement.blur();}
show('lokal');return 'ok';})()

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',check:'<path d="M20 6 9 17l-5-5"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const done=(w)=>`<span class="inline-flex items-center justify-center gap-1 text-xs text-muted-foreground" style="width:${w}px">${svg('check','size-3.5')}Eingerichtet</span>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2"><span class="text-xs text-muted-foreground">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const inp=(ph,v)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 font-mono">`;
const search=ph=>`<div class="relative max-w-md">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div>`;
const G='#4ade80',N='rgba(160,160,170,.45)';
function table(capCols,valLabel,valW,actW,items){
 const g=`display:grid;grid-template-columns:minmax(0,1fr) repeat(${capCols.length},68px) ${valW}px ${actW}px;column-gap:8px;align-items:center`;
 const hd=`<div class="py-2 text-[11px] font-medium text-muted-foreground" style="${g}"><span>Modell</span>${capCols.map(c=>`<span class="text-center">${c[1]}</span>`).join('')}<span class="text-right">${valLabel}</span><span></span></div>`;
 const body=items.map(m=>`<div class="py-3" style="${g}"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${m.ini}</div><div class="min-w-0"><div class="truncate text-sm font-medium text-foreground">${m.n}</div><div class="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">${m.st||''}<span class="truncate">${m.o}</span></div><div class="mt-0.5 truncate font-mono text-xs text-muted-foreground">${m.id}</div></div></div>${capCols.map(c=>`<div class="flex justify-center">${m.c.includes(c[0])?chip(c[1]):'<span class="text-xs text-muted-foreground/40">–</span>'}</div>`).join('')}<div class="text-right text-xs text-muted-foreground tabular-nums">${m.v}</div><div class="flex justify-end">${m.a}</div></div>`).join('');
 return `<div class="divide-y divide-border/70 border-y">${hd}${body}</div>`;}
const C=[['v','Bilder'],['t','Werkzeuge'],['d','Denken'],['c','Code']];
const lm=(ini,n,o,id,c,gb,fit,a)=>({ini,n,o,id,c,v:gb,st:pill(fit?'Läuft flüssig':'Zu groß',fit?G:N),a});
const load=bO('Laden','dl',118), big=bO('Trotzdem laden','dl',118);
const om=(ini,n,o,c,p,on)=>({ini,n,o:'OpenRouter · '+o,id:o+'/'+n,c,v:p,a:on?done(110):bO('Hinzufügen','plus',110)});
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet, und können alle Werkzeuge nutzen.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',table(C,'Größe',56,118,[
lm('QW','Qwen3 30B A3B','Qwen','mlx-community/Qwen3-30B-A3B-4bit','tdc','17 GB',1,load),
lm('GE','Gemma 3 27B','Google','mlx-community/gemma-3-27b-it-4bit','vt','16 GB',1,load),
lm('OA','gpt-oss 120B','OpenAI','mlx-community/gpt-oss-120b-4bit','tdc','63 GB',1,load)])),
sec('Geladen','Erscheinen automatisch unter Modelle und im Chat.',table(C,'Größe',56,118,[{ini:'QW',n:'Qwen2.5 VL 7B',o:'Qwen · lokal',id:'mlx-community/Qwen2.5-VL-7B-Instruct-4bit',c:'vt',v:'5 GB',a:bG('Löschen','trash',118)}])),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+table(C,'Größe',56,118,[
lm('MI','Mistral Small 3.2 24B','Mistral','mlx-community/Mistral-Small-3.2-24B-4bit','vt','14 GB',1,load),
lm('QC','Qwen3 Coder 30B','Qwen','mlx-community/Qwen3-Coder-30B-A3B-4bit','tc','17 GB',1,load),
lm('DS','DeepSeek V3.1','DeepSeek','mlx-community/DeepSeek-V3.1-4bit','td','380 GB',0,big)]))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const OR=sec('OpenRouter-Katalog','Mit einem Klick hinzufügen. Jedes Modell kann sofort alle Werkzeuge nutzen. Preis pro 1 Mio. Token, Eingabe / Ausgabe.',
rows(row('API-Schlüssel','Gilt für alle OpenRouter-Modelle. Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a')))+search('OpenRouter-Modelle suchen, z. B. claude, gemini')+table(C,'Preis',96,110,[
om('AN','claude-sonnet-4.5','anthropic','vtdc','$3 / $15',0),
om('GO','gemini-2.5-pro','google','vtd','$1,25 / $10',0),
om('OA','gpt-5','openai','vtdc','$1,25 / $10',0),
om('DS','deepseek-chat-v3.1','deepseek','tdc','$0,20 / $0,80',0),
om('NV','nemotron-3.5-super-vl:free','nvidia','vt','kostenlos',1)]));
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const ACT=nav.querySelector('a[aria-current="page"]').className, OFF=nav.querySelector('a:not([aria-current])').className;
const orx=document.createElement('div');orx.innerHTML=OR;orig.appendChild(orx.firstElementChild);
const tpl=nav.querySelector('a[href="/settings/services"]');const mA=nav.querySelector('a[href="/settings/models"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const a1=mk('Lokale Modelle','lokal','hdd'),a3=mk('Fernzugriff','fernzugriff','cloud');mA.after(a1);tpl.after(a3);
mA.dataset.vorschau='modelle';mA.onclick=e=>{e.preventDefault();show('modelle')};
const page=document.createElement('div');page.className=orig.className;page.style.display='none';sc.appendChild(page);
window.__show=show;function show(k){if(k==='modelle'){orig.style.display='';page.style.display='none'}else{orig.style.display='none';page.style.display='';page.innerHTML=P[k].join('')}sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});document.activeElement&&document.activeElement.blur();}
show('modelle');return 'ok';})()

// ---------------------------------------------

(()=>{
const RB='flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs [&_svg]:size-3.5 [&_svg]:shrink-0';
const ic={s:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',g:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',l:'<path d="m15 18-6-6 6-6"/>',r:'<path d="m9 18 6-6-6-6"/>',re:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',ex:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'};
const sv=k=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true">${ic[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*=\'size-\'])]:size-3.5';
const ghost=k=>`<button type="button" class="${BB} border-transparent px-0 size-7 text-muted-foreground hover:bg-muted hover:text-foreground">${sv(k)}</button>`;
window.__hf=function(mode){
 const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 const h2=[...sc.querySelectorAll('h2')].find(h=>h.textContent==='Hugging Face durchsuchen');if(!h2)return 'no';
 const sec=h2.closest('section');
 sec.querySelectorAll('[data-hfx]').forEach(x=>x.remove());
 const seg=document.createElement('div');seg.dataset.hfx='1';seg.style.maxWidth='320px';
 seg.innerHTML=`<div role="radiogroup" class="grid min-h-10 w-full auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted/30 p-1"><span role="radio" ${mode==='s'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="s">${sv('s')}<span>Suche</span></span><span role="radio" ${mode==='w'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="w">${sv('g')}<span>huggingface.co</span></span></div>`;
 seg.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>window.__hf(e.dataset.m));
 sec.children[0].after(seg);
 const rest=[...sec.children].filter(c=>!c.dataset.hfx&&c!==sec.children[0]);
 rest.forEach(c=>c.style.display=mode==='s'?'':'none');
 if(mode==='w'){const w=document.createElement('div');w.dataset.hfx='1';w.className='overflow-hidden rounded-lg border';
  w.innerHTML=`<div class="flex items-center gap-1 border-b bg-muted/30 px-2 py-1.5">${ghost('l')}${ghost('r')}${ghost('re')}<div class="mx-1 flex h-7 min-w-0 flex-1 items-center rounded-md border border-input px-2.5 font-mono text-xs text-muted-foreground dark:bg-input/30">huggingface.co/models?library=mlx&amp;sort=trending</div>${ghost('ex')}</div><iframe src="https://huggingface.co/models?library=mlx&sort=trending" style="width:100%;height:520px;border:0;background:#fff"></iframe><div class="flex items-center justify-between gap-3 border-t bg-muted/30 px-3 py-2"><span class="text-xs text-muted-foreground">Öffne ein Modell und lade es von hier. Es erscheint danach unter „Geladen“.</span><button type="button" class="${BB} border-transparent bg-primary text-primary-foreground">${sv('dl')}Dieses Modell laden</button></div>`;
  seg.after(w);}
 return 'ok';};
window.__show('lokal');return window.__hf('s');})()

// ---------------------------------------------

(()=>{
const RB='flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs [&_svg]:size-3.5 [&_svg]:shrink-0';
const ic={s:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',g:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',l:'<path d="m15 18-6-6 6-6"/>',r:'<path d="m9 18 6-6-6-6"/>',re:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',ex:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'};
const sv=k=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true">${ic[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*=\'size-\'])]:size-3.5';
const ghost=k=>`<button type="button" class="${BB} border-transparent px-0 size-7 text-muted-foreground hover:bg-muted hover:text-foreground">${sv(k)}</button>`;
window.__hf=function(mode){
 const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 const h2=[...sc.querySelectorAll('h2')].find(h=>h.textContent==='Hugging Face durchsuchen');if(!h2)return 'no';
 const sec=h2.closest('section');
 sec.querySelectorAll('[data-hfx]').forEach(x=>x.remove());
 const seg=document.createElement('div');seg.dataset.hfx='1';seg.style.maxWidth='320px';
 seg.innerHTML=`<div role="radiogroup" class="grid min-h-10 w-full auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted/30 p-1"><span role="radio" ${mode==='s'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="s">${sv('s')}<span>Suche</span></span><span role="radio" ${mode==='w'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="w">${sv('g')}<span>huggingface.co</span></span></div>`;
 seg.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>window.__hf(e.dataset.m));
 sec.children[0].after(seg);
 const rest=[...sec.children].filter(c=>!c.dataset.hfx&&c!==sec.children[0]);
 rest.forEach(c=>c.style.display=mode==='s'?'':'none');
 if(mode==='w'){const w=document.createElement('div');w.dataset.hfx='1';w.className='overflow-hidden rounded-lg border';
  w.innerHTML=`<div class="flex items-center gap-1 border-b bg-muted/30 px-2 py-1.5">${ghost('l')}${ghost('r')}${ghost('re')}<div class="mx-1 flex h-7 min-w-0 flex-1 items-center rounded-md border border-input px-2.5 font-mono text-xs text-muted-foreground dark:bg-input/30">huggingface.co/models?library=mlx&amp;sort=trending</div>${ghost('ex')}</div><iframe src="https://huggingface.co/models?library=mlx&sort=trending" style="width:100%;height:520px;border:0;background:#fff"></iframe><div class="flex items-center justify-between gap-3 border-t bg-muted/30 px-3 py-2"><span class="text-xs text-muted-foreground">Öffne ein Modell und lade es von hier. Es erscheint danach unter „Geladen“.</span><button type="button" class="${BB} border-transparent bg-primary text-primary-foreground">${sv('dl')}Dieses Modell laden</button></div>`;
  seg.after(w);}
 return 'ok';};
window.__show('lokal');return window.__hf('s');})()

// ---------------------------------------------

(()=>{
const I={hdd:'<path d="M12 2v8"/><path d="m16 6-4 4-4-4"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',check:'<path d="M20 6 9 17l-5-5"/>'};
const svg=(k,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c||''}" aria-hidden="true" data-icon="inline-start">${I[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none active:not-aria-[haspopup]:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
const bP=(t,ic)=>`<button type="button" data-slot="button" class="${BB} border-transparent bg-primary text-primary-foreground">${ic?svg(ic):''}${t}</button>`;
const bO=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-border bg-background hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const bG=(t,ic,w)=>`<button type="button" data-slot="button" class="${BB} border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive" ${w?`style="width:${w}px"`:''}>${ic?svg(ic):''}${t}</button>`;
const done=(w)=>`<span class="inline-flex items-center justify-center gap-1 text-xs text-muted-foreground" style="width:${w}px">${svg('check','size-3.5')}Eingerichtet</span>`;
const sw=(on)=>`<div class="flex items-center justify-end gap-2"><span class="text-xs text-muted-foreground">${on?'An':'Aus'}</span><span ${on?'data-checked=""':'data-unchecked=""'} role="switch" aria-checked="${on}" data-slot="switch" data-size="default" class="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent motion-colors outline-none data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80"><span ${on?'data-checked=""':'data-unchecked=""'} data-slot="switch-thumb" class="pointer-events-none block rounded-full bg-background ring-0 motion-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"></span></span></div>`;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const pill=(t,c)=>`<span class="inline-flex shrink-0 items-center gap-1 rounded-full border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground"><span class="size-1.5 rounded-full" style="background:${c}" aria-hidden="true"></span><span>${t}</span></span>`;
const head=(t,d,act)=>`<header class="@container"><div class="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between"><div class="flex min-w-0 items-start gap-2"><div class="min-w-0"><h1 class="text-xl font-semibold tracking-tight">${t}</h1><p class="mt-1 break-words text-sm leading-6 text-muted-foreground">${d}</p></div></div>${act?`<div class="shrink-0">${act}</div>`:''}</div></header>`;
const sec=(t,d,body)=>`<section class="@container space-y-3"><div class="min-w-0"><h2 class="text-sm font-semibold leading-6 tracking-tight">${t}</h2><p class="mt-0.5 text-xs leading-5 text-muted-foreground">${d}</p></div>${body}</section>`;
const rows=(...r)=>`<div class="divide-y divide-border/70 border-y">${r.join('')}</div>`;
const row=(t,d,right)=>`<div class="grid gap-3 py-4 @2xl:gap-8 @2xl:grid-cols-2 items-center"><div class="min-w-0 break-words"><div class="text-sm font-medium leading-5 text-foreground">${t}</div>${d?`<p class="mt-1 text-xs leading-5 text-muted-foreground">${d}</p>`:''}</div><div class="min-w-0 flex justify-end">${right}</div></div>`;
const val=t=>`<span class="text-xs text-muted-foreground">${t}</span>`;
const inp=(ph,v)=>`<input data-slot="input" placeholder="${ph}" value="${v||''}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 font-mono">`;
const search=ph=>`<div class="relative max-w-md">${svg('search','pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground')}<input data-slot="input" placeholder="${ph}" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 pl-8"></div>`;
const G='#4ade80',N='rgba(160,160,170,.45)';
function table(capCols,valLabel,valW,actW,items){
 const g=`display:grid;grid-template-columns:minmax(0,1fr) repeat(${capCols.length},68px) ${valW}px ${actW}px;column-gap:8px;align-items:center`;
 const hd=`<div class="py-2 text-[11px] font-medium text-muted-foreground" style="${g}"><span>Modell</span>${capCols.map(c=>`<span class="text-center">${c[1]}</span>`).join('')}<span class="text-right">${valLabel}</span><span></span></div>`;
 const body=items.map(m=>`<div class="py-3" style="${g}"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${m.ini}</div><div class="min-w-0"><div class="truncate text-sm font-medium text-foreground">${m.n}</div><div class="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">${m.st||''}<span class="truncate">${m.o}</span></div><div class="mt-0.5 truncate font-mono text-xs text-muted-foreground">${m.id}</div></div></div>${capCols.map(c=>`<div class="flex justify-center">${m.c.includes(c[0])?chip(c[1]):'<span class="text-xs text-muted-foreground/40">–</span>'}</div>`).join('')}<div class="text-right text-xs text-muted-foreground tabular-nums">${m.v}</div><div class="flex justify-end">${m.a}</div></div>`).join('');
 return `<div class="divide-y divide-border/70 border-y">${hd}${body}</div>`;}
const C=[['v','Bilder'],['t','Werkzeuge'],['d','Denken'],['c','Code']];
const lm=(ini,n,o,id,c,gb,fit,a)=>({ini,n,o,id,c,v:gb,st:pill(fit?'Läuft flüssig':'Zu groß',fit?G:N),a});
const load=bO('Laden','dl',118), big=bO('Trotzdem laden','dl',118);
const om=(ini,n,o,c,p,on)=>({ini,n,o:'OpenRouter · '+o,id:o+'/'+n,c,v:p,a:on?done(110):bO('Hinzufügen','plus',110)});
const P={
lokal:[head('Lokale Modelle','Modelle von Hugging Face laden. Sie laufen auf diesem Rechner, auch ohne Internet, und können alle Werkzeuge nutzen.',bP('Per Link hinzufügen','link')),
sec('Dieser Rechner','Automatisch erkannt. Danach richten sich die Empfehlungen.',rows(row('Gerät','',val('MacBook Pro · Apple M4 Max')),row('Speicher für KI','Ungefähr drei Viertel des Arbeitsspeichers.',val('96 von 128 GB')),row('Format','Wird passend zum Gerät gewählt.',val('MLX (Apple-Chip)')))),
sec('Empfohlen für diesen Rechner','Passen gut in den Speicher und laufen flüssig.',table(C,'Größe',56,118,[
lm('QW','Qwen3 30B A3B','Qwen','mlx-community/Qwen3-30B-A3B-4bit','tdc','17 GB',1,load),
lm('GE','Gemma 3 27B','Google','mlx-community/gemma-3-27b-it-4bit','vt','16 GB',1,load),
lm('OA','gpt-oss 120B','OpenAI','mlx-community/gpt-oss-120b-4bit','tdc','63 GB',1,load)])),
sec('Geladen','Erscheinen automatisch unter Modelle und im Chat.',table(C,'Größe',56,118,[{ini:'QW',n:'Qwen2.5 VL 7B',o:'Qwen · lokal',id:'mlx-community/Qwen2.5-VL-7B-Instruct-4bit',c:'vt',v:'5 GB',a:bG('Löschen','trash',118)}])),
sec('Hugging Face durchsuchen','Alle Modelle sind ladbar. Zu große laufen langsam oder gar nicht.',search('Modellname oder Link, z. B. qwen, gemma')+table(C,'Größe',56,118,[
lm('MI','Mistral Small 3.2 24B','Mistral','mlx-community/Mistral-Small-3.2-24B-4bit','vt','14 GB',1,load),
lm('QC','Qwen3 Coder 30B','Qwen','mlx-community/Qwen3-Coder-30B-A3B-4bit','tc','17 GB',1,load),
lm('DS','DeepSeek V3.1','DeepSeek','mlx-community/DeepSeek-V3.1-4bit','td','380 GB',0,big)]))],
fernzugriff:[head('Fernzugriff','Den Chat über chat.dasdiesdas.de auch unterwegs und auf dem Handy erreichen.'),
sec('Cloudflare','Startet immer getrennt. Du schaltest es selbst frei.',rows(row('Verbindung','Aus: Nur dieser Rechner erreicht den Chat.',sw(false)),row('Beim App-Start verbinden','Aus: Nach jedem Start ist Cloudflare wieder getrennt.',sw(false)),row('Adresse','',`<span class="font-mono text-xs text-muted-foreground">chat.dasdiesdas.de</span>`),row('Status','',pill('Getrennt',N))))]};
const OR=sec('OpenRouter-Katalog','Mit einem Klick hinzufügen. Jedes Modell kann sofort alle Werkzeuge nutzen. Preis pro 1 Mio. Token, Eingabe / Ausgabe.',
rows(row('API-Schlüssel','Gilt für alle OpenRouter-Modelle. Erstellen unter openrouter.ai/keys.',inp('sk-or-v1-…','sk-or-v1-••••••••••••••••3f9a')))+search('OpenRouter-Modelle suchen, z. B. claude, gemini')+table(C,'Preis',96,110,[
om('AN','claude-sonnet-4.5','anthropic','vtdc','$3 / $15',0),
om('GO','gemini-2.5-pro','google','vtd','$1,25 / $10',0),
om('OA','gpt-5','openai','vtdc','$1,25 / $10',0),
om('DS','deepseek-chat-v3.1','deepseek','tdc','$0,20 / $0,80',0),
om('NV','nemotron-3.5-super-vl:free','nvidia','vt','kostenlos',1)]));
const nav=document.querySelector('nav[aria-label="Einstellungen"]');const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const orig=sc.firstElementChild;const ACT=nav.querySelector('a[aria-current="page"]').className, OFF=nav.querySelector('a:not([aria-current])').className;
const orx=document.createElement('div');orx.innerHTML=OR;orig.appendChild(orx.firstElementChild);
const tpl=nav.querySelector('a[href="/settings/services"]');const mA=nav.querySelector('a[href="/settings/models"]');
function mk(l,k,ic){const a=tpl.cloneNode(true);a.setAttribute('href','#'+k);a.removeAttribute('aria-current');a.dataset.vorschau=k;a.className=OFF;const s=a.querySelector('svg');s.innerHTML=I[ic];s.setAttribute('class','lucide size-3.5 shrink-0');a.querySelectorAll('span').forEach((x,i)=>{if(i)x.remove()});a.querySelector('span').textContent=l;a.onclick=e=>{e.preventDefault();show(k)};return a;}
const a1=mk('Lokale Modelle','lokal','hdd'),a3=mk('Fernzugriff','fernzugriff','cloud');mA.after(a1);tpl.after(a3);
mA.dataset.vorschau='modelle';mA.onclick=e=>{e.preventDefault();show('modelle')};
const page=document.createElement('div');page.className=orig.className;page.style.display='none';sc.appendChild(page);
page.addEventListener('click',e=>{const s=e.target.closest('[data-slot=switch]');if(!s)return;const on=!s.hasAttribute('data-checked');[s,s.firstElementChild].forEach(x=>{x.removeAttribute(on?'data-unchecked':'data-checked');x.setAttribute(on?'data-checked':'data-unchecked','')});s.previousElementSibling.textContent=on?'An':'Aus';});
window.__show=show;function show(k){if(k==='modelle'){orig.style.display='';page.style.display='none'}else{orig.style.display='none';page.style.display='';page.innerHTML=P[k].join('')}sc.scrollTop=0;nav.querySelectorAll('a').forEach(a=>{a.className=a.dataset.vorschau===k?ACT:OFF});document.activeElement&&document.activeElement.blur();}
show('modelle');return 'ok';})()

// ---------------------------------------------

(()=>{
const RB='flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs [&_svg]:size-3.5 [&_svg]:shrink-0';
const ic={s:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',g:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',l:'<path d="m15 18-6-6 6-6"/>',r:'<path d="m9 18 6-6-6-6"/>',re:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',ex:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"/>',dl:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'};
const sv=k=>`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true">${ic[k]}</svg>`;
const BB='group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap motion-colors outline-none select-none h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*=\'size-\'])]:size-3.5';
const ghost=k=>`<button type="button" class="${BB} border-transparent px-0 size-7 text-muted-foreground hover:bg-muted hover:text-foreground">${sv(k)}</button>`;
window.__hf=function(mode){
 const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 const h2=[...sc.querySelectorAll('h2')].find(h=>h.textContent==='Hugging Face durchsuchen');if(!h2)return 'no';
 const sec=h2.closest('section');
 sec.querySelectorAll('[data-hfx]').forEach(x=>x.remove());
 const seg=document.createElement('div');seg.dataset.hfx='1';seg.style.maxWidth='320px';
 seg.innerHTML=`<div role="radiogroup" class="grid min-h-10 w-full auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted/30 p-1"><span role="radio" ${mode==='s'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="s">${sv('s')}<span>Suche</span></span><span role="radio" ${mode==='w'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-m="w">${sv('g')}<span>huggingface.co</span></span></div>`;
 seg.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>window.__hf(e.dataset.m));
 sec.children[0].after(seg);
 const rest=[...sec.children].filter(c=>!c.dataset.hfx&&c!==sec.children[0]);
 rest.forEach(c=>c.style.display=mode==='s'?'':'none');
 if(mode==='w'){const w=document.createElement('div');w.dataset.hfx='1';w.className='overflow-hidden rounded-lg border';
  w.innerHTML=`<div class="flex items-center gap-1 border-b bg-muted/30 px-2 py-1.5">${ghost('l')}${ghost('r')}${ghost('re')}<div class="mx-1 flex h-7 min-w-0 flex-1 items-center rounded-md border border-input px-2.5 font-mono text-xs text-muted-foreground dark:bg-input/30">huggingface.co/models?library=mlx&amp;sort=trending</div>${ghost('ex')}</div><div class="flex flex-col items-center justify-center gap-2 px-6 text-center" style="height:420px"><span class="text-sm font-medium">Hier erscheint huggingface.co direkt in der App.</span><span class="text-xs text-muted-foreground">In der Desktop-App öffnet sich die Seite an dieser Stelle im eingebauten Browser. In dieser Web-Vorschau blockiert Hugging Face das Einbetten.</span></div><div class="flex items-center justify-between gap-3 border-t bg-muted/30 px-3 py-2"><span class="text-xs text-muted-foreground">Öffne ein Modell und lade es von hier. Es erscheint danach unter „Geladen“.</span><button type="button" class="${BB} border-transparent bg-primary text-primary-foreground">${sv('dl')}Dieses Modell laden</button></div>`;
  seg.after(w);}
 return 'ok';};
const _s=window.__show;window.__show=k=>{_s(k);if(k==='lokal')window.__hf('s')};document.querySelectorAll('a[data-vorschau]').forEach(a=>{a.onclick=e=>{e.preventDefault();window.__show(a.dataset.vorschau)}});window.__show('modelle');return 'ok';})()

// ---------------------------------------------

(()=>{
const D=window.__orData;
const h2=[...document.querySelectorAll('h2')].find(h=>h.textContent==='OpenRouter-Katalog');const sec=h2.closest('section');
const tbl=sec.lastElementChild;const hd=tbl.firstElementChild;const g=hd.getAttribute('style');
const rowsOld=[...tbl.children].slice(1);
const addBtn=rowsOld[0].querySelector('button').outerHTML;
const doneHtml=rowsOld[rowsOld.length-1].lastElementChild.innerHTML;
const chip=t=>`<span class="rounded-full border bg-accent/50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">${t}</span>`;
const dash='<span class="text-xs text-muted-foreground/40">–</span>';
const fmt=v=>{const n=parseFloat(v)*1e6;if(!(n>0))return '0';return (n>=10?n.toFixed(0):n>=1?n.toFixed(2).replace(/\.?0+$/,''):n.toFixed(2)).replace('.',',')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const installed=new Set(['nvidia/nemotron-3.5-super-vl:free']);
const html=D.map(m=>{const [org,...rest]=m.id.split('/');const n=rest.join('/')||m.id;
 const img=(m.architecture?.input_modalities||[]).includes('image');const sp=m.supported_parameters||[];
 const tools=sp.includes('tools');const think=sp.includes('reasoning')||sp.includes('include_reasoning');
 const code=/cod(e|er|ex|ing)/i.test(m.id+' '+(m.description||'').slice(0,200));
 const p=m.pricing||{};const free=parseFloat(p.prompt)===0&&parseFloat(p.completion)===0;
 const price=free?'kostenlos':`$${fmt(p.prompt)} / $${fmt(p.completion)}`;
 const act=installed.has(m.id)?doneHtml:addBtn;
 return `<div class="py-3" data-q="${esc((m.id+' '+m.name).toLowerCase())}" style="${g}"><div class="flex min-w-0 items-start gap-3"><div class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/30 text-[10px] font-semibold text-muted-foreground">${esc(org.slice(0,2).toUpperCase())}</div><div class="min-w-0"><div class="truncate text-sm font-medium text-foreground" title="${esc(m.name)}">${esc(n)}</div><div class="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground"><span class="truncate">OpenRouter · ${esc(org)}</span></div><div class="mt-0.5 truncate font-mono text-xs text-muted-foreground">${esc(m.id)}</div></div></div><div class="flex justify-center">${img?chip('Bilder'):dash}</div><div class="flex justify-center">${tools?chip('Werkzeuge'):dash}</div><div class="flex justify-center">${think?chip('Denken'):dash}</div><div class="flex justify-center">${code?chip('Code'):dash}</div><div class="text-right text-xs text-muted-foreground tabular-nums">${price}</div><div class="flex justify-end">${act}</div></div>`}).join('');
rowsOld.forEach(r=>r.remove());
const box=document.createElement('div');box.className='divide-y divide-border/70 border-t';box.style.cssText='max-height:560px;overflow-y:auto;overscroll-behavior:contain';box.innerHTML=html;tbl.appendChild(box);
hd.firstElementChild.textContent=`Modell · ${D.length}`;
const inp=sec.querySelector('input[placeholder^="OpenRouter-Modelle"]');
inp.oninput=()=>{const q=inp.value.trim().toLowerCase();let c=0;box.querySelectorAll('[data-q]').forEach(r=>{const ok=!q||r.dataset.q.includes(q);r.style.display=ok?'':'none';if(ok)c++});hd.firstElementChild.textContent=`Modell · ${c}`;};
return 'ok '+box.children.length;})()

// ---------------------------------------------

(()=>{
if(!window.__hf0)window.__hf0=window.__hf;
window.__hf=function(mode){const r=window.__hf0(mode);
 const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 const h2=[...sc.querySelectorAll('h2')].find(h=>h.textContent==='Hugging Face durchsuchen');const sec=h2.closest('section');const page=sec.parentElement;
 [...page.children].forEach(c=>{if(c!==sec)c.style.display=mode==='w'?'none':''});
 if(mode==='w'){const w=sec.querySelector('div.overflow-hidden.rounded-lg.border');w.style.display='flex';w.style.flexDirection='column';w.style.height='calc(100vh - 190px)';const ph=w.children[1];ph.style.height='auto';ph.style.flex='1';sc.scrollTop=0;}
 const seg=sec.querySelector('[data-hfx]');seg.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>window.__hf(e.dataset.m));
 return r;};
window.__show('lokal');window.__hf('w');return 'ok';})()

// ---------------------------------------------

window.__hf=new Function('return '+window.__hf.toString().replace('100vh - 190px','100vh - 215px'))();(document.querySelector('h1:not([style*="none"])')&&[...document.querySelectorAll('h1')].filter(h=>h.offsetParent).map(h=>h.textContent).join(','))+' | hfx:'+!!document.querySelector('[data-hfx]')+' | url:'+location.pathname

// ---------------------------------------------

(()=>{
window.__fmt=window.__fmt||'mlx';
const RB='flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground motion-colors outline-none select-none hover:text-foreground data-checked:bg-background data-checked:text-foreground data-checked:shadow-xs';
window.__applyFmt=function(){
 const f=window.__fmt;const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 const row=[...sc.querySelectorAll('div.text-sm.font-medium')].find(d=>d.textContent==='Format');if(!row)return 'no';
 const grid=row.closest('.grid');const desc=grid.querySelector('p');if(desc)desc.textContent='MLX läuft nur auf Apple-Chips und ist dort schneller. GGUF läuft überall, auch unter Windows. Empfohlen: MLX.';
 const right=grid.lastElementChild;right.innerHTML=`<div role="radiogroup" style="width:240px" class="grid min-h-10 w-full auto-cols-fr grid-flow-col gap-1 rounded-lg border bg-muted/30 p-1"><span role="radio" ${f==='mlx'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-f="mlx">MLX</span><span role="radio" ${f==='gguf'?'data-checked=""':'data-unchecked=""'} class="${RB}" data-f="gguf">GGUF</span></div>`;
 right.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{window.__fmt=e.dataset.f;window.__applyFmt()});
 sc.querySelectorAll('div.font-mono.text-xs').forEach(d=>{let t=d.dataset.orig||(d.dataset.orig=d.textContent);if(!t.startsWith('mlx-community/'))return;
  if(f==='mlx'){d.textContent=t}else{d.textContent='unsloth/'+t.replace('mlx-community/','').replace(/-4bit$/,'')+'-GGUF · Q4_K_M'}});
 sc.querySelectorAll('div.font-mono.text-xs').forEach(d=>{if(/huggingface\.co\/models\?library=/.test(d.textContent))d.textContent='huggingface.co/models?library='+f+'&sort=trending'});
 return 'ok';};
if(!window.__show0){window.__show0=window.__show;window.__show=k=>{window.__show0(k);if(k==='lokal')window.__applyFmt()}};
document.querySelectorAll('a[data-vorschau]').forEach(a=>{a.onclick=e=>{e.preventDefault();window.__show(a.dataset.vorschau)}});
if(!window.__hfF){window.__hfF=1;const h=window.__hf;window.__hf=m=>{const r=h(m);window.__applyFmt();return r}}
window.__show('lokal');return window.__applyFmt();})()

// ---------------------------------------------

const t=[...document.querySelectorAll('div')].find(e=>e.children.length===0&&e.textContent.trim()==='Stufen');const row=t.closest('.grid')||t.parentElement.parentElement;const p=row.querySelector('p');p.textContent='Automatisch von OpenRouter übernommen. Im Chat wählbar: Aus, Niedrig, Mittel, Hoch.';const b=row.querySelector('button');const sp=[...b.querySelectorAll('span')].find(s=>/Automatisch/.test(s.textContent))||b;if(sp===b){b.childNodes.forEach(n=>{if(n.nodeType===3&&/Automatisch/.test(n.textContent))n.textContent='Niedrig · Mittel · Hoch'})}else sp.textContent='Niedrig · Mittel · Hoch';b.innerText

// ---------------------------------------------

const p=[...document.querySelectorAll('p')].find(e=>/keine Denkstufen/.test(e.textContent));const row=p.closest('.grid');p.textContent='Automatisch von OpenRouter übernommen. Im Chat wählbar: Aus, Niedrig, Mittel, Hoch.';const b=row.querySelector('button');const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/Automatisch/.test(n.textContent))n.textContent='Niedrig · Mittel · Hoch'}b.innerText

// ---------------------------------------------

(()=>{
const nav=document.querySelector('nav[aria-label="Einstellungen"]');
const OFF=nav.querySelector('a[data-vorschau=fernzugriff]').className.includes('bg-')?null:nav.querySelector('a[data-vorschau=fernzugriff]').className;
const off=nav.querySelector('a[href="/settings/personalization"]').className;
window.__leave=function(){const sc=document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
 [...sc.children].forEach((c,i)=>{if(i===0)c.style.display='';else if(!c.querySelector('nav'))c.style.display='none'});
 nav.querySelectorAll('a[data-vorschau=lokal],a[data-vorschau=fernzugriff]').forEach(a=>a.className=off);};
if(!window.__navHook){window.__navHook=1;nav.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.dataset.vorschau)window.__leave()},true);}
window.__leave();return 'ok';})()

// ---------------------------------------------

const mA=document.querySelector('nav[aria-label="Einstellungen"] a[href="/settings/models"]');mA.onclick=e=>{if(location.pathname==='/settings/models'){e.preventDefault();window.__show('modelle')}else{window.__leave()}};
window.__show('lokal');const a=document.querySelector('nav[aria-label="Einstellungen"] a[href="/settings/personalization"]');a.click();'ok'

// ---------------------------------------------

(()=>{
const nav=document.querySelector('nav[aria-label="Einstellungen"]');
const sc=()=>document.querySelector('div[class*="overflow-y-auto overscroll-contain"]');
const page=[...sc().children].find(c=>c.querySelector('h1')&&/Fernzugriff|Lokale Modelle/.test(c.querySelector('h1').textContent));page.dataset.vp='1';
const ACT=nav.querySelector('a[aria-current="page"]')?.className;const OFF=nav.querySelector('a[href="/settings/users"]').className;
const ACTc=ACT&&ACT!==OFF?ACT:nav.querySelector('a[data-vorschau=fernzugriff]').className;
window.__ACT=window.__ACT||ACTc;window.__OFF=OFF;
const fix=(k)=>{const s=sc();const pg=s.querySelector(':scope > [data-vp]');
 [...s.children].forEach(c=>{if(c===pg)c.style.display=k?'':'none';else c.style.display=k?'none':''});
 nav.querySelectorAll('a').forEach(a=>{const pv=a.dataset.vorschau==='lokal'||a.dataset.vorschau==='fernzugriff';if(pv)a.className=a.dataset.vorschau===k?window.__ACT:window.__OFF;else if(k)a.className=window.__OFF;else a.className=a.getAttribute('aria-current')==='page'?window.__ACT:window.__OFF});
 s.scrollTop=0;};
window.__showP=k=>{window.__show0(k);if(k==='lokal'){window.__hf('s')}fix(k);if(k==='lokal')window.__applyFmt();};
window.__leave=()=>fix(null);
nav.querySelectorAll('a').forEach(a=>a.onclick=null);
if(!window.__navHook2){window.__navHook2=1;document.addEventListener('click',e=>{const a=e.target.closest('nav[aria-label="Einstellungen"] a');if(!a)return;const v=a.dataset.vorschau;
 if(v==='lokal'||v==='fernzugriff'){e.preventDefault();e.stopPropagation();window.__showP(v);return}
 if(a.getAttribute('href')===location.pathname){e.preventDefault();window.__leave();return}
 window.__leave();setTimeout(window.__leave,300);setTimeout(window.__leave,1000);},true);}
window.__leave();return 'ok';})()

// ---------------------------------------------

const h=document.documentElement;const cs=getComputedStyle(h);JSON.stringify({cls:h.className,attrs:[...h.attributes].map(a=>a.name+'='+a.value.slice(0,60)),hue:cs.getPropertyValue('--accent-hue'),primary:cs.getPropertyValue('--primary'),bg:cs.getPropertyValue('--background'),ring:cs.getPropertyValue('--ring'),sp:cs.getPropertyValue('--sidebar-primary')})

// ---------------------------------------------

(()=>{
const A=[['olive',125,.14,.55],['green',150,.17,.58],['teal',190,.13,.56],['blue',258,.20,.55],['violet',300,.21,.55],['rose',5,.20,.57],['amber',65,.17,.66],['neutral',0,0,.55],['sand',60,.10,.58],['sky',235,.15,.62],['indigo',275,.21,.50],['lilac',315,.17,.60],['coral',30,.19,.62],['mint',170,.14,.66],['plum',340,.17,.45],['graphite',255,.04,.40]];
const f=n=>n.toFixed(3);
let css='';A.forEach(([id,h,c])=>{
 const d=`--primary:oklch(0.62 ${f(c)} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(0.62 ${f(c)} ${h});--sidebar-primary:oklch(0.62 ${f(c)} ${h});--sidebar-primary-foreground:oklch(0.99 0.005 ${h});--accent:oklch(0.31 ${f(c*.35)} ${h});--sidebar-accent:oklch(0.31 ${f(c*.35)} ${h});--secondary:oklch(0.30 ${f(c*.28)} ${h});--muted:oklch(0.25 ${f(c*.2)} ${h});--background:oklch(0.16 ${f(Math.min(c*.16,.03))} ${h});--card:oklch(0.21 ${f(c*.2)} ${h});--popover:oklch(0.21 ${f(c*.2)} ${h});--sidebar:oklch(0.20 ${f(c*.2)} ${h});`;
 const l=`--primary:oklch(0.50 ${f(c)} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(0.50 ${f(c)} ${h});--sidebar-primary:oklch(0.50 ${f(c)} ${h});--sidebar-primary-foreground:oklch(0.99 0.005 ${h});--accent:oklch(0.92 ${f(c*.3)} ${h});--sidebar-accent:oklch(0.92 ${f(c*.3)} ${h});--secondary:oklch(0.93 ${f(c*.22)} ${h});`;
 css+=`:root:root[data-accent="${id}"].dark{${d}}:root:root[data-accent="${id}"]:not(.dark){${l}}`;});
let st=document.getElementById('vp-farben');if(!st){st=document.createElement('style');st.id='vp-farben';document.head.appendChild(st)}st.textContent=css;
window.__swatch=()=>{const sw=[...document.querySelectorAll('span[role=radio] > span[style*="background-color"]')];sw.forEach((s,i)=>{const a=A[i];if(a)s.style.backgroundColor=`oklch(${a[3]} ${a[2]} ${a[1]})`});
 const p=[...document.querySelectorAll('p')].find(p=>/Farbton der Oberfläche/.test(p.textContent));if(p)p.textContent='Kräftige Farbe für Knöpfe, Schalter und Auswahl. Standard ist Oliv.';return sw.length};
return window.__swatch();})()

// ---------------------------------------------

(()=>{
const css=`[role=radiogroup][aria-label="Akzentfarbe"]{display:flex!important;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:262px;margin-left:auto}
[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]{min-height:0!important;width:28px;height:28px;padding:0!important;border-radius:9999px!important;font-size:0!important;gap:0!important;border-width:2px!important;background:transparent!important}
[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]>span[aria-hidden]{width:18px!important;height:18px!important}
[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]>svg,[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]>span:not([aria-hidden]){display:none!important}
[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]:hover{transform:scale(1.08)}`;
let st=document.getElementById('vp-swatch');if(!st){st=document.createElement('style');st.id='vp-swatch';document.head.appendChild(st)}st.textContent=css;
const o=window.__swatch0||(window.__swatch0=window.__swatch);
window.__swatch=()=>{const n=o();const g=document.querySelector('[role=radiogroup][aria-label="Akzentfarbe"]');if(!g)return n;let sel='';g.querySelectorAll('[role=radio]').forEach(r=>{const t=r.textContent.trim();if(t&&r.title!==t)r.title=t;if(r.hasAttribute('data-checked'))sel=t||r.title});
 const p=[...document.querySelectorAll('p')].find(p=>/Kräftige Farbe|Farbton der Oberfläche/.test(p.textContent));const txt=`Kräftige Farbe für Knöpfe, Schalter und Auswahl. Gewählt: ${sel||'Oliv'}.`;if(p&&p.textContent!==txt)p.textContent=txt;return n};
return window.__swatch();})()

// ---------------------------------------------

const st=document.getElementById('vp-swatch');st.textContent=st.textContent.replace('display:flex!important;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:262px;margin-left:auto','display:grid!important;grid-template-columns:repeat(8,28px)!important;gap:8px!important;width:auto!important;justify-content:end');'ok'

// ---------------------------------------------

(()=>{
const st=document.getElementById('vp-farben');
st.textContent+=`:root:root[data-accent="anthrazit"].dark{--background:oklch(0.255 0.003 95);--card:oklch(0.29 0.003 95);--popover:oklch(0.29 0.003 95);--sidebar:oklch(0.22 0.003 80);--secondary:oklch(0.33 0.003 95);--muted:oklch(0.31 0.003 95);--accent:oklch(0.34 0.004 95);--sidebar-accent:oklch(0.34 0.004 95);--primary:oklch(0.92 0.004 95);--primary-foreground:oklch(0.22 0.003 95);--ring:oklch(0.70 0.004 95);--sidebar-primary:oklch(0.92 0.004 95);--sidebar-primary-foreground:oklch(0.22 0.003 95);--foreground:oklch(0.96 0.003 95);--muted-foreground:oklch(0.72 0.004 95)}
:root:root[data-accent="anthrazit"]:not(.dark){--primary:oklch(0.30 0.004 95);--primary-foreground:oklch(0.98 0.002 95);--ring:oklch(0.45 0.004 95);--sidebar-primary:oklch(0.30 0.004 95);--accent:oklch(0.93 0.003 95);--sidebar-accent:oklch(0.93 0.003 95);--secondary:oklch(0.94 0.003 95)}`;
const sw=document.getElementById('vp-swatch');sw.textContent=sw.textContent.replace('repeat(8,28px)','repeat(9,28px)');
window.__addAnth=()=>{const g=document.querySelector('[role=radiogroup][aria-label="Akzentfarbe"]');if(!g)return 'no';
 let c=g.querySelector('[data-vp-anth]');
 if(!c){const src=g.querySelector('[role=radio]');c=src.cloneNode(true);c.dataset.vpAnth='1';c.removeAttribute('id');c.querySelector('svg')?.remove();c.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent='Anthrazit'});c.title='Anthrazit';c.querySelector('span[aria-hidden]').style.backgroundColor='oklch(0.33 0.004 95)';c.querySelector('span[aria-hidden]').style.boxShadow='inset 0 0 0 1px oklch(1 0 0 / 18%)';
  c.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();document.documentElement.setAttribute('data-accent','anthrazit');window.__syncAnth()},true);g.appendChild(c);}
 window.__syncAnth();return 'ok'};
window.__syncAnth=()=>{const g=document.querySelector('[role=radiogroup][aria-label="Akzentfarbe"]');if(!g)return;const on=document.documentElement.getAttribute('data-accent')==='anthrazit';
 g.querySelectorAll('[role=radio]').forEach(r=>{const me=!!r.dataset.vpAnth;const chk=me?on:(on?false:null);if(chk===null){r.style.removeProperty('border-color');return}
  if(me){r.toggleAttribute('data-checked',chk);r.toggleAttribute('data-unchecked',!chk);r.setAttribute('aria-checked',chk)}else if(on){r.style.setProperty('border-color','transparent','important')}});
 const p=[...document.querySelectorAll('p')].find(p=>/Kräftige Farbe/.test(p.textContent));if(on&&p&&!/Anthrazit/.test(p.textContent))p.textContent='Kräftige Farbe für Knöpfe, Schalter und Auswahl. Gewählt: Anthrazit.';};
const o=window.__swatch;if(!window.__swA){window.__swA=1;window.__swatch=()=>{const n=o();window.__addAnth();return n}}
return window.__addAnth();})()

// ---------------------------------------------

(()=>{const M={Oliv:'olive','Grün':'green',Petrol:'teal',Blau:'blue',Violett:'violet',Rosa:'rose',Bernstein:'amber',Neutral:'neutral',Sand:'sand',Himmel:'sky',Indigo:'indigo',Flieder:'lilac',Koralle:'coral',Minze:'mint',Pflaume:'plum',Graphit:'graphite'};
if(!window.__anthClick){window.__anthClick=1;document.addEventListener('click',e=>{const r=e.target.closest('[role=radiogroup][aria-label="Akzentfarbe"] [role=radio]');if(!r||r.dataset.vpAnth)return;const id=M[r.textContent.trim()];setTimeout(()=>{if(id)document.documentElement.setAttribute('data-accent',id);window.__syncAnth();window.__swatch()},0)},true);}
document.querySelector('[data-vp-anth]').click();return document.documentElement.getAttribute('data-accent')})()

// ---------------------------------------------

document.getElementById('vp-swatch').textContent+=`html[data-accent="anthrazit"] [role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]:not([data-vp-anth]){border-color:transparent!important}html[data-accent="anthrazit"] [role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]:not([data-vp-anth]) svg{display:none!important}[role=radiogroup][aria-label="Akzentfarbe"] svg{display:none!important}`;'ok'

// ---------------------------------------------

const st=document.getElementById('vp-farben');st.textContent=st.textContent.replace('--background:oklch(0.255 0.003 95);--card:oklch(0.29 0.003 95);--popover:oklch(0.29 0.003 95);--sidebar:oklch(0.22 0.003 80);--secondary:oklch(0.33 0.003 95);--muted:oklch(0.31 0.003 95);--accent:oklch(0.34 0.004 95);--sidebar-accent:oklch(0.34 0.004 95)','--background:oklch(0.205 0.003 95);--card:oklch(0.24 0.003 95);--popover:oklch(0.24 0.003 95);--sidebar:oklch(0.175 0.003 80);--secondary:oklch(0.285 0.003 95);--muted:oklch(0.26 0.003 95);--accent:oklch(0.30 0.004 95);--sidebar-accent:oklch(0.30 0.004 95)');const d=document.querySelector('[data-vp-anth] span[aria-hidden]');if(d)d.style.backgroundColor='oklch(0.26 0.004 95)';/0\.205/.test(st.textContent)

// ---------------------------------------------

(()=>{const a=document.querySelector('aside, [role=complementary]');const cs=getComputedStyle(a);return JSON.stringify({tag:a.tagName,cls:a.className.slice(0,300),bg:cs.backgroundColor,parentBg:getComputedStyle(a.parentElement).backgroundColor,bodyBg:getComputedStyle(document.body).backgroundColor,w:a.offsetWidth})})()

// ---------------------------------------------

(()=>{let st=document.getElementById('vp-glas');if(!st){st=document.createElement('style');st.id='vp-glas';document.head.appendChild(st)}
st.textContent=`aside.bg-sidebar{background:linear-gradient(oklch(0.16 0.003 80 / .42),oklch(0.16 0.003 80 / .42)),radial-gradient(120% 80% at 10% 10%,#2b5b8a 0%,transparent 55%),radial-gradient(90% 70% at 90% 30%,#7a3e6e 0%,transparent 60%),radial-gradient(100% 80% at 30% 95%,#c06a2b 0%,transparent 55%),#1b2433!important;background-attachment:fixed!important;border-right:1px solid oklch(1 0 0 / 14%)!important;box-shadow:inset -1px 0 0 oklch(1 0 0 / 6%),inset 0 1px 0 oklch(1 0 0 / 10%)}
aside.bg-sidebar [data-sidebar],aside.bg-sidebar .bg-sidebar{background:transparent!important}`;return 'ok'})()

// ---------------------------------------------

(()=>{
const h=15,c=.17;
document.getElementById('vp-farben').textContent+=`:root:root[data-accent="bordeaux"].dark{--primary:oklch(0.52 ${c} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(0.55 ${c} ${h});--sidebar-primary:oklch(0.52 ${c} ${h});--sidebar-primary-foreground:oklch(0.99 0.005 ${h});--accent:oklch(0.29 0.06 ${h});--sidebar-accent:oklch(0.29 0.06 ${h});--secondary:oklch(0.28 0.045 ${h});--muted:oklch(0.24 0.03 ${h});--background:oklch(0.16 0.022 ${h});--card:oklch(0.205 0.03 ${h});--popover:oklch(0.205 0.03 ${h});--sidebar:oklch(0.19 0.03 ${h})}:root:root[data-accent="bordeaux"]:not(.dark){--primary:oklch(0.42 ${c} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(0.45 ${c} ${h});--sidebar-primary:oklch(0.42 ${c} ${h});--accent:oklch(0.92 0.04 ${h});--sidebar-accent:oklch(0.92 0.04 ${h});--secondary:oklch(0.93 0.03 ${h})}`;
document.getElementById('vp-swatch').textContent+=`html[data-accent="bordeaux"] [role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]:not([data-vp-bx]){border-color:transparent!important}`;
window.__addBx=()=>{const g=document.querySelector('[role=radiogroup][aria-label="Akzentfarbe"]');if(!g)return;let x=g.querySelector('[data-vp-bx]');
 if(!x){const a=g.querySelector('[data-vp-anth]');if(!a)return;x=a.cloneNode(true);delete x.dataset.vpAnth;x.dataset.vpBx='1';x.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent='Bordeaux'});x.title='Bordeaux';const d=x.querySelector('span[aria-hidden]');d.style.backgroundColor='oklch(0.42 0.16 15)';d.style.boxShadow='';
  x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();document.documentElement.setAttribute('data-accent','bordeaux');window.__syncAnth();window.__syncBx()},true);g.appendChild(x);}
 window.__syncBx();};
window.__syncBx=()=>{const g=document.querySelector('[role=radiogroup][aria-label="Akzentfarbe"]');if(!g)return;const on=document.documentElement.getAttribute('data-accent')==='bordeaux';const x=g.querySelector('[data-vp-bx]');if(!x)return;x.toggleAttribute('data-checked',on);x.toggleAttribute('data-unchecked',!on);x.setAttribute('aria-checked',on);
 if(on){const a=g.querySelector('[data-vp-anth]');a&&(a.removeAttribute('data-checked'),a.setAttribute('data-unchecked',''));const p=[...document.querySelectorAll('p')].find(p=>/Kräftige Farbe/.test(p.textContent));if(p)p.textContent='Kräftige Farbe für Knöpfe, Schalter und Auswahl. Gewählt: Bordeaux.'}};
const o=window.__swatch;if(!window.__swB){window.__swB=1;window.__swatch=()=>{const n=o();window.__addBx();return n};document.addEventListener('click',()=>setTimeout(()=>window.__syncBx&&window.__syncBx(),10),true);}
window.__addBx();document.querySelector('[data-vp-bx]').click();return document.documentElement.getAttribute('data-accent')})()

// ---------------------------------------------

(()=>{const st=document.getElementById('vp-swatch');st.textContent=st.textContent.replace('repeat(9,28px)','repeat(7,28px)')+`[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio][title="Bernstein"],[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio][title="Sand"],[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio][title="Koralle"],[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio][title="Bordeaux"]{display:none!important}`;
document.querySelector('[data-vp-anth]').click();window.__swatch();return [...document.querySelectorAll('[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]')].filter(r=>getComputedStyle(r).display!=='none').map(r=>r.title).join(', ')})()

// ---------------------------------------------

(()=>{
const A=[['olive',128,.15],['green',152,.18],['teal',195,.14],['blue',260,.21],['violet',300,.22],['rose',358,.20],['amber',65,.17],['neutral',0,0],['sand',60,.10],['sky',238,.16],['indigo',277,.22],['lilac',315,.18],['coral',30,.19],['mint',170,.15],['plum',340,.18],['graphite',255,.04]];
const L={graphite:.40,neutral:.50};const f=n=>n.toFixed(3);
const st=document.getElementById('vp-farben');const keep=st.textContent.slice(st.textContent.indexOf(':root:root[data-accent="anthrazit"]'));
let css='';A.forEach(([id,h,c])=>{const ld=L[id]??.54, ll=L[id]??.46;
 css+=`:root:root[data-accent="${id}"].dark{--primary:oklch(${ld} ${f(c)} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(${ld} ${f(c)} ${h});--sidebar-primary:oklch(${ld} ${f(c)} ${h});--sidebar-primary-foreground:oklch(0.99 0.005 ${h});--accent:oklch(0.30 ${f(c*.4)} ${h});--sidebar-accent:oklch(0.30 ${f(c*.4)} ${h});--secondary:oklch(0.29 ${f(c*.3)} ${h});--muted:oklch(0.245 ${f(c*.22)} ${h});--background:oklch(0.155 ${f(Math.min(c*.17,.032))} ${h});--card:oklch(0.205 ${f(c*.22)} ${h});--popover:oklch(0.205 ${f(c*.22)} ${h});--sidebar:oklch(0.19 ${f(c*.22)} ${h})}:root:root[data-accent="${id}"]:not(.dark){--primary:oklch(${ll} ${f(c)} ${h});--primary-foreground:oklch(0.99 0.005 ${h});--ring:oklch(${ll} ${f(c)} ${h});--sidebar-primary:oklch(${ll} ${f(c)} ${h});--sidebar-primary-foreground:oklch(0.99 0.005 ${h});--accent:oklch(0.91 ${f(c*.33)} ${h});--sidebar-accent:oklch(0.91 ${f(c*.33)} ${h});--secondary:oklch(0.92 ${f(c*.25)} ${h})}`;});
st.textContent=css+keep;
const map=Object.fromEntries(A.map(([id,h,c])=>[id,`oklch(${L[id]??.54} ${c} ${h})`]));
const names={Oliv:'olive','Grün':'green',Petrol:'teal',Blau:'blue',Violett:'violet',Rosa:'rose',Bernstein:'amber',Neutral:'neutral',Sand:'sand',Himmel:'sky',Indigo:'indigo',Flieder:'lilac',Koralle:'coral',Minze:'mint',Pflaume:'plum',Graphit:'graphite'};
const o=window.__swatch0;window.__swatch0=()=>{const n=o();document.querySelectorAll('[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]').forEach(r=>{const id=names[r.textContent.trim()];const d=r.querySelector('span[aria-hidden]');if(id&&d&&d.style.backgroundColor!==map[id])d.style.backgroundColor=map[id]});return n};
window.__swatch();return 'ok'})()

// ---------------------------------------------

(()=>{const fn=window.__swatch0;const o=window.__swatch;if(!window.__swC){window.__swC=1;window.__swatch=()=>{const n=o();fn();return n}}window.__swatch();
const b=[...document.querySelectorAll('[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]')].find(r=>r.title==='Blau');b.click();return b.querySelector('span[aria-hidden]').style.backgroundColor})()

// ---------------------------------------------

(async()=>{await new Promise(r=>setTimeout(r,300));window.__swatch();return [...document.querySelectorAll('[role=radiogroup][aria-label="Akzentfarbe"]>[role=radio]')].map(r=>r.title+'='+(r.querySelector('span[aria-hidden]')?.style.backgroundColor||'-')).join(' | ')+' / accent='+document.documentElement.dataset.accent})()

// ---------------------------------------------

const st=document.getElementById('vp-farben');st.textContent=st.textContent.replace('--background:oklch(0.205 0.003 95);--card:oklch(0.24 0.003 95);--popover:oklch(0.24 0.003 95);--sidebar:oklch(0.175 0.003 80);--secondary:oklch(0.285 0.003 95);--muted:oklch(0.26 0.003 95);--accent:oklch(0.30 0.004 95);--sidebar-accent:oklch(0.30 0.004 95)','--background:oklch(0.175 0.003 95);--card:oklch(0.21 0.003 95);--popover:oklch(0.21 0.003 95);--sidebar:oklch(0.15 0.003 80);--secondary:oklch(0.255 0.003 95);--muted:oklch(0.23 0.003 95);--accent:oklch(0.27 0.004 95);--sidebar-accent:oklch(0.27 0.004 95)');const d=document.querySelector('[data-vp-anth] span[aria-hidden]');d.style.backgroundColor='oklch(0.22 0.004 95)';d.style.boxShadow='inset 0 0 0 1px oklch(1 0 0 / 22%)';document.querySelector('[data-vp-anth]').click();/0\.175 0\.003 95/.test(st.textContent)

// ---------------------------------------------

const st=document.getElementById('vp-farben');const s=st.textContent;const a=s.indexOf(':root:root[data-accent="anthrazit"].dark{');const b=s.indexOf('}',a);st.textContent=s.slice(0,a)+':root:root[data-accent="anthrazit"].dark{--background:oklch(0.205 0 0);--card:oklch(0.24 0 0);--popover:oklch(0.24 0 0);--sidebar:oklch(0.18 0 0);--secondary:oklch(0.29 0 0);--muted:oklch(0.265 0 0);--accent:oklch(0.31 0 0);--sidebar-accent:oklch(0.31 0 0);--primary:oklch(0.90 0 0);--primary-foreground:oklch(0.20 0 0);--ring:oklch(0.65 0 0);--sidebar-primary:oklch(0.90 0 0);--sidebar-primary-foreground:oklch(0.20 0 0);--foreground:oklch(0.96 0 0);--muted-foreground:oklch(0.70 0 0)'+s.slice(b);const d=document.querySelector('[data-vp-anth] span[aria-hidden]');d.style.backgroundColor='oklch(0.27 0 0)';document.querySelector('[data-vp-anth]').click();'ok'

// ---------------------------------------------

const st=document.getElementById('vp-farben');st.textContent=st.textContent.replace('--background:oklch(0.205 0 0);--card:oklch(0.24 0 0);--popover:oklch(0.24 0 0);--sidebar:oklch(0.18 0 0);--secondary:oklch(0.29 0 0);--muted:oklch(0.265 0 0);--accent:oklch(0.31 0 0);--sidebar-accent:oklch(0.31 0 0)','--background:oklch(0.225 0 0);--card:oklch(0.26 0 0);--popover:oklch(0.26 0 0);--sidebar:oklch(0.20 0 0);--secondary:oklch(0.31 0 0);--muted:oklch(0.285 0 0);--accent:oklch(0.33 0 0);--sidebar-accent:oklch(0.33 0 0)');document.querySelector('[data-vp-anth] span[aria-hidden]').style.backgroundColor='oklch(0.29 0 0)';/0\.225 0 0/.test(st.textContent)

// ---------------------------------------------

const st=document.getElementById('vp-farben');st.textContent=st.textContent.replace('--background:oklch(0.225 0 0);--card:oklch(0.26 0 0);--popover:oklch(0.26 0 0);--sidebar:oklch(0.20 0 0);--secondary:oklch(0.31 0 0);--muted:oklch(0.285 0 0);--accent:oklch(0.33 0 0);--sidebar-accent:oklch(0.33 0 0)','--background:oklch(0.185 0 0);--card:oklch(0.22 0 0);--popover:oklch(0.22 0 0);--sidebar:oklch(0.16 0 0);--secondary:oklch(0.27 0 0);--muted:oklch(0.245 0 0);--accent:oklch(0.29 0 0);--sidebar-accent:oklch(0.29 0 0)');document.querySelector('[data-vp-anth] span[aria-hidden]').style.backgroundColor='oklch(0.25 0 0)';/0\.185 0 0/.test(st.textContent)

// ---------------------------------------------

(()=>{const d=[...document.querySelectorAll('div')].find(e=>e.children.length===0&&e.textContent.trim()==='Denkschritte und Werkzeuge ausklappen');if(!d)return 'nicht gefunden';const row=d.closest('.grid');row.style.display='none';let st=document.getElementById('vp-hide');if(!st){st=document.createElement('style');st.id='vp-hide';document.head.appendChild(st)}row.dataset.vpHide='1';st.textContent='[data-vp-hide]{display:none!important}';return 'ok'})()

// ---------------------------------------------

(()=>{const d=[...document.querySelectorAll('div')].find(e=>e.children.length===0&&e.textContent.trim()==='Denkschritte und Werkzeuge ausklappen');if(!d)return 'nicht gefunden';const row=d.closest('.grid');row.style.display='none';let st=document.getElementById('vp-hide');if(!st){st=document.createElement('style');st.id='vp-hide';document.head.appendChild(st)}row.dataset.vpHide='1';st.textContent='[data-vp-hide]{display:none!important}';return 'ok'})()

// ---------------------------------------------

(()=>{const d=[...document.querySelectorAll('body *')].find(e=>e.children.length===0&&e.textContent.trim()==='Denkschritte und Werkzeuge ausklappen');if(!d)return 'nicht gefunden: '+location.pathname;const row=d.closest('.grid')||d.closest('[class*="py-4"]');row.dataset.vpHide='1';let st=document.getElementById('vp-hide');if(!st){st=document.createElement('style');st.id='vp-hide';document.head.appendChild(st)}st.textContent='[data-vp-hide]{display:none!important}';return 'ok '+row.className.slice(0,60)})()

// ---------------------------------------------

(()=>{const hs=[...document.querySelectorAll('h2')];const out=[];hs.forEach(h=>{const t=h.textContent.trim();if(t==='Eingebaute Werkzeuge'||t==='MCP-Server'){const s=h.closest('section');if(s){s.dataset.vpHide='1';out.push(t)}}});
let st=document.getElementById('vp-hide');if(!st){st=document.createElement('style');st.id='vp-hide';document.head.appendChild(st)}st.textContent='[data-vp-hide]{display:none!important}';
const h=hs.find(h=>h.textContent.trim()==='MCP-Server verwalten');if(h){h.textContent='MCP-Server';const p=h.parentElement.querySelector('p');if(p)p.textContent='Externe Werkzeug-Server verbinden. Alle Modelle nutzen sie automatisch in jedem Chat.'}
const d=[...document.querySelectorAll('p')].find(p=>/Modellfunktionen steuern/.test(p.textContent));if(d)d.textContent='Deine Konten und Werkzeug-Server verbinden. Alle Modelle nutzen sie automatisch.';
document.querySelectorAll('span,div').forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='Nur Admins')e.textContent='Immer aktiv'});
return out.join(', ')})()

// ---------------------------------------------

(()=>{const r=[];['Interaktive Oberfläche','Werkzeugzugriff'].forEach(t=>{const e=[...document.querySelectorAll('body *')].find(x=>x.children.length===0&&x.textContent.trim()===t&&x.offsetParent);if(!e)return;let n=e;while(n.parentElement&&!n.parentElement.querySelector('h2')?.textContent.includes('Konnektoren')&&n.parentElement.children.length<2)n=n.parentElement;const box=e.closest('section')||e.closest('.grid')||n;box.dataset.vpHide='1';r.push(t+':'+box.tagName+'.'+box.className.slice(0,50))});return r.join(' | ')})()

// ---------------------------------------------

(()=>{const t=[...document.querySelectorAll('p')].find(e=>e.textContent.trim()==='Google');const item=t.closest('.py-4');if(item.parentElement.querySelector('[data-vp-gh]'))return 'schon da';const gh=item.cloneNode(true);gh.dataset.vpGh='1';
gh.querySelector('svg').outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" class="inline-block shrink-0 size-5" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-1.97c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
const ps=gh.querySelectorAll('p');ps[0].textContent='GitHub';ps[1].textContent='Repos lesen, Issues und Pull Requests verwalten. Einmal mit deinem GitHub-Schlüssel verbinden.';
const b=gh.querySelector('button');b.textContent='Verbinden';
b.onclick=()=>{const body=gh.querySelector('.min-w-0 .min-w-0')||ps[1].parentElement;if(gh.querySelector('[data-gh-form]'))return;const f=document.createElement('div');f.dataset.ghForm='1';f.className='mt-3 flex max-w-md items-center gap-2';f.innerHTML='<input data-slot="input" placeholder="github_pat_…" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30">';body.appendChild(f);b.textContent='Speichern';b.onclick=()=>{f.remove();ps[1].textContent='Verbunden. Alle Modelle können GitHub nutzen.';b.textContent='Trennen';b.className=b.className.replace('bg-primary text-primary-foreground','border-border bg-background hover:bg-muted dark:border-input dark:bg-input/30');b.onclick=null}};
item.after(gh);return 'ok'})()

// ---------------------------------------------

(()=>{const gh=document.querySelector('[data-vp-gh]');if(!gh)return 'kein GitHub';if(document.querySelector('[data-vp-cf]'))return 'schon da';const cf=gh.cloneNode(true);delete cf.dataset.vpGh;cf.dataset.vpCf='1';cf.querySelector('[data-gh-form]')?.remove();
cf.querySelector('svg').outerHTML='<svg aria-hidden="true" viewBox="0 0 64 30" class="inline-block shrink-0" style="width:22px;height:12px"><path fill="#f38020" d="M43.7 28.6l.5-1.8c.6-2.1.4-4-.6-5.4-.9-1.3-2.5-2-4.4-2.1l-23.2-.3c-.2 0-.3-.1-.4-.2-.1-.1-.1-.3 0-.4.1-.2.2-.3.4-.3l23.4-.3c2.8-.1 5.8-2.4 6.8-5.1l1.3-3.5c.1-.1.1-.3 0-.4C46 4 40.4-.6 33.7-.6c-6.2 0-11.4 4-13.3 9.5-1.2-.9-2.8-1.4-4.5-1.3-3 .3-5.3 2.7-5.6 5.6-.1.8 0 1.5.2 2.2C5.6 15.6 1.6 19.7 1.6 24.7c0 .5 0 .9.1 1.4 0 .2.2.4.4.4h41c.2 0 .5-.2.6-.4z"/><path fill="#faae40" d="M51 13.2h-.6c-.1 0-.3.1-.3.3l-.9 3c-.6 2.1-.4 4 .6 5.4.9 1.3 2.5 2 4.4 2.1l4.9.3c.2 0 .3.1.4.2.1.1.1.3 0 .4-.1.2-.2.3-.4.3l-5.1.3c-2.8.1-5.8 2.4-6.8 5.1l-.4 1c-.1.2.1.4.3.4h17.5c.2 0 .4-.1.4-.3.3-1.1.5-2.3.5-3.5 0-6.9-5.6-12.5-12.5-12.5"/></svg>';
const ps=cf.querySelectorAll('p');ps[0].textContent='Cloudflare';ps[1].textContent='Worker, DNS, Speicher (R2, KV, D1) ansehen und verwalten. Einmal mit deinem Cloudflare-API-Token verbinden.';
const b=cf.querySelector('button');b.textContent='Verbinden';b.className=gh.querySelector('button').className.includes('bg-primary')?gh.querySelector('button').className:b.className;
b.onclick=()=>{if(cf.querySelector('[data-gh-form]'))return;const f=document.createElement('div');f.dataset.ghForm='1';f.className='mt-3 flex max-w-md items-center gap-2';f.innerHTML='<input data-slot="input" placeholder="Cloudflare-API-Token" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30">';ps[1].parentElement.appendChild(f);b.textContent='Speichern';b.onclick=()=>{f.remove();ps[1].textContent='Verbunden. Alle Modelle können Cloudflare nutzen.';b.textContent='Trennen';b.onclick=null}};
gh.after(cf);return 'ok'})()

// ---------------------------------------------

(()=>{const cf=document.querySelector('[data-vp-cf]');if(!cf)return 'kein Cloudflare (Seite neu?)';if(document.querySelector('[data-vp-tg]'))return 'schon da';const tg=cf.cloneNode(true);delete tg.dataset.vpCf;tg.dataset.vpTg='1';tg.querySelector('[data-gh-form]')?.remove();
tg.querySelector('svg').outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" class="inline-block shrink-0 size-5"><circle cx="12" cy="12" r="12" fill="#229ed9"/><path fill="#fff" d="M5.4 11.8l11.6-4.5c.54-.2 1.01.13.83.95l-1.97 9.3c-.15.66-.54.82-1.09.51l-3-2.21-1.45 1.4c-.16.16-.3.3-.6.3l.21-3.05 5.56-5.02c.24-.21-.05-.33-.38-.12l-6.87 4.33-2.96-.92c-.64-.2-.66-.64.13-.96z"/></svg>';
const ps=tg.querySelectorAll('p');ps[0].textContent='Telegram';ps[1].textContent='Nachrichten aufs Handy, wenn ein Agent fertig ist oder dich braucht. Du kannst dem Bot auch antworten.';
const b=tg.querySelector('button');b.textContent='Verbinden';
b.onclick=()=>{if(tg.querySelector('[data-gh-form]'))return;const f=document.createElement('div');f.dataset.ghForm='1';f.className='mt-3 max-w-md space-y-2';f.innerHTML='<p class="text-xs leading-5 text-muted-foreground">1. In Telegram @BotFather öffnen, /newbot senden, Token kopieren. 2. Hier einfügen. 3. Deinem Bot „Start“ schreiben.</p><input data-slot="input" placeholder="Bot-Token, z. B. 123456:ABC…" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30">';ps[1].parentElement.appendChild(f);b.textContent='Speichern';b.onclick=()=>{f.remove();ps[1].textContent='Verbunden mit @FeriOvertChatBot. Hinweise kommen jetzt aufs Handy.';b.textContent='Trennen';b.onclick=null}};
cf.after(tg);return 'ok'})()

// ---------------------------------------------

(()=>{const tg=document.querySelector('[data-vp-tg]');if(!tg)return 'kein Telegram';if(document.querySelector('[data-vp-hfc]'))return 'schon da';const x=document.querySelector('[data-vp-cf]').cloneNode(true);delete x.dataset.vpCf;x.dataset.vpHfc='1';x.querySelector('[data-gh-form]')?.remove();
x.querySelector('svg').outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" class="inline-block shrink-0 size-5"><circle cx="12" cy="12" r="11" fill="#ffd21e"/><circle cx="8.3" cy="10" r="1.4" fill="#3a3b45"/><circle cx="15.7" cy="10" r="1.4" fill="#3a3b45"/><path d="M7.5 14c1 2.2 2.6 3.2 4.5 3.2s3.5-1 4.5-3.2" fill="#3a3b45"/><path d="M9.6 15.6c.7.6 1.5.9 2.4.9s1.7-.3 2.4-.9c-.7-.4-1.5-.6-2.4-.6s-1.7.2-2.4.6z" fill="#ef4e4e"/></svg>';
const ps=x.querySelectorAll('p');ps[0].textContent='Hugging Face';ps[1].textContent='Modelle, Datensätze und Spaces suchen und vergleichen. Einmal mit deinem Hugging-Face-Token verbinden.';
const b=x.querySelector('button');b.textContent='Verbinden';
b.onclick=()=>{if(x.querySelector('[data-gh-form]'))return;const f=document.createElement('div');f.dataset.ghForm='1';f.className='mt-3 flex max-w-md items-center gap-2';f.innerHTML='<input data-slot="input" placeholder="hf_…" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30">';ps[1].parentElement.appendChild(f);b.textContent='Speichern';b.onclick=()=>{f.remove();ps[1].textContent='Verbunden. Alle Modelle können Hugging Face durchsuchen.';b.textContent='Trennen';b.onclick=null}};
tg.after(x);return 'ok'})()

// ---------------------------------------------

(()=>{const tg=document.querySelector('[data-vp-tg]');if(!tg)return 'kein Telegram';if(document.querySelector('[data-vp-hfc]'))return 'schon da';const x=document.querySelector('[data-vp-cf]').cloneNode(true);delete x.dataset.vpCf;x.dataset.vpHfc='1';x.querySelector('[data-gh-form]')?.remove();
x.querySelector('svg').outerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" class="inline-block shrink-0 size-5"><circle cx="12" cy="12" r="11" fill="#ffd21e"/><circle cx="8.3" cy="10" r="1.4" fill="#3a3b45"/><circle cx="15.7" cy="10" r="1.4" fill="#3a3b45"/><path d="M7.5 14c1 2.2 2.6 3.2 4.5 3.2s3.5-1 4.5-3.2" fill="#3a3b45"/><path d="M9.6 15.6c.7.6 1.5.9 2.4.9s1.7-.3 2.4-.9c-.7-.4-1.5-.6-2.4-.6s-1.7.2-2.4.6z" fill="#ef4e4e"/></svg>';
const ps=x.querySelectorAll('p');ps[0].textContent='Hugging Face';ps[1].textContent='Modelle, Datensätze und Spaces suchen und vergleichen. Einmal mit deinem Hugging-Face-Token verbinden.';
const b=x.querySelector('button');b.textContent='Verbinden';
b.onclick=()=>{if(x.querySelector('[data-gh-form]'))return;const f=document.createElement('div');f.dataset.ghForm='1';f.className='mt-3 flex max-w-md items-center gap-2';f.innerHTML='<input data-slot="input" placeholder="hf_…" class="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 font-mono text-base outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30">';ps[1].parentElement.appendChild(f);b.textContent='Speichern';b.onclick=()=>{f.remove();ps[1].textContent='Verbunden. Alle Modelle können Hugging Face durchsuchen.';b.textContent='Trennen';b.onclick=null}};
tg.after(x);return 'ok'})()