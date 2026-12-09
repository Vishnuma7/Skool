import {Check, ChevronDown, MessageSquare, BadgeCheck, ExternalLink, Linkedin} from 'lucide-react';
import {PRICING_INCLUDES, FAQ, JOIN_URL, FOUNDER} from '@/lib/content';
import {Eyebrow, SectionTitle, CTAButton, Wordmark} from './ui';

export function Pricing() {
  return (
    <section id="trial" className="relative scroll-mt-20 overflow-hidden px-5 py-24">
      <div className="glow left-1/2 top-10 size-[800px] -translate-x-1/2 bg-[radial-gradient(circle,rgba(247,176,140,0.3),transparent_65%)]" />
      <div className="relative text-center">
        <Eyebrow>7-DAY FREE TRIAL</Eyebrow>
        <SectionTitle>Try everything. <span className="grad-text">Free for 7 days.</span></SectionTitle>
      </div>
      <div className="card relative mx-auto mt-12 max-w-lg p-8 ring-2 ring-or md:p-10">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-white">Start today</div>
        <div className="text-center">
          <div className="text-5xl font-black tracking-tight">7 days</div>
          <div className="mt-2 text-sm font-semibold text-muted">to try everything inside · cancel anytime</div>
        </div>
        <ul className="mt-8 space-y-3.5">
          {PRICING_INCLUDES.map((t) => (
            <li key={t} className="flex items-center gap-3 font-semibold">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-or text-white"><Check className="size-4" strokeWidth={3} /></span>{t}
            </li>
          ))}
        </ul>
        <CTAButton className="mt-9 w-full" />
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-20">
      <div className="text-center">
        <Eyebrow>FAQ</Eyebrow>
        <SectionTitle>Questions, answered.</SectionTitle>
      </div>
      <div className="mt-12 space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card group p-6 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-extrabold">
              {q}<ChevronDown className="size-5 shrink-0 text-or transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20">
      <div className="grad-bg relative overflow-hidden rounded-[32px] px-8 py-16 text-center text-white shadow-[0_20px_50px_rgba(217,82,30,0.35)] md:py-20">
        <MessageSquare className="mx-auto size-12" strokeWidth={2.2} />
        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-black leading-tight tracking-[-0.04em] md:text-6xl">Build your first supply chain AI agent.</h2>
        <p className="mt-4 text-lg font-medium text-white/85">Join the community and start with a 7-day free trial.</p>
        <CTAButton invert className="mt-9" />
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted md:flex-row">
        <Wordmark />
        <div className="flex items-center gap-2">
          Built with <img src="/claude_wordmark.png" alt="Claude" className="h-5" />
        </div>
        <div>© {new Date().getFullYear()} Agentic SCM · <a href={JOIN_URL} target="_blank" rel="noopener" className="font-semibold text-or hover:underline">Join on Skool</a></div>
      </div>
    </footer>
  );
}

export function Founder() {
  return (
    <section id="founder" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <div className="text-center">
        <Eyebrow>MEET THE FOUNDER</Eyebrow>
        <SectionTitle>Built by someone <span className="grad-text">who builds agents.</span></SectionTitle>
      </div>
      <div className="card mx-auto mt-12 grid max-w-4xl items-center gap-10 p-8 md:grid-cols-[auto_1fr] md:p-12">
        <div className="mx-auto flex flex-col items-center">
          <div className="relative h-72 w-64 overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#FDE7DC,#F7A27C)] shadow-[0_14px_34px_rgba(217,82,30,0.28)]">
            <img src={FOUNDER.photo} alt={FOUNDER.name} className="absolute bottom-0 left-1/2 h-[92%] max-w-none -translate-x-1/2" />
          </div>
          <a href={FOUNDER.linkedin} target="_blank" rel="noopener"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5">
            <Linkedin className="size-4" fill="white" strokeWidth={0} />Connect on LinkedIn
          </a>
        </div>
        <div className="text-center md:text-left">
          <h3 className="text-4xl font-black tracking-[-0.03em]">{FOUNDER.name}</h3>
          <div className="mt-1 text-lg font-bold text-or">{FOUNDER.role}</div>
          <p className="mt-4 text-lg leading-relaxed text-muted">{FOUNDER.bio}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {FOUNDER.creds.map(([r, org, url]) => (
              <li key={org}>
                <a href={url} target="_blank" rel="noopener" className="group block h-full rounded-2xl bg-cream p-4 shadow-[0_0_0_1.5px_var(--color-line)] transition hover:shadow-[0_0_0_2px_var(--color-or)]">
                  <div className="flex items-center justify-center gap-2 md:justify-between">
                    <BadgeCheck className="size-6 text-or" />
                    <ExternalLink className="size-4 text-muted transition group-hover:text-or" />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-muted">{r}</div>
                  <div className="text-xl font-extrabold">{org}</div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
