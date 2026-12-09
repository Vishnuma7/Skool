/** Short intro: word-pinned graphics over the on-camera takes (so_1 .. so_7), same look as the free lesson's CamGfx. */
import React from 'react';
import {Img, interpolate, staticFile} from 'remotion';
import {Bot, Copy, FileSpreadsheet, Mail, PackageSearch, ShieldCheck, Users} from 'lucide-react';
import {C} from '../theme';
import {Logo} from '../components/Logo';
import {cam, takeEnd, takeStart} from './timeline';
import {BLUE_LIGHT, clamp, ease, IconBox, Kick, Rise, SkoolWord, Tag, useT} from './ui';

const E = (take: string, pad = 0.1) => takeEnd(take) - pad;

/** First ~2 s: the scroll-stopper line, big. */
const Headline: React.FC = () => (
  <Tag a={0.15} b={cam('so_1', '12 hours') - 0.3} x={60} y={300} w={560} blue pad="28px 34px">
    <div style={{fontSize: 58, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05}}>
      She loses <span style={{color: '#FACC15'}}>12 hours</span> a week to copy-paste.
    </div>
  </Tag>
);

const TwelveHours: React.FC = () => {
  const t = useT();
  const a = cam('so_1', '12 hours');
  const n = Math.round(interpolate(t, [a, a + 0.7], [0, 12], {...clamp, easing: ease}));
  const row = (at: number, icon: React.ReactNode, color: string, label: string) => (
    <Rise a={at} dx={-20} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 12}}>
      <IconBox color={color} size={54}>{icon}</IconBox><div style={{fontSize: 32, fontWeight: 800}}>{label}</div>
    </Rise>
  );
  return (
    <Tag a={cam('so_1', '12 hours') - 0.15} b={E('so_1')} y={230} w={560}>
      <div style={{fontSize: 140, fontWeight: 900, letterSpacing: -6, color: C.red, lineHeight: 1}}>{n} h</div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.slate, marginBottom: 6}}>every week, copying numbers</div>
      {row(cam('so_1', 'ERP'), <PackageSearch size={32} />, C.navy, 'Out of the ERP')}
      {row(cam('so_1', 'Excel'), <FileSpreadsheet size={32} />, C.green, 'Into Excel')}
      {row(cam('so_1', 'emails'), <Mail size={32} />, C.red, 'Into emails')}
    </Tag>
  );
};

const DayAndHalf: React.FC = () => (
  <Tag a={cam('so_2', 'a day and a half')} b={E('so_2')} y={300} w={600}>
    <div style={{fontSize: 92, fontWeight: 900, letterSpacing: -3, color: C.red, lineHeight: 1}}>1½ days</div>
    <div style={{fontSize: 32, fontWeight: 700, color: C.slate, marginTop: 8}}>every single week</div>
    <Rise a={cam('so_2', 'copy')} style={{marginTop: 18}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800, color: C.red}}><Copy size={34} /> just copy-pasting</div>
    </Rise>
  </Tag>
);

const WatchAgent: React.FC = () => (
  <Tag a={cam('so_3', 'AI agent')} b={E('so_3', 0.05)} y={320} w={560} dark>
    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
      <IconBox color={C.blue} size={86}><Bot size={52} /></IconBox>
      <div><div style={{fontSize: 44, fontWeight: 900}}>Meet Stocky</div><div style={{fontSize: 26, fontWeight: 700, color: BLUE_LIGHT}}>an AI agent, working live</div></div>
    </div>
  </Tag>
);

const NoCode: React.FC = () => (
  <Tag a={cam('so_4', 'No code')} b={E('so_4')} y={270} w={600}>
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
  <Tag a={cam('so_5', 'every step')} b={E('so_5')} y={250} w={620} pad="20px">
    <div style={{width: '100%', aspectRatio: '2461 / 1272', borderRadius: 16, overflow: 'hidden'}}>
      <Img src={staticFile('about_assets/blueprint_banner.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    <Rise a={cam('so_5', 'ERP Agent Blueprint')} style={{marginTop: 16, padding: '0 8px'}}>
      <Kick>Every step, shown on screen</Kick>
    </Rise>
  </Tag>
);

/** so_7: the public Agentic SCM About page on Skool (logged-out capture, price hidden). */
const Community: React.FC = () => (
  <Tag a={takeStart('so_7') + 0.1} b={E('so_7', 0.05)} x={60} y={150} w={600} pad="16px">
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '4px 6px 14px'}}>
      <IconBox color={C.green} size={52}><Users size={30} /></IconBox>
      <div style={{fontSize: 30, fontWeight: 900}}>Agentic SCM <span style={{color: C.slate}}>on</span> <SkoolWord /></div>
    </div>
    <div style={{width: '100%', aspectRatio: '1540 / 1328', borderRadius: 14, overflow: 'hidden', border: '1px solid #E2E8F0'}}>
      <Img src={staticFile('cap/skool_crop.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  </Tag>
);

/** Full-screen kinetic line on "Upgrade to the Agentic SCM paid tier and build Stocky yourself" (as lo_40 in the long). */
export const KINETIC = () => ({a: takeStart('so_6'), b: takeEnd('so_6') - 0.04, lines: [
  [{txt: 'Upgrade', at: cam('so_6', 'Upgrade'), color: BLUE_LIGHT}, {txt: 'to the', at: cam('so_6', 'to')}],
  [{txt: 'Agentic SCM', at: cam('so_6', 'Agentic')}, {txt: 'paid tier', at: cam('so_6', 'paid'), color: '#86EFAC'}],
  [{txt: '& build', at: cam('so_6', 'build')}, {txt: 'Stocky', at: cam('so_6', 'Stocky'), color: '#FCD34D'}, {txt: 'yourself', at: cam('so_6', 'yourself')}],
]});

export const CamGfx: React.FC = () => (
  <>
    <Headline /><TwelveHours /><DayAndHalf /><WatchAgent />
    <NoCode /><Blueprint /><Community />
  </>
);
