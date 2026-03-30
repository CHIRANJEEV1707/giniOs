import Header from '@/components/jinni/header';
import Hero from '@/components/jinni/hero';
import Manifesto from '@/components/jinni/manifesto';
import HowItWorks from '@/components/jinni/how-it-works';
import Waitlist from '@/components/jinni/waitlist';
import Footer from '@/components/jinni/footer';

export default function Home() {
  return (
    <div className="bg-background text-foreground font-body">
      <Header />
      <main className="w-full max-w-[960px] mx-auto px-5 md:px-9">
        <Hero />
        <Manifesto />
        <HowItWorks />
        <Waitlist />
      </main>
      <Footer />
    </div>
  );
}
