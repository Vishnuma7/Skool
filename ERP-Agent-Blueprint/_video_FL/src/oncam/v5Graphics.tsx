// Video 5 on-camera graphics (Video 1 / Video 3 building blocks and look).
// Each moment is anchored to spoken phrases; the clip that contains a phrase is found automatically
// (cueAny), and a moment that runs over a clip join is continued in the next clip with its items already settled.
import React from 'react';
import {
  Ban, Bot, BookOpen, Brain, Calculator, CircleDollarSign, Clock, Coffee, FileSpreadsheet, Gauge, Hand, KeyRound, Laptop, ListChecks, Lock,
  Mail, MessageCircle, MessagesSquare, PackageX, Receipt, Search, ShieldCheck, Table2, Timer, Truck, Wrench, Zap,
} from 'lucide-react';
import {C, FPS} from '../theme';
import {pop, prog} from '../lib/anim';
import {cue} from '../lib/cues';
import {clipInfo} from '../timeline';
import {Graphic} from '../components/OnCam';
import {Chip, Counter, Heading, Item, Kicker, NameBar, Stage} from '../components/Gfx';
import {Harrison, Intern, Sarah, StockyBot, Tom} from '../components/Art';
import {Logo} from '../components/Logo';

type I = React.FC<{size?: number; strokeWidth?: number; color?: string}>;
const ic = (Ic: I, s = 30) => <Ic size={s} strokeWidth={2.4} />;
const CLIPS = Array.from({length: 28}, (_, i) => i + 1);
const SKIP = 400;

/** First (clip, seconds) where `phrase` is spoken, searching clips in order (optionally from clip `from`). */
const cueAny = (phrase: string, from = 1): {clip: number; t: number} => {
  for (const c of CLIPS) {
    if (c < from) continue;
    try { return {clip: c, t: cue(c, phrase)}; } catch { /* next clip */ }
  }
  throw new Error(`v5Graphics: phrase not found: "${phrase}"`);
};

type At = (phrase: string) => number;   // frame (relative to this graphic) at which `phrase` is spoken
type Moment = {from: string; to?: string; side?: boolean; pre?: number; post?: number; el: (f: number, at: At) => React.ReactNode};

/** Build graphics for one moment (split across clips when it spans a join). */
const build = (m: Moment, out: Record<string, Graphic[]>) => {
  const s = cueAny(m.from);
  const e = m.to ? cueAny(m.to, s.clip) : {clip: s.clip, t: clipInfo(s.clip).to};
  for (let c = s.clip; c <= e.clip; c++) {
    const a = c === s.clip ? s.t - (m.pre ?? 0.25) : clipInfo(c).from - 1;
    const b = c === e.clip ? e.t + (m.post ?? 0.6) : clipInfo(c).to + 1;
    const at: At = (p) => {
      const q = cueAny(p, s.clip);
      if (q.clip < c) return -SKIP;
      if (q.clip > c) return 1e9;
      return Math.round((q.t - a) * FPS);
    };
    const settled = c !== s.clip;
    (out[`c${c}`] ??= []).push({a, b, side: m.side ?? true, el: ({f}) => <>{m.el(settled ? f + SKIP : f, at)}</>});
  }
};

const Big: React.FC<{f: number; at: number; color: string; children: React.ReactNode; size?: number}> = ({f, at, color, children, size = 96}) => {
  const p = pop(f, at, 13);
  return <div style={{fontSize: size, fontWeight: 800, color, letterSpacing: -3, lineHeight: 1, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center'}}>{children}</div>;
};
const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 18, style}) => <div style={{display: 'flex', gap, alignItems: 'center', ...style}}>{children}</div>;
const Note: React.FC<{f: number; at: number; children: React.ReactNode; color?: string; bg?: string}> = ({f, at, children, color = C.navy, bg = '#F1F5F9'}) => (
  <div style={{marginTop: 26, padding: '22px 28px', borderRadius: 22, background: bg, color, fontSize: 31, fontWeight: 700, opacity: prog(f, at, at + 8)}}>{children}</div>
);

