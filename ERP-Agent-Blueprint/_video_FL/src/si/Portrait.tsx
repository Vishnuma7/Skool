/**
 * Agentic SCM — short intro, PORTRAIT 1080x1920 (Reels / Shorts / LinkedIn). Same timeline, voice, music and SFX as the
 * landscape ShortIntro. Presenter sits in the lower ~60%, cards above (PortraitGfx), captions above the platform UI.
 * The demo uses zoomed crops of the real captures (the full browser window is unreadable at phone width).
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, getInputProps, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Video} from 'remotion';
import {Bot, CheckCircle2, Clock, FileText, ListChecks, Mail, MessageCircle, MessageSquareText, ShieldCheck, Sparkles, Truck} from 'lucide-react';
import {C} from '../theme';
import {Logo} from '../components/Logo';
import {rr} from '../screen/kit5';
import {CAM_SPEED, FPS, Piece, PIECES, seg, SEG_LIST, SPEECH_END, takeStart, TOTAL_FRAMES, voAt, voEnd} from './timeline';
import {base, BLUE_LIGHT, BrandBug, Captions, clamp, EndCard, IconBox, Kick, Kinetic, LightBg, popAt, Rise, ScreenBg, useT} from './ui';
import {KINETIC, PortraitGfx} from './PortraitGfx';
import {PortraitDemoV2} from './PortraitDemo';
import {SkoolWord} from './ui';
import {MUSIC_VOL, SFX_LIST, SFX_VOL, VO_KEYS_LIST} from './ShortIntro';

const HTML5 = Boolean((getInputProps() as {html5?: boolean}).html5);
export const PW = 1080, PH = 1920;
const ease = Easing.inOut(Easing.cubic);
type Rect = {x: number; y: number; w: number; h: number};

// ---------------------------------------------------------------- presenter (lower part of the frame)
const VW = 2500, VH = VW * 9 / 16;           // keyed 16:9 cut-out, scaled so you fill the lower ~60%
const VX = PW / 2 - VW * 0.465, VY = PH - VH;
const PUNCH = [1.0, 1.08, 1.03, 1.12, 1.05, 1.1];
const WHIPS = [takeStart('so_1'), takeStart('so_3'), takeStart('so_4'), takeStart('so_7')];
const PieceVideo: React.FC<{p: Piece; gi: number}> = ({p, gi}) => {
  const lf = useCurrentFrame();
  const g = (p.f0 + lf) / FPS;
  let s = PUNCH[gi % PUNCH.length] * (1 + 0.03 * (lf / Math.max(1, p.f1 - p.f0)));
  let blur = 0;
  for (const w of WHIPS) if (g >= w && g < w + 0.3) { const k = interpolate(g, [w, w + 0.24], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)}); s *= 1 + 0.14 * k; blur = 7 * k; }
  const dur = p.f1 - p.f0;
  return (
    <>
      {React.createElement((HTML5 ? Video : OffthreadVideo) as React.FC<any>, {...(HTML5 ? {} : {transparent: true}), muted: true, playbackRate: CAM_SPEED, src: staticFile(`fl/${p.take}.webm`),
        startFrom: Math.round(p.a * FPS), style: {position: 'absolute', left: VX, top: VY, width: VW, height: VH, transform: `scale(${s})`, transformOrigin: '46.5% 30%',
          filter: blur > 0.2 ? `blur(${blur}px)` : undefined}})}
      <Audio src={staticFile(`fl/${p.take}.wav`)} startFrom={Math.round(p.a * FPS)} playbackRate={CAM_SPEED} volume={(f) => Math.min(1, (f + 1) / 3, (dur - f) / 3)} />
    </>
  );
};
const Presenter: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    {PIECES.map((p, i) => (
      <Sequence key={`${p.take}-${p.idx}`} from={p.f0} durationInFrames={Math.max(1, p.f1 - p.f0)} layout="none"><PieceVideo p={p} gi={i} /></Sequence>
    ))}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- demo: zoomed crops of the real captures
const CW = 980;                                   // crop card width on screen
const CX = (PW - CW) / 2;
type Box = {r: Rect | null | undefined; a: number; b: number; color?: string; pad?: number};
/** One capture, cropped to `r` (page px, 1920x1080 space) and scaled to CW; overlays/boxes are in page px. */
const Crop: React.FC<{shot: string; r: Rect; top: number; boxes?: Box[]; children?: React.ReactNode; label?: React.ReactNode}> = ({shot, r, top, boxes = [], children, label}) => {
  const t = useT();
  const k = CW / r.w;
  return (
    <div style={{position: 'absolute', left: CX, top, width: CW}}>
      {label && <div style={{...base, display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 800, color: '#CBD5E1', marginBottom: 14}}>{label}</div>}
      <div style={{position: 'relative', width: CW, height: r.h * k, borderRadius: 24, overflow: 'hidden', background: C.white, boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 0 3px rgba(255,255,255,0.14)'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${k}) translate(${-r.x}px, ${-r.y}px)`, transformOrigin: '0 0'}}>
          <Img src={staticFile(`cap/${shot}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
          {children}
          {boxes.map((b, i) => {
            if (!b.r || t < b.a - 0.05 || t > b.b + 0.35) return null;
            const p = popAt(t, b.a, 14);
            const o = interpolate(t, [b.b, b.b + 0.3], [1, 0], clamp);
            const pad = b.pad ?? 6, col = b.color ?? '#FACC15';
            return <div key={i} style={{position: 'absolute', left: b.r.x - pad, top: b.r.y - pad, width: b.r.w + 2 * pad, height: b.r.h + 2 * pad, borderRadius: 10 / k * 0.8,
              border: `${4 / k}px solid ${col}`, boxShadow: `0 0 ${18 / k}px ${col}99`, opacity: Math.min(p, o), transform: `scale(${1.04 - 0.04 * p})`}} />;
          })}
        </div>
      </div>
    </div>
  );
};
/** Scene wrapper: fades/slides in at a, out at b. */
const Scene: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  if (t < a - 0.05 || t > b + 0.4) return null;
  const p = popAt(t, a, 16);
  const o = interpolate(t, [b, b + 0.3], [1, 0], clamp);
  return <AbsoluteFill style={{opacity: Math.min(p, o), transform: `translateY(${(1 - p) * 40}px)`}}>{children}</AbsoluteFill>;
};
/** Info card under a crop. */
const Card: React.FC<{a: number; top: number; icon: React.ReactNode; title: string; body: string; accent: string}> = ({a, top, icon, title, body, accent}) => {
  const t = useT();
  if (t < a - 0.05) return null;
  const p = popAt(t, a, 14);
  return (
    <div style={{...base, position: 'absolute', left: CX + 40, top, width: CW - 80, padding: '26px 30px', borderRadius: 26, background: C.white, border: `4px solid ${accent}`,
      boxShadow: '0 24px 60px rgba(0,0,0,0.45)', opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.95 + 0.05 * p})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 900}}>{icon}{title}</div>
      <div style={{fontSize: 30, fontWeight: 600, color: C.slate, marginTop: 8, lineHeight: 1.3}}>{body}</div>
    </div>
  );
};
const Thinking: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  const p = popAt(t, a, 14);
  return (
    <div style={{position: 'absolute', left: 560, top: 905, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 14, background: '#F1F5F9',
      border: '1px solid #E2E8F0', opacity: p, fontFamily: base.fontFamily}}>
      <div style={{fontSize: 17, fontWeight: 600, color: '#475569'}}>Stocky is thinking</div>
      <div style={{display: 'flex', gap: 5}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 7, height: 7, borderRadius: 4, background: '#64748B', opacity: 0.35 + 0.65 * Math.max(0, Math.sin((t - a) * 7 - i * 0.9))}} />)}</div>
    </div>
  );
};

/** The run as a vertical n8n-style flow: question -> Stocky -> tools (2x2) -> answer. */
const G = '#22C55E';
const PortraitFlow: React.FC<{a: number; b: number; stock: number; rules: number; sup: number; reply: number}> = ({a, b, stock, rules, sup, reply}) => {
  const t = useT();
  const chatOn = a + 0.15, agentOn = a + 0.55;
  const ring = (on: number) => t >= on ? `0 0 0 4px ${G}, 0 0 ${24 * popAt(t, on, 11)}px ${G}99` : '0 0 0 3px #CBD5E1';
  const Check: React.FC<{on: number}> = ({on}) => t >= on ? <div style={{position: 'absolute', right: -8, bottom: -8, width: 40, height: 40, borderRadius: 20, background: G,
    border: '4px solid #0B1220', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${popAt(t, on, 12)})`}}><CheckCircle2 size={24} color={C.white} /></div> : null;
  const TOOLS = [
    {x: 300, y: 820, label: 'Claude', sub: 'the brain', on: agentOn + 0.2, icon: <Logo name="claude_mark" w={60} />},
    {x: 780, y: 820, label: 'Live stock', sub: 'Odoo', on: Math.max(agentOn + 0.25, stock), icon: <Logo name="odoo_mark" w={66} />},
    {x: 300, y: 1120, label: 'Reorder points', sub: 'Odoo', on: rules, icon: <ListChecks size={56} color={C.odoo} />},
    {x: 780, y: 1120, label: 'Suppliers', sub: 'Odoo', on: sup, icon: <Truck size={56} color={C.odoo} />},
  ];
  const AY = 520, AH = 150, ax = PW / 2, ay = AY + AH;
  const Dot: React.FC<{on: number; x1: number; y1: number; x2: number; y2: number}> = ({on, x1, y1, x2, y2}) => {
    const k = interpolate(t, [on - 0.45, on], [0, 1], clamp);
    if (k <= 0 || k >= 1) return null;
    return <circle cx={x1 + (x2 - x1) * k} cy={y1 + (y2 - y1) * k} r={10} fill={G} />;
  };
  return (
    <Scene a={a} b={b}>
      <div style={{position: 'absolute', left: 90, top: 150}}><Kick color={BLUE_LIGHT}>What Stocky just did</Kick></div>
      <svg width={PW} height={PH} style={{position: 'absolute', inset: 0}}>
        <line x1={ax} y1={400} x2={ax} y2={AY} stroke={t >= agentOn ? G : '#475569'} strokeWidth={5} />
        <line x1={PW - 150} y1={AY + AH / 2} x2={PW - 150} y2={1330} stroke="none" />
        {TOOLS.map((tl) => <path key={tl.label} d={`M ${ax} ${ay} C ${ax} ${ay + 70}, ${tl.x} ${tl.y - 145}, ${tl.x} ${tl.y - 75}`} fill="none" stroke={t >= tl.on ? G : '#475569'} strokeWidth={4} strokeDasharray="10 10" />)}
        <Dot on={agentOn} x1={ax} y1={400} x2={ax} y2={AY} />
        {TOOLS.slice(1).map((tl) => <Dot key={tl.label} on={tl.on} x1={ax} y1={ay} x2={tl.x} y2={tl.y - 75} />)}
      </svg>
      <div style={{...base, position: 'absolute', left: ax - 300, top: 250, width: 600, height: 150, borderRadius: 30, background: C.white, boxShadow: ring(chatOn), display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px'}}>
        <MessageSquareText size={58} color={C.navy} /><div style={{fontSize: 30, fontWeight: 800, lineHeight: 1.2}}>What&apos;s running low?</div><Check on={chatOn + 0.3} />
      </div>
      <div style={{...base, position: 'absolute', left: ax - 240, top: AY, width: 480, height: AH, borderRadius: 30, background: C.white, boxShadow: ring(agentOn), display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px'}}>
        <IconBox color={C.blue} size={92}><Bot size={58} /></IconBox>
        <div><div style={{fontSize: 42, fontWeight: 900}}>Stocky</div><div style={{fontSize: 24, fontWeight: 700, color: C.slate}}>AI Agent</div></div><Check on={reply + 0.2} />
      </div>
      {TOOLS.map((tl) => (
        <div key={tl.label} style={{...base, position: 'absolute', left: tl.x - 160, top: tl.y - 75, width: 320, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{position: 'relative', width: 150, height: 150, borderRadius: 75, background: C.white, boxShadow: ring(tl.on), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{tl.icon}<Check on={tl.on + 0.3} /></div>
          <div style={{marginTop: 16, fontSize: 34, fontWeight: 900, color: t >= tl.on ? C.white : '#94A3B8'}}>{tl.label}</div>
          <div style={{fontSize: 24, fontWeight: 700, color: '#64748B'}}>{tl.sub}</div>
        </div>
      ))}
      {t >= reply - 0.05 && (
        <Rise a={reply} style={{...base, position: 'absolute', left: ax - 330, top: 1390, width: 660, padding: '22px 28px', borderRadius: 26, background: C.white, boxShadow: `0 0 0 4px ${G}, 0 20px 50px rgba(0,0,0,0.4)`,
          display: 'flex', alignItems: 'center', gap: 18}}>
          <MessageCircle size={52} color={G} /><div><div style={{fontSize: 34, fontWeight: 900}}>Answer in chat</div><div style={{fontSize: 26, fontWeight: 700, color: C.green}}>4 products are low</div></div>
        </Rise>
      )}
    </Scene>
  );
};

const PortraitDemo: React.FC = () => {
  const s = seg('demo');
  const a = s.t0 + 0.25;
  const runAt = voEnd('S_01') + 0.1;
  const rd = voAt('S_02', 'reads'), fd = voAt('S_02', 'finds');
  const flowA = runAt + 1.2, flowB = fd + 0.7;
  const s3 = voAt('S_03') - 0.25;
  const nothingAt = voAt('S_03', 'but nothing');
  const approveAt = voAt('S_03', 'clicks Approve') + 0.35;
  const rfqAt = voAt('S_04', 'Order drafted'), logAt = voAt('S_04', 'decision logged');
  const rfqStart = Math.min(rfqAt - 0.1, approveAt + 1.7);
  const end = s.t1 - 0.2;
  const chatR = {x: 85, y: 965, w: 520, h: 110};      // the message box
  const askR = {x: 540, y: 780, w: 620, h: 200};      // question bubble + thinking
  const t = useT();
  return (
    <>
      <Scene a={a} b={runAt}>
        <Crop shot="k_q1_typed" r={chatR} top={600} label={<><Logo name="n8n_mark" w={34} /> Stocky · n8n chat</>}
          boxes={[{r: rr('k_q1_typed', 'input'), a: voAt('S_01', 'what'), b: runAt, pad: 12}]} />
      </Scene>
      <Scene a={runAt} b={flowA}>
        <Crop shot="k_q1_running" r={askR} top={560} label={<><Logo name="n8n_mark" w={34} /> Stocky · n8n chat</>}><Thinking a={runAt + 0.1} /></Crop>
      </Scene>
      <PortraitFlow a={flowA - 0.3} b={flowB} stock={rd + 0.15} rules={voAt('S_02', 'ERP') + 0.1} sup={voAt('S_02', 'ERP') + 0.7} reply={fd - 0.2} />
      <Scene a={flowB} b={s3}>
        <Crop shot="k_q1_reply" r={{x: 70, y: 575, w: 600, h: 280}} top={380} label={<><Logo name="n8n_mark" w={34} /> Stocky&apos;s answer</>}
          boxes={[{r: {x: 82, y: 624, w: 582, h: 221}, a: flowB + 0.3, b: s3, pad: 6}]} />
        <Card a={flowB + 0.5} top={380 + 280 * (CW / 600) + 110} icon={<Sparkles size={40} color={C.amber} />} title="4 products low" accent={C.amber}
          body="Found in seconds, each with a supplier and a suggested quantity." />
      </Scene>
      <Scene a={s3} b={nothingAt - 0.1}>
        <Crop shot="k_q2_typed" r={chatR} top={600} label={<><Logo name="n8n_mark" w={34} /> Stocky · n8n chat</>}
          boxes={[{r: rr('k_q2_typed', 'input'), a: s3 + 0.15, b: nothingAt - 0.15, pad: 12}]} />
      </Scene>
      <Scene a={nothingAt - 0.1} b={rfqStart}>
        <Crop shot="g_email" r={{x: 880, y: 210, w: 540, h: 430}} top={250} label={<><Logo name="gmail" w={34} /> Stocky: approve PO for 780 safety gloves?</>}
          boxes={[{r: {x: 925, y: 236, w: 450, h: 380}, a: nothingAt + 0.1, b: voAt('S_03', 'clicks Approve') - 0.1, pad: 6},
            {r: rr('g_email', 'approve'), a: voAt('S_03', 'clicks Approve') - 0.1, b: rfqStart, pad: 8, color: G}]}>
          {t >= approveAt && t < approveAt + 0.6 && (() => { const k = (t - approveAt) / 0.6; return (
            <div style={{position: 'absolute', left: 1243 - 40 * (0.4 + k), top: 569 - 40 * (0.4 + k), width: 80 * (0.4 + k), height: 80 * (0.4 + k), borderRadius: '50%', border: `4px solid ${G}`, opacity: 1 - k}} />); })()}
        </Crop>
        <Card a={nothingAt + 0.2} top={250 + 430 * (CW / 540) + 110} icon={<ShieldCheck size={40} color={C.green} />} title="You stay in charge" accent={C.green}
          body="Nothing is sent to the supplier until Sarah clicks Approve." />
      </Scene>
      <Scene a={rfqStart} b={logAt - 0.1}>
        <Crop shot="o_rfq" r={{x: 20, y: 170, w: 640, h: 120}} top={520} label={<><Logo name="odoo_mark" w={34} /> Odoo · draft order created</>}
          boxes={[{r: rr('o_rfq', 'vendor'), a: rfqAt + 0.15, b: logAt - 0.1, pad: 6}]} />
        <Rise a={rfqStart + 0.3} style={{...base, position: 'absolute', left: CX + 40, top: 520 + 120 * (CW / 640) + 110, width: CW - 80, padding: '26px 30px', borderRadius: 26, background: C.white, boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 36, fontWeight: 900}}><FileText size={40} color={C.odoo} /> Request for Quotation</div>
          <div style={{fontSize: 32, fontWeight: 700, color: C.slate, marginTop: 10, lineHeight: 1.35}}>780 × Industrial Safety Gloves<br />SafeHands Co. · <b style={{color: C.navy}}>$1,872.00</b></div>
        </Rise>
      </Scene>
      <Scene a={logAt - 0.1} b={end}>
        <Crop shot="k_sheet_after" r={{x: 60, y: 236, w: 700, h: 280}} top={450} label={<><Logo name="sheets" w={34} /> Stocky Decision Log · new row</>}
          boxes={[{r: {x: 69, y: 473, w: 686, h: 26}, a: logAt + 0.15, b: end, pad: 3, color: G}]} />
        <Card a={voAt('S_04', 'Under a minute')} top={450 + 280 * (CW / 700) + 110} icon={<Clock size={40} color={C.blue} />} title="Under a minute" accent={C.blue}
          body="Instead of half a morning." />
      </Scene>
      <Mail size={0} />
    </>
  );
};

// ---------------------------------------------------------------- composition
const scr = SEG_LIST.filter((s) => s.kind === 'scr');
const camSegs = SEG_LIST.filter((s) => s.kind === 'cam');
const KIN = KINETIC();
const screenAmount = (t: number) => Math.max(0, ...scr.map((s) => Math.min(
  interpolate(t, [s.t0 - 0.15, s.t0 + 0.3], [0, 1], {...clamp, easing: ease}),
  interpolate(t, [s.t1 - 0.3, s.t1 + 0.1], [1, 0], {...clamp, easing: ease}))));
const bugHidden = (t: number) => !camSegs.some((s) => t >= s.t0 && t < s.t1) || (t >= KIN.a && t < KIN.b) || t >= SPEECH_END;
const capHidden = (t: number) => (t >= KIN.a && t < KIN.b) || t >= SPEECH_END - 0.02;

export const ShortIntroPortrait: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    <LightBg />
    <ScreenBg amount={screenAmount} />
    <Presenter />
    <PortraitGfx />
    <PortraitDemoV2 />
    <Captions hide={capHidden} bottom={400} size={58} />
    <Kinetic {...KIN} size={118} />
    <AbsoluteFill style={{transform: 'scale(1.25)'}}><EndCard a={SPEECH_END} line={<>Join the Agentic SCM community on <span style={{background: C.white, borderRadius: 8, padding: '0 8px'}}><SkoolWord /></span></>} /></AbsoluteFill>
    <Audio src={staticFile('fl/bed.wav')} volume={MUSIC_VOL} />
    {VO_KEYS_LIST.map((k) => (
      <Sequence key={k} from={Math.round(voAt(k) * FPS)} durationInFrames={Math.round((voEnd(k) - voAt(k)) * FPS) + 15} layout="none">
        <Audio src={staticFile(`vo_short/${k}.mp3`)} />
      </Sequence>
    ))}
    {SFX_LIST.map((s, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${s.kind}.wav`)} volume={s.vol ?? SFX_VOL[s.kind]} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
export const PORTRAIT_FRAMES = TOTAL_FRAMES;
