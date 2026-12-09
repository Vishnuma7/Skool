/** Short intro thumbnails (LinkedIn / YouTube): landscape 1920×1080 and portrait 1080×1920, in the course banner style. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, INTER} from '../theme';
import {StockyBot} from '../components/Art';

const ME = staticFile('about_assets/me_cutout.png');
const ME_AR = 662 / 741; // cut-out width / height (right edge is the photo's straight edge: keep it flush right)
const BLUE = '#1D4ED8';

const Bg: React.FC<{diag: string; stripe: string; glow: React.CSSProperties}> = ({diag, stripe, glow}) => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #F8FAFF 0%, #EAF0FB 60%, #DCE6F8 100%)'}} />
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(15,23,42,0.07) 2px, transparent 2px)', backgroundSize: '40px 40px'}} />
    <AbsoluteFill style={{clipPath: stripe, background: 'rgba(37,99,235,0.16)'}} />
    <AbsoluteFill style={{clipPath: diag, background: 'linear-gradient(160deg, #2563EB 0%, #1E3A8A 100%)'}} />
    <div style={{position: 'absolute', borderRadius: '50%', background: 'radial-gradient(circle, rgba(147,197,253,0.55) 0%, rgba(147,197,253,0) 65%)', ...glow}} />
  </>
);

const Pill: React.FC<{children: React.ReactNode; size: number}> = ({children, size}) => (
  <div style={{display: 'inline-block', background: BLUE, color: C.white, fontSize: size, fontWeight: 800, fontStyle: 'italic',
    padding: '10px 34px', transform: 'skewX(-12deg)', boxShadow: '0 12px 30px rgba(29,78,216,0.35)'}}>
    <div style={{transform: 'skewX(12deg)'}}>{children}</div>
  </div>
);

/** "12 HOURS" struck through in red. */
const Struck: React.FC<{children: React.ReactNode; w: number}> = ({children, w}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    {children}
    <span style={{position: 'absolute', left: -8, right: -8, top: '50%', height: w, marginTop: -w / 2, background: C.red, borderRadius: w, transform: 'rotate(-4deg)'}} />
  </span>
);

const Clock: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{flexShrink: 0}}>
    <circle cx="50" cy="50" r="44" fill={C.white} stroke={C.green} strokeWidth="9" />
    <line x1="50" y1="50" x2="50" y2="22" stroke={C.navyDeep} strokeWidth="8" strokeLinecap="round" />
    <line x1="50" y1="50" x2="70" y2="58" stroke={C.navyDeep} strokeWidth="8" strokeLinecap="round" />
    <circle cx="50" cy="50" r="6" fill={C.navyDeep} />
  </svg>
);

const Stack: React.FC<{size: number; gap: number}> = ({size, gap}) => (
  <div style={{display: 'flex', alignItems: 'center', gap}}>
    {['odoo', 'n8n', 'claude'].map((k) => (
      <div key={k} style={{height: size, padding: `0 ${size * 0.32}px`, borderRadius: size * 0.28, background: C.white, display: 'flex', alignItems: 'center',
        boxShadow: '0 8px 22px rgba(15,23,42,0.12)'}}>
        <Img src={staticFile(`logos/${k}.svg`)} style={{height: size * 0.5}} />
      </div>
    ))}
  </div>
);

const Me: React.FC<{h: number; right?: number; bottom?: number}> = ({h, right = 0, bottom = 0}) => (
  <Img src={ME} style={{position: 'absolute', right, bottom, height: h, width: h * ME_AR, filter: 'drop-shadow(0 24px 50px rgba(2,6,23,0.45))'}} />
);

export const ThumbLandscape: React.FC = () => (
  <AbsoluteFill style={{fontFamily: INTER, overflow: 'hidden'}}>
    <Bg diag="polygon(71% 0, 100% 0, 100% 100%, 54% 100%)" stripe="polygon(66% 0, 69% 0, 51% 100%, 48% 100%)"
      glow={{left: 1180, top: 40, width: 760, height: 760}} />
    <Me h={1010} />
    <div style={{position: 'absolute', left: 90, top: 66, color: C.navyDeep}}>
      <div style={{fontSize: 50, fontWeight: 900, letterSpacing: -1}}>AGENTIC SCM</div>
      <div style={{marginTop: 20}}><Pill size={44}>AI AGENT DEMO</Pill></div>
      <div style={{marginTop: 30, fontSize: 124, fontWeight: 900, lineHeight: 0.98, letterSpacing: -4, textTransform: 'uppercase'}}>
        <div><Struck w={14}>12 hours</Struck></div>
        <div>of copy-paste.</div>
        <div style={{color: BLUE}}>Now under</div>
        <div style={{color: BLUE}}>1 minute.</div>
      </div>
      <div style={{marginTop: 38, display: 'flex', alignItems: 'center', gap: 22}}>
        <Clock size={74} />
        <span style={{fontSize: 40, fontWeight: 800, color: C.navy}}>Meet Stocky, the AI agent</span>
        <span style={{background: C.green, color: C.white, padding: '8px 22px', borderRadius: 14, fontSize: 36, fontWeight: 800}}>NO CODE</span>
      </div>
      <div style={{marginTop: 30}}><Stack size={78} gap={18} /></div>
    </div>
  </AbsoluteFill>
);

