// Video 10 browser tabs (registered into the shared TABS table).
import {C} from '../theme';
import {TABS} from './kit';

Object.assign(TABS, {
  oAdmin: {id: 'oAdmin', title: 'Users - Odoo', url: 'brightleaf-supplies.odoo.com/odoo/users', color: C.odoo, letter: 'O', logo: 'odoo_mark'},
  oPurch: {id: 'oPurch', title: 'Settings - Odoo', url: 'brightleaf-supplies.odoo.com/odoo/action-466', color: C.odoo, letter: 'O', logo: 'odoo_mark'},
  oBot: {id: 'oBot', title: 'Odoo (Private window: Stocky Bot)', url: 'brightleaf-supplies.odoo.com/odoo', color: '#3C4043', letter: 'O', logo: 'odoo_mark'},
  odooCom: {id: 'odooCom', title: 'My Databases | Odoo', url: 'www.odoo.com/my/databases', color: C.odoo, letter: 'O', logo: 'odoo_mark'},
  n8nC: {id: 'n8nC', title: 'Credentials - n8n', url: 'brightleaf.app.n8n.cloud/home/credentials', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nW: {id: 'n8nW', title: 'Workflows - n8n', url: 'brightleaf.app.n8n.cloud/home/workflows', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nE: {id: 'n8nE', title: 'Executions - n8n', url: 'brightleaf.app.n8n.cloud/home/executions', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nChat: {id: 'n8nChat', title: 'Stocky – Chat - n8n', url: 'brightleaf.app.n8n.cloud/workflow/u413JeQfKx6eATIV', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nErr: {id: 'n8nErr', title: 'Stocky – Error Alerts - n8n', url: 'brightleaf.app.n8n.cloud/workflow/PpAmxlSwA9RRwQ2w', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nRe: {id: 'n8nRe', title: 'Stocky – Daily Reorder Check - n8n', url: 'brightleaf.app.n8n.cloud/workflow/MsVviI0NPAB4qRI7', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  n8nTest: {id: 'n8nTest', title: 'Stocky – Daily Reorder Check (TEST) - n8n', url: 'brightleaf.app.n8n.cloud/workflow/qRKHJ185FiUiMGsz', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  console10: {id: 'console10', title: 'Spend limits - Claude Console', url: 'platform.claude.com/settings/spend-limits', color: '#D97757', letter: '✳', logo: 'claude_mark'},
  mail10: {id: 'mail10', title: 'Inbox (1) - sarah.mitchell@brightleafsupplies.com - BrightLeaf Supplies Mail', url: 'mail.google.com/mail/u/0/#inbox', color: '#EA4335', letter: 'M', logo: 'gmail'},
  xlsx: {id: 'xlsx', title: 'V10_Activity_GoLive_Checklist_ROI.xlsx', url: 'brightleafsupplies-my.sharepoint.com/:x:/V10_Activity_GoLive_Checklist_ROI.xlsx', color: '#107C41', letter: 'X'},
  docx: {id: 'docx', title: 'V10_Activity_Capstone_Brief.docx', url: 'brightleafsupplies-my.sharepoint.com/:w:/V10_Activity_Capstone_Brief.docx', color: '#185ABD', letter: 'W'},
  drive: {id: 'drive', title: 'Stocky Backups - Google Drive', url: 'drive.google.com/drive/folders/stocky-backups', color: '#0F9D58', letter: '▲'},
  loom: {id: 'loom', title: 'Loom | Record a video', url: 'www.loom.com/looms/videos', color: '#625DF5', letter: 'L'},
  skool: {id: 'skool', title: 'Agentic SCM · Skool', url: 'www.skool.com/agentic-scm-6915', color: '#F8D481', letter: 'S'},
  keysSlide: {id: 'keysSlide', title: 'Key rules - Stocky go-live notes', url: 'brightleaf.app.n8n.cloud/home/credentials', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
  moneySlide: {id: 'moneySlide', title: 'Lock 2: money - Stocky go-live notes', url: 'brightleaf.app.n8n.cloud/home/credentials', color: '#EA4B71', letter: 'n', logo: 'n8n_mark'},
});
export const lock = (p: string) => `🔒  ${p}`;
