// Video 08: "Stocky – Risk Radar" = a copy of Video 6's "Stocky v1 – Reads the ERP" (never modified) + 3 HTTP Request Tools.
// usage: npx tsx capture/v08_build.ts create            -> creates the workflow (once), saves work/v08/wf_id.txt
//        npx tsx capture/v08_build.ts set <stage>       -> base | weather | currency | all | sys   (nodes up to that stage)
import fs from 'fs';
import {open} from './v06_util';
import {n8n} from './cdp';

export const SRC = 'CnZDME5og3w9lC4Q'; // Stocky v1 – Reads the ERP (Video 6) – read only
export const NAME = 'Stocky – Risk Radar';
const AI = (key: string, desc: string, type = 'string') => `={{ /*n8n-auto-generated-fromAI-override*/ $fromAI('${key}', \`${desc}\`, '${type}') }}`;

export const DESC_WEATHER = `Gets the 7-day weather forecast for one supplier city.
Give it the city's latitude and longitude.
Returns daily rain (mm) and maximum wind speed (km/h).`;
export const DESC_FX = `Gets US dollar exchange rates for CNY and MXN.
Use date = "latest" for today, or a date like 2026-10-16
to get the rate on that day (for the 30-day comparison).
Do not ask for AED: it is not available, and the dirham
is pegged to USD at about 3.67, so its currency risk is about 0.`;
export const DESC_HOL = `Gets official public holidays for one country and year.
countryCode: US, MX (Mexico) or CN (China). The UAE is NOT
covered: use the holiday list in your instructions for AE.
Returns a list of dates and holiday names.`;
export const URL_FX = "=https://api.frankfurter.dev/v1/{{ $fromAI('date', 'latest, or a date in YYYY-MM-DD format') }}";
export const URL_HOL = "=https://date.nager.at/api/v3/PublicHolidays/{{ $fromAI('year', 'four-digit year, e.g. 2026') }}/{{ $fromAI('countryCode', 'two-letter country code, e.g. CN') }}";

export const SYSTEM = `=You are Stocky, BrightLeaf Supplies' procurement risk assistant.
Today's date is {{ $now.toFormat('yyyy-MM-dd') }}.

SUPPLIERS (name | city | country | lat, long | currency | longest lead time)
- Shenzhen BrightTech | Shenzhen | CN | 22.54, 114.06 | CNY | 28 days (LED lights)
- Global Lift Parts | Shenzhen | CN | 22.54, 114.06 | CNY | 21 days
- Gulf Lubricants | Dubai | AE | 25.20, 55.27 | AED (pegged) | 14 days
- SafeHands Co. | Monterrey | MX | 25.69, -100.32 | MXN | 10 days
- PackRight Industries | Chicago | US | 41.88, -87.63 | USD | 6 days
- Apex Fasteners | Columbus | US | 39.96, -83.00 | USD | 7 days

SCORING (total out of 10)
Weather 0-3 (next 7 days): 0 calm; 1 rain>=20mm or wind>=40km/h;
  2 rain>=50mm or wind>=60km/h; 3 rain>=100mm or wind>=90km/h.
Holiday 0-3 (next 30 days): 0 none; 1 one holiday day; 2 two or more
  days; 3 major shutdown (China National Day = Golden Week 1-7 Oct,
  Chinese New Year, Christmas-New Year week, Eid break).
Currency 0-2: 30-day move of USD->supplier currency:
  <1% = 0; 1-3% = 1; >=3% = 2. US suppliers paid in USD = 0.
  AED is pegged to USD (about 3.67), so Dubai's AED risk is about 0.
Lead time 0-2: <=7 days 0; 8-20 days 1; >=21 days 2.
Bands: 0-3 LOW, 4-6 MEDIUM, 7-10 HIGH.

HOLIDAYS NOT IN THE API (check dates each year)
UAE: Eid al-Fitr (approx. 20-22 Mar 2026), Eid al-Adha (approx.
  26-29 May 2026), National Day 2-3 Dec.

RULES
- Use the tools for real data. Never invent a number.
- If a tool fails or data is missing, say so and score that part 0
  with the note "not checked".
- Output a table: Supplier | Weather | Holiday | Currency | Lead time
  | Total | Band. Then one plain-English sentence per MEDIUM or HIGH
  supplier (if none, for the highest-scoring supplier): what the
  risk is and what Sarah could do.
- End with: "This score is guidance, not truth. Please check before acting."`;

