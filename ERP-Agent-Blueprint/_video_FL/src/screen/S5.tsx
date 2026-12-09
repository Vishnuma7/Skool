// Video 5 · Screen 5 — "Hello World: Your First AI Workflow" (real n8n build + real runs on Claude Sonnet 5.5, 27 Nov 2026).
// The two emails below are the model's actual outputs (work/s5_output_3days.txt, work/s5_output_10days.txt).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Bot, Lightbulb, Timer} from 'lucide-react';
import {C, FPS, INTER, shadow} from '../theme';
import {pop, prog} from '../lib/anim';
import {at, CardS, Flow, rr, Section, Span, TextCard, useCues} from './kit5';

const url = (p: string) => <>🔒&nbsp;&nbsp;{p}</>;
const WF = 'brightleaf.app.n8n.cloud/workflow/6NfBNlkIplvhEgsT';
export const PROMPT = `Write a short, friendly follow-up email to our supplier Global Lift Parts in Shenzhen.
Facts:
- Purchase order: P00027
- Item: BL-1005 Pallet Jack Wheels (set), quantity 40
- Expected delivery date was 3 days ago and we have not received any shipping update
- Our stock is down to 18 sets and our reorder point is 25
Ask for the tracking number and a confirmed new delivery date by Friday.
Sign it as: Sarah Mitchell, Procurement & Inventory Manager, BrightLeaf Supplies, Columbus, Ohio.`;
export const SYSTEM = `You are Stocky, the procurement assistant at BrightLeaf Supplies, an industrial and packaging supplies distributor in Columbus, Ohio, USA.
You write clear, polite, professional emails to suppliers.
Keep every email under 120 words, include a subject line, and never invent facts that are not in the request.`;
const EMAIL3 = {
  subject: 'Follow-Up on PO P00027 – BL-1005 Pallet Jack Wheels (Delivery Overdue)',
  body: [
    'Dear Global Lift Parts Team,',
    "I hope you're doing well. I'm writing to follow up on purchase order P00027 for 40 sets of BL-1005 Pallet Jack Wheels. The expected delivery date was three days ago, and we haven't received a shipping update.",
    'Our stock is now down to 18 sets, below our reorder point of 25, so timing is becoming important for us.',
    'Could you please send us the tracking number and a confirmed new delivery date by Friday?',
    'Thank you for your help. I look forward to your reply.',
    'Best regards,\nSarah Mitchell\nProcurement & Inventory Manager\nBrightLeaf Supplies\nColumbus, Ohio',
  ],
};
const EMAIL10 = {
  subject: 'Follow-Up: PO P00027 – BL-1005 Pallet Jack Wheels (Set) – Delivery Update Needed',
  body: [
    'Dear Global Lift Parts Team,',
    "I hope you are well. I'm following up on Purchase Order P00027 for 40 sets of BL-1005 Pallet Jack Wheels. The expected delivery date was 10 days ago, and we have not received any shipping update.",
    'Our stock is now down to 18 sets, below our reorder point of 25, so this order is becoming urgent for us.',
    'Could you please send us the tracking number and a confirmed new delivery date by Friday?',
    'Thank you for your prompt attention. I look forward to your reply.',
  ],
};

