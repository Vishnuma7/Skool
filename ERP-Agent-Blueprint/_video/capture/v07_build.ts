// Build Video 07's workflow "Stocky – Morning Reorder" in n8n through the REST API.
// usage: npx tsx capture/v07_build.ts [upto=<node name>] [nopin]
//   upto: only include nodes up to (and including) that node in BUILD order (for step-by-step captures)
import fs from 'fs';
import {open} from './v06_util';
import {n8n} from './cdp';

const SHEET = fs.readFileSync('work/v07/sheet_id.txt', 'utf8').trim();
const ODOO = {odooApiKeyApi: {id: 'SV5yIMCnuNUeBR3X', name: 'Odoo – BrightLeaf'}};
const GMAIL = {gmailOAuth2: {id: 'C9OL16wJmHc1OaE2', name: "Sarah's Gmail"}};
const SHEETS = {googleSheetsOAuth2Api: {id: '52EEdtw2FhHCerkg', name: 'BrightLeaf Google Sheets'}};
const ANTH = {anthropicApi: {id: 'FKm3YY8YroodtWQd', name: 'Anthropic – BrightLeaf'}};
const rl = (v: string, name = v) => ({__rl: true, mode: 'id', value: v, cachedResultName: name});
export const HARRISON = 'harrison@brightleaf.example', SARAH = 'sarah@brightleaf.example';
export const USER_PROMPT = `=Write an approval request for Sarah about this reorder.
Product: {{ $('Calculate Order').item.json.name }} ({{ $('Calculate Order').item.json.default_code }})
On hand: {{ $('Calculate Order').item.json.qty_available }} | Reorder point: {{ $('Calculate Order').item.json.reordering_min_qty }}
Suggested order: {{ $('Calculate Order').item.json.suggested_qty }} units at \${{ $('Calculate Order').item.json.standard_price }} = \${{ $('Calculate Order').item.json.order_value }}
Supplier: {{ $json.Supplier }}`;
export const SYSTEM = `You are Stocky, BrightLeaf Supplies' procurement assistant.
Write a short approval email body (max 5 sentences).
Line 1: "Approval needed: [qty] x [product] from [supplier] ($[value])."
Then explain in plain English why: on hand vs reorder point.
SANITY CHECK: if the suggested quantity is more than 3 times the
reorder point, or the order value is over $5,000, start with
"CHECK THIS FIRST:" and say what looks unusual.
Never say the order is placed. It is only a draft request.`;
const ask = (to: string) => ({
  operation: 'sendAndWait', sendTo: to,
  subject: "=Approval needed: {{ $('Calculate Order').item.json.name }} – ${{ $('Calculate Order').item.json.order_value }}",
  message: "={{ $('Stocky Writes Request').item.json.output }}",
  responseType: 'approval',
  approvalOptions: {values: {approvalType: 'double', approveLabel: 'Approve draft RFQ', disapproveLabel: 'Reject'}},
  options: {limitWaitTime: {values: {limitType: 'afterTimeInterval', resumeAmount: 1, resumeUnit: 'days'}}},
});
const cond = (left: string, op: {type: string; operation: string; singleValue?: boolean}, right: string | number | boolean = '') => ({id: crypto.randomUUID(), leftValue: left, rightValue: right, operator: op});
const conds = (c: unknown[]) => ({options: {caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2}, conditions: c, combinator: 'and'});

