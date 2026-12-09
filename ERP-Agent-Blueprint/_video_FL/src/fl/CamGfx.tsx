/** Free lesson: on-camera graphics, each pinned to the word that is spoken (cam(take, phrase)). */
import React from 'react';
import {Img, interpolate, staticFile} from 'remotion';
import {AlertTriangle, BadgeCheck, Bot, Brain, Check, Clock, Copy, DollarSign, FileSpreadsheet, FileText, Hand, Lock, Mail,
  LockOpen, MessageCircle, MessageSquare, MessageSquareText, PackageSearch, ScrollText, ShieldCheck, Sparkles, User, Users, Vote} from 'lucide-react';
import {C} from '../theme';
import {Logo, LogoName} from '../components/Logo';
import {cam, takeEnd, takeStart} from './timeline';
import {base, BLUE_LIGHT, clamp, ease, IconBox, Kick, popAt, Rise, Strike, Tag, useT} from './ui';

const E = (take: string, pad = 0.1) => takeEnd(take) - pad;

// ======================================================================= HOOK (lo_1 .. lo_12)
const Sarah: React.FC = () => (
  <Tag a={cam('lo_1', 'Meet Sarah')} b={E('lo_1')} y={300} w={600}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 96, height: 96, borderRadius: 48, background: C.blue, color: C.white, fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>S</div>
      <div>
        <div style={{fontSize: 46, fontWeight: 800, letterSpacing: -1}}>Sarah</div>
        <Rise a={cam('lo_1', 'Procurement')}><div style={{fontSize: 24, fontWeight: 600, color: C.slate}}>Procurement &amp; Inventory Manager</div></Rise>
      </div>
    </div>
    <Rise a={cam('lo_1', 'BrightLeaf')} style={{marginTop: 18}}>
      <div style={{display: 'inline-block', fontSize: 24, fontWeight: 800, color: C.green, background: C.greenSoft, padding: '8px 16px', borderRadius: 12}}>BrightLeaf Supplies · distributor</div>
    </Rise>
  </Tag>
);

const Chip: React.FC<{i: number; a: number; b: number; color: string; icon: React.ReactNode; label: string}> = ({i, a, b, color, icon, label}) => (
  <Tag a={a} b={b} y={170 + i * 124} w={560} pad="18px 22px">
    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
      <IconBox color={color}>{icon}</IconBox>
      <div style={{fontSize: 38, fontWeight: 800, letterSpacing: -0.5}}>{label}</div>
    </div>
  </Tag>
);
const CopyChain: React.FC = () => {
  const b = E('lo_2');
  return (
    <>
      <Chip i={0} a={cam('lo_2', 'ERP')} b={b} color={C.navy} icon={<PackageSearch size={38} strokeWidth={2.4} />} label="Out of the ERP" />
      <Chip i={1} a={cam('lo_2', 'Excel')} b={b} color={C.green} icon={<FileSpreadsheet size={38} strokeWidth={2.4} />} label="Into Excel" />
      <Chip i={2} a={cam('lo_2', 'emails')} b={b} color={C.red} icon={<Mail size={38} strokeWidth={2.4} />} label="Into emails" />
      <Chip i={3} a={cam('lo_2', 'Monday')} b={b} color={C.amber} icon={<FileText size={38} strokeWidth={2.4} />} label="Monday report" />
    </>
  );
};

const TwelveHours: React.FC = () => {
  const t = useT();
  const a = cam('lo_3', '12 hours');
  const n = Math.round(interpolate(t, [a, a + 0.7], [0, 12], {...clamp, easing: ease}));
  return (
    <Tag a={a} b={E('lo_3')} y={280} w={560}>
      <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -6, color: C.red, lineHeight: 1}}>{n} h</div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.slate}}>every week</div>
      <Rise a={cam('lo_3', 'a day and a half')} style={{marginTop: 18}}>
        <div style={{fontSize: 38, fontWeight: 800}}>= 1½ working days</div>
      </Rise>
      <Rise a={cam('lo_3', 'human')} style={{marginTop: 14}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, fontWeight: 700, color: C.red}}><Copy size={30} /> human copy-paste machine</div>
      </Rise>
    </Tag>
  );
};