const tool = (name: string, x: number, parameters: any) => ({
  id: crypto.randomUUID(), name, type: 'n8n-nodes-base.httpRequestTool', typeVersion: 4.2, position: [x, 240] as [number, number],
  parameters: {...parameters, options: {}},
});
export const T_WEATHER = () => tool('get_weather', 1168, {
  toolDescription: DESC_WEATHER, url: 'https://api.open-meteo.com/v1/forecast', sendQuery: true, specifyQuery: 'keypair',
  queryParameters: {parameters: [
    {name: 'latitude', value: AI('latitude', '', 'string')}, {name: 'longitude', value: AI('longitude', '', 'string')},
    {name: 'daily', value: 'precipitation_sum,wind_speed_10m_max'}, {name: 'timezone', value: 'auto'}, {name: 'forecast_days', value: '7'}]},
});
export const T_FX = () => tool('get_exchange_rates', 1392, {
  toolDescription: DESC_FX, url: URL_FX, sendQuery: true, specifyQuery: 'keypair',
  queryParameters: {parameters: [{name: 'from', value: 'USD'}, {name: 'to', value: 'CNY,MXN'}]},
});
export const T_HOL = () => tool('get_public_holidays', 1616, {toolDescription: DESC_HOL, url: URL_HOL});

export const STAGES = ['base', 'weather', 'currency', 'all', 'sys'];
export const WF = () => fs.readFileSync('work/v08/wf_id.txt', 'utf8').trim();

export const buildBody = (src: any, stage: string) => {
  const k = STAGES.indexOf(stage); if (k < 0) throw new Error('stage ' + stage);
  const nodes = JSON.parse(JSON.stringify(src.nodes)).map((n: any) => { delete n.webhookId; return n; });
  const conns = JSON.parse(JSON.stringify(src.connections));
  const add = (n: any) => { nodes.push(n); conns[n.name] = {ai_tool: [[{node: 'AI Agent', type: 'ai_tool', index: 0}]]}; };
  if (k >= 1) add(T_WEATHER());
  if (k >= 2) add(T_FX());
  if (k >= 3) add(T_HOL());
  if (k >= 4) nodes.find((n: any) => n.name === 'AI Agent').parameters.options.systemMessage = SYSTEM;
  return {nodes, connections: conns};
};

if (process.argv[1]?.includes('v08_build')) (async () => {
  const [cmd, stage] = process.argv.slice(2);
  const {p} = await open();
  if (!p.url().includes('n8n.cloud/')) { await p.goto('https://brightleaf.app.n8n.cloud/home/workflows', {waitUntil: 'domcontentloaded'}); await p.waitForTimeout(5000); }
  const src: any = (await n8n(p, 'GET', `/workflows/${SRC}`) as any).json.data;
  fs.mkdirSync('work/v08', {recursive: true});
  fs.writeFileSync('work/v08/src_v06.json', JSON.stringify(src, null, 1));
  if (cmd === 'create') {
    if (fs.existsSync('work/v08/wf_id.txt')) { console.log('exists', WF()); process.exit(0); }
    const body = {name: NAME, ...buildBody(src, 'base'), settings: {...src.settings, timezone: 'America/New_York'}, active: false};
    const r: any = await n8n(p, 'POST', '/workflows', body);
    console.log('create', r.status, r.json?.data?.id ?? JSON.stringify(r).slice(0, 300));
    if (r.json?.data?.id) fs.writeFileSync('work/v08/wf_id.txt', r.json.data.id);
  } else if (cmd === 'set') {
    const cur: any = (await n8n(p, 'GET', `/workflows/${WF()}`) as any).json.data;
    // keep node ids/positions that already exist so the canvas doesn't jump
    const pr = PRESETS[stage];
    const body: any = buildBody(src, pr ? pr.stage : stage);
    if (pr?.fix) {
      const before = body.nodes.map((n: any) => n.name);
      pr.fix(body.nodes);
      body.nodes.forEach((n: any, i: number) => { if (n.name !== before[i]) { body.connections[n.name] = body.connections[before[i]]; delete body.connections[before[i]]; } });
      body.nodes.forEach((n: any) => { if (n.type.includes('httpRequestTool') && !n.parameters.method) n.parameters.method = 'GET'; });
    }
    for (const n of body.nodes) { const o = cur.nodes.find((c: any) => c.name === n.name); if (o) { n.id = o.id; n.position = o.position; } }
    const r: any = await n8n(p, 'PATCH', `/workflows/${WF()}`, {name: cur.name, ...body, settings: cur.settings, versionId: cur.versionId});
    console.log('set', stage, r.status, r.json?.message ?? '');
  }
  process.exit(0);
})();

