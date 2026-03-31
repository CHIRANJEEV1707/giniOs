'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/jinni/header';
import Hero from '@/components/jinni/hero';
import Manifesto from '@/components/jinni/manifesto';
import HowItWorks from '@/components/jinni/how-it-works';
import Waitlist from '@/components/jinni/waitlist';
import Footer from '@/components/jinni/footer';

import BootSequence from '@/components/jinni/boot-sequence';
import InterrogationRoom from '@/components/jinni/interrogation-room';
import TheVault from '@/components/jinni/the-vault';
import Network from '@/components/jinni/network';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

export default function Home() {
  const [booting, setBooting] = useState(true);
  const [showContent, setShowContent] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const hasBooted = sessionStorage.getItem('jinni_booted') === 'true';
    if (hasBooted || prefersReducedMotion) {
      setBooting(false);
      setShowContent(true);
      if(!hasBooted) {
        sessionStorage.setItem('jinni_booted', 'true');
      }
    }
  }, [prefersReducedMotion]);

  const handleBootComplete = () => {
    sessionStorage.setItem('jinni_booted', 'true');
    setBooting(false);
    setTimeout(() => {
        setShowContent(true);
    }, 100);
  };
  
  if (booting && !showContent) {
    return <BootSequence onBootComplete={handleBootComplete} />;
  }

  return (
    <div className={cn(
      "text-foreground font-body transition-opacity duration-800",
      showContent ? "opacity-100" : "opacity-0"
    )}>
      <Header />
      <main className="w-full max-w-[960px] mx-auto px-5 md:px-9">
        <div className={cn(
            "transition-all duration-800 ease-out",
            showContent && !booting ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
        )}>
            <Hero />
        </div>
        <Manifesto />
        <InterrogationRoom />
        <TheVault />
        <HowItWorks />
        <Network />
        <Waitlist />
      </main>
      <Footer />
    </div>
  );
}
