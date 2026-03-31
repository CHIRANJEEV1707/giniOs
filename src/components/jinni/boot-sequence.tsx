'use client';
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const bootLinesConfig = [
  { text: '$ jinni --boot', delay: 400 },
  { text: '> checking hardware...', delay: 600 },
  { text: '> cpu: detected [8 cores / 16GB RAM]', delay: 500 },
  { text: '> gpu: GTX 1650 Ti · VRAM 4GB', delay: 700 },
  { text: '> loading ollama/llama3.2... done', delay: 900 },
  { text: '> whisper.cpp: standby', delay: 400 },
  { text: '> piper TTS: ready', delay: 350 },
  { text: '> lancedb: mounting local vector store...', delay: 800 },
  { text: '> memory: 0 vectors loaded · ready for new session', delay: 500 },
  { text: '> openclaw gateway: binding to localhost:3000', delay: 600 },
  { text: '> ios/android pairing: available', delay: 400 },
  { text: '> checking for cloud dependencies...', delay: 1000 },
  { text: '> cloud dependencies: none', delay: 300, color: 'text-secondary' },
  { text: '> data exfiltration: disabled', delay: 300, color: 'text-secondary' },
  { text: '> telemetry: off', delay: 300, color: 'text-secondary' },
  { text: '> status: ONLINE', delay: 800, color: 'text-secondary', bold: true },
  { text: '> // welcome. your node is ready.', delay: 1200 },
  { text: '$ _', delay: 800, cursor: true },
];

const Clock = () => {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  return <span>{time?.toLocaleTimeString('en-GB', { hour12: false })}</span>;
};

export default function BootSequence({ onBootComplete }: { onBootComplete: () => void }) {
  const [lines, setLines] = useState<(typeof bootLinesConfig[number])[]>([]);
  const [showCursor, setShowCursor] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timeouts = useRef<NodeJS.Timeout[]>([]);
  const lineIndex = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const runBootSequence = React.useCallback(() => {
    if (lineIndex.current < bootLinesConfig.length) {
      const line = bootLinesConfig[lineIndex.current];
      const timeout = setTimeout(() => {
        setLines(prev => [...prev, line]);
        lineIndex.current++;
        runBootSequence();
      }, line.delay);
      timeouts.current.push(timeout);
    } else {
      const finalTimeout = setTimeout(() => {
        setIsFadingOut(true);
        setTimeout(onBootComplete, 600);
      }, 800);
      timeouts.current.push(finalTimeout);
    }
  }, [onBootComplete]);
  
  useEffect(() => {
    if (prefersReducedMotion) {
      setLines(bootLinesConfig);
      setIsFadingOut(true);
      setTimeout(onBootComplete, 600);
      return;
    }
    
    runBootSequence();
    
    return () => {
      timeouts.current.forEach(clearTimeout);
    }
  }, [runBootSequence, onBootComplete, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const cursorBlink = setInterval(() => setShowCursor(c => !c), 500);
    return () => clearInterval(cursorBlink);
  }, [prefersReducedMotion]);

  const lastLine = lines[lines.length - 1];

  return (
    <div className={cn(
      "fixed inset-0 bg-[#0a0d12] z-[100] flex items-center justify-center transition-opacity duration-500",
      isFadingOut ? 'opacity-0' : 'opacity-100'
    )}>
      <div className={cn(
          "w-full max-w-4xl font-headline text-sm md:text-base transition-all duration-600 ease-in-out",
          isFadingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        )}>
        <div className="bg-[#0e1116] border border-border/20 rounded-lg shadow-2xl shadow-primary/10">
          <div className="flex items-center px-4 h-10 border-b border-border/20">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
              <div className="w-3 h-3 rounded-full bg-[#febc2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#28c840]"></div>
            </div>
            <div className="flex-1 text-center text-muted-foreground text-xs tracking-widest">
              JINNI · SYSTEM BOOT
            </div>
            <div className="text-muted-foreground text-xs">
              <Clock />
            </div>
          </div>
          <div className="p-6 h-96 overflow-y-auto bg-[#080b0f] rounded-b-lg">
            {lines.map((line, index) => {
               const isCursorLine = line.cursor && index === lines.length - 1;
               if (isCursorLine) {
                 return (
                   <p key={index} className="flex items-center">
                     <span className={cn('text-[#00ff88]', line.bold && 'font-bold')}>{line.text.slice(0, -1)}</span>
                     {showCursor && <span className="bg-[#00ff88] w-2 h-4 inline-block ml-1"></span>}
                   </p>
                 );
               }
              return (
                <p key={index} className={cn(line.color || 'text-[#4a7c59]', line.bold && 'font-bold', 'whitespace-pre-wrap')}>
                  {line.text}
                </p>
              )
            })}
             {lines.length < bootLinesConfig.length && lines.length > 0 && (
               <div className="flex items-center">
                  <p className="text-[#00ff88]">{bootLinesConfig[lines.length].text.slice(0,1)}</p>
                  {showCursor && <span className="bg-[#00ff88] w-2 h-4 inline-block ml-1"></span>}
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