/** The agent's real output as a readable email (n8n's table cell shows it with literal \n markers). */
const EmailCard: React.FC<{a: number; b: number; email: {subject: string; body: string[]}; marks?: {text: string; at: number}[]; left?: number; top?: number; width?: number; title: string}> = ({
  a, b, email, marks = [], left = 40, top = 70, width = 760, title,
}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < a - 0.1 || t > b + 0.5) return null;
  const p = pop(f, Math.round(a * FPS), 15);
  const o = 1 - prog(f, Math.round(b * FPS), Math.round(b * FPS) + 9);
  const mark = (s: string) => {
    const m = marks.find((x) => t >= x.at && s.includes(x.text));
    if (!m) return s;
    const i = s.indexOf(m.text);
    return <>{s.slice(0, i)}<span style={{background: `${C.hi}AA`, borderRadius: 5, padding: '0 3px'}}>{m.text}</span>{s.slice(i + m.text.length)}</>;
  };
  return (
    <div style={{position: 'absolute', left, top, width, borderRadius: 24, background: C.white, boxShadow: `0 0 0 5px ${C.hi}, ${shadow}`, overflow: 'hidden', fontFamily: INTER,
      opacity: Math.min(p, o), transform: `translateX(${(1 - p) * -60}px)`}}>
      <div style={{padding: '14px 24px', background: C.navy, color: C.white, fontSize: 23, fontWeight: 800}}>{title}</div>
      <div style={{padding: '16px 24px 20px', fontSize: 19, lineHeight: 1.42, color: C.navy}}>
        <div style={{fontWeight: 800, marginBottom: 10}}>Subject: {mark(email.subject)}</div>
        {email.body.map((para, i) => <div key={i} style={{marginBottom: 9, whiteSpace: 'pre-line', fontWeight: 500}}>{mark(para)}</div>)}
      </div>
    </div>
  );
};