export const ThumbPortrait: React.FC = () => (
  <AbsoluteFill style={{fontFamily: INTER, overflow: 'hidden'}}>
    <Bg diag="polygon(100% 50%, 100% 100%, 0 100%, 0 90%)" stripe="polygon(100% 45%, 100% 48%, 0 88%, 0 85%)"
      glow={{left: 140, top: 960, width: 900, height: 900}} />
    <Me h={1000} right={-10} />
    <div style={{position: 'absolute', left: 80, right: 60, top: 110, color: C.navyDeep}}>
      <div style={{fontSize: 52, fontWeight: 900, letterSpacing: -1}}>AGENTIC SCM</div>
      <div style={{marginTop: 22}}><Pill size={46}>AI AGENT DEMO</Pill></div>
      <div style={{marginTop: 34, fontSize: 114, fontWeight: 900, lineHeight: 0.98, letterSpacing: -4, textTransform: 'uppercase'}}>
        <div><Struck w={13}>12 hours</Struck></div>
        <div>of copy-paste.</div>
        <div style={{color: BLUE}}>Now under</div>
        <div style={{color: BLUE}}>1 minute.</div>
      </div>
      <div style={{marginTop: 36, display: 'flex', alignItems: 'center', gap: 20}}>
        <Clock size={76} />
        <span style={{fontSize: 38, fontWeight: 800, color: C.navy}}>Meet Stocky</span>
        <span style={{background: C.green, color: C.white, padding: '8px 22px', borderRadius: 14, fontSize: 38, fontWeight: 800}}>NO CODE</span>
      </div>
    </div>
  </AbsoluteFill>
);

/** Free lesson: Skool course cover (1460x752) and lesson / YouTube thumbnail (1920x1080).
 *  Dark green "Agentic SCM" theme + Stocky chat card, so it never looks like the blue paid course cover. */
const G = {bg0: '#03241A', bg1: '#0B4632', lime: '#B6F23E', limeDeep: '#84CC16', mint: '#D9F99D', card: '#FFFFFF'};

const GreenBg: React.FC<{glow: React.CSSProperties}> = ({glow}) => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(120% 120% at 80% 20%, ${G.bg1} 0%, ${G.bg0} 70%)`}} />
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(182,242,62,0.10) 2px, transparent 2px)', backgroundSize: '38px 38px'}} />
    <div style={{position: 'absolute', borderRadius: '50%', background: `radial-gradient(circle, rgba(182,242,62,0.38) 0%, rgba(182,242,62,0) 66%)`, ...glow}} />
  </>
);

const FreeBadge: React.FC<{s: number}> = ({s}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12 * s, background: G.lime, color: G.bg0, fontSize: 34 * s, fontWeight: 900,
    padding: `${8 * s}px ${24 * s}px`, borderRadius: 999, letterSpacing: 1 * s, boxShadow: '0 10px 30px rgba(182,242,62,0.35)'}}>
    <span style={{width: 14 * s, height: 14 * s, borderRadius: '50%', background: G.bg0}} />FREE LESSON
  </div>
);

const ChatCard: React.FC<{s: number}> = ({s}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18 * s}}>
    <div style={{flexShrink: 0}}><StockyBot size={120 * s} /></div>
    <div style={{display: 'flex', flexDirection: 'column', gap: 10 * s}}>
      <div style={{alignSelf: 'flex-start', background: 'rgba(255,255,255,0.12)', color: C.white, border: '1px solid rgba(255,255,255,0.25)',
        borderRadius: 18 * s, padding: `${8 * s}px ${18 * s}px`, fontSize: 26 * s, fontWeight: 600}}>"What's running low?"</div>
      <div style={{background: G.card, borderRadius: 18 * s, padding: `${12 * s}px ${18 * s}px`, display: 'flex', alignItems: 'center', gap: 16 * s,
        boxShadow: '0 16px 40px rgba(0,0,0,0.35)'}}>
        <div style={{fontSize: 24 * s, fontWeight: 700, color: C.navyDeep, lineHeight: 1.25}}>
          <div>4 items below reorder point</div>
          <div style={{color: C.green}}>Purchase order drafted ✓</div>
        </div>
        <div style={{background: C.green, color: C.white, fontWeight: 800, fontSize: 24 * s, padding: `${8 * s}px ${18 * s}px`, borderRadius: 12 * s}}>Approve</div>
      </div>
    </div>
  </div>
);

const FreeText: React.FC<{s: number}> = ({s}) => (
  <div style={{color: C.white}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 20 * s}}>
      <span style={{fontSize: 34 * s, fontWeight: 900, letterSpacing: -0.5, color: G.mint}}>AGENTIC SCM</span>
      <FreeBadge s={s} />
    </div>
    <div style={{marginTop: 24 * s, fontSize: 104 * s, fontWeight: 900, lineHeight: 0.98, letterSpacing: -4 * s, textTransform: 'uppercase'}}>
      <div>How AI agents</div>
      <div>connect to</div>
      <div style={{color: G.lime}}>your ERP.</div>
    </div>
    <div style={{marginTop: 30 * s}}><ChatCard s={s} /></div>
    <div style={{marginTop: 26 * s, fontSize: 30 * s, fontWeight: 800, color: G.mint, letterSpacing: 1 * s}}>9 MIN  •  LIVE DEMO  •  NO CODE</div>
  </div>
);

export const FreeCover: React.FC = () => (
  <AbsoluteFill style={{fontFamily: INTER, overflow: 'hidden'}}>
    <GreenBg glow={{left: 880, top: 40, width: 640, height: 640}} />
    <Me h={700} right={-6} />
    <div style={{position: 'absolute', left: 64, top: 112}}><FreeText s={0.72} /></div>
  </AbsoluteFill>
);

export const FreeThumb: React.FC = () => (
  <AbsoluteFill style={{fontFamily: INTER, overflow: 'hidden'}}>
    <GreenBg glow={{left: 1160, top: 60, width: 820, height: 820}} />
    <Me h={1000} />
    <div style={{position: 'absolute', left: 90, top: 190}}><FreeText s={0.98} /></div>
  </AbsoluteFill>
);
