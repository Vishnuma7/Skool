// Free lesson: create (or update) the two demo workflows in n8n via the logged-in session.
//  1. "Stocky – Create RFQ (helper)": called by Stocky's create_rfq_in_odoo tool; creates a draft RFQ + order line in Odoo.
//  2. "Stocky – Free Lesson Demo": chat -> AI Agent (Claude) with Odoo read tools, a Gmail-approved RFQ tool and a Sheets log tool.
// Vishnu's workflows are not touched. Usage: npx tsx capture/fl_build_wf.ts
import {open} from './v05_lib';
import * as fs from 'fs';

const CRED = {
  anthropic: {anthropicApi: {id: 'FKm3YY8YroodtWQd', name: 'Anthropic – BrightLeaf'}},
  odoo: {odooApiKeyApi: {id: 'SV5yIMCnuNUeBR3X', name: 'Odoo – BrightLeaf'}},
  gmail: {gmailOAuth2: {id: '95BxKlTUFA4MhRZE', name: 'Gmail – BrightLeaf'}},
  sheets: {googleSheetsOAuth2Api: {id: 'B2wBDdMl0c1sweaf', name: 'Google Sheets – BrightLeaf'}},
};
const SHEET_ID = fs.readFileSync('work/sheet_id.txt', 'utf8').trim();
const APPROVER = 'adithyan@experidium.com'; // shown as sarah.mitchell@brightleafsupplies.com in every capture
const HELPER_NAME = 'Stocky – Create RFQ (helper)';
const MAIN_NAME = 'Stocky – Free Lesson Demo';

const col = (id: string, type = 'string') => ({id, displayName: id, required: false, defaultMatch: false, display: true, type, canBeUsedToMatch: true, removed: false});
const rl = (value: string) => ({__rl: true, mode: 'id', value});

