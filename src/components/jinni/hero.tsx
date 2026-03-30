"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

const terminalFrames = [
  [
    { text: '> wake word detected', color: 'text-muted-foreground' },
    { text: '> stt: "jinni, review my code for bugs"', color: 'text-foreground' },
    { text: '> tool: file.read → code_review → streaming response', color: 'text-muted-foreground' },
    { text: '> done. [latency: 1.2s] [cloud calls: 0]', color: 'text-muted-foreground', highlight: '[cloud calls: 0]' },
  ],
  [
    { text: '> wake word detected', color: 'text-muted-foreground' },
    { text: '> stt: "jinni, summarise the PDF on my desktop"', color: 'text-foreground' },
    { text: '> tool: file.read({path: "~/Desktop/report.pdf"})', color: 'text-muted-foreground' },
    { text: '> memory: storing summary → lancedb [local]', color: 'text-muted-foreground' },
    { text: '> done. [latency: 890ms] [cloud calls: 0]', color: 'text-muted-foreground', highlight: '[cloud calls: 0]' },
  ],
  [
    { text: '> wake word detected', color: 'text-muted-foreground' },
    { text: '> stt: "jinni, turn off the kitchen lights"', color: 'text-foreground' },
    { text: '> tool: lights.set({room: "kitchen", state: off})', color: 'text-muted-foreground' },
    { text: '> done. [latency: 311ms] [cloud calls: 0]', color: 'text-muted-foreground', highlight: '[cloud calls: 0]' },
  ],
];

const TypewriterLine = ({ line, onFinished }: { line: { text: string; color: string; highlight?: string; }, onFinished: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  const fullText = line.text;

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText(fullText.substring(0, i + 1));
      i++;
      if (i > fullText.length) {
        clearInterval(intervalId);
        onFinished();
      }
    }, 25);

    return () => clearInterval(intervalId);
  }, [fullText, onFinished]);

  const renderText = () => {
    if (line.highlight) {
      const parts = line.text.split(line.highlight);
      return (
        <>
          {parts[0]}
          <span className="text-secondary">{line.highlight}</span>
          {parts[1]}
        </>
      );
    }
    return line.text;
  }
  
  const renderDisplayedText = () => {
    if (line.highlight) {
        const highlightIndex = fullText.indexOf(line.highlight);
        if (highlightIndex === -1) return displayedText;

        const beforeHighlight = displayedText.substring(0, highlightIndex);
        const highlightPart = displayedText.substring(highlightIndex, highlightIndex + line.highlight.length);
        const afterHighlight = displayedText.substring(highlightIndex + line.highlight.length);

        return (
            <>
                {beforeHighlight}
                <span className="text-secondary">{highlightPart}</span>
                {afterHighlight}
            </>
        )
    }
    return displayedText;
  }

  return (
    <p className={`${line.color} font-headline whitespace-pre-wrap`}>
      {renderDisplayedText()}
    </p>
  );
};


const TerminalAnimation = () => {
  const [frameIndex, setFrameIndex] = useState(0);
  const [lines, setLines] = useState<any[]>([]);
  const [activeLineIndex, setActiveLineIndex] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startFrame = (index: number) => {
    setActiveLineIndex(0);
    setLines([]);
    setFrameIndex(index);
  }

  useEffect(() => {
    startFrame(0);
  }, []);

  useEffect(() => {
    if (activeLineIndex < terminalFrames[frameIndex].length) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setLines(prev => [...prev, terminalFrames[frameIndex][activeLineIndex]]);
      }, 150);
    } else {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        startFrame((frameIndex + 1) % terminalFrames.length);
      }, 2500);
    }
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) };
  }, [activeLineIndex, frameIndex]);

  const handleLineFinished = () => {
    setActiveLineIndex(prev => prev + 1);
  };
  
  const currentFrame = terminalFrames[frameIndex];

  return (
    <div className="bg-card/90 backdrop-blur-sm border-[0.5px] border-border rounded-[4px] p-5 font-headline text-sm md:text-base min-h-[170px] md:min-h-[190px]">
      {lines.map((line, index) => {
        const isLastLine = index === lines.length - 1 && activeLineIndex < currentFrame.length;
        if (isLastLine) {
          return (
            <div key={index} className="flex items-center">
              <TypewriterLine line={line} onFinished={handleLineFinished} />
              <span className="ml-1 w-2 h-4 bg-secondary animate-pulse" />
            </div>
          );
        }

        const highlightPart = line.highlight ? <span className="text-secondary">{line.highlight}</span> : null;
        const parts = line.highlight ? line.text.split(line.highlight) : [line.text];

        return (
          <p key={index} className={line.color}>
            {parts[0]}{highlightPart}{parts[1]}
          </p>
        );
      })}
    </div>
  );
};

const DataCounter = () => {
  const [bytes, setBytes] = useState(0);

  useEffect(() => {
    const initialValue = Math.floor(Math.random() * (300 - 50 + 1) + 50);
    setBytes(initialValue);
    const interval = setInterval(() => {
      setBytes(prev => prev + Math.floor(Math.random() * (300 - 50 + 1) + 50));
    }, 2000 + Math.random() * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 font-headline">
      <div className="border-[0.5px] border-secondary/20 bg-secondary/10 text-secondary rounded-[4px] p-3 text-sm">
        Jinni → cloud: 0 bytes
      </div>
      <div className="border-[0.5px] border-destructive/20 bg-destructive/10 text-destructive rounded-[4px] p-3 text-sm">
        Alexa → cloud: {bytes.toLocaleString()} bytes
      </div>
    </div>
  );
};


export default function Hero() {
  return (
    <section className="py-16 md:py-24 text-center">
      <p className="font-headline text-muted-foreground text-sm">
        // REF-JINNI-001 · local intelligence layer
      </p>
      <h1 className="font-headline text-4xl md:text-[56px] md:leading-[1.1] font-bold text-foreground mt-4">
        The home AI that doesn&apos;t<br/>phone home.
      </h1>
      <p className="max-w-2xl mx-auto mt-6 text-muted-foreground text-[15px]">
        Everything you can do with any AI assistant — done better, done safer, done entirely on your hardware. No cloud. No subscriptions. No surveillance.
      </p>
      <div className="mt-8 max-w-2xl mx-auto text-left">
        <TerminalAnimation />
        <DataCounter />
        <p className="text-[10px] text-border mt-2 font-headline">// alexa figure estimated from published amazon echo telemetry research</p>
      </div>

      <div className="mt-8">
        <Link href="#early-access" className="inline-block font-headline text-primary bg-primary/10 border-[0.5px] border-primary/40 rounded-[4px] px-6 py-3 hover:bg-primary/20 transition-colors">
          request_access →
        </Link>
      </div>
    </section>
  );
}