export const S5: React.FC<{starts: Record<string, number>}> = ({starts}) => {
  const T = useCues(starts);
  const clickPlus = T('S5_01', 'Click the plus') + 0.4;
  const tSearch = T('S5_01', 'search for');
  const pick = T('S5_01', 'select it') + 0.2;
  const tSourceOpen = T('S5_02', 'Source for Prompt', 0) + 1.2;
  const tDefine = T('S5_02', 'Define below');
  const tAddOpt = T('S5_04', 'click Add Option');
  const tSys = T('S5_04', 'choose System Message');
  const tPlugs = T('S5_05');
  const clickChat = T('S5_05', 'Click the plus') + 0.4;
  const tCred = T('S5_06', 'Credential to connect with');
  const tModel = T('S5_06', 'Then, in Model');
  const tModelSet = T('S5_06', 'Model names');
  const run = T('S5_07', 'Click Execute workflow') + 0.6;
  const tOut = T('S5_08', "Let's open");
  const tExecs = T('S5_09', 'Executions tab');
  const t10 = T('S5_10', 'ten days');
  const spans: Span[] = [
    {t: 0, shot: 's5_start', tab: 'n8n5', url: url(WF)},
    {t: tSearch + 0.3, shot: 's5_search_agent', tab: 'n8n5', url: url(WF)},
    {t: pick + 0.3, shot: 's5_agent_ndv', tab: 'n8n5', url: url(WF)},
    {t: tSourceOpen, shot: 's5_source_open', tab: 'n8n5', url: url(WF)},
    {t: tDefine + 0.3, shot: 's5_define', tab: 'n8n5', url: url(WF)},
    {t: T('S5_03') - 0.1, shot: 's5_prompt', tab: 'n8n5', url: url(WF)},
    {t: tAddOpt + 0.3, shot: 's5_addoption', tab: 'n8n5', url: url(WF)},
    {t: tSys + 0.4, shot: 's5_system', tab: 'n8n5', url: url(WF)},
    {t: tPlugs - 0.1, shot: 's5_plugs', tab: 'n8n5', url: url(WF)},
    {t: clickChat + 0.2, shot: 's5_models', tab: 'n8n5', url: url(WF)},
    {t: T('S5_06', 'Pick Anthropic Chat Model') + 1.2, shot: 's5_model_ndv', tab: 'n8n5', url: url(WF)},
    {t: tModel + 0.4, shot: 's5_model_list', tab: 'n8n5', url: url(WF)},
    {t: tModelSet, shot: 's5_model_set', tab: 'n8n5', url: url(WF)},
    {t: T('S5_07') - 0.1, shot: 's5_recipe', tab: 'n8n5', url: url(WF)},
    {t: run + 0.2, shot: 's5_running', tab: 'n8n5', url: url(WF)},
    {t: T('S5_08') - 0.1, shot: 's5_ran', tab: 'n8n5', url: url(WF)},
    {t: tOut + 0.6, shot: 's5_output', tab: 'n8n5', url: url(WF)},
    {t: tExecs + 0.2, shot: 's5_execs', tab: 'n8n5', url: url(`${WF}/executions`)},
    {t: T('S5_10') - 0.1, shot: 's5_output10', tab: 'n8n5', url: url(WF)},
  ];
  const cards: CardS[] = [
    {a: T('S5_01', 'IS the intern'), b: T('S5_02') - 0.2, title: 'This node IS the intern', icon: <Bot size={32} color={C.blue} />, top: 620,
      body: 'It can think, and later it can use tools.'},
    {a: T('S5_10') - 0.05, b: t10 - 0.2, title: 'PAUSE & THINK', icon: <Lightbulb size={32} color={C.amber} />, accent: C.amber, top: 160, width: 640,
      body: <>Change ONE fact in the prompt: make the delay 10 days instead of 3, or switch to Gulf Lubricants in Dubai and BL-1007 Hydraulic Oil. Run it again. How did the tone change?</>},
  ];
  const plusAt = {x: 1041, y: 554};
  return (
    <Section>
      <Flow tabs={['n8n5']} spans={spans}
        boxes={[
          {r: {x: plusAt.x - 12, y: plusAt.y - 12, w: 24, h: 24}, a: T('S5_01', 'Click the plus'), b: clickPlus, pad: 10},
          {r: rr('s5_search_agent', 'first'), a: tSearch + 0.6, b: pick + 0.2, pad: 4},
          {r: rr('s5_define', 'source'), a: T('S5_02', 'Source for Prompt'), b: tSourceOpen},
          {r: rr('s5_source_open', 'define'), a: T('S5_02', 'Today') , b: tDefine + 0.3, pad: 4},
          {r: rr('s5_prompt', 'prompt'), a: T('S5_03'), b: T('S5_04') - 0.2},
          {r: rr('s5_addoption', 'addOption'), a: tAddOpt, b: tSys + 0.2},
          {r: rr('s5_addoption', 'sys'), a: tSys, b: tSys + 0.5, pad: 4},
          {r: rr('s5_system', 'sys'), a: tSys + 0.6, b: T('S5_05') - 0.2},
          {r: rr('s5_plugs', 'plugs'), a: T('S5_05', 'Three little plugs'), b: clickChat - 0.2},
          {r: rr('s5_plugs', 'chatPlus'), a: T('S5_05', 'Click the plus'), b: clickChat + 0.1, pad: 10},
          {r: rr('s5_models', 'anthropic'), a: T('S5_06'), b: T('S5_06', 'Pick Anthropic Chat Model') + 1.1, pad: 4},
          {r: rr('s5_model_ndv', 'cred'), a: tCred, b: tModel - 0.1},
          {r: rr('s5_model_list', 'sonnet'), a: tModel + 0.6, b: tModelSet, pad: 8},
          {r: rr('s5_model_set', 'model'), a: tModelSet, b: T('S5_07') - 0.2},
          {r: rr('s5_recipe', 'trigger'), a: T('S5_07', 'doorbell'), b: T('S5_07', 'the intern') - 0.05},
          {r: rr('s5_recipe', 'agent'), a: T('S5_07', 'the intern'), b: T('S5_07', "intern's brain") - 0.05},
          {r: rr('s5_recipe', 'model'), a: T('S5_07', "intern's brain"), b: T('S5_07', 'Moment of truth')},
          {r: rr('s5_recipe', 'exec'), a: T('S5_07', 'Click Execute workflow'), b: run + 0.2},
          {r: {x: 66, y: 162, w: 261, h: 63}, a: tExecs + 0.4, b: T('S5_10') - 0.2, pad: 6},
        ]}
        cursor={[
          {t: 0, x: 1300, y: 700},
          {t: clickPlus, ...plusAt, click: true},
          {t: pick, ...at('s5_search_agent', 'first'), click: true},
          {t: T('S5_02', 'change it') + 0.2, ...at('s5_define', 'source'), click: true},
          {t: tDefine + 0.1, ...at('s5_source_open', 'define'), click: true},
          {t: T('S5_03') + 0.3, ...at('s5_prompt', 'prompt'), click: true},
          {t: tAddOpt + 0.2, ...at('s5_addoption', 'addOption'), click: true},
          {t: tSys + 0.3, ...at('s5_addoption', 'sys'), click: true},
          {t: clickChat, ...at('s5_plugs', 'chatPlus'), click: true},
          {t: T('S5_06', 'Pick Anthropic Chat Model') + 0.6, ...at('s5_models', 'anthropic'), click: true},
          {t: tCred + 0.4, ...at('s5_model_ndv', 'cred')},
          {t: tModel + 0.2, ...at('s5_model_ndv', 'model'), click: true},
          {t: tModel + 1.4, ...at('s5_model_list', 'sonnet'), click: true},
          {t: run, ...at('s5_recipe', 'exec'), click: true},
          {t: tOut + 0.3, ...at('s5_ran', 'agent'), click: true},
          {t: tExecs, x: 964, y: 65, click: true},
          {t: T('S5_10') + 1, x: 1500, y: 800},
        ]}
        mags={[
          {shot: 's5_plugs', r: {x: 740, y: 490, w: 480, h: 220}, a: T('S5_05', 'Three little plugs'), b: clickChat + 0.2, left: 1150, top: 110, width: 700, pad: 6},
          {shot: 's5_recipe', r: {x: 700, y: 380, w: 560, h: 360}, a: T('S5_07', 'doorbell') - 0.3, b: run, left: 1240, top: 110, width: 620, pad: 6},
          {shot: 's5_ran', r: {x: 700, y: 380, w: 560, h: 360}, a: T('S5_08') - 0.1, b: tOut + 0.6, left: 1240, top: 110, width: 620, pad: 6},
          {shot: 's5_source_open', r: {x: 760, y: 130, w: 430, h: 190}, a: tSourceOpen, b: tDefine + 1.2, left: 1240, top: 470, width: 620, pad: 4},
          {shot: 's5_model_list', r: {x: 760, y: 180, w: 400, h: 330}, a: tModel + 0.5, b: tModelSet, left: 1270, top: 300, width: 560, pad: 4},
        ]}
        cards={cards}
        banners={[
          {a: T('S5_04', 'job description'), b: T('S5_05') - 0.2, text: <>System message = the job description (stays the same) · User message = today's task (changes every time)</>},
          {a: T('S5_08', 'about four seconds'), b: tExecs - 0.2, text: <><Timer size={30} style={{verticalAlign: -5, color: C.hi}} /> ~4 seconds · ~$0.003 · 0 lines of code</>},
        ]}
      >
        <TextCard a={T('S5_03') + 0.2} b={T('S5_04') - 0.2} title="Prompt (User Message): the brief" text={PROMPT} right={30} top={120} width={700} fontSize={19}
          highlight={['P00027', 'BL-1005', '3 days ago', '18 sets', 'Friday']} />
        <TextCard a={tSys + 0.7} b={T('S5_05') - 0.2} title="System Message: the job description" text={SYSTEM} right={30} top={160} width={700} fontSize={20}
          highlight={['never invent facts']} />
        <EmailCard a={tOut + 1.0} b={tExecs - 0.1} email={EMAIL3} title="Claude's email (real output)" left={40} top={60} width={720}
          marks={[{text: 'P00027', at: T('S5_08', 'subject line')}, {text: '18 sets, below our reorder point of 25', at: T('S5_08', 'real numbers')},
            {text: 'tracking number and a confirmed new delivery date by Friday', at: T('S5_08', 'exactly two things')}]} />
        <EmailCard a={t10} b={1e9} email={EMAIL10} title="Same recipe, delay = 10 days" left={40} top={60} width={720}
          marks={[{text: 'Delivery Update Needed', at: T('S5_10', 'subject line')}, {text: 'urgent', at: T('S5_10', 'urgent')}, {text: 'prompt attention', at: T('S5_10', 'prompt attention')}]} />
      </Flow>
    </Section>
  );
};
