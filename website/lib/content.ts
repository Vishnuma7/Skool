/** All site copy, links and lists live here. Edit this file to change the text on the page. */

export const JOIN_URL = 'https://www.skool.com/agentic-scm-6915/about';
export const CTA_LABEL = 'Start your 7-day free trial';
export const PRICE_NOTE = '7 days to try everything · cancel anytime';

export const NAV_LINKS: [string, string][] = [
  ['What’s inside', '#inside'],
  ['The course', '#course'],
  ['Free trial', '#trial'],
  ['Founder', '#founder'],
  ['FAQ', '#faq'],
];

export const HERO = {
  badge: 'For supply chain professionals',
  lines: ['Learn to build', 'AI agents', 'for supply chain.'],
  sub: 'Build AI agents with Claude that read your ERP, flag supplier risk and draft purchase orders, step by step and without writing a single line of code.',
};

export const BEFORE = [
  '12 hours a week copying ERP numbers into Excel',
  'Chasing suppliers on email to find out what’s late',
  'Rebuilding the Monday stock report by hand',
];
export const NOW = [
  'Your agent reads live stock straight from the ERP',
  'It flags what’s running low before it runs out',
  'It drafts the POs and writes the report, and you approve',
];

export const INSIDE: {title: string; sub: string; chip: string; icon: 'network' | 'book' | 'workflow' | 'video' | 'brain'}[] = [
  {title: 'The ERP AI Agent Course', sub: '10 videos · 4 hours · build a working agent on a real ERP', chip: 'Step by step', icon: 'network'},
  {title: 'Claude for Procurement & SCM', sub: 'Guides, prompts and skills you can use today', chip: 'Ready to use', icon: 'book'},
  {title: 'Workflow templates', sub: 'Copy, connect to your ERP, run', chip: 'Plug & play', icon: 'workflow'},
  {title: 'Weekly live sessions', sub: 'Build together and ask anything', chip: 'Every week', icon: 'video'},
  {title: 'Daily quizzes & challenges', sub: 'Learn something new in 2 minutes', chip: 'New daily', icon: 'brain'},
];

export const COURSE_STATS = ['10 videos', '4 hours', '10 activities', '10 quizzes', '0 code'];
export const COURSE_TOOLS = ['Odoo ERP', 'Claude', 'n8n', 'Google Sheets', 'Live weather & currency APIs'];

export const MODULES: [string, string, string][] = [
  ['Why Your ERP Needs an AI Agent', 'INTRO', 'Agents vs chatbots vs automation, and the finished agent in action'],
  ['ERP Basics with a Real System (Odoo)', 'ERP', 'Set up a free Odoo trial and load real products'],
  ['APIs Explained Like Ordering at a Restaurant', 'API', 'Call a live API from your browser, no code'],
  ['Databases Without Fear', 'DATA', 'Google Sheets as your agent’s memory'],
  ['Your No-Code Toolkit: n8n + AI', 'TOOLKIT', 'Accounts, credentials and your first workflow'],
  ['Your First Agent: Live Stock from the ERP', 'AGENT', 'Ask “What’s running low?” and get a real answer'],
  ['Purchase Orders with Human Approval', 'APPROVAL', 'The agent drafts, you sign off'],
  ['Supplier Risk with Weather & Currency Data', 'RISK', 'Spot delays before they hit'],
  ['Memory, Decision Logs & the Monday Report', 'MEMORY', 'Every decision logged, the report sent on its own'],
  ['Going Live Safely + Your Capstone', 'LIVE', 'Permissions, testing, costs and your own build'],
];

export const WEEK: [string, string, string][] = [
  ['MON', 'Stock check', 'Reads stock straight from your ERP'],
  ['TUE', 'Low-stock alert', 'What’s running low, before it runs out'],
  ['WED', 'PO drafts', 'Drafted by the agent, approved by you'],
  ['THU', 'Supplier risk', 'Weather and currency, flagged early'],
  ['FRI', 'Weekly report', 'Written and sent on its own'],
];

export const FOR_WHO = ['Procurement & buying', 'Inventory & planning', 'Logistics & warehousing', 'Operations & S&OP', 'SCM consultants'];

export const PRICING_INCLUDES = [
  'The full ERP AI Agent Course (10 modules)',
  'ERP, API and database guides',
  'Claude for Procurement & SCM resources',
  'Premium workflow templates',
  'Weekly live sessions',
  'Daily quizzes & challenges',
  'A community of supply chain builders',
];

export const FAQ: [string, string][] = [
  ['Do I need to know how to code?', 'No. Everything is built with no-code tools. If you’re comfortable in Excel, you can follow along. Every technical word is explained with an everyday example the first time it comes up.'],
  ['What tools do I need?', 'A laptop and a browser. We use Odoo (ERP), Claude, n8n and Google Sheets, and all of them have free tiers or free trials you can use while you learn.'],
  ['How much time does it take?', 'The core course is 10 videos, about 4 hours in total. Most members do one module a day or a couple a week. You go at your own pace.'],
  ['Is it only for Odoo users?', 'No. We use Odoo because it’s free to try and works like most ERPs. The same ideas (APIs, agents, approvals) apply to SAP, NetSuite, Dynamics and others.'],
  ['How does the trial work?', 'You get 7 days to try everything inside: the course, the templates, the live sessions. You can cancel anytime from your Skool settings.'],
];

export const FOUNDER = {
  name: 'Adithyan P B',
  role: 'Founder, Agentic SCM',
  photo: '/founder.png',
  linkedin: 'https://www.linkedin.com/in/b-adithyan/',
  bio: 'I started Agentic SCM to help supply chain professionals build real AI agents for their work, without needing to code.',
  creds: [
    ['Founder', 'Agentic SCM', 'https://www.skool.com/agentic-scm-6915/about'],
    ['Co-founder', 'Experidium', 'https://experidium.com'],
    ['Former Project Engineer', 'CDAC', 'https://www.cdac.in'],
  ] as [string, string, string][],
};
