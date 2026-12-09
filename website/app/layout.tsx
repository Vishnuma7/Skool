import type {Metadata} from 'next';
import {Inter, Playfair_Display} from 'next/font/google';
import './globals.css';

const inter = Inter({subsets: ['latin'], variable: '--font-inter', display: 'swap'});
const playfair = Playfair_Display({subsets: ['latin'], weight: ['800'], variable: '--font-playfair', display: 'swap'});

export const metadata: Metadata = {
  metadataBase: new URL('https://agenticscm.org'),
  title: 'Agentic SCM · Learn to build AI agents for supply chain',
  description: 'The community for supply chain professionals who want to build AI agents with Claude. No code. Start with a 7-day free trial.',
  openGraph: {
    title: 'Agentic SCM · Learn to build AI agents for supply chain',
    description: 'Build AI agents that read your ERP, flag supplier risk and draft purchase orders. No code.',
    images: ['/og.jpg'],
    type: 'website',
  },
  twitter: {card: 'summary_large_image', images: ['/og.jpg']},
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
