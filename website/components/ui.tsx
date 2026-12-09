import {ArrowRight} from 'lucide-react';
import {JOIN_URL, CTA_LABEL} from '@/lib/content';

export function CTAButton({label = CTA_LABEL, invert = false, className = ''}: {label?: string; invert?: boolean; className?: string}) {
  return (
    <a href={JOIN_URL} target="_blank" rel="noopener"
      className={`group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 py-4 text-base font-extrabold sm:px-7 sm:text-lg transition hover:-translate-y-0.5 ${
        invert ? 'bg-white text-ink shadow-lg hover:shadow-xl' : 'grad-bg text-white shadow-[0_14px_34px_rgba(217,82,30,0.32)] hover:shadow-[0_18px_40px_rgba(217,82,30,0.42)]'
      } ${className}`}>
      {label}
      <ArrowRight className="size-5 transition group-hover:translate-x-1" strokeWidth={2.6} />
    </a>
  );
}

export function Eyebrow({children}: {children: React.ReactNode}) {
  return <div className="inline-block rounded-lg bg-or-soft px-4 py-1.5 text-sm font-extrabold tracking-[0.18em] text-or">{children}</div>;
}

export function SectionTitle({children, className = ''}: {children: React.ReactNode; className?: string}) {
  return <h2 className={`mt-4 text-4xl font-black tracking-[-0.04em] text-ink md:text-6xl ${className}`}>{children}</h2>;
}

export function Wordmark() {
  return <span className="font-serif text-2xl font-extrabold tracking-tight text-ink">Agentic <span className="text-or">SCM</span></span>;
}
