/** Short intro PORTRAIT (generated from CamGfx.tsx: cards centred in a 900-px layer, scaled 1.2x above the presenter). Short intro: word-pinned graphics over the on-camera takes (so_1 .. so_7), same look as the free lesson's CamGfx. */
import React from 'react';
import {Img, interpolate, staticFile} from 'remotion';
import {Bot, Boxes, ClipboardList, Copy, FileSpreadsheet, Mail, PackageSearch, ShieldCheck, Truck, Users} from 'lucide-react';
import {C} from '../theme';
import {Logo} from '../components/Logo';
import {cam, takeEnd, takeStart} from './timeline';
import {BLUE_LIGHT, clamp, ease, IconBox, Kick, Rise, SkoolWord, Tag, useT} from './ui';

const E = (take: string, pad = 0.1) => takeEnd(take) - pad;
const PY = 70;

/** so_1 "Sarah is a procurement manager": persona card (Unsplash portrait, as in the long intro's faces/). */
const Persona: React.FC = () => (
  <Tag a={Math.max(0.1, cam('so_1', 'Sarah') - 0.2)} b={cam('so_1', 'copying') - 0.2} y={PY} x={110} w={680} pad="24px 26px">
    <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{width: 170, height: 170, borderRadius: 30, overflow: 'hidden', flexShrink: 0, boxShadow: '0 0 0 5px #DBEAFE'}}>
        <Img src={staticFile('faces/sarah.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div>
        <div style={{fontSize: 54, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1}}>Sarah</div>
        <Rise a={cam('so_1', 'procurement')}>
          <div style={{display: 'inline-block', marginTop: 12, padding: '8px 16px', borderRadius: 12, background: C.blue, color: C.white, fontSize: 28, fontWeight: 800}}>Procurement Manager</div>
        </Rise>
        <Rise a={cam('so_1', 'procurement') + 0.25}><div style={{fontSize: 24, fontWeight: 700, color: C.slate, marginTop: 10}}>BrightLeaf Supplies · distributor</div></Rise>
      </div>
    </div>
    <div style={{display: 'flex', gap: 12, marginTop: 20}}>
      {[[<Boxes size={28} key="i" />, 'Stock', C.navy], [<Truck size={28} key="i" />, 'Suppliers', C.amber], [<ClipboardList size={28} key="i" />, 'Purchase orders', C.green]].map(([icon, label, color], i) => (
        <Rise key={i} a={cam('so_1', 'manager') + i * 0.15} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px 8px 8px', borderRadius: 14, background: '#F1F5F9'}}>
          <IconBox color={color as string} size={44}>{icon}</IconBox><div style={{fontSize: 24, fontWeight: 800}}>{label}</div>
        </Rise>
      ))}
    </div>
  </Tag>
);

const TwelveHours: React.FC = () => {
  const t = useT();
  const a = cam('so_1', 'copying');
  const n = Math.round(interpolate(t, [a, cam('so_1', 'numbers') + 0.3], [0, 12], {...clamp, easing: ease}));
  const row = (at: number, icon: React.ReactNode, color: string, label: string) => (
    <Rise a={at} dx={-20} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 12}}>
      <IconBox color={color} size={54}>{icon}</IconBox><div style={{fontSize: 32, fontWeight: 800}}>{label}</div>
    </Rise>
  );
  return (
    <Tag a={a - 0.15} b={E('so_1')} y={PY} x={170} w={560}>
      <div style={{fontSize: 140, fontWeight: 900, letterSpacing: -6, color: C.red, lineHeight: 1}}>{n} h</div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.slate, marginBottom: 6}}>every week, copying numbers</div>
      {row(cam('so_1', 'ERP'), <PackageSearch size={32} />, C.navy, 'Out of the ERP')}
      {row(cam('so_1', 'Excel'), <FileSpreadsheet size={32} />, C.green, 'Into Excel')}
      {row(cam('so_1', 'emails'), <Mail size={32} />, C.red, 'Into emails')}
    </Tag>
  );
};

const DayAndHalf: React.FC = () => (
  <Tag a={cam('so_2', 'a day and a half')} b={E('so_2')} y={PY} x={150} w={600}>
    <div style={{fontSize: 92, fontWeight: 900, letterSpacing: -3, color: C.red, lineHeight: 1}}>1½ days</div>
    <div style={{fontSize: 32, fontWeight: 700, color: C.slate, marginTop: 8}}>every single week</div>
    <Rise a={cam('so_2', 'copy')} style={{marginTop: 18}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800, color: C.red}}><Copy size={34} /> just copy-pasting</div>
    </Rise>
  </Tag>
);

