// Build the Video 10 Stocky workflows (new; existing workflows untouched). All Odoo nodes use the bot credential
// "Odoo – Stocky Bot (LIVE)". Created INACTIVE. Skips any workflow whose name already exists.
import fs from 'fs';
import {connect, pageFor, n8n} from './cdp';
const FL = JSON.parse(fs.readFileSync('work/wf_7p3GZxn6qwA3lOx0.json', 'utf8'));
const fl = (name: string) => FL.nodes.find((x: any) => x.name === name);
(async () => {
  const b = await connect();
  const p = await pageFor(b, 'n8n.cloud');
  const creds = ((await n8n(p, 'GET', '/credentials')) as any).json.data as any[];
  const C = (name: string, type: string) => { const c = creds.find((x) => x.name === name && x.type === type); if (!c) throw new Error('missing cred ' + name); return {id: c.id, name: c.name}; };
  const bot = C('Odoo – Stocky Bot (LIVE)', 'odooApi'), anth = C('Anthropic – BrightLeaf', 'anthropicApi');
  const gmail = C('Gmail – BrightLeaf', 'gmailOAuth2'), sheets = C('Google Sheets – BrightLeaf', 'googleSheetsOAuth2Api');
  const have = (((await n8n(p, 'GET', '/workflows')) as any).json.data as any[]).map((w) => w.name);
  const proj = ((await n8n(p, 'GET', '/projects/personal')) as any).json.data.id;
  const settings = {executionOrder: 'v1', timezone: 'America/New_York', saveManualExecutions: true};
  const claude = (pos: number[]) => ({name: 'Claude', type: '@n8n/n8n-nodes-langchain.lmChatAnthropic', typeVersion: 1.6, position: pos,
    parameters: fl('Claude').parameters, credentials: {anthropicApi: anth}});
  const odooTool = (name: string, pos: number[], src: string) => ({name, type: 'n8n-nodes-base.odooTool', typeVersion: 2, position: pos,
    parameters: {...fl(src).parameters, authentication: 'odooApi'}, credentials: {odooApi: bot}});
  const odoo = (name: string, pos: number[], model: string, fields: string) => ({name, type: 'n8n-nodes-base.odoo', typeVersion: 2, position: pos,
    parameters: {authentication: 'odooApi', resource: 'custom', customResource: {__rl: true, mode: 'id', value: model}, operation: 'getAll', returnAll: true, options: {fieldsList: fields}},
    credentials: {odooApi: bot}});
  const sched = (name: string, pos: number[], rule: any) => ({name, type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, position: pos, parameters: {rule: {interval: [rule]}}});
  const agent = (name: string, pos: number[], text: string | null, sys: string) => ({name, type: '@n8n/n8n-nodes-langchain.agent', typeVersion: 3.1, position: pos,
    parameters: {...(text ? {promptType: 'define', text} : {}), options: {systemMessage: sys}}});
  const ai = (from: string, to: string, kind: string) => ({[from]: {[kind]: [[{node: to, type: kind, index: 0}]]}});
  const main = (from: string, to: string) => ({[from]: {main: [[{node: to, type: 'main', index: 0}]]}});
  const http = (name: string, pos: number[], desc: string, url: string) => ({name, type: 'n8n-nodes-base.httpRequestTool', typeVersion: 4.2, position: pos, parameters: {toolDescription: desc, url, options: {}}});

  const SYS_CHAT = fl('Stocky (AI Agent)').parameters.options.systemMessage
    .replace(/- create_rfq_in_odoo:[^\n]*\n/, '').replace(/- log_decision:[^\n]*\n/, '')
    .replace('# RULES', `- read_odoo_records: reads records of any other Odoo model by its technical name (for example sale.order, account.move, hr.employee).

# RULES
- Your Odoo login is the "Stocky Bot" user. It can only read Inventory and Purchase data. If a tool returns an access error, say plainly in one line that you don't have access to that data, then in one line what you can help with: stock levels, products and purchase orders. Never try to work around it.`)
    .replace(/- When Sarah asks you to draft a purchase order:[\s\S]*?(?=\n# OUTPUT FORMAT)/, '- Drafting purchase orders happens in the "Stocky – Daily Reorder Check" workflow, with Sarah\'s email approval.\n');
  const readAny = {name: 'read_odoo_records', type: 'n8n-nodes-base.odooTool', typeVersion: 2, position: [880, 260],
    parameters: {descriptionType: 'manual', toolDescription: 'Reads records from any Odoo model. Give the technical model name (e.g. sale.order, account.move).',
      authentication: 'odooApi', resource: 'custom', customResource: {__rl: true, mode: 'id', value: "={{ $fromAI('model', 'Odoo technical model name, e.g. sale.order', 'string') }}"},
      operation: 'getAll', returnAll: false, limit: 20, options: {}}, credentials: {odooApi: bot}};

  const WF: any[] = [
    {name: 'Stocky – Chat', nodes: [
      {name: 'When chat message received', type: '@n8n/n8n-nodes-langchain.chatTrigger', typeVersion: 1.5, position: [0, 0], parameters: fl('When chat message received').parameters, webhookId: crypto.randomUUID()},
      agent('Stocky (AI Agent)', [300, 0], null, SYS_CHAT), claude([160, 260]),
      odooTool('get_products_and_stock', [380, 260], 'get_products_and_stock'), odooTool('get_reorder_rules', [540, 260], 'get_reorder_rules'),
      odooTool('get_supplier_info', [710, 260], 'get_supplier_info'), readAny],
      connections: {...main('When chat message received', 'Stocky (AI Agent)'), ...ai('Claude', 'Stocky (AI Agent)', 'ai_languageModel'),
        ...['get_products_and_stock', 'get_reorder_rules', 'get_supplier_info', 'read_odoo_records'].reduce((o, t) => ({...o, ...ai(t, 'Stocky (AI Agent)', 'ai_tool')}), {})}},
    {name: 'Stocky – Daily Reorder Check', nodes: [
      sched('Every day at 8 AM', [0, 0], {triggerAtHour: 8}),
      odoo('Get Products', [220, 0], 'product.product', 'default_code,name,qty_available'),
      odoo('Get Reorder Rules', [440, 0], 'stock.warehouse.orderpoint', 'product_id,product_min_qty,product_max_qty'),
      agent('Stocky (AI Agent)', [680, 0], "=Products and reorder rules from Odoo:\n{{ JSON.stringify($('Get Products').all().map(i => i.json)) }}\n{{ JSON.stringify($input.all().map(i => i.json)) }}\n\nList every product below its reorder point with a suggested quantity.",
        'You are Stocky, BrightLeaf Supplies\' inventory agent. Flag products below their reorder point and suggest order quantities (maximum minus on hand). Never order anything yourself: Sarah approves every purchase order.'),
      claude([640, 240]),
      {name: 'Ask Sarah to approve', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [960, 0], webhookId: crypto.randomUUID(),
        parameters: {operation: 'sendAndWait', sendTo: 'sarah.mitchell@brightleafsupplies.com', subject: 'Stocky: purchase orders to approve', message: '={{ $json.output }}', approvalOptions: {values: {approvalType: 'double'}}, options: {}},
        credentials: {gmailOAuth2: gmail}},
      {name: 'Create RFQ', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [1200, 0], credentials: {odooApi: bot},
        parameters: {authentication: 'odooApi', resource: 'custom', customResource: {__rl: true, mode: 'id', value: 'purchase.order'}, operation: 'create',
          fieldsToCreateOrUpdate: {fields: [{fieldName: 'partner_id', fieldValue: '={{ $json.partner_id }}'}]}}}],
      connections: {...main('Every day at 8 AM', 'Get Products'), ...main('Get Products', 'Get Reorder Rules'), ...main('Get Reorder Rules', 'Stocky (AI Agent)'),
        ...main('Stocky (AI Agent)', 'Ask Sarah to approve'), ...main('Ask Sarah to approve', 'Create RFQ'), ...ai('Claude', 'Stocky (AI Agent)', 'ai_languageModel')}},
    {name: 'Stocky – Supplier Risk Check', nodes: [
      sched('Every day at 7:30 AM', [0, 0], {triggerAtHour: 7, triggerAtMinute: 30}),
      odoo('Get Suppliers', [220, 0], 'product.supplierinfo', 'partner_id,product_tmpl_id,delay'),
      agent('Supplier Risk (AI Agent)', [480, 0], "=Suppliers from Odoo:\n{{ JSON.stringify($input.all().map(i => i.json)) }}\n\nCheck weather, currency and public holidays for the overseas suppliers and rate each risk.",
        'You are Stocky. Rate supplier risk (Low / Medium / High) from weather, currency moves and public holidays. Explain each rating in one line.'),
      claude([360, 240]),
      http('Weather', [520, 240], 'Weather forecast for a supplier city (latitude, longitude).', "=https://api.open-meteo.com/v1/forecast?latitude={{ $fromAI('latitude') }}&longitude={{ $fromAI('longitude') }}&daily=precipitation_sum,wind_speed_10m_max&forecast_days=7"),
      http('Exchange Rates', [660, 240], 'Latest USD exchange rates (CNY, MXN, AED).', 'https://api.frankfurter.dev/v1/latest?from=USD&to=CNY,MXN,AED'),
      http('Public Holidays', [800, 240], 'Public holidays for a 2-letter country code.', "=https://date.nager.at/api/v3/PublicHolidays/2026/{{ $fromAI('countryCode') }}"),
      {name: 'Log Risk', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [820, 0], credentials: {googleSheetsOAuth2Api: sheets},
        parameters: {operation: 'append', documentId: fl('log_decision').parameters.documentId, sheetName: {__rl: true, mode: 'name', value: 'Log'},
          columns: {mappingMode: 'autoMapInputData', value: {}, matchingColumns: [], schema: []}, options: {}}}],
      connections: {...main('Every day at 7:30 AM', 'Get Suppliers'), ...main('Get Suppliers', 'Supplier Risk (AI Agent)'), ...main('Supplier Risk (AI Agent)', 'Log Risk'),
        ...ai('Claude', 'Supplier Risk (AI Agent)', 'ai_languageModel'), ...['Weather', 'Exchange Rates', 'Public Holidays'].reduce((o, t) => ({...o, ...ai(t, 'Supplier Risk (AI Agent)', 'ai_tool')}), {})}},
    {name: 'Stocky – Monday Report', nodes: [
      sched('Every Monday at 7 AM', [0, 0], {field: 'weeks', triggerAtDay: [1], triggerAtHour: 7}),
      odoo('Get Products', [220, 0], 'product.product', 'default_code,name,qty_available'),
      {name: 'Read Decision Log', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [440, 0], credentials: {googleSheetsOAuth2Api: sheets},
        parameters: {documentId: fl('log_decision').parameters.documentId, sheetName: {__rl: true, mode: 'name', value: 'Log'}, options: {}}},
      agent('Report Writer (AI Agent)', [680, 0], "=Stock:\n{{ JSON.stringify($('Get Products').all().map(i => i.json)) }}\nDecision log:\n{{ JSON.stringify($input.all().map(i => i.json)) }}\n\nWrite Mr. Harrison's Monday stock report.",
        'You are Stocky. Write a short Monday report for Mr. Harrison: what is low, what was ordered last week, supplier risks. Plain English, no jargon.'),
      claude([640, 240]),
      {name: 'Email Mr. Harrison', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [960, 0], webhookId: crypto.randomUUID(), credentials: {gmailOAuth2: gmail},
        parameters: {sendTo: 'harrison@brightleafsupplies.com', subject: 'Monday stock report', message: '={{ $json.output }}', options: {}}}],
      connections: {...main('Every Monday at 7 AM', 'Get Products'), ...main('Get Products', 'Read Decision Log'), ...main('Read Decision Log', 'Report Writer (AI Agent)'),
        ...main('Report Writer (AI Agent)', 'Email Mr. Harrison'), ...ai('Claude', 'Report Writer (AI Agent)', 'ai_languageModel')}},
  ];
  for (const w of WF) {
    if (have.includes(w.name)) { console.log('exists, skipped:', w.name); continue; }
    const r: any = await n8n(p, 'POST', '/workflows', {...w, active: false, settings, projectId: proj});
    console.log(r.json?.data?.id ? `created ${w.name} -> ${r.json.data.id}` : `FAILED ${w.name} ${JSON.stringify(r).slice(0, 300)}`);
  }
  await b.close();
})();