type N = {name: string; type: string; typeVersion: number; position: [number, number]; parameters: any; credentials?: any};
export const NODES: N[] = [
  {name: 'Every Morning 8am', type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, position: [0, 0],
    parameters: {rule: {interval: [{field: 'days', daysInterval: 1, triggerAtHour: 8, triggerAtMinute: 0}]}}},
  {name: 'Get Stock from Odoo', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [240, 0], credentials: ODOO,
    parameters: {resource: 'custom', customResource: rl('product.product'), operation: 'getAll', returnAll: true,
      options: {fieldsList: 'default_code,name,qty_available,reordering_min_qty,standard_price'}}},
  {name: 'Below Reorder Point', type: 'n8n-nodes-base.filter', typeVersion: 2.2, position: [480, 0],
    parameters: {conditions: conds([
      cond('={{ $json.qty_available }}', {type: 'number', operation: 'lt'}, '={{ $json.reordering_min_qty }}'),
      cond('={{ $json.reordering_min_qty }}', {type: 'number', operation: 'gt'}, 0)]), options: {}}},
  {name: 'Calculate Order', type: 'n8n-nodes-base.set', typeVersion: 3.4, position: [720, 0],
    parameters: {mode: 'manual', includeOtherFields: true, include: 'all', assignments: {assignments: [
      {id: crypto.randomUUID(), name: 'suggested_qty', type: 'number', value: '={{ $json.reordering_min_qty * 2 - $json.qty_available }}'},
      {id: crypto.randomUUID(), name: 'order_value', type: 'number', value: '={{ ($json.reordering_min_qty * 2 - $json.qty_available) * $json.standard_price }}'}]}, options: {}}},
  {name: 'Find Supplier', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [960, 0], credentials: SHEETS,
    parameters: {operation: 'read', documentId: {__rl: true, mode: 'list', value: SHEET, cachedResultName: 'BrightLeaf', cachedResultUrl: `https://docs.google.com/spreadsheets/d/${SHEET}/edit`},
      sheetName: {__rl: true, mode: 'name', value: 'Supplier Map', cachedResultName: 'Supplier Map'},
      filtersUI: {values: [{lookupColumn: 'SKU', lookupValue: '={{ $json.default_code }}'}]}, options: {}}},
  {name: 'Stocky Writes Request', type: '@n8n/n8n-nodes-langchain.agent', typeVersion: 3.1, position: [1200, 0],
    parameters: {promptType: 'define', text: USER_PROMPT, options: {systemMessage: SYSTEM}}},
  {name: 'Anthropic Chat Model', type: '@n8n/n8n-nodes-langchain.lmChatAnthropic', typeVersion: 1.6, position: [1200, 220], credentials: ANTH,
    parameters: {model: {__rl: true, mode: 'list', value: 'claude-sonnet-5-5', cachedResultName: 'Claude Sonnet 5.5'}, options: {}}},
  {name: 'Over $2,000?', type: 'n8n-nodes-base.if', typeVersion: 2.2, position: [0, 480],
    parameters: {conditions: conds([cond("={{ $('Calculate Order').item.json.order_value }}", {type: 'number', operation: 'gt'}, 2000)]), options: {}}},
  {name: 'Ask Mr. Harrison', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [260, 380], credentials: GMAIL, parameters: ask(HARRISON)},
  {name: 'Ask Sarah', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [260, 580], credentials: GMAIL, parameters: ask(SARAH)},
  {name: 'Approved?', type: 'n8n-nodes-base.if', typeVersion: 2.2, position: [520, 480],
    parameters: {conditions: conds([cond('={{ $json.data.approved }}', {type: 'boolean', operation: 'true', singleValue: true})]), options: {}}},
  {name: 'Create Draft RFQ', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [780, 380], credentials: ODOO,
    parameters: {resource: 'custom', operation: 'create', customResource: rl('purchase.order'),
      fieldsToSend: {mappingMode: 'defineBelow', value: {partner_id: "={{ $('Find Supplier').item.json['Odoo Vendor ID'] }}", origin: 'Stocky – approved by email'}, matchingColumns: [], schema: [{id: 'partner_id', displayName: 'Vendor', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false}, {id: 'origin', displayName: 'Source', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false}]}}},
  {name: 'Add Product Line', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [1020, 380], credentials: ODOO,
    parameters: {resource: 'custom', operation: 'create', customResource: rl('purchase.order.line'),
      fieldsToSend: {mappingMode: 'defineBelow', value: {order_id: '={{ $json.id }}', product_id: "={{ $('Get Stock from Odoo').item.json.id }}",
        product_qty: "={{ $('Calculate Order').item.json.suggested_qty }}"}, matchingColumns: [], schema: [{id: 'order_id', displayName: 'Order Reference', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false}, {id: 'product_id', displayName: 'Product', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false}, {id: 'product_qty', displayName: 'Quantity', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false}]}}},
  {name: 'Confirm to Sarah', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [1260, 380], credentials: GMAIL,
    parameters: {sendTo: SARAH, subject: "=Draft RFQ created: {{ $('Calculate Order').item.json.name }}",
      message: "=Done. Draft RFQ #{{ $('Create Draft RFQ').item.json.id }} created in Odoo for {{ $('Calculate Order').item.json.suggested_qty }} x {{ $('Calculate Order').item.json.name }} from {{ $('Find Supplier').item.json.Supplier }}. It is a DRAFT. Review it in Purchase → Requests for Quotation, then send it to the supplier yourself.",
      options: {appendAttribution: false}}},
];
const main = (to: string, i = 0) => ({node: to, type: 'main', index: i});
export const CONN: Record<string, any> = {
  'Every Morning 8am': {main: [[main('Get Stock from Odoo')]]},
  'Get Stock from Odoo': {main: [[main('Below Reorder Point')]]},
  'Below Reorder Point': {main: [[main('Calculate Order')]]},
  'Calculate Order': {main: [[main('Find Supplier')]]},
  'Find Supplier': {main: [[main('Stocky Writes Request')]]},
  'Anthropic Chat Model': {ai_languageModel: [[{node: 'Stocky Writes Request', type: 'ai_languageModel', index: 0}]]},
  'Stocky Writes Request': {main: [[main('Over $2,000?')]]},
  'Over $2,000?': {main: [[main('Ask Mr. Harrison')], [main('Ask Sarah')]]},
  'Ask Mr. Harrison': {main: [[main('Approved?')]]},
  'Ask Sarah': {main: [[main('Approved?')]]},
  'Approved?': {main: [[main('Create Draft RFQ')], []]},
  'Create Draft RFQ': {main: [[main('Add Product Line')]]},
  'Add Product Line': {main: [[main('Confirm to Sarah')]]},
};
/** Approvals as clicked in the (look-alike) inboxes: Harrison approves the oil; Sarah approves boxes + wheels, rejects gloves. */
export const PINS = {
  'Ask Mr. Harrison': [{json: {data: {approved: true}}}],
  'Ask Sarah': [{json: {data: {approved: true}}}, {json: {data: {approved: false}}}, {json: {data: {approved: true}}}],
  'Confirm to Sarah': [{json: {id: '19a2c4e1f0b7d3a5', threadId: '19a2c4e1f0b7d3a5', labelIds: ['SENT']}}],
};