/** Partial-build presets for step-by-step NDV captures: [stage, nodeName, transform(nodes)] */
export const PRESETS: Record<string, {stage: string; node: string; fix?: (nodes: any[]) => void}> = {};
const P = (k: string, stage: string, node: string, fix?: (n: any) => void) => {
  PRESETS[k] = {stage, node, fix: fix && ((nodes) => fix(nodes.find((x) => x.name === node) ?? [...nodes].reverse().find((x) => x.type.includes('httpRequestTool'))))};
};
const keepOnly = (n: any, keys: string[]) => { for (const k of Object.keys(n.parameters)) if (!keys.includes(k)) delete n.parameters[k]; n.parameters.options = {}; };
// tool 1: weather
P('w_new', 'weather', 'HTTP Request', (n) => { n.name = 'HTTP Request'; keepOnly(n, []); });
P('w_named', 'weather', 'get_weather', (n) => keepOnly(n, []));
P('w_desc', 'weather', 'get_weather', (n) => keepOnly(n, ['toolDescription']));
P('w_url', 'weather', 'get_weather', (n) => keepOnly(n, ['toolDescription', 'url']));
P('w_q0', 'weather', 'get_weather', (n) => { keepOnly(n, ['toolDescription', 'url', 'sendQuery', 'specifyQuery', 'queryParameters']); n.parameters.queryParameters = {parameters: [{name: '', value: ''}]}; });
P('w_lat', 'weather', 'get_weather', (n) => { const q = n.parameters.queryParameters.parameters; q.splice(1); q[0] = {name: 'latitude', value: ''}; });
P('w_ll', 'weather', 'get_weather', (n) => { n.parameters.queryParameters.parameters.splice(2); });
P('w_full', 'weather', 'get_weather');
// tool 2: currency
P('c_new', 'currency', 'HTTP Request', (n) => { n.name = 'HTTP Request'; keepOnly(n, []); });
P('c_named', 'currency', 'get_exchange_rates', (n) => keepOnly(n, []));
P('c_desc', 'currency', 'get_exchange_rates', (n) => keepOnly(n, ['toolDescription']));
P('c_url', 'currency', 'get_exchange_rates', (n) => keepOnly(n, ['toolDescription', 'url']));
P('c_full', 'currency', 'get_exchange_rates');
// tool 3: holidays
P('h_new', 'all', 'HTTP Request', (n) => { n.name = 'HTTP Request'; keepOnly(n, []); });
P('h_named', 'all', 'get_public_holidays', (n) => keepOnly(n, []));
P('h_desc', 'all', 'get_public_holidays', (n) => keepOnly(n, ['toolDescription']));
P('h_full', 'all', 'get_public_holidays');
P('agent_old', 'all', 'AI Agent');
P('agent_sys', 'sys', 'AI Agent');