const helper = () => ({
  name: HELPER_NAME,
  nodes: [
    {id: 'h1', name: 'When Stocky asks for an RFQ', type: 'n8n-nodes-base.executeWorkflowTrigger', typeVersion: 1.1, position: [0, 0],
      parameters: {inputSource: 'workflowInputs', workflowInputs: {values: [
        {name: 'supplier_id', type: 'number'}, {name: 'product_id', type: 'number'}, {name: 'quantity', type: 'number'},
        {name: 'unit_price', type: 'number'}, {name: 'summary', type: 'string'}]}}},
    {id: 'h2', name: 'Create RFQ (Odoo)', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [240, 0], credentials: CRED.odoo,
      parameters: {resource: 'custom', operation: 'create', customResource: rl('purchase.order'),
        fieldsToSend: {mappingMode: 'defineBelow', value: {partner_id: '={{ $json.supplier_id }}'}, matchingColumns: [], schema: [col('partner_id')]}}},
    {id: 'h3', name: 'Add order line (Odoo)', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [480, 0], credentials: CRED.odoo,
      parameters: {resource: 'custom', operation: 'create', customResource: rl('purchase.order.line'),
        fieldsToSend: {mappingMode: 'defineBelow', value: {
          order_id: "={{ $('Create RFQ (Odoo)').item.json.id }}",
          product_id: "={{ $('When Stocky asks for an RFQ').item.json.product_id }}",
          product_qty: "={{ $('When Stocky asks for an RFQ').item.json.quantity }}",
          price_unit: "={{ $('When Stocky asks for an RFQ').item.json.unit_price }}",
        }, matchingColumns: [], schema: [col('order_id'), col('product_id'), col('product_qty'), col('price_unit')]}}},
    {id: 'h4', name: 'Read RFQ (Odoo)', type: 'n8n-nodes-base.odoo', typeVersion: 2, position: [720, 0], credentials: CRED.odoo,
      parameters: {resource: 'custom', operation: 'get', customResource: rl('purchase.order'),
        recordId: {__rl: true, mode: 'id', value: "={{ $('Create RFQ (Odoo)').item.json.id }}"},
        options: {fieldsList: 'name,amount_total,partner_id,state'}}},
    {id: 'h5', name: 'Result', type: 'n8n-nodes-base.set', typeVersion: 3.4, position: [960, 0],
      parameters: {assignments: {assignments: [
        {id: 'r1', name: 'result', type: 'string', value: "=Draft RFQ {{ $json.name }} created in Odoo for {{ $json.partner_id[1] }}, total ${{ Number($json.amount_total).toFixed(2) }}. Status: draft (nothing sent to the supplier)."},
      ]}, options: {}}},
  ],
  connections: {
    'When Stocky asks for an RFQ': {main: [[{node: 'Create RFQ (Odoo)', type: 'main', index: 0}]]},
    'Create RFQ (Odoo)': {main: [[{node: 'Add order line (Odoo)', type: 'main', index: 0}]]},
    'Add order line (Odoo)': {main: [[{node: 'Read RFQ (Odoo)', type: 'main', index: 0}]]},
    'Read RFQ (Odoo)': {main: [[{node: 'Result', type: 'main', index: 0}]]},
  },
  settings: {executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner'},
});

const SYSTEM = `# ROLE
You are Stocky, the inventory and procurement agent for BrightLeaf Supplies, an industrial and packaging supplies distributor with a warehouse in Columbus, Ohio, USA. You work for Sarah Mitchell, the Procurement & Inventory Manager.

# TOOLS
- get_products_and_stock: every product with its id, SKU (default_code), name and quantity on hand (qty_available).
- get_reorder_rules: the reorder point (product_min_qty) and maximum quantity (product_max_qty) for each product.
- get_supplier_info: the supplier (partner_id = [id, name]), purchase price, minimum order quantity and lead time in days (delay) for each product.
- create_rfq_in_odoo: creates a DRAFT request for quotation (RFQ) in Odoo. Sarah is asked to approve it by email first; it only runs if she clicks Approve.
- log_decision: adds one row to the Stocky Decision Log (Google Sheet).

Always call the read tools for fresh data before answering. Never answer stock questions from memory.

# RULES
- A product is running low when quantity on hand is below its reorder point.
- Suggested order quantity = maximum quantity minus quantity on hand.
- Always show the SKU together with the product name.
- Never invent numbers, suppliers or prices: use only tool data.
- You never send anything to a supplier. You only prepare draft RFQs, and only after Sarah approves.
- When Sarah asks you to draft a purchase order:
  1. Read the tools again for fresh data. Use the product id from get_products_and_stock, the supplier id from get_supplier_info, the suggested quantity and the supplier's price.
  2. First write one short line, for example: "Drafting an RFQ for 780 pairs of Industrial Safety Gloves from SafeHands Co. ($1,872.00). I've emailed it to you for approval." Then call create_rfq_in_odoo once. For "summary" write a short phrase like "780 pairs of Industrial Safety Gloves from SafeHands Co.".
  3. If it ran (Sarah approved), call log_decision with action "PO drafted (approved)", then reply with one short line naming the RFQ number, the supplier and the total.
  4. If Sarah rejected it, call log_decision with action "PO rejected" and say so in one line.

# OUTPUT FORMAT
- Start with a one-line answer, for example: "4 products are below their reorder point."
- For low-stock lists, use exactly this table and nothing more: SKU | Product | On hand | Reorder point | Supplier | Suggested qty
- Then one short line on the most urgent item (longest lead time), and offer to draft the RFQs for approval.
- Do not mention what the tools can or cannot return.
- Short and practical. No small talk.`;

const EMAIL = `<p>Hi Sarah,</p>
<p>Stocky would like to create this draft purchase order (RFQ) in Odoo:</p>
<p><b>{{ $tool.parameters.summary }}</b><br>Quantity: {{ $tool.parameters.quantity }} &nbsp;·&nbsp; Unit price: \${{ Number($tool.parameters.unit_price).toFixed(2) }} &nbsp;·&nbsp; Total: \${{ ($tool.parameters.quantity * $tool.parameters.unit_price).toFixed(2) }}</p>
<p>Nothing is sent to the supplier. The RFQ is only created if you click Approve.</p>
<p>Stocky, BrightLeaf's inventory agent</p>`;

const main = (helperId: string) => ({
  name: MAIN_NAME,
  nodes: [
    {id: 'm1', name: 'When chat message received', type: '@n8n/n8n-nodes-langchain.chatTrigger', typeVersion: 1.5, position: [0, 0], webhookId: 'a6d5c1e2-0f7b-4c55-9c1e-5f0f2b7a9d11', parameters: {options: {responseMode: 'streaming'}}},
    {id: 'm2', name: 'Stocky (AI Agent)', type: '@n8n/n8n-nodes-langchain.agent', typeVersion: 3.1, position: [300, 0], parameters: {options: {systemMessage: SYSTEM, enableStreaming: true}}},
    {id: 'm3', name: 'Claude', type: '@n8n/n8n-nodes-langchain.lmChatAnthropic', typeVersion: 1.6, position: [0, 260], credentials: CRED.anthropic,
      parameters: {model: {__rl: true, value: 'claude-sonnet-5-5', mode: 'list', cachedResultName: 'Claude Sonnet 5.5'}, options: {}}},
    {id: 'm5', name: 'get_products_and_stock', type: 'n8n-nodes-base.odooTool', typeVersion: 2, position: [360, 260], credentials: CRED.odoo,
      parameters: {descriptionType: 'manual', toolDescription: 'Returns every product with its id, SKU (default_code), name and quantity on hand (qty_available).',
        resource: 'custom', customResource: rl('product.product'), operation: 'getAll', returnAll: true, options: {fieldsList: 'default_code,name,qty_available'}}},
    {id: 'm6', name: 'get_reorder_rules', type: 'n8n-nodes-base.odooTool', typeVersion: 2, position: [540, 260], credentials: CRED.odoo,
      parameters: {descriptionType: 'manual', toolDescription: 'Returns the reorder point (product_min_qty) and maximum quantity (product_max_qty) for each product.',
        resource: 'custom', customResource: rl('stock.warehouse.orderpoint'), operation: 'getAll', returnAll: true, options: {fieldsList: 'product_id,product_min_qty,product_max_qty'}}},
    {id: 'm7', name: 'get_supplier_info', type: 'n8n-nodes-base.odooTool', typeVersion: 2, position: [720, 260], credentials: CRED.odoo,
      parameters: {descriptionType: 'manual', toolDescription: 'Returns the supplier (partner_id = [id, name]), purchase price, minimum order quantity and lead time in days (delay) for each product.',
        resource: 'custom', customResource: rl('product.supplierinfo'), operation: 'getAll', returnAll: true, options: {fieldsList: 'partner_id,product_tmpl_id,price,min_qty,delay'}}},
    {id: 'm8', name: 'log_decision', type: 'n8n-nodes-base.googleSheetsTool', typeVersion: 4.7, position: [900, 260], credentials: CRED.sheets,
      parameters: {descriptionType: 'manual', toolDescription: 'Adds one row to the Stocky Decision Log Google Sheet.',
        operation: 'append',
        documentId: {__rl: true, mode: 'id', value: SHEET_ID},
        sheetName: {__rl: true, mode: 'name', value: 'Log'},
        columns: {mappingMode: 'defineBelow', value: {
          'Date': "={{ $now.toFormat('yyyy-MM-dd') }}",
          'SKU': "={{ $fromAI('sku', 'Product SKU, e.g. BL-1004', 'string') }}",
          'Product': "={{ $fromAI('product', 'Product name', 'string') }}",
          'Action': "={{ $fromAI('action', 'What happened, e.g. PO drafted (approved)', 'string') }}",
          'Supplier': "={{ $fromAI('supplier', 'Supplier name', 'string') }}",
          'Qty': "={{ $fromAI('qty', 'Quantity', 'number') }}",
          'Approved By': 'Sarah Mitchell',
        }, matchingColumns: [], schema: ['Date', 'SKU', 'Product', 'Action', 'Supplier', 'Qty', 'Approved By'].map((c) => col(c))},
        options: {}}},
    {id: 'm9', name: 'Ask Sarah to approve (Gmail)', type: 'n8n-nodes-base.gmailHitlTool', typeVersion: 2.2, position: [1080, 260], credentials: CRED.gmail,
      webhookId: 'b7e6d2f3-1a8c-4d66-8d2f-6a1f3c8b0e22',
      parameters: {sendTo: APPROVER,
        subject: '=Stocky: approve PO for {{ $tool.parameters.summary }}?',
        message: '=' + EMAIL,
        approvalOptions: {values: {approvalType: 'double', approveLabel: 'Approve', disapproveLabel: 'Reject'}},
        options: {appendAttribution: false}}},
    {id: 'm10', name: 'create_rfq_in_odoo', type: '@n8n/n8n-nodes-langchain.toolWorkflow', typeVersion: 2.2, position: [1080, 500],
      parameters: {description: 'Creates a DRAFT request for quotation (RFQ) in Odoo for one product from one supplier. Needs Sarah\'s approval.',
        workflowId: {__rl: true, mode: 'list', value: helperId, cachedResultName: HELPER_NAME},
        workflowInputs: {mappingMode: 'defineBelow', value: {
          supplier_id: "={{ $fromAI('supplier_id', 'Odoo id of the supplier (from partner_id)', 'number') }}",
          product_id: "={{ $fromAI('product_id', 'Odoo product id (from get_products_and_stock)', 'number') }}",
          quantity: "={{ $fromAI('quantity', 'Quantity to order', 'number') }}",
          unit_price: "={{ $fromAI('unit_price', 'Supplier unit price', 'number') }}",
          summary: "={{ $fromAI('summary', 'Short phrase, e.g. 780 pairs of Industrial Safety Gloves from SafeHands Co.', 'string') }}",
        }, matchingColumns: [], schema: [col('supplier_id', 'number'), col('product_id', 'number'), col('quantity', 'number'), col('unit_price', 'number'), col('summary')]}}},
  ],
  connections: {
    'When chat message received': {main: [[{node: 'Stocky (AI Agent)', type: 'main', index: 0}]]},
    'Claude': {ai_languageModel: [[{node: 'Stocky (AI Agent)', type: 'ai_languageModel', index: 0}]]},
    'get_products_and_stock': {ai_tool: [[{node: 'Stocky (AI Agent)', type: 'ai_tool', index: 0}]]},
    'get_reorder_rules': {ai_tool: [[{node: 'Stocky (AI Agent)', type: 'ai_tool', index: 0}]]},
    'get_supplier_info': {ai_tool: [[{node: 'Stocky (AI Agent)', type: 'ai_tool', index: 0}]]},
    'log_decision': {ai_tool: [[{node: 'Stocky (AI Agent)', type: 'ai_tool', index: 0}]]},
    'Ask Sarah to approve (Gmail)': {ai_tool: [[{node: 'Stocky (AI Agent)', type: 'ai_tool', index: 0}]]},
    'create_rfq_in_odoo': {ai_tool: [[{node: 'Ask Sarah to approve (Gmail)', type: 'ai_tool', index: 0}]]},
  },
  settings: {executionOrder: 'v1'},
});

(async () => {
  const p = await open();
  const api = async (method: string, url: string, body?: unknown) => p.evaluate(
    `(async () => { const r = await fetch(${JSON.stringify(url)}, {method: ${JSON.stringify(method)}, headers: {'browser-id': localStorage.getItem('n8n-browserId') || '', 'content-type': 'application/json'}, body: ${body ? JSON.stringify(JSON.stringify(body)) : 'undefined'}});
      const t = await r.text(); return {status: r.status, body: t}; })()`) as Promise<{status: number; body: string}>;
  const list = JSON.parse((await api('GET', '/rest/workflows')).body).data as {id: string; name: string; versionId?: string}[];
  const upsert = async (wf: any) => {
    const ex = list.find((w) => w.name === wf.name);
    if (ex) {
      const cur = JSON.parse((await api('GET', `/rest/workflows/${ex.id}`)).body).data;
      const r = await api('PATCH', `/rest/workflows/${ex.id}`, {...wf, versionId: cur.versionId});
      console.log('updated', wf.name, r.status, r.status >= 300 ? r.body : '');
      return ex.id;
    }
    const r = await api('POST', '/rest/workflows', wf);
    console.log('created', wf.name, r.status, r.status >= 300 ? r.body : '');
    return JSON.parse(r.body).data.id as string;
  };
  const hid = await upsert(helper());
  const mid = await upsert(main(hid));
  fs.writeFileSync('work/wf_ids.json', JSON.stringify({helper: hid, main: mid}));
  console.log({hid, mid});
  process.exit(0);
})();