const MOMENTS: Moment[] = [
  // ============================================================================================== INTRO
  {from: "It's Monday morning", to: 'Columbus, Ohio', side: false, pre: 0.1, post: 2.2,
    el: (f) => <NameBar f={f} title="Your No-Code Toolkit: Setting Up n8n and Your AI Brain" sub="The ERP Agent Blueprint · Video 5" />},
  {from: 'Sarah has a coffee', to: 'running low', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Monday, 8:10 at BrightLeaf</Kicker>
      <Row gap={30}>
        <div style={{transform: `scale(${pop(f, 2)})`}}><Sarah size={160} /></div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12}}>
          <Chip f={f} at={at('coffee')} bg={C.amberSoft} color="#92400E">{ic(Coffee, 26)} Coffee + spreadsheet</Chip>
          <Chip f={f} at={at('three suppliers')} bg={C.blueSoft} color={C.blue}>{ic(Truck, 26)} Chasing 3 suppliers</Chip>
        </div>
      </Row>
      <div style={{marginTop: 30}}>
        <Item f={f} at={at('Mr. Harrison')} icon={<Harrison size={56} />} color={C.white}>Stock report for Mr. Harrison by 11:00</Item>
        <Item f={f} at={at('Tom from the warehouse')} icon={<Tom size={56} />} color={C.white}>Tom: pallet jack wheels running low</Item>
      </div>
      <Note f={f} at={at('Again')} color={C.red} bg={C.redSoft}>…again.</Note>
    </Stage>
  )},
  {from: 'Over the last four videos', to: '12 hours a week', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>What we've learned so far</Kicker>
      <Item f={f} at={at('what an ERP does')} icon={ic(Table2)}>What an ERP does</Item>
      <Item f={f} at={at('how APIs connect')} icon={ic(Zap)} color={C.amber}>How APIs connect systems</Item>
      <Item f={f} at={at('clean, organized data')} icon={ic(ListChecks)} color={C.green}>Why clean, organised data matters</Item>
      <Note f={f} at={at('12 hours')} color={C.red} bg={C.redSoft}>Knowing ≠ saving Sarah's 12 hours a week</Note>
    </Stage>
  )},
  {from: 'start building something', to: 'doing today', side: false, post: 0.8, el: (f) => (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center', opacity: pop(f, 0, 15)}}>
      <div style={{padding: '22px 44px', borderRadius: 999, background: 'rgba(15,23,42,0.92)', color: C.white, fontSize: 44, fontWeight: 800, borderLeft: `8px solid ${C.hi}`}}>
        Today: we start <span style={{color: C.hi}}>building</span>
      </div>
    </div>
  )},
  {from: 'Remember the way', to: 'level of supervision', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>An AI agent = a new intern</Kicker>
      <Row gap={30} style={{marginBottom: 20}}><div style={{transform: `scale(${pop(f, 2)})`}}><Intern size={150} /></div><Heading f={f} size={46}>Smart, keen, needs a brief</Heading></Row>
      <Row gap={12} style={{flexWrap: 'wrap'}}>
        <Chip f={f} at={at('read information')} bg={C.blueSoft} color={C.blue}>{ic(BookOpen, 26)} Reads</Chip>
        <Chip f={f} at={at('think through')} bg={C.blueSoft} color={C.blue}>{ic(Brain, 26)} Thinks</Chip>
        <Chip f={f} at={at('use tools')} bg={C.blueSoft} color={C.blue}>{ic(Wrench, 26)} Uses tools</Chip>
        <Chip f={f} at={at('take action')} bg={C.blueSoft} color={C.blue}>{ic(Zap, 26)} Acts</Chip>
      </Row>
      <Note f={f} at={at('clear instructions')}>…with clear instructions and the right supervision</Note>
    </Stage>
  )},
  {from: 'It needs a desk', to: 'without exposing them', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Before the intern can start</Kicker>
      {[
        {k: 'A desk', s: 'n8n: where we build Stocky, step by step', logo: <Logo name="n8n" w={120} h={44} />, t: at('The desk is n8n'), first: at('needs a desk')},
        {k: 'A brain', s: 'Claude (or ChatGPT if you prefer)', logo: <Row gap={10}><Logo name="claude" w={110} h={40} /></Row>, t: at('The brain will be Claude'), first: at('It needs a brain')},
        {k: 'The right keys', s: 'API keys, stored safely', logo: ic(KeyRound, 44), t: at('API keys'), first: at('right keys')},
      ].map((r) => {
        const p = pop(f, r.first, 14);
        const d = prog(f, r.t, r.t + 10);
        return (
          <div key={r.k} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 28px', borderRadius: 24, background: '#F1F5F9', marginBottom: 16,
            opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
            <div style={{width: 150, display: 'flex', justifyContent: 'center', color: C.amber}}>{r.logo}</div>
            <div>
              <div style={{fontSize: 40, fontWeight: 800, color: C.navy}}>{r.k}</div>
              <div style={{fontSize: 28, fontWeight: 600, color: C.slate, opacity: d}}>{r.s}</div>
            </div>
          </div>
        );
      })}
    </Stage>
  )},
  {from: 'By the end of this video', to: 'hello world', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Today's "hello world"</Kicker>
      <Row gap={22}>
        <Chip f={f} at={at('press one button')} bg={C.slateSoft}>{ic(Hand, 26)} One button</Chip>
        <span style={{fontSize: 40, color: C.slate, opacity: prog(f, at('an AI will write'), at('an AI will write') + 8)}}>→</span>
        <Chip f={f} at={at('an AI will write')} bg={C.blueSoft} color={C.blue}>{ic(Mail, 26)} Polite follow-up to Shenzhen</Chip>
      </Row>
      <Row gap={40} style={{marginTop: 40}}>
        <div><Big f={f} at={at('4 seconds')} color={C.blue}>~4 s</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>to write it</div></div>
        <div><Big f={f} at={at('less than 1 cent')} color={C.green}>&lt; 1¢</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>per email</div></div>
      </Row>
    </Stage>
  )},
  {from: 'prepare the Odoo connection', to: 'set up our desk', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Also today</Kicker>
      <Item f={f} at={at('prepare the Odoo connection')} icon={<Logo name="odoo_mark" w={40} />} color={C.white}>Odoo key ready, so in Video 6 Stocky can read the stock</Item>
      <Item f={f} at={at('one step at a time')} icon={ic(ListChecks)} color={C.green}>Never used n8n or API keys? One step at a time.</Item>
      <Item f={f} at={at('change or break')} icon={ic(ShieldCheck)} color={C.green}>Nothing today changes or breaks your ERP</Item>
    </Stage>
  )},
  // ============================================================================================== STORY
  {from: 'Before we go and create', to: 'careful with these keys', el: (f) => (
    <Stage f={f}>
      <Kicker f={f} color={C.amber}>Real-world story</Kicker>
      <Heading f={f} size={60}>The key on the noticeboard</Heading>
    </Stage>
  )},
  {from: 'Imagine a distribution company', to: 'same key', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.amber}>The warehouse cage</Kicker>
      <Row gap={14} style={{flexWrap: 'wrap'}}>
        <Chip f={f} at={at('locked warehouse cage')} bg={C.slateSoft}>{ic(Lock, 26)} Locked cage</Chip>
        <Chip f={f} at={at('power tools')} bg={C.amberSoft} color="#92400E">{ic(Wrench, 26)} Power tools</Chip>
        <Chip f={f} at={at('batteries')} bg={C.amberSoft} color="#92400E">{ic(Zap, 26)} Batteries</Chip>
      </Row>
      <div style={{marginTop: 28}}>
        <Item f={f} at={at('hang it on a hook')} icon={ic(KeyRound)} color={C.amber}>A copy of the master key on the noticeboard hook</Item>
        <Item f={f} at={at('Convenient, right')} icon={ic(Hand)} color={C.green}>Convenient: anyone on shift can get in</Item>
      </div>
      <Row gap={30} style={{marginTop: 18, opacity: prog(f, at('11 batteries'), at('11 batteries') + 8)}}>
        <Big f={f} at={at('11 batteries')} color={C.red}><Counter f={f} to={11} at={at('11 batteries')} dur={14} /></Big>
        <div style={{fontSize: 34, fontWeight: 700, color: C.slate}}>batteries missing…<br /><span style={{color: C.red, opacity: prog(f, at('nobody can work out'), at('nobody can work out') + 8)}}>and nobody knows who</span></div>
      </Row>
    </Stage>
  )},
  {from: 'hotel key card', to: 'can use it', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Remember Video 3: an API key = a hotel key card</Kicker>
      <Item f={f} at={at('specific systems')} icon={ic(KeyRound)}>Opens specific systems only</Item>
      <Item f={f} at={at('can be cancelled')} icon={ic(Ban)} color={C.green}>Can be cancelled any time</Item>
      <Item f={f} at={at('anyone who gets hold')} icon={ic(Hand)} color={C.red}>While active, anyone holding it can use it</Item>
    </Stage>
  )},
  {from: 'If someone gets your Claude key', to: 'permissions attached', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>If a key leaks</Kicker>
      <Item f={f} at={at('If someone gets your Claude key')} icon={<Logo name="claude_mark" w={40} />} color={C.white}>Claude key → AI requests <b>on your bill</b></Item>
      <Item f={f} at={at('If they get your Odoo key')} icon={<Logo name="odoo_mark" w={40} />} color={C.white}>Odoo key → your stock, suppliers and prices</Item>
      <Note f={f} at={at('depending on the permissions')}>…depending on the permissions attached to it</Note>
    </Stage>
  )},
  {from: 'three places where you should never', to: 'visible in a screenshot', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.red}>3 places a key must NEVER go</Kicker>
      <Item f={f} at={at('First,')} icon={ic(MessagesSquare)} color={C.red}>A chat: ChatGPT, Claude, WhatsApp, Slack… or "IT"</Item>
      <Item f={f} at={at('Second,')} icon={ic(FileSpreadsheet)} color={C.red}>A spreadsheet or shared doc (incl. the Video 4 Sheet)</Item>
      <Item f={f} at={at('And third')} icon={ic(Mail)} color={C.red}>An email, or visible in a screenshot</Item>
    </Stage>
  )},
  {from: 'So where should it go', to: 'create our first one', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>Where it goes</Kicker>
      <Row gap={26}>
        <div style={{width: 120, height: 120, borderRadius: 28, background: C.green, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at('n8n Credentials'))})`}}>{ic(Lock, 64)}</div>
        <div><Heading f={f} delay={at('n8n Credentials')} size={50}>n8n Credentials</Heading><div style={{fontSize: 30, fontWeight: 600, color: C.slate, opacity: prog(f, at('locked-key cabinet'), at('locked-key cabinet') + 8)}}>The locked key cabinet</div></div>
      </Row>
      <Note f={f} at={at('does get exposed')} color="#92400E" bg={C.amberSoft}>Exposed? Don't panic: revoke it, create a new one.</Note>
    </Stage>
  )},
  // ============================================================================================== COST
  {from: 'how much is all of this', to: 'spending a fortune', el: (f) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>What does this actually cost?</Kicker>
      <Heading f={f} size={56}>Spoiler: surprisingly little</Heading>
    </Stage>
  )},
  {from: 'measured in tokens', to: 'response it generates', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>AI is billed in tokens</Kicker>
      <Row gap={14} style={{flexWrap: 'wrap', marginBottom: 26}}>
        {['Pal', 'let', ' jack', ' wheels'].map((t, i) => (
          <span key={i} style={{padding: '10px 18px', borderRadius: 12, background: [C.blueSoft, C.greenSoft, C.amberSoft, C.redSoft][i], fontSize: 36, fontWeight: 800, color: C.navy,
            opacity: pop(f, at('small piece of a word') + i * 4, 13)}}>{t}</span>
        ))}
      </Row>
      <Row gap={22}><Big f={f} at={at('1000 tokens')} color={C.blue} size={84}>1,000 tokens</Big><span style={{fontSize: 40, fontWeight: 800, color: C.slate, opacity: prog(f, at('750 words'), at('750 words') + 6)}}>≈ 750 words</span></Row>
      <Note f={f} at={at('You pay for')}>You pay for what you send in + what it writes back</Note>
    </Stage>
  )},
  {from: 'At the time this script was prepared', to: 'pricing page', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Claude Sonnet · per million tokens</Kicker>
      <Row gap={50}>
        <div><Big f={f} at={at('$2 per million')} color={C.blue}>$2</Big><div style={{fontSize: 30, fontWeight: 700, color: C.slate}}>input</div></div>
        <div><Big f={f} at={at('$10 per million')} color={C.blue}>$10</Big><div style={{fontSize: 30, fontWeight: 700, color: C.slate}}>output</div></div>
      </Row>
      <Note f={f} at={at('8 thick novels')}>📚 1 million tokens ≈ 8 thick novels</Note>
      <div style={{marginTop: 16, fontSize: 26, fontWeight: 600, color: C.slate, opacity: prog(f, at('prices can change'), at('prices can change') + 8)}}>Prices change: always check the current pricing page.</div>
    </Stage>
  )},
  {from: 'supplier follow-up email we', to: 'emails for $1', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Our hello world email</Kicker>
      <Item f={f} at={at('350 input tokens')} icon={ic(Mail)}>350 tokens in + 200 tokens out</Item>
      <Row gap={40} style={{marginTop: 18}}>
        <div><Big f={f} at={at('3/10 of a cent')} color={C.green}>≈ $0.003</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>per email</div></div>
        <div><Big f={f} at={at('300 supplier emails')} color={C.blue}>~300</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>emails for $1</div></div>
      </Row>
    </Stage>
  )},
  {from: 'when Stocky starts reading', to: '$13 a month', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Stocky reading Odoo (Video 6 onwards)</Kicker>
      <Item f={f} at={at('2 to 4 cents')} icon={ic(Search)}>2–4¢ per question (stock data goes in too). We'll use 3¢.</Item>
      <Row gap={16} style={{marginTop: 20, fontSize: 38, fontWeight: 800, color: C.navy}}>
        <span style={{opacity: pop(f, at('20 questions'), 13)}}>20 / day</span>
        <span style={{opacity: pop(f, at('22 working days'), 13)}}>× 22 days</span>
        <span style={{opacity: pop(f, at('440 questions'), 13)}}>= 440</span>
      </Row>
      <Row gap={22} style={{marginTop: 22}}>
        <Big f={f} at={at('$13 a month')} color={C.green}>≈ $13</Big><span style={{fontSize: 34, fontWeight: 700, color: C.slate, opacity: prog(f, at('$13 a month'), at('$13 a month') + 8)}}>a month</span>
      </Row>
    </Stage>
  )},
  {from: 'Now compare that', to: 'very reasonable', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Compare</Kicker>
      <Row gap={40}>
        <div><Big f={f} at={at('12 hours a week')} color={C.red}>12 h</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>Sarah copying numbers / week</div></div>
        <div><Big f={f} at={at('4 hours a week')} color={C.green}>−4 h</Big><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>if Stocky saves just 4</div></div>
      </Row>
      <Note f={f} at={at('very reasonable')} color={C.green} bg={C.greenSoft}>$13 a month starts to look very reasonable</Note>
    </Stage>
  )},
  {from: 'most powerful model', to: 'formatting emails', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Right model, right job</Kicker>
      <Item f={f} at={at('Claude Haiku')} icon={ic(Gauge)} color={C.green}>Claude Haiku: smaller, faster</Item>
      <Row gap={22} style={{marginTop: 14}}>
        <Big f={f} at={at('a fraction of Sonnet')} color={C.green} size={84}>≈ 1/20</Big>
        <span style={{fontSize: 30, fontWeight: 700, color: C.slate, opacity: prog(f, at('a fraction of Sonnet'), at('a fraction of Sonnet') + 8)}}>of Sonnet's price<br />($0.10 in / $0.50 out per million)</span>
      </Row>
      <Note f={f} at={at('formatting emails')}>Great for simple jobs like formatting emails</Note>
    </Stage>
  )},
  {from: 'Cost Estimator in the activity', to: 'spending under control', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Stay in control</Kicker>
      <Item f={f} at={at('Cost Estimator')} icon={ic(Calculator)}>Activity workbook: the Cost Estimator, with your numbers</Item>
      <Item f={f} at={at('prepaid credits')} icon={ic(Receipt)} color={C.green}>Prepaid credits</Item>
      <Item f={f} at={at('auto reload turned off')} icon={ic(Ban)} color={C.green}>Auto reload OFF</Item>
      <Item f={f} at={at('a monthly limit')} icon={ic(CircleDollarSign)} color={C.green}>Monthly limit + email alert</Item>
    </Stage>
  )},
  // ============================================================================================== OUTRO
  {from: 'If you have followed along', to: 'Odoo connection prepared', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>Your desk is ready</Kicker>
      <Item f={f} at={at('n8n ready')} icon={<Logo name="n8n_mark" w={40} />} color={C.white} done={at('n8n ready') + 8}>n8n ready</Item>
      <Item f={f} at={at('AI credential stored')} icon={<Logo name="claude_mark" w={40} />} color={C.white} done={at('AI credential stored') + 8}>AI credential stored safely</Item>
      <Item f={f} at={at('Odoo connection prepared')} icon={<Logo name="odoo_mark" w={40} />} color={C.white} done={at('Odoo connection prepared') + 8}>Odoo connection prepared</Item>
    </Stage>
  )},
  {from: 'three things I want you to remember', to: 'right model for the task', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>3 things to remember</Kicker>
      <Item f={f} at={at('First, n8n')} icon={<b style={{fontSize: 30}}>1</b>} size={30} align="start">n8n: trigger → nodes → connections. Every run saved in Executions.</Item>
      <Item f={f} at={at('Second, treat API keys')} icon={<b style={{fontSize: 30}}>2</b>} size={30} color={C.amber} align="start">Keys live in n8n Credentials, never in chats, sheets or emails. Always set a spending limit.</Item>
      <Item f={f} at={at('Third, AI usage')} icon={<b style={{fontSize: 30}}>3</b>} size={30} color={C.green} align="start">AI is cheap: a clear instruction + the right model.</Item>
    </Stage>
  )},
  {from: 'Open the V05 Activity', to: 'check your understanding', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Your activity: V05_Activity_Toolkit_Setup.xlsx</Kicker>
      <Item f={f} at={at('Setup Checklist')} icon={ic(ListChecks)}>Setup Checklist: tick off today's steps</Item>
      <Item f={f} at={at('Credentials Safety Log')} icon={ic(Lock)} color={C.green}>Credentials Safety Log: where each key lives + renewal date</Item>
      <Item f={f} at={at('Cost Estimator')} icon={ic(Calculator)} color={C.amber}>Cost Estimator: your own numbers</Item>
      <Item f={f} at={at('Video 5 quiz')} icon={ic(BookOpen)} color={C.blue}>Then: the Video 5 quiz</Item>
    </Stage>
  )},
  {from: 'And in the next video', to: 'see you there', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Next: Video 6 · Your First Agent: Stocky Reads the ERP</Kicker>
      <Row gap={26}>
        <div style={{transform: `scale(${pop(f, 2)})`}}><StockyBot size={170} f={f} wave={f < 60} /></div>
        <div style={{flex: 1}}>
          <div style={{padding: '18px 24px', borderRadius: 22, background: C.blueSoft, fontSize: 34, fontWeight: 700, color: C.blue, opacity: pop(f, at('chat window'), 13)}}>{ic(MessageCircle, 30)} "What's running low?"</div>
          <div style={{marginTop: 16, padding: '18px 24px', borderRadius: 22, background: '#F1F5F9', fontSize: 28, fontWeight: 600, color: C.navy, opacity: pop(f, at('read the live stock'), 13)}}>
            {ic(Bot, 28)} Stocky reads the live stock in Odoo and answers
          </div>
        </div>
      </Row>
    </Stage>
  )},
];

export const v5Graphics = (): Record<string, Graphic[]> => {
  const out: Record<string, Graphic[]> = {};
  for (const m of MOMENTS) {
    try { build(m, out); } catch (e) { console.warn(String(e)); }
  }
  return out;
};
// (icons kept for later tweaks)
void [Clock, Laptop, PackageX, Timer];
