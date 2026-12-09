import {Sparkles, Bot, AlertTriangle, Check, User, X} from 'lucide-react';
import {NAV_LINKS, HERO, PRICE_NOTE, BEFORE, NOW} from '@/lib/content';
import {CTAButton, Wordmark, Eyebrow, SectionTitle} from './ui';

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <a href="#top"><Wordmark /></a>
        <nav className="hidden items-center gap-8 text-[15px] font-semibold text-muted md:flex">
          {NAV_LINKS.map(([t, h]) => <a key={h} href={h} className="hover:text-ink">{t}</a>)}
        </nav>
        <CTAButton label="Join now" className="!px-5 !py-2.5 !text-base" />
      </div>
    </header>
  );
}

function AgentCard() {
  return (
    <div className="card relative w-full max-w-md overflow-hidden">
      <div className="flex items-center gap-3 border-b border-black/5 px-5 py-4">
        <div className="grad-bg flex size-10 items-center justify-center rounded-xl"><Bot className="size-6 text-white" /></div>
        <div>
          <div className="font-extrabold">Stocky</div>
          <div className="text-xs font-semibold text-ok">● reading your ERP</div>
        </div>
        <div className="ml-auto rounded-lg bg-or-soft px-2.5 py-1 text-xs font-bold text-or">Your AI agent</div>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex justify-end">
          <div className="flex items-center gap-2 rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] font-semibold text-white">
            What’s running low? <User className="size-4 opacity-60" />
          </div>
        </div>
        <div className="rounded-2xl rounded-bl-md bg-cream p-4 text-[15px]">
          <div className="mb-3 flex items-center gap-2 font-bold"><AlertTriangle className="size-4 text-or" />3 items below reorder point</div>
          {[['Steel Hex Bolts M10', '42 / 80'], ['Pallet Jack Wheels', '9 / 25'], ['LED Warehouse Light', '11 / 30']].map(([n, q]) => (
            <div key={n} className="flex justify-between border-t border-black/5 py-2 text-muted">
              <span className="font-semibold text-ink">{n}</span><span className="font-mono text-sm text-or">{q}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-2xl border-2 border-dashed border-or/40 px-4 py-3">
          <span className="text-[15px] font-bold">3 purchase orders drafted</span>
          <span className="flex items-center gap-1.5 rounded-lg bg-ok-soft px-3 py-1.5 text-sm font-bold text-ok"><Check className="size-4" strokeWidth={3} />Approve?</span>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="glow -right-48 -top-48 size-[700px] bg-[radial-gradient(circle,rgba(247,176,140,0.42),transparent_65%)]" />
      <div className="glow -left-60 bottom-0 size-[600px] bg-[radial-gradient(circle,rgba(253,231,220,0.9),transparent_65%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-16 md:pt-24 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-white">
            <Sparkles className="size-4 text-or-light" />{HERO.badge}
          </div>
          <h1 className="mt-7 text-[52px] font-black leading-[1.02] tracking-[-0.045em] sm:text-7xl lg:text-[74px] xl:text-[80px] lg:whitespace-nowrap">
            <span className="block">{HERO.lines[0]}</span>
            <span className="grad-text block">{HERO.lines[1]}</span>
            <span className="block">{HERO.lines[2]}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg font-medium leading-relaxed text-muted md:text-xl">{HERO.sub}</p>
          <div className="mt-9 flex flex-col items-start gap-3">
            <CTAButton />
            <span className="pl-1 text-sm font-semibold text-muted">{PRICE_NOTE}</span>
          </div>
        </div>
        <div className="flex justify-center lg:justify-end"><AgentCard /></div>
      </div>
    </section>
  );
}

export function Problem() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="text-center">
        <Eyebrow>SOUND FAMILIAR?</Eyebrow>
        <SectionTitle>Less copy-paste. <span className="grad-text">More decisions.</span></SectionTitle>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card p-8">
          <div className="text-sm font-extrabold tracking-[0.18em] text-muted">BEFORE</div>
          <ul className="mt-5 space-y-4">
            {BEFORE.map((t) => (
              <li key={t} className="flex gap-3 text-lg font-semibold"><X className="mt-1 size-5 shrink-0 text-muted" strokeWidth={2.6} />{t}</li>
            ))}
          </ul>
        </div>
        <div className="card p-8 ring-2 ring-or">
          <div className="text-sm font-extrabold tracking-[0.18em] text-or">WITH YOUR AI AGENT</div>
          <ul className="mt-5 space-y-4">
            {NOW.map((t) => (
              <li key={t} className="flex gap-3 text-lg font-semibold"><Check className="mt-1 size-5 shrink-0 text-ok" strokeWidth={3} />{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-8 text-center text-lg font-semibold text-muted">Claude does the reading. <span className="text-ink">The decisions stay yours.</span></p>
    </section>
  );
}