/** A real-looking phone: lock screen -> buzz + notification -> chat with Stocky -> "Approve" tapped -> Done. */
const inWinC = (t: number, a: number, b: number) => t >= a - 0.05 && t <= b + 0.45;
const PhoneNotif: React.FC = () => {
  const t = useT();
  const a = cam('lo_4', 'Now picture') - 0.1, b = E('lo_4');
  if (!inWinC(t, a, b)) return null;
  const buzz = cam('lo_4', 'buzzes');
  const openChat = cam('lo_4', 'Packing') + 0.15;
  const ask = cam('lo_4', 'Approve');
  const tap = cam('lo_4', 'She taps');
  const done = cam('lo_4', 'Done');
  const p = popAt(t, a, 15);
  const o = interpolate(t, [b, b + 0.35], [0, 1], clamp);
  const shake = t > buzz && t < buzz + 0.6 ? Math.sin((t - buzz) * 70) * 3.5 * (1 - (t - buzz) / 0.6) : 0;
  const notif = popAt(t, buzz, 13);
  const chat = interpolate(t, [openChat, openChat + 0.35], [0, 1], {...clamp, easing: ease});
  const pressed = t >= tap + 0.2;
  const ring = t > tap && t < tap + 0.5 ? (t - tap) / 0.5 : -1;
  return (
    <div style={{...base, position: 'absolute', left: 120, top: 125, width: 400, height: 820, opacity: Math.min(p, 1 - o),
      transform: `translateY(${(1 - p) * 60}px) rotate(${shake - 4 * (1 - p)}deg)`, transformOrigin: '50% 90%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 64, background: 'linear-gradient(145deg, #1F2937, #030712)', boxShadow: '0 40px 80px rgba(2,6,23,0.45), inset 0 0 0 2px #4B5563'}} />
      <div style={{position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, borderRadius: 52, overflow: 'hidden', background: '#0B1220'}}>
        {/* lock screen + notification */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg, #1E3A8A 0%, #2563EB 55%, #60A5FA 100%)', opacity: 1 - chat}}>
          <div style={{textAlign: 'center', color: C.white, marginTop: 96}}>
            <div style={{fontSize: 22, fontWeight: 600, opacity: 0.9}}>Tuesday</div>
            <div style={{fontSize: 96, fontWeight: 300, letterSpacing: -3, lineHeight: 1.05}}>7:42</div>
          </div>
          <div style={{position: 'absolute', left: 14, right: 14, top: 300, borderRadius: 24, background: 'rgba(255,255,255,0.9)', padding: '16px 18px',
            opacity: notif, transform: `translateY(${(1 - notif) * -40}px) scale(${0.9 + 0.1 * notif})`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 17, fontWeight: 700, color: C.slate}}>
              <div style={{width: 30, height: 30, borderRadius: 8, background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><MessageCircle size={20} color={C.white} /></div>
              Stocky<span style={{marginLeft: 'auto', fontWeight: 600}}>now</span>
            </div>
            <div style={{fontSize: 20, fontWeight: 600, color: C.navy, marginTop: 8, lineHeight: 1.3}}>Packing gloves will run out in 6 days…</div>
          </div>
        </div>
        {/* chat app */}
        <div style={{position: 'absolute', inset: 0, background: '#ECE5DD', opacity: chat, transform: `translateY(${(1 - chat) * 30}px)`}}>
          <div style={{height: 132, background: '#0F766E', display: 'flex', alignItems: 'flex-end', gap: 14, padding: '0 20px 16px', color: C.white}}>
            <div style={{width: 52, height: 52, borderRadius: 26, background: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Bot size={32} /></div>
            <div><div style={{fontSize: 24, fontWeight: 800}}>Stocky</div><div style={{fontSize: 16, opacity: 0.85}}>BrightLeaf inventory agent</div></div>
          </div>
          <div style={{padding: '22px 18px', display: 'flex', flexDirection: 'column', gap: 14}}>
            <div style={{alignSelf: 'center', fontSize: 15, fontWeight: 700, color: '#475569', background: '#D9E7F5', padding: '4px 12px', borderRadius: 8}}>TODAY 7:42</div>
            <div style={{alignSelf: 'flex-start', maxWidth: 320, background: C.white, borderRadius: '6px 20px 20px 20px', padding: '14px 16px', boxShadow: '0 1px 1px rgba(0,0,0,0.12)'}}>
              <div style={{fontSize: 21, fontWeight: 600, color: C.navy, lineHeight: 1.32}}>Packing gloves will run out in <b>6 days</b>. I&apos;ve drafted an order with <b>SafeHands Co.</b> Approve?</div>
              <div style={{fontSize: 14, color: '#94A3B8', textAlign: 'right', marginTop: 4}}>7:42</div>
            </div>
            <Rise a={ask} style={{display: 'flex', gap: 10}}>
              <div style={{flex: 1, textAlign: 'center', padding: '13px 0', borderRadius: 14, background: C.white, fontSize: 20, fontWeight: 700, color: C.slate}}>Not now</div>
              <div style={{flex: 1, textAlign: 'center', padding: '13px 0', borderRadius: 14, background: pressed ? '#15803D' : '#16A34A', color: C.white, fontSize: 20, fontWeight: 800,
                transform: `scale(${t > tap && t < tap + 0.22 ? 0.9 : 1})`, boxShadow: ring >= 0 ? `0 0 0 ${12 * ring}px rgba(22,163,74,${0.45 * (1 - ring)})` : undefined}}>Approve</div>
            </Rise>
            {pressed && (
              <Rise a={tap + 0.2} style={{alignSelf: 'flex-end', background: '#DCF8C6', borderRadius: '20px 6px 20px 20px', padding: '12px 16px', fontSize: 21, fontWeight: 700, color: C.navy}}>Approved ✓</Rise>
            )}
            {t >= done - 0.05 && (
              <Rise a={done} style={{alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 10, background: C.white, borderRadius: '6px 20px 20px 20px', padding: '12px 16px', fontSize: 20, fontWeight: 700, color: '#15803D'}}>
                <BadgeCheck size={24} /> Order drafted. Done.
              </Rise>
            )}
          </div>
        </div>
        <div style={{position: 'absolute', left: '50%', top: 14, width: 120, height: 34, marginLeft: -60, borderRadius: 17, background: '#000'}} />
      </div>
    </div>
  );
};

const AgentErp: React.FC = () => (
  <Tag a={cam('lo_5', 'AI agent')} b={E('lo_5')} y={330} w={600} dark>
    <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
      <IconBox color={C.blue} size={88}><Bot size={52} strokeWidth={2.2} /></IconBox>
      <div>
        <div style={{fontSize: 50, fontWeight: 800, letterSpacing: -1}}>AI agent + ERP</div>
        <Rise a={cam('lo_5', 'six minutes')}><div style={{fontSize: 28, fontWeight: 600, color: BLUE_LIGHT}}>Live demo in this lesson</div></Rise>
      </div>
    </div>
  </Tag>
);

const NameBar: React.FC = () => {
  const t = useT();
  const a = cam('lo_6', 'Adithyan') - 0.1;
  const b = cam('lo_6', 'And I started') - 0.2;
  if (t < a || t > b + 0.4) return null;
  const p = popAt(t, a, 16);
  const o = interpolate(t, [b, b + 0.3], [0, 1], clamp);
  const w = interpolate(t, [a + 0.1, a + 0.5], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{...base, position: 'absolute', left: 90, bottom: 190, opacity: Math.min(p, 1 - o), transform: `translateX(${(1 - p) * -40}px)`}}>
      <div style={{height: 7, width: 140 * w, background: C.blue, borderRadius: 4, marginBottom: 14}} />
      <div style={{background: 'rgba(15,23,42,0.93)', color: C.white, padding: '20px 32px', borderRadius: 20}}>
        <div style={{fontSize: 46, fontWeight: 800, letterSpacing: -0.5}}>Adithyan</div>
        <div style={{fontSize: 26, fontWeight: 500, opacity: 0.82, marginTop: 4}}>Co-founder, Agentic SCM</div>
      </div>
    </div>
  );
};
const TalkBuild: React.FC = () => (
  <Tag a={cam('lo_6', 'talking') - 0.1} b={E('lo_6')} y={300} w={600}>
    <div style={{fontSize: 44, fontWeight: 700, color: C.slate}}><Strike a={cam('lo_6', 'And actually')}>Talking about AI</Strike></div>
    <Rise a={cam('lo_6', 'build')} dx={-20} style={{marginTop: 18}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <IconBox color={C.green} size={60}><Check size={38} strokeWidth={3} /></IconBox>
        <div style={{fontSize: 50, fontWeight: 800, color: C.blue, letterSpacing: -0.5}}>Building with AI</div>
      </div>
    </Rise>
  </Tag>
);

const LOGOS: LogoName[] = ['odoo', 'sap', 'oracle', 'sheets', 'gmail'];
const Learn: React.FC = () => (
  <Tag a={cam('lo_7', 'create')} b={E('lo_7')} y={230} w={640}>
    <Kick>Inside Agentic SCM</Kick>
    <div style={{fontSize: 64, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05}}>Create <span style={{color: C.blue}}>AI agents</span></div>
    <Rise a={cam('lo_7', 'connect')} style={{marginTop: 22}}>
      <div style={{fontSize: 28, fontWeight: 600, color: C.slate, marginBottom: 12}}>that connect to business systems</div>
      <div style={{display: 'flex', gap: 12}}>
        {LOGOS.map((l) => <div key={l} style={{width: 104, height: 64, borderRadius: 14, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Logo name={l} w={72} h={34} /></div>)}
      </div>
    </Rise>
    <Rise a={cam('lo_7', 'practical')} style={{marginTop: 22}}>
      <div style={{fontSize: 30, fontWeight: 800, color: C.green}}>and take on real supply chain tasks</div>
    </Rise>
  </Tag>
);

const Voted: React.FC = () => {
  const t = useT();
  const a = cam('lo_8', 'voted');
  const k = interpolate(t, [a, a + 0.8], [0, 1], {...clamp, easing: ease});
  return (
    <Tag a={cam('lo_8', 'I built')} b={E('lo_9')} y={260} w={640}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Vote size={28} color={C.blue} /><Kick>Community vote · #1 question</Kick></div>
      <div style={{fontSize: 46, fontWeight: 800, letterSpacing: -1, lineHeight: 1.15}}>How do I actually connect AI to my ERP?</div>
      <div style={{marginTop: 20, height: 22, borderRadius: 11, background: '#E2E8F0', overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${k * 86}%`, background: C.blue, borderRadius: 11}} />
      </div>
      <Rise a={cam('lo_9', "So let's answer")} style={{marginTop: 18}}>
        <div style={{fontSize: 32, fontWeight: 800, color: C.green}}>So let&apos;s answer it →</div>
      </Rise>
    </Tag>
  );
};

/** "Your one job": a Ctrl+C counter ticking up (replaces the tally bars). */
const OneJob: React.FC = () => {
  const t = useT();
  const a = cam('lo_11', 'Count');
  const x = Math.max(0, (t - a) * 4);
  const n = Math.min(14, Math.floor(x));
  const tick = x - Math.floor(x);
  const hit = n > 0 && n < 14 && tick < 0.22;
  return (
    <Tag a={cam('lo_10', 'your one job')} b={E('lo_12')} y={230} w={640}>
      <Kick color={C.amber}>Your one job while you watch</Kick>
      <div style={{fontSize: 40, fontWeight: 800, lineHeight: 1.2}}>Count how many times this week you copied a number out of your ERP</div>
      <Rise a={a + 0.1} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 24, padding: '16px 22px', borderRadius: 22, background: '#F1F5F9'}}>
        <div style={{display: 'flex', gap: 8}}>
          {['Ctrl', 'C'].map((k) => (
            <div key={k} style={{padding: '8px 14px', borderRadius: 10, background: C.white, border: '2px solid #CBD5E1', borderBottomWidth: hit ? 2 : 5, fontSize: 24, fontWeight: 800,
              transform: `translateY(${hit ? 3 : 0}px)`}}>{k}</div>
          ))}
        </div>
        <div style={{fontSize: 24, fontWeight: 700, color: C.slate}}>copied this week</div>
        <div style={{marginLeft: 'auto', fontSize: 76, fontWeight: 900, color: n >= 10 ? C.red : C.navy, letterSpacing: -2, lineHeight: 1,
          transform: `scale(${hit ? 1.12 : 1})`, fontVariantNumeric: 'tabular-nums'}}>{n}</div>
      </Rise>
      <Rise a={cam('lo_12', 'expensive')} style={{marginTop: 20}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800, color: C.red}}><DollarSign size={34} /> About to become very expensive</div>
      </Rise>
    </Tag>
  );
};

// ======================================================================= CHATBOT vs AUTOMATION vs AGENT (side frame, lo_13 .. lo_20)
export const CARD = {x: 80, y: 130, w: 1040, h: 800};
export const SideCard: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  const s = Math.min(interpolate(t, [a - 0.12, a + 0.45], [0, 1], {...clamp, easing: ease}), interpolate(t, [b - 0.28, b + 0.18], [1, 0], {...clamp, easing: ease}));
  if (s < 0.01) return null;
  return (
    <div style={{...base, position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 36, background: 'rgba(255,255,255,0.98)',
      boxShadow: '0 24px 60px rgba(2,6,23,0.25)', opacity: s, transform: `translateX(${(1 - s) * -50}px)`, overflow: 'hidden'}}>{children}</div>
  );
};
const Row3: React.FC<{a: number; color: string; icon: React.ReactNode; title: string; good: React.ReactNode; bad?: React.ReactNode; badAt?: number; badGood?: boolean}> = ({a, color, icon, title, good, bad, badAt, badGood}) => (
  <Rise a={a} dx={-30} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '20px 24px', borderRadius: 22, background: '#F8FAFC', marginBottom: 18}}>
    <IconBox color={color} size={86}>{icon}</IconBox>
    <div style={{flex: 1}}>
      <div style={{fontSize: 40, fontWeight: 800, letterSpacing: -0.5}}>{title}</div>
      <div style={{fontSize: 26, fontWeight: 600, color: C.slate, marginTop: 4}}>{good}</div>
      {bad && badAt !== undefined && <Rise a={badAt}><div style={{fontSize: 26, fontWeight: 800, color: badGood ? C.green : C.red, marginTop: 6}}>{bad}</div></Rise>}
    </div>
  </Rise>
);
const ThreeThings: React.FC = () => {
  const t = useT();
  const a = takeStart('lo_13'), mid = takeStart('lo_19'), b = takeEnd('lo_20');
  const p1 = 1 - interpolate(t, [mid - 0.15, mid + 0.1], [0, 1], clamp);
  return (
    <SideCard a={a} b={b}>
      <div style={{position: 'absolute', inset: 0, padding: '46px 56px', opacity: p1}}>
        <Kick>People mix up three things</Kick>
        <Row3 a={cam('lo_13', 'A chatbot')} color={C.slate} icon={<MessageSquare size={46} />} title="Chatbot" good="Answers questions"
          bad="…but can't see your stock" badAt={cam('lo_14', "But it can't")} />
        <Row3 a={cam('lo_15', 'An automation')} color={C.amber} icon={<ScrollText size={46} />} title="Automation" good="A recipe card: same steps, every time"
          bad="…but it can't think" badAt={cam('lo_15', 'cannot think')} />
        <Row3 a={cam('lo_17', 'An AI agent')} color={C.blue} icon={<Bot size={46} />} title="AI agent = a smart new intern" good="Reads · thinks · uses tools · takes action"
          bad="✓ Asks the manager before anything important" badAt={cam('lo_18', 'asks the manager')} badGood />
      </div>
      <div style={{position: 'absolute', inset: 0, padding: '56px 60px', opacity: 1 - p1}}>
        <Kick>What makes an agent work</Kick>
        <Rise a={cam('lo_19', 'The brain')} style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 26}}>
          <IconBox color={C.blue} size={96}><Brain size={56} /></IconBox>
          <div>
            <div style={{fontSize: 44, fontWeight: 800}}>Brain = an AI model</div>
            <div style={{display: 'flex', gap: 14, marginTop: 10}}>{(['claude', 'chatgpt'] as LogoName[]).map((l) => <div key={l} style={{padding: '8px 14px', borderRadius: 12, background: '#F1F5F9'}}><Logo name={l} w={110} h={34} /></div>)}</div>
          </div>
        </Rise>
        <Rise a={cam('lo_19', 'The hands')} style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 26}}>
          <IconBox color={C.green} size={96}><Hand size={56} /></IconBox>
          <div>
            <div style={{fontSize: 44, fontWeight: 800}}>Hands = the tools</div>
            <div style={{display: 'flex', gap: 14, marginTop: 10}}>{(['odoo', 'gmail', 'sheets'] as LogoName[]).map((l) => <div key={l} style={{padding: '8px 14px', borderRadius: 12, background: '#F1F5F9'}}><Logo name={l} w={90} h={34} /></div>)}</div>
          </div>
        </Rise>
        <Rise a={cam('lo_19', 'empty room')} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px', borderRadius: 20, background: C.redSoft}}>
          <Lock size={40} color={C.red} /><div style={{fontSize: 32, fontWeight: 800, color: C.red}}>An intern locked in an empty room is useless</div>
        </Rise>
        <Rise a={cam('lo_20', 'access to your data')} style={{marginTop: 24}}>
          <div style={{fontSize: 36, fontWeight: 800, color: C.blue}}>The magic: access to your data → the 3 doors</div>
        </Rise>
      </div>
    </SideCard>
  );
};

// ======================================================================= WHERE THE 12 HOURS GO (side frame, lo_21 .. lo_28)
const HRows: {at: [string, string]; after: [string, string]; task: string; before: string; now: string}[] = [
  {at: ['lo_22', 'The daily stock check'], after: ['lo_22', 'Close to zero'], task: 'Daily stock check', before: '4 h', now: '≈ 0'},
  {at: ['lo_23', 'Drafting purchase orders'], after: ['lo_23', '30 minutes'], task: 'Drafting purchase orders', before: '3 h', now: '30 min'},
  {at: ['lo_24', 'Supplier risk'], after: ['lo_24', 'Five minutes'], task: 'Supplier risk checks', before: '2 h', now: '5 min'},
  {at: ['lo_25', 'The Monday report'], after: ['lo_25', '10 minutes'], task: 'The Monday report', before: '3 h', now: '10 min'},
];
/** Where the 12 hours go: a real table (header, rows, total) that fills the side card. */
const Hours: React.FC = () => {
  const t = useT();
  const a = takeStart('lo_21'), money = takeStart('lo_27'), b = takeEnd('lo_28');
  const p1 = 1 - interpolate(t, [money - 0.15, money + 0.1], [0, 1], clamp);
  const m0 = cam('lo_27', 'over');
  const dollars = Math.round(interpolate(t, [m0 - 0.2, m0 + 0.9], [0, 18000], {...clamp, easing: ease}) / 100) * 100;
  const COLS = '1fr 190px 240px';
  const cell: React.CSSProperties = {display: 'flex', alignItems: 'center', justifyContent: 'center'};
  const tot = cam('lo_26', '12 hours down');
  return (
    <SideCard a={a} b={b}>
      <div style={{position: 'absolute', inset: 0, padding: '44px 52px', opacity: p1}}>
        <Kick>Where Sarah&apos;s 12 hours go</Kick>
        <div style={{borderRadius: 22, overflow: 'hidden', border: '2px solid #E2E8F0'}}>
          <div style={{display: 'grid', gridTemplateColumns: COLS, height: 72, background: C.navy, color: C.white, fontSize: 21, fontWeight: 800, letterSpacing: 2}}>
            <div style={{...cell, justifyContent: 'flex-start', paddingLeft: 28}}>TASK</div><div style={cell}>NOW</div><div style={cell}>WITH AN AGENT</div>
          </div>
          {HRows.map((r, i) => {
            const at = cam(r.at[0], r.at[1]);
            const af = cam(r.after[0], r.after[1]);
            const k = t >= at - 0.05 ? popAt(t, at, 15) : 0;
            return (
              <div key={r.task} style={{display: 'grid', gridTemplateColumns: COLS, height: 114, background: i % 2 ? '#F8FAFC' : C.white, borderTop: '2px solid #E2E8F0'}}>
                <div style={{...cell, justifyContent: 'flex-start', paddingLeft: 28, fontSize: 35, fontWeight: 800, opacity: 0.15 + 0.85 * k, transform: `translateX(${(1 - k) * -20}px)`}}>{r.task}</div>
                <div style={{...cell, fontSize: 40, fontWeight: 900, color: C.red, opacity: k}}><Strike a={af} color={C.navy}>{r.before}</Strike></div>
                <div style={{...cell, borderLeft: '2px solid #E2E8F0', background: t >= af ? C.greenSoft : undefined}}>
                  {t >= af - 0.05 && <Rise a={af}><span style={{fontSize: 40, fontWeight: 900, color: C.green}}>{r.now}</span></Rise>}
                </div>
              </div>
            );
          })}
          <div style={{display: 'grid', gridTemplateColumns: COLS, height: 104, background: C.navy, color: C.white, opacity: interpolate(t, [tot - 0.1, tot + 0.3], [0.25, 1], clamp)}}>
            <div style={{...cell, justifyContent: 'flex-start', paddingLeft: 28, fontSize: 36, fontWeight: 900}}>Every week</div>
            <div style={{...cell, fontSize: 44, fontWeight: 900, color: '#FCA5A5'}}>12 h</div>
            <div style={{...cell, fontSize: 42, fontWeight: 900, color: '#86EFAC'}}>{t >= tot - 0.05 && <Rise a={tot}>&lt; 1 h</Rise>}</div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, padding: '60px 64px', opacity: 1 - p1}}>
        <Kick>Do the math</Kick>
        <div style={{fontSize: 46, fontWeight: 800, color: C.slate}}>12 h a week × $30 an hour</div>
        <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -6, color: C.red, lineHeight: 1.1, marginTop: 10}}>${dollars.toLocaleString('en-US')}+</div>
        <div style={{fontSize: 36, fontWeight: 800}}>a year of skilled time, copy-pasting</div>
        <Rise a={cam('lo_27', 'In one role')} style={{marginTop: 18}}><div style={{fontSize: 32, fontWeight: 700, color: C.slate}}>In one role. At one company.</div></Rise>
        <Rise a={cam('lo_28', 'And Sarah still')} style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px', borderRadius: 20, background: C.greenSoft}}>
          <ShieldCheck size={44} color={C.green} />
          <div style={{fontSize: 32, fontWeight: 800}}>The agent prepares the check. <span style={{color: C.green}}>The manager signs it.</span></div>
        </Rise>
      </div>
    </SideCard>
  );
};

// ======================================================================= YES, YOU CAN BUILD THIS (lo_29 .. lo_35)
const NotForMe: React.FC = () => (
  <Tag a={cam('lo_29', 'not for someone')} b={E('lo_29')} y={300} w={600}>
    <div style={{fontSize: 40, fontWeight: 700, color: C.slate}}><Strike a={cam('lo_29', 'this was actually')}>&ldquo;Not for someone like me&rdquo;</Strike></div>
    <Rise a={cam('lo_29', 'built for you')} style={{marginTop: 16}}><div style={{fontSize: 52, fontWeight: 900, color: C.blue}}>Built for you.</div></Rise>
  </Tag>
);
const ExcelStocky: React.FC = () => (
  <Tag a={cam('lo_30', 'supply chain people')} b={E('lo_30')} y={280} w={620}>
    <Kick>Made for supply chain people</Kick>
    <div style={{fontSize: 34, fontWeight: 700, color: C.slate}}><Strike a={cam('lo_30', 'not programmers')}>programmers only</Strike></div>
    <Rise a={cam('lo_30', 'If you can use')} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 20}}>
      <Logo name="sheets" w={60} /><div style={{fontSize: 40, fontWeight: 800}}>Can use Excel?</div>
    </Rise>
    <Rise a={cam('lo_30', 'you can build')} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 14}}>
      <IconBox color={C.green} size={60}><Bot size={38} /></IconBox><div style={{fontSize: 40, fontWeight: 900, color: C.green}}>You can build Stocky</div>
    </Rise>
  </Tag>
);
const Analogies: React.FC = () => (
  <Tag a={cam('lo_31', 'Every technical')} b={E('lo_31')} y={300} w={600}>
    <Kick>Every technical word gets an everyday example</Kick>
    <Rise a={cam('lo_31', 'waiter')} style={{fontSize: 36, fontWeight: 800, marginTop: 6}}>API = a waiter 🍽️</Rise>
    <Rise a={cam('lo_31', 'filing cabinet')} style={{fontSize: 36, fontWeight: 800, marginTop: 10}}>ERP = a filing cabinet 🗄️</Rise>
  </Tag>
);
const SafeErp: React.FC = () => (
  <Tag a={cam('lo_32', 'free ERP')} b={E('lo_32')} y={330} w={580} dark>
    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
      <IconBox color={C.green} size={80}><ShieldCheck size={48} /></IconBox>
      <div><div style={{fontSize: 40, fontWeight: 800}}>Practise on a free ERP</div><div style={{fontSize: 28, color: '#86EFAC', fontWeight: 700}}>You can&apos;t break anything at work</div></div>
    </div>
  </Tag>
);
const AnyErp: React.FC = () => (
  <Tag a={cam('lo_33', 'not tied')} b={E('lo_33')} y={280} w={620}>
    <Kick>Not tied to Odoo</Kick>
    <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
      {(['odoo', 'sap', 'oracle'] as LogoName[]).map((l, i) => <Rise key={l} a={cam('lo_33', i === 0 ? 'not tied' : 'SAP') + i * 0.15}><div style={{width: 130, height: 76, borderRadius: 16, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Logo name={l} w={92} h={40} /></div></Rise>)}
      <Rise a={cam('lo_33', 'NetSuite')}><div style={{height: 76, padding: '0 18px', borderRadius: 16, background: '#F1F5F9', display: 'flex', alignItems: 'center', fontSize: 26, fontWeight: 800}}>NetSuite</div></Rise>
    </div>
    <Rise a={cam('lo_33', 'three doors')} style={{marginTop: 18}}><div style={{fontSize: 34, fontWeight: 800, color: C.blue}}>Same 3 doors: ERP · API · database</div></Rise>
  </Tag>
);
const FourHours: React.FC = () => (
  <Tag a={cam('lo_34', 'normal week')} b={E('lo_35')} y={300} w={600}>
    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
      <IconBox color={C.blue} size={84}><Clock size={50} /></IconBox>
      <div><div style={{fontSize: 46, fontWeight: 900}}>~4 hours</div><div style={{fontSize: 28, fontWeight: 700, color: C.slate}}>short videos, in total</div></div>
    </div>
    <Rise a={cam('lo_35', 'Less time')} style={{marginTop: 18, fontSize: 32, fontWeight: 800, color: C.green}}>Less than Sarah lost in 2 days</Rise>
  </Tag>
);

// ======================================================================= OUTRO (lo_36 .. lo_42)
const Comments: React.FC = () => (
  <Tag a={cam('lo_36', 'how many times')} b={E('lo_36')} y={280} w={620}>
    <Kick color={C.amber}>Your number</Kick>
    <div style={{fontSize: 38, fontWeight: 800, lineHeight: 1.2}}>How many times did you copy a number out of your ERP this week?</div>
    <Rise a={cam('lo_36', 'Put it in')} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 20, padding: '16px 20px', borderRadius: 18, background: C.blueSoft}}>
      <MessageSquareText size={38} color={C.blue} /><div style={{fontSize: 32, fontWeight: 800, color: C.blue}}>Put it in the comments</div>
    </Rise>
  </Tag>
);
const NextMonth: React.FC = () => {
  const t = useT();
  const a = cam('lo_37', 'close to zero');
  const n = Math.round(interpolate(t, [a - 0.3, a + 0.6], [23, 0], {...clamp, easing: ease}));
  return (
    <Tag a={cam('lo_37', 'Now picture')} b={E('lo_38')} y={260} w={600}>
      <Kick>Next month</Kick>
      <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -6, color: n === 0 ? C.green : C.navy, lineHeight: 1}}>{n === 0 ? '≈ 0' : n}</div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.slate}}>copies, because your agent does it</div>
      <Rise a={cam('lo_38', 'the person')} style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 14}}>
        <Users size={36} color={C.blue} /><div style={{fontSize: 32, fontWeight: 800}}>You&apos;re the one at your company who knows how</div>
      </Rise>
    </Tag>
  );
};
const BlueprintTag: React.FC = () => (
  <Tag a={cam('lo_39', 'ERP Agent Blueprint')} b={E('lo_39')} y={260} w={620} pad="20px">
    <div style={{width: '100%', aspectRatio: '2461 / 1272', borderRadius: 16, overflow: 'hidden'}}>
      <Img src={staticFile('about_assets/blueprint_banner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  </Tag>
);
/** lo_41 (review: no Classroom -> Blueprint -> Unlock steps): one plain line. */
const UnlockPath: React.FC = () => (
  <Tag a={cam('lo_41', 'Open')} b={E('lo_41')} y={300} w={620} dark>
    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
      <IconBox color={C.green} size={80}><LockOpen size={46} /></IconBox>
      <div><div style={{fontSize: 38, fontWeight: 800, lineHeight: 1.1}}>Unlock The ERP Agent Blueprint</div><div style={{fontSize: 26, fontWeight: 700, color: '#86EFAC', marginTop: 6}}>Agentic SCM paid tier</div></div>
    </div>
  </Tag>
);
const BuildIt: React.FC = () => (
  <Tag a={cam('lo_42', 'Now build')} b={E('lo_42', 0.05)} y={290} w={600} blue pad="30px 38px">
    <div style={{fontSize: 70, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, textTransform: 'uppercase'}}>Build the <span style={{color: '#FACC15'}}>agent</span><br />that does it<br />for you.</div>
  </Tag>
);

/** Windows (global s) where the presenter sits in the right-hand side frame. */
export const SIDE_WINDOWS: [number, number][] = [
  [takeStart('lo_13'), takeEnd('lo_20')],
  [takeStart('lo_21'), takeEnd('lo_28')],
];
/** Full-screen kinetic line on "Upgrade to Agentic SCM paid tier and build Stocky yourself". */
export const KINETIC = () => ({a: takeStart('lo_40'), b: takeEnd('lo_40') - 0.04, lines: [
  [{txt: 'Upgrade', at: cam('lo_40', 'Upgrade'), color: BLUE_LIGHT}, {txt: 'to the', at: cam('lo_40', 'to')}],
  [{txt: 'Agentic SCM', at: cam('lo_40', 'Agentic')}, {txt: 'paid tier', at: cam('lo_40', 'paid'), color: '#86EFAC'}],
  [{txt: '& build', at: cam('lo_40', 'build')}, {txt: 'Stocky', at: cam('lo_40', 'Stocky'), color: '#FCD34D'}, {txt: 'yourself', at: cam('lo_40', 'yourself')}],
]});

export const CamGfx: React.FC = () => (
  <>
    <Sarah /><CopyChain /><TwelveHours /><PhoneNotif /><AgentErp /><NameBar /><TalkBuild /><Learn /><Voted /><OneJob />
    <ThreeThings /><Hours />
    <NotForMe /><ExcelStocky /><Analogies /><SafeErp /><AnyErp /><FourHours />
    <Comments /><NextMonth /><BlueprintTag /><UnlockPath /><BuildIt />
  </>
);
export {AlertTriangle, Sparkles, User};
