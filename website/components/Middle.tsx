import {Network, BookOpen, Workflow, Video, Brain, Check, PlayCircle} from 'lucide-react';
import {INSIDE, COURSE_STATS, COURSE_TOOLS, MODULES, WEEK, FOR_WHO} from '@/lib/content';
import {Eyebrow, SectionTitle, CTAButton} from './ui';

const ICONS = {network: Network, book: BookOpen, workflow: Workflow, video: Video, brain: Brain};

export function Inside() {
  return (
    <section id="inside" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <div className="max-w-3xl">
        <Eyebrow>THE AGENTIC SCM COMMUNITY</Eyebrow>
        <SectionTitle>Everything you need, <span className="grad-text">in one place.</span></SectionTitle>
      </div>
      <div className="mt-12 space-y-4">
        {INSIDE.map((it) => {
          const Icon = ICONS[it.icon];
          return (
            <div key={it.title} className="card flex items-center overflow-hidden">
              <div className="flex h-24 w-20 shrink-0 items-center justify-center bg-or-soft md:w-28"><Icon className="size-9 text-or md:size-11" strokeWidth={2} /></div>
              <div className="flex-1 px-5 md:px-7">
                <div className="text-lg font-extrabold tracking-tight md:text-2xl">{it.title}</div>
                <div className="text-sm font-medium text-muted md:text-base">{it.sub}</div>
              </div>
              <div className="mr-6 hidden items-center gap-1.5 whitespace-nowrap rounded-xl bg-ok-soft px-3.5 py-2 text-sm font-bold text-ok sm:flex">
                <Check className="size-4" strokeWidth={2.8} />{it.chip}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Course() {
  return (
    <section id="course" className="scroll-mt-20 bg-ink py-24 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <div className="inline-block rounded-lg bg-or/15 px-4 py-1.5 text-sm font-extrabold tracking-[0.18em] text-or-light">THE FLAGSHIP COURSE</div>
            <h2 className="mt-4 text-5xl font-black leading-[1.02] tracking-[-0.04em] md:text-6xl">
              The complete<br /><span className="grad-text">ERP AI Agent</span><br />course.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/70">
              Follow one real company through a real ERP. By the end you’ll have built a working AI agent that reads your ERP, checks outside data, writes to a database and alerts you, without writing a single line of code.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {COURSE_STATS.map((s) => <span key={s} className="rounded-full border border-white/15 px-4 py-1.5 text-sm font-bold">{s}</span>)}
            </div>
            <div className="mt-7 text-sm font-extrabold tracking-[0.18em] text-white/50">TOOLS YOU’LL USE</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {COURSE_TOOLS.map((s) => <span key={s} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold">{s}</span>)}
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {MODULES.map(([t, tag, sub], i) => (
              <li key={t} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-or/60">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-or-light">MODULE {String(i + 1).padStart(2, '0')}</span>
                  <span className="rounded-md bg-or/20 px-2 py-0.5 text-[11px] font-bold tracking-wider text-or-light">{tag}</span>
                </div>
                <div className="mt-2 flex gap-2 font-bold leading-snug"><PlayCircle className="mt-0.5 size-4 shrink-0 text-white/40" />{t}</div>
                <div className="mt-1.5 pl-6 text-sm text-white/55">{sub}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Week() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <div className="text-center">
        <Eyebrow>WHAT YOU’LL BUILD</Eyebrow>
        <SectionTitle>Your agent’s <span className="grad-text">working week.</span></SectionTitle>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">One agent. It reads the ERP, flags the risk and preps the week, so you start Monday with answers instead of spreadsheets.</p>
      </div>
      <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-5">
        {WEEK.map(([d, t, s], i) => (
          <div key={d} className={`card p-6 ${i === 4 ? 'col-span-2 md:col-span-1' : ''}`}>
            <div className="font-mono text-sm font-bold text-or">{d}</div>
            <div className="mt-3 text-xl font-extrabold leading-tight tracking-tight">{t}</div>
            <div className="mt-2 text-sm text-muted">{s}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ForWho() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="card grid items-center gap-8 p-8 md:grid-cols-[1fr_1.2fr] md:p-12">
        <div>
          <Eyebrow>WHO IT’S FOR</Eyebrow>
          <h3 className="mt-4 text-3xl font-black tracking-[-0.03em] md:text-4xl">Good at Excel?<br /><span className="grad-text">You’re ready.</span></h3>
          <p className="mt-4 text-muted">Built for supply chain people, not developers. If you know your business, you already have the hard part.</p>
          <CTAButton className="mt-6" />
        </div>
        <div className="flex flex-wrap gap-3">
          {FOR_WHO.map((t) => (
            <span key={t} className="flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-bold shadow-[0_0_0_1.5px_var(--color-line)]">
              <Check className="size-4 text-or" strokeWidth={3} />{t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
