import {Nav, Hero, Problem} from '@/components/Top';
import {Inside, Course, Week, ForWho} from '@/components/Middle';
import {Pricing, Founder, Faq, FinalCTA, Footer} from '@/components/Bottom';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Inside />
        <Course />
        <Week />
        <ForWho />
        <Pricing />
        <Founder />
        <Faq />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