export const buildWorkflow = (upto?: string, pin = true) => {
  const idx = upto ? NODES.findIndex((n) => n.name === upto) : NODES.length - 1;
  const keep = new Set(NODES.slice(0, idx + 1).map((n) => n.name));
  const nodes = NODES.filter((n) => keep.has(n.name)).map((n) => ({...n, id: crypto.randomUUID()}));
  const connections: Record<string, any> = {};
  for (const [from, c] of Object.entries(CONN)) {
    if (!keep.has(from)) continue;
    const out: any = {};
    for (const [k, arr] of Object.entries(c as any)) out[k] = (arr as any[]).map((lst) => lst.filter((x: any) => keep.has(x.node)));
    connections[from] = out;
  }
  const pinData: Record<string, any> = {};
  if (pin) for (const [k, v] of Object.entries(PINS)) if (keep.has(k)) pinData[k] = v;
  return {nodes, connections, pinData};
};

if (process.argv[1]?.endsWith('v07_build.ts')) (async () => {
  const upto = process.argv.find((a) => a.startsWith('upto='))?.slice(5);
  const pin = !process.argv.includes('nopin');
  const {p} = await open();
  const list: any = await n8n(p, 'GET', '/workflows');
  let wf = list.json.data.find((w: any) => w.name === 'Stocky – Morning Reorder');
  const body = buildWorkflow(upto, pin);
  const settings = {executionOrder: 'v1', timezone: 'America/New_York'};
  if (!wf) {
    const r: any = await n8n(p, 'POST', '/workflows', {name: 'Stocky – Morning Reorder', ...body, settings, active: false});
    console.log('create', r.status, r.json?.data?.id ?? JSON.stringify(r.json ?? r.text).slice(0, 400));
    wf = r.json?.data;
  } else {
    const cur: any = (await n8n(p, 'GET', `/workflows/${wf.id}`) as any).json.data;
    const r: any = await n8n(p, 'PATCH', `/workflows/${wf.id}`, {name: cur.name, ...body, settings: {...cur.settings, ...settings}, versionId: cur.versionId});
    console.log('patch', r.status, r.json?.message ?? '', (r.json?.data?.nodes ?? []).length, 'nodes');
  }
  fs.writeFileSync('work/v07/wf_id.txt', wf.id);
  console.log('id', wf.id);
  process.exit(0);
})();
