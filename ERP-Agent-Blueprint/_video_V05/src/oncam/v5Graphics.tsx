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
      return Math.round((q.t - a) * FPS) + (c !== s.clip ? SKIP : 0);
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


/** A big number and its label, appearing TOGETHER on the spoken word (v2: no labels waiting without their numbers). */
const Stat: React.FC<{f: number; at: number; value: React.ReactNode; label: React.ReactNode; color: string; size?: number}> = ({f, at, value, label, color, size = 96}) => {
  const p = pop(f, at, 13);
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})`, transformOrigin: 'left center'}}>
      <div style={{fontSize: size, fontWeight: 800, color, letterSpacing: -3, lineHeight: 1}}>{value}</div>
      <div style={{fontSize: 28, fontWeight: 700, color: C.slate, marginTop: 6}}>{label}</div>
    </div>
  );
};
/** Horizontal bar that grows from 0 to `pct` on `at`. */
const Bar: React.FC<{f: number; at: number; pct: number; color: string; label: React.ReactNode; value: React.ReactNode; h?: number}> = ({f, at, pct, color, label, value, h = 64}) => {
  const k = prog(f, at, at + 18);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <div style={{marginBottom: 18, opacity: Math.min(1, k * 4)}}>
      <div style={{fontSize: 27, fontWeight: 700, color: C.slate, marginBottom: 8}}>{label}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{height: h, width: `${pct * e * 0.78}%`, minWidth: 8, borderRadius: 14, background: color}} />
        <div style={{fontSize: 44, fontWeight: 800, color, opacity: prog(f, at + 10, at + 18)}}>{value}</div>
      </div>
    </div>
  );
};
/** Safe cue: a missing phrase must not remove the whole graphic. */
const safe = (at: At, phrase: string, fallback: number) => { try { const v = at(phrase); return v; } catch { return fallback; } };
/** A dot travelling along a line between two boxes. */
const Pulse: React.FC<{f: number; at: number; dur?: number; w: number; color?: string}> = ({f, at, dur = 18, w, color = C.blue}) => {
  const k = prog(f, at, at + dur);
  return (
    <div style={{position: 'relative', width: w, height: 8, borderRadius: 4, background: '#E2E8F0', flexShrink: 0}}>
      <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: w * k, borderRadius: 4, background: color}} />
      {k > 0 && k < 1 && <div style={{position: 'absolute', left: w * k - 9, top: -5, width: 18, height: 18, borderRadius: 9, background: color, boxShadow: `0 0 12px ${color}`}} />}
    </div>
  );
};
const Tile: React.FC<{f: number; at: number; children: React.ReactNode; bg?: string; w?: number}> = ({f, at, children, bg = '#F1F5F9', w = 170}) => {
  const p = pop(f, at, 13);
  return <div style={{width: w, minHeight: 150, borderRadius: 24, background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
    fontSize: 24, fontWeight: 800, color: C.navy, textAlign: 'center', padding: 12, boxSizing: 'border-box', flexShrink: 0, opacity: p, transform: `scale(${0.8 + 0.2 * p})`}}>{children}</div>;
};

/** A steaming mug and a little spreadsheet ("a coffee in one hand and a spreadsheet in the other"). */
const CoffeeSheet: React.FC<{f: number; at: number; sheet: number}> = ({f, at, sheet}) => {
  const p = pop(f, at, 13), q = pop(f, sheet, 13);
  const steam = (i: number) => {
    const y = ((f + i * 12) % 36) / 36;
    return <path key={i} d={`M${30 + i * 14} ${40 - y * 16} q -6 -8 0 -16 q 6 -8 0 -16`} fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" opacity={0.55 * (1 - y)} />;
  };
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, marginTop: 22}}>
      <svg width="120" height="130" viewBox="0 0 120 130" style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
        {[0, 1, 2].map(steam)}
        <rect x="14" y="50" width="70" height="72" rx="12" fill="#F59E0B" />
        <rect x="14" y="50" width="70" height="14" rx="6" fill="#FCD34D" />
        <path d="M84 66 h10 a16 16 0 0 1 0 32 h-10" fill="none" stroke="#F59E0B" strokeWidth="9" />
        <rect x="6" y="118" width="88" height="8" rx="4" fill="#E5E7EB" />
      </svg>
      <div style={{width: 300, borderRadius: 14, background: C.white, boxShadow: '0 10px 26px rgba(15,23,42,0.14)', overflow: 'hidden',
        opacity: q, transform: `translateY(${(1 - q) * 20}px) rotate(${(1 - q) * -3}deg)`}}>
        <div style={{height: 26, background: '#16A34A', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px'}}>
          <div style={{width: 14, height: 14, borderRadius: 3, background: '#DCFCE7'}} />
          <div style={{height: 8, width: 90, borderRadius: 4, background: '#BBF7D0'}} />
        </div>
        {[0, 1, 2, 3].map((r) => (
          <div key={r} style={{display: 'flex', borderTop: '1px solid #E5E7EB'}}>
            {[0, 1, 2, 3].map((c) => (
              <div key={c} style={{flex: c === 0 ? 1.6 : 1, height: 24, borderLeft: c ? '1px solid #E5E7EB' : undefined, display: 'flex', alignItems: 'center', padding: '0 8px',
                background: r === 0 ? '#F1F5F9' : r === 2 && c === 3 ? '#FEE2E2' : undefined}}>
                <div style={{height: 7, borderRadius: 4, width: `${c === 0 ? 80 : 55}%`, background: r === 0 ? '#94A3B8' : r === 2 && c === 3 ? '#DC2626' : '#CBD5E1'}} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const MOMENTS: Moment[] = [
  // ============================================================================================== INTRO
  {from: "It's Monday morning", to: 'Columbus, Ohio', side: false, pre: 0.1, post: 2.2,
    el: (f) => <NameBar f={f} title="Your No-Code Toolkit: Setting Up n8n and Your AI Brain" sub="The ERP Agent Blueprint · Video 5" />},
  {from: 'Sarah has a coffee', to: 'running low', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Monday, 8:10 at BrightLeaf</Kicker>
      <Row gap={30}>
        <div style={{transform: `scale(${pop(f, 2)})`}}><Sarah size={160} /></div>
        <div>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 12}}>
            <Chip f={f} at={at('coffee')} bg={C.amberSoft} color="#92400E">{ic(Coffee, 26)} Coffee + spreadsheet</Chip>
            <Chip f={f} at={at('three suppliers')} bg={C.blueSoft} color={C.blue}>{ic(Truck, 26)} Chasing 3 suppliers</Chip>
          </div>
          <CoffeeSheet f={f} at={at('coffee')} sheet={at('spreadsheet')} />
        </div>
      </Row>
      <div style={{marginTop: 30}}>
        <Item f={f} at={at('Mr. Harrison')} icon={<Harrison size={56} />} color={C.white}>Stock report for Mr. Harrison by 11:00</Item>
        <Item f={f} at={at('Tom from the warehouse')} icon={<Tom size={56} />} color={C.white}>Tom: <i style={{fontWeight: 600}}>“pallet jack wheels running low”</i></Item>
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
  {from: 'By the end of this video', to: 'hello world', el: (f, at) => {
    const w0 = at('an AI will write');
    return (
      <Stage f={f}>
        <Kicker f={f}>Today's "hello world"</Kicker>
        <Row gap={22} style={{alignItems: 'stretch'}}>
          <Tile f={f} at={at('press one button')} bg={C.slateSoft}><div style={{width: 74, height: 74, borderRadius: 37, background: C.navy, color: C.white, display: 'flex', alignItems: 'center',
            justifyContent: 'center', transform: `scale(${f >= at('press one button') + 8 && f < at('press one button') + 14 ? 0.86 : 1})`}}>{ic(Hand, 38)}</div>One button</Tile>
          <div style={{display: 'flex', alignItems: 'center'}}><Pulse f={f} at={w0 - 6} w={70} /></div>
          <div style={{flex: 1, borderRadius: 24, background: C.blueSoft, padding: '18px 22px', opacity: pop(f, w0, 13)}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 800, color: C.blue}}>{ic(Mail, 28)} Follow-up to Shenzhen</div>
            {[0.95, 0.8, 0.9, 0.55].map((wd, i) => (
              <div key={i} style={{height: 14, borderRadius: 7, marginTop: 12, background: '#93C5FD', width: `${100 * wd * prog(f, w0 + 6 + i * 7, w0 + 14 + i * 7)}%`}} />
            ))}
          </div>
        </Row>
        <Row gap={60} style={{marginTop: 40}}>
          <Stat f={f} at={at('4 seconds')} color={C.blue} value="~4 s" label="to write it" />
          <Stat f={f} at={at('less than 1 cent')} color={C.green} value="< 1¢" label="per email" />
        </Row>
      </Stage>
    );
  }},
  {from: 'prepare the Odoo connection', to: 'set up our desk', el: (f, at) => {
    const a1 = at('prepare the Odoo connection'), a2 = at('one step at a time'), a3 = at('change or break');
    return (
      <Stage f={f}>
        <Kicker f={f}>Also today</Kicker>
        <div style={{borderRadius: 24, background: '#F1F5F9', padding: '20px 24px', opacity: pop(f, a1, 13)}}>
          <Row gap={18}>
            <Tile f={f} at={a1} bg={C.white} w={150}><Logo name="odoo" w={110} h={40} />Your ERP</Tile>
            <Pulse f={f} at={a1 + 10} w={90} color={C.amber} />
            <Tile f={f} at={a1 + 18} bg={C.amberSoft} w={130}>{ic(KeyRound, 46)}Odoo key</Tile>
            <Pulse f={f} at={a1 + 26} w={90} color={C.green} />
            <Tile f={f} at={a1 + 34} bg={C.blueSoft} w={150}><StockyBot size={70} f={f} />Video 6</Tile>
          </Row>
          <div style={{fontSize: 27, fontWeight: 700, color: C.slate, marginTop: 12, opacity: prog(f, a1 + 34, a1 + 42)}}>Ready, so next video Stocky can read the stock</div>
        </div>
        <Row gap={20} style={{marginTop: 22}}>
          <div style={{flex: 1, borderRadius: 24, background: C.greenSoft, padding: '18px 22px', opacity: pop(f, a2, 13)}}>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 70}}>
              {[1, 2, 3, 4].map((i) => <div key={i} style={{width: 36, height: 16 * i * prog(f, a2 + i * 4, a2 + i * 4 + 8), borderRadius: 6, background: C.green}} />)}
            </div>
            <div style={{fontSize: 27, fontWeight: 800, color: C.navy, marginTop: 10}}>One step at a time</div>
          </div>
          <div style={{flex: 1, borderRadius: 24, background: C.greenSoft, padding: '18px 22px', opacity: pop(f, a3, 13)}}>
            <Row gap={12}><div style={{color: C.green, transform: `scale(${pop(f, a3 + 4, 12)})`}}>{ic(ShieldCheck, 64)}</div><Logo name="odoo_mark" w={52} /></Row>
            <div style={{fontSize: 27, fontWeight: 800, color: C.navy, marginTop: 10}}>Your ERP stays untouched</div>
          </div>
        </Row>
      </Stage>
    );
  }},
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
  {from: 'So where should it go', to: 'create our first one', el: (f, at) => {
    const ex = safe(at, 'does get exposed', 1e9), rv = safe(at, 'Revoke it', ex + 30), nw = safe(at, 'create a new one', rv + 20);
    const strike = prog(f, rv, rv + 10);
    return (
      <Stage f={f}>
        <Kicker f={f} color={C.green}>Where it goes</Kicker>
        <Row gap={26}>
          <div style={{width: 120, height: 120, borderRadius: 28, background: C.green, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at('n8n Credentials'))})`}}>{ic(Lock, 64)}</div>
          <div><Heading f={f} delay={at('n8n Credentials')} size={50}>n8n Credentials</Heading><div style={{fontSize: 30, fontWeight: 600, color: C.slate, opacity: prog(f, at('locked-key cabinet'), at('locked-key cabinet') + 8)}}>The locked key cabinet</div></div>
        </Row>
        <div style={{marginTop: 30, borderRadius: 24, background: C.amberSoft, padding: '22px 26px', opacity: pop(f, ex, 13)}}>
          <div style={{fontSize: 30, fontWeight: 800, color: '#92400E', marginBottom: 16}}>Key exposed? Don't panic.</div>
          <Row gap={22}>
            <div style={{position: 'relative', padding: '14px 22px', borderRadius: 16, background: C.white, fontSize: 28, fontWeight: 800, color: C.navy, display: 'flex', alignItems: 'center', gap: 10,
              opacity: 1 - 0.45 * strike}}>
              {ic(KeyRound, 30)} old key
              <div style={{position: 'absolute', left: 10, right: 10, top: '50%', height: 5, borderRadius: 3, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left'}} />
            </div>
            <div style={{padding: '8px 14px', borderRadius: 10, border: `4px solid ${C.red}`, color: C.red, fontSize: 24, fontWeight: 900, letterSpacing: 2,
              opacity: pop(f, rv + 6, 10), transform: `rotate(-8deg) scale(${1.5 - 0.5 * pop(f, rv + 6, 10)})`}}>REVOKED</div>
            <span style={{fontSize: 40, color: C.slate, opacity: prog(f, nw, nw + 6)}}>→</span>
            <div style={{padding: '14px 22px', borderRadius: 16, background: C.green, color: C.white, fontSize: 28, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10,
              opacity: pop(f, nw, 13), transform: `translateX(${(1 - pop(f, nw, 13)) * 40}px)`}}>{ic(KeyRound, 30)} new key</div>
          </Row>
        </div>
      </Stage>
    );
  }},
  {from: 'how much is all of this', to: 'spending a fortune', el: (f) => (
    <Stage f={f}>
      <Kicker f={f} color={C.green}>What does this actually cost?</Kicker>
      <Heading f={f} size={56}>Spoiler: surprisingly little</Heading>
    </Stage>
  )},
  {from: 'measured in tokens', to: 'response it generates', el: (f, at) => {
    const pay = at('You pay for');
    return (
      <Stage f={f}>
        <Kicker f={f}>AI is billed in tokens</Kicker>
        <div style={{fontSize: 28, fontWeight: 700, color: C.slate, marginBottom: 12, opacity: prog(f, at('small piece of a word') - 6, at('small piece of a word'))}}>"Pallet jack wheels" becomes 4 tokens:</div>
        <Row gap={12} style={{flexWrap: 'wrap', marginBottom: 26}}>
          {['Pal', 'let', ' jack', ' wheels'].map((t, i) => (
            <span key={i} style={{padding: '12px 20px', borderRadius: 14, background: [C.blueSoft, C.greenSoft, C.amberSoft, C.redSoft][i], fontSize: 40, fontWeight: 800, color: C.navy,
              opacity: pop(f, at('small piece of a word') + i * 5, 13), transform: `translateY(${(1 - pop(f, at('small piece of a word') + i * 5, 13)) * -20}px)`}}>{t}</span>
          ))}
        </Row>
        <Row gap={22}><Stat f={f} at={at('1000 tokens')} color={C.blue} size={80} value="1,000 tokens" label="≈ 750 words" /></Row>
        <Row gap={14} style={{marginTop: 30, opacity: pop(f, pay, 13)}}>
          <Tile f={f} at={pay} w={150}>{ic(Mail, 40)}You send</Tile>
          <Pulse f={f} at={pay + 6} w={70} />
          <Tile f={f} at={pay + 10} bg={C.white} w={150}><Logo name="claude_mark" w={54} />Claude</Tile>
          <Pulse f={f} at={pay + 18} w={70} color={C.green} />
          <Tile f={f} at={at('response it generates')} bg={C.greenSoft} w={150}>{ic(MessageCircle, 40)}It replies</Tile>
        </Row>
        <div style={{fontSize: 27, fontWeight: 700, color: C.navy, marginTop: 14, opacity: prog(f, at('response it generates'), at('response it generates') + 8)}}>You pay for both: tokens in + tokens out</div>
      </Stage>
    );
  }},
  {from: 'At the time this script was prepared', to: 'pricing page', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Claude Sonnet · price per million tokens</Kicker>
      <Row gap={16} style={{marginBottom: 26, opacity: pop(f, 4, 13)}}><Logo name="claude_mark" w={54} /><span style={{fontSize: 40, fontWeight: 800, color: C.navy}}>Claude</span><Chip f={f} at={6} bg={C.blueSoft} color={C.blue}>Sonnet: the all-rounder</Chip></Row>
      <Bar f={f} at={at('$2 per million')} pct={20} color={C.blue} label="Input (what you send)" value="$2" />
      <Bar f={f} at={at('$10 per million')} pct={100} color={C.amber} label="Output (what it writes)" value="$10" />
      <Row gap={18} style={{marginTop: 18, opacity: prog(f, at('8 thick novels'), at('8 thick novels') + 6)}}>
        <div style={{display: 'flex', gap: 6}}>
          {Array.from({length: 8}, (_, i) => <div key={i} style={{width: 26, height: 70, borderRadius: 5, background: [C.blue, C.green, C.amber, C.red][i % 4], opacity: pop(f, at('8 thick novels') + i * 2, 10),
            transform: `translateY(${(1 - pop(f, at('8 thick novels') + i * 2, 10)) * -30}px)`}} />)}
        </div>
        <div style={{fontSize: 30, fontWeight: 700, color: C.navy}}>1 million tokens ≈ 8 thick novels</div>
      </Row>
      <div style={{marginTop: 18, fontSize: 26, fontWeight: 600, color: C.slate, opacity: prog(f, at('prices can change'), at('prices can change') + 8)}}>Prices change: always check the current pricing page.</div>
    </Stage>
  )},
  {from: 'supplier follow-up email we', to: 'emails for $1', el: (f, at) => (
    <Stage f={f}>
      <Kicker f={f}>Our hello world email</Kicker>
      <Bar f={f} at={at('350 input tokens')} pct={64} color={C.blue} label="Tokens in" value="350" h={48} />
      <Bar f={f} at={at('350 input tokens') + 10} pct={36} color={C.green} label="Tokens out" value="200" h={48} />
      <Row gap={60} style={{marginTop: 18}}>
        <Stat f={f} at={at('3/10 of a cent')} color={C.green} value="≈ $0.003" label="per email" />
        <Stat f={f} at={at('300 supplier emails')} color={C.blue} value="~300" label="emails for $1" />
      </Row>
    </Stage>
  )},
  {from: 'when Stocky starts reading', to: '$13 a month', el: (f, at) => {
    const q = at('20 questions'), d = at('22 working days'), n = at('440 questions'), m = at('$13 a month');
    const box = (a: number, top: React.ReactNode, sub: string, bg: string) => (
      <div style={{padding: '16px 20px', borderRadius: 20, background: bg, textAlign: 'center', opacity: pop(f, a, 13), transform: `scale(${0.8 + 0.2 * pop(f, a, 13)})`}}>
        <div style={{fontSize: 46, fontWeight: 800, color: C.navy}}>{top}</div><div style={{fontSize: 22, fontWeight: 700, color: C.slate}}>{sub}</div>
      </div>
    );
    const op = (a: number, s2: string) => <span style={{fontSize: 44, fontWeight: 800, color: C.slate, opacity: prog(f, a, a + 6)}}>{s2}</span>;
    return (
      <Stage f={f}>
        <Kicker f={f}>Stocky reading Odoo (Video 6 onwards)</Kicker>
        <Row gap={16} style={{marginBottom: 18}}>
          <Tile f={f} at={4} bg={C.blueSoft} w={140}><StockyBot size={60} f={f} />Stocky</Tile>
          <Pulse f={f} at={10} w={80} color={C.blue} />
          <Tile f={f} at={14} bg={C.white} w={150}><Logo name="odoo" w={100} h={36} />stock data</Tile>
          <Pulse f={f} at={20} w={80} color={C.amber} />
          <Tile f={f} at={24} bg={C.white} w={140}><Logo name="claude_mark" w={50} />Claude</Tile>
        </Row>
        <Item f={f} at={at('2 to 4 cents')} icon={ic(Search)}>2–4¢ per question (the stock data goes in too). We'll use 3¢.</Item>
        <Row gap={14} style={{marginTop: 14}}>
          {box(q, '20', 'questions / day', C.blueSoft)}{op(d, '×')}{box(d, '22', 'working days', C.blueSoft)}{op(n, '=')}{box(n, <Counter f={f} to={440} at={n} dur={14} />, 'questions', C.slateSoft)}
        </Row>
        <Row gap={14} style={{marginTop: 18}}>
          {op(m, '× 3¢ =')}
          <div style={{padding: '14px 26px', borderRadius: 20, background: C.greenSoft, opacity: pop(f, m, 13), transform: `scale(${0.7 + 0.3 * pop(f, m, 13)})`}}>
            <span style={{fontSize: 64, fontWeight: 900, color: C.green}}>≈ $<Counter f={f} to={13} at={m} dur={14} /></span><span style={{fontSize: 30, fontWeight: 700, color: C.slate}}> a month</span>
          </div>
        </Row>
      </Stage>
    );
  }},
  {from: 'Now compare that', to: 'very reasonable', el: (f, at) => {
    const a = at('12 hours a week'), b = at('4 hours a week');
    const full = prog(f, a, a + 18), saved = prog(f, b, b + 14);
    return (
      <Stage f={f}>
        <Kicker f={f}>Compare</Kicker>
        <Row gap={22} style={{marginBottom: 24, opacity: pop(f, 4, 13)}}><Sarah size={110} /><div style={{fontSize: 34, fontWeight: 800, color: C.navy}}>Sarah's week<div style={{fontSize: 26, fontWeight: 600, color: C.slate}}>vs. ~$13 a month for Stocky</div></div></Row>
        <div style={{fontSize: 28, fontWeight: 700, color: C.slate, marginBottom: 10, opacity: prog(f, a, a + 8)}}>Sarah copying numbers, every week</div>
        <div style={{position: 'relative', height: 90, width: `${78 * (1 - Math.pow(1 - full, 3))}%`, borderRadius: 18, background: C.redSoft, border: `4px solid ${C.red}`, overflow: 'hidden', opacity: Math.min(1, full * 4)}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${33.3 * saved}%`, background: C.green}} />
          <div style={{position: 'absolute', right: 20, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900, color: C.red}}>12 h</div>
          {saved > 0.5 && <div style={{position: 'absolute', left: 18, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 900, color: C.white}}>4 h</div>}
        </div>
        <div style={{fontSize: 30, fontWeight: 800, color: C.green, marginTop: 14, opacity: prog(f, b + 6, b + 14)}}>If Stocky saves just 4 of those hours…</div>
        <Note f={f} at={at('very reasonable')} color={C.green} bg={C.greenSoft}>…$13 a month starts to look very reasonable</Note>
      </Stage>
    );
  }},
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
  {from: 'And in the next video', to: 'see you there', el: (f, at) => {
    const c = safe(at, 'connect to your ERP', 1e9), r = safe(at, 'read the live', c + 30), g = safe(at, 'give you an answer', r + 30);
    return (
      <Stage f={f}>
        <Kicker f={f}>Next: Video 6 · Your First Agent: Stocky Reads the ERP</Kicker>
        <Row gap={26}>
          <div style={{transform: `scale(${pop(f, 2)})`}}><StockyBot size={150} f={f} wave={f < 60} /></div>
          <div style={{flex: 1, padding: '18px 24px', borderRadius: 22, background: C.blueSoft, fontSize: 34, fontWeight: 700, color: C.blue, opacity: pop(f, at('chat window'), 13)}}>{ic(MessageCircle, 30)} "What's running low?"</div>
        </Row>
        <Row gap={16} style={{marginTop: 24}}>
          <Tile f={f} at={c} bg={C.white} w={150}><StockyBot size={60} f={f} />Stocky</Tile>
          <Pulse f={f} at={c + 6} w={110} color={C.blue} />
          <Tile f={f} at={c + 12} bg={C.white} w={170}><Logo name="odoo" w={110} h={40} />Your ERP</Tile>
          <div style={{flex: 1, borderRadius: 20, background: '#F1F5F9', padding: '12px 16px', opacity: pop(f, r, 13)}}>
            {[['Pallet Jack Wheels', '18'], ['Safety Gloves', '420'], ['Hydraulic Oil', '31']].map(([n, v], i) => (
              <div key={n} style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700, color: C.navy, padding: '5px 0', opacity: prog(f, r + 4 + i * 5, r + 10 + i * 5)}}>
                <span>{n}</span><span style={{color: C.red}}>{v}</span></div>
            ))}
          </div>
        </Row>
        <div style={{marginTop: 22, padding: '18px 24px', borderRadius: 22, background: C.greenSoft, fontSize: 30, fontWeight: 700, color: C.navy, opacity: pop(f, g, 13),
          transform: `translateY(${(1 - pop(f, g, 13)) * 20}px)`}}>{ic(Bot, 30)} "4 products are below their reorder point…"</div>
      </Stage>
    );
  }},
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