const WatchAgent: React.FC = () => (
  <Tag a={cam('so_3', 'an AI') - 0.3} b={E('so_3', 0.05)} y={PY} x={170} w={560} dark>
    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
      <IconBox color={C.blue} size={86}><Bot size={52} /></IconBox>
      <div><div style={{fontSize: 44, fontWeight: 900}}>Meet Stocky</div><div style={{fontSize: 26, fontWeight: 700, color: BLUE_LIGHT}}>an AI agent, working live</div></div>
    </div>
  </Tag>
);

const NoCode: React.FC = () => (
  <Tag a={cam('so_4', 'No code')} b={E('so_4')} y={PY} x={150} w={600}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <IconBox color={C.green} size={72}><ShieldCheck size={44} /></IconBox><div style={{fontSize: 56, fontWeight: 900}}>No code</div>
    </div>
    <Rise a={cam('so_4', 'If you can use')} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22}}>
      <Logo name="sheets" w={56} /><div style={{fontSize: 38, fontWeight: 800}}>Can use Excel?</div>
    </Rise>
    <Rise a={cam('so_4', 'you can build')} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 14}}>
      <IconBox color={C.blue} size={56}><Bot size={34} /></IconBox><div style={{fontSize: 38, fontWeight: 900, color: C.blue}}>You can build Stocky</div>
    </Rise>
  </Tag>
);

const Blueprint: React.FC = () => (
  <Tag a={cam('so_5', 'every step')} b={E('so_5')} y={PY} x={140} w={620} pad="20px">
    <div style={{width: '100%', aspectRatio: '2461 / 1272', borderRadius: 16, overflow: 'hidden'}}>
      <Img src={staticFile('about_assets/blueprint_banner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    <Rise a={cam('so_5', 'ERP Agent Blueprint')} style={{marginTop: 16, padding: '0 8px'}}>
      <Kick>Every step, shown on screen</Kick>
    </Rise>
  </Tag>
);

/** so_7: the public Agentic SCM About page on Skool (logged-out capture, price hidden). Wide + short: stays above the cap. */
const Community: React.FC = () => (
  <Tag a={takeStart('so_7') + 0.1} b={E('so_7', 0.05)} y={PY} x={80} w={740} pad="16px">
    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 330, aspectRatio: '1540 / 1328', borderRadius: 14, overflow: 'hidden', border: '1px solid #E2E8F0', flexShrink: 0}}>
        <Img src={staticFile('cap/skool_crop.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div>
        <IconBox color={C.green} size={60}><Users size={36} /></IconBox>
        <div style={{fontSize: 40, fontWeight: 900, lineHeight: 1.1, marginTop: 16}}>Agentic SCM</div>
        <div style={{fontSize: 32, fontWeight: 800, marginTop: 6}}><span style={{color: C.slate}}>on</span> <SkoolWord /></div>
        <div style={{fontSize: 24, fontWeight: 700, color: C.slate, marginTop: 10}}>Join the community</div>
      </div>
    </div>
  </Tag>
);

/** Full-screen kinetic line on "Upgrade to the Agentic SCM paid tier and build Stocky yourself" (as lo_40 in the long). */
export const KINETIC = () => ({a: takeStart('so_6'), b: takeEnd('so_6') - 0.04, lines: [
  [{txt: 'Upgrade', at: cam('so_6', 'Upgrade'), color: BLUE_LIGHT}],
  [{txt: 'to the', at: cam('so_6', 'to')}],
  [{txt: 'Agentic SCM', at: cam('so_6', 'Agentic')}],
  [{txt: 'paid tier', at: cam('so_6', 'paid'), color: '#86EFAC'}],
  [{txt: '& build', at: cam('so_6', 'build')}],
  [{txt: 'Stocky', at: cam('so_6', 'Stocky'), color: '#FCD34D'}],
  [{txt: 'yourself', at: cam('so_6', 'yourself')}],
]});

export const PortraitGfx: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 900, height: 1600, transform: 'scale(1.2)', transformOrigin: '0 0'}}>
    <Persona /><TwelveHours /><DayAndHalf /><WatchAgent />
    <NoCode /><Blueprint /><Community />
  </div>
);
