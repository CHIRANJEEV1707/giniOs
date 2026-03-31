"use client";

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { z } from 'zod';
import { useVisitor } from '@/contexts/VisitorContext';

const useCaseOptions = ["home_automation", "personal_assistant", "both"] as const;

const waitlistSchema = z.object({
  email: z.string().email({ message: "a valid email is required" }),
  use_case: z.enum(useCaseOptions, { errorMap: () => ({ message: "a use case must be selected" }) }),
  message: z.string().optional(),
});

type UseCase = z.infer<typeof waitlistSchema>['use_case'];


const SuccessTerminal = ({ email, useCase }: { email: string, useCase: string }) => {
  const [lines, setLines] = useState<(string|{text: string, color: string})[]>([]);
  const visitor = useVisitor();
  
  const timeouts = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    const successLines = [
      `> request_access --email ${email}`,
      '> validating...',
      '> status: queued ✓',
      `> use_case: ${useCase}`,
      '> // we\'ll reach out when your node is ready',
      '> // thank you for believing in local-first AI',
      ...(visitor?.city ? [`> node_registered --location "${visitor.city}, ${visitor.country_code}"`] : ['> node_registered']),
      '> your node is now part of the network',
      `> data transmitted to claim your node: [${email} only]`,
      { text: '> everything else: stays with you', color: 'text-secondary' },
    ];
    
    let charIndex = 0;
    let lineIndex = 0;

    const type = () => {
      if (lineIndex < successLines.length) {
        const currentLine = successLines[lineIndex];
        const lineText = typeof currentLine === 'string' ? currentLine : currentLine.text;

        if (charIndex < lineText.length) {
          setLines(prev => {
            const newLines = [...prev];
            const current = newLines[lineIndex];
            if (typeof current === 'string') {
              if(!newLines[lineIndex]) newLines[lineIndex] = '';
              (newLines[lineIndex] as string) += lineText[charIndex];
            } else if(typeof current === 'object') {
              if(!newLines[lineIndex]) newLines[lineIndex] = {text: '', color: (currentLine as any).color};
              (newLines[lineIndex] as any).text += lineText[charIndex];
            } else {
              newLines[lineIndex] = typeof currentLine === 'string' ? lineText[charIndex] : { text: lineText[charIndex], color: (currentLine as any).color };
            }
            return newLines;
          });
          charIndex++;
          timeouts.current.push(setTimeout(type, 30));
        } else {
          charIndex = 0;
          lineIndex++;
          timeouts.current.push(setTimeout(type, 100));
        }
      }
    };

    timeouts.current.push(setTimeout(type, 100));

    return () => {
      timeouts.current.forEach(clearTimeout);
    };
  }, [email, useCase, visitor]);

  return (
    <div className="bg-card/90 backdrop-blur-sm border-[0.5px] border-border rounded-[4px] p-5 font-headline text-sm min-h-[320px]">
      {lines.map((line, index) => {
        const isObject = typeof line === 'object';
        const lineText = isObject ? line.text : line;
        const colorClass = isObject ? line.color : (lineText.includes('queued ✓') ? 'text-secondary' : 'text-muted-foreground');
        
        return (
          <p key={index} className={colorClass}>
            {lineText}
            {index === lines.length - 1 && <span className="ml-1 w-2 h-4 bg-secondary animate-pulse inline-block" />}
          </p>
        )
      })}
    </div>
  );
};


const WaitlistForm = () => {
  const [useCase, setUseCase] = useState<UseCase | null>(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const visitor = useVisitor();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFormErrors({});

    const result = waitlistSchema.safeParse({ email, use_case: useCase, message });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        errors[err.path[0]] = err.message;
      });
      setFormErrors(errors);
      setIsSubmitting(false);
      return;
    }

    try {
      const { error: supabaseError } = await supabase
        .from('waitlist')
        .insert([{ 
          email: result.data.email, 
          use_case: result.data.use_case,
          message: result.data.message,
          created_at: new Date().toISOString(),
          city: visitor?.city,
          country: visitor?.country,
          country_code: visitor?.country_code,
          lat: visitor?.lat,
          lng: visitor?.lng
        }]);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }
      
      setIsSubmitted(true);

    } catch (err: any) {
      setError(`> error: could not queue request. try again or reach us at hello@jinni.dev`);
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted && useCase) {
    return <SuccessTerminal email={email} useCase={useCase} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <div className="flex gap-2">
          {useCaseOptions.map(option => (
            <button
              type="button"
              key={option}
              onClick={() => setUseCase(option)}
              className={cn(
                "font-headline text-sm rounded-[3px] border-[0.5px] px-4 py-2 transition-colors",
                useCase === option
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card/50 text-muted-foreground hover:border-primary/50"
              )}
            >
              {option.replace('_', ' ')}
            </button>
          ))}
        </div>
        {formErrors.use_case && <p className="text-destructive text-xs mt-2 font-headline">{`> error: ${formErrors.use_case}`}</p>}
      </div>

      <input
        type="email"
        placeholder="// your@email.com"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="w-full bg-card border-[0.5px] border-border rounded-[3px] font-headline text-[#c8d8ec] placeholder:text-muted-foreground px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
      />
       {formErrors.email && <p className="text-destructive text-xs -mt-2 font-headline">{`> error: ${formErrors.email}`}</p>}


      <textarea
        placeholder="// anything else? questions, hardware, thoughts..."
        rows={3}
        value={message}
        onChange={e => setMessage(e.target.value)}
        className="w-full bg-card border-[0.5px] border-border rounded-[3px] font-headline text-[#c8d8ec] placeholder:text-muted-foreground px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
      />
      
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full font-headline text-primary bg-primary/10 border-[0.5px] border-primary/40 rounded-[4px] px-6 py-3 hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'submitting...' : 'request_access →'}
      </button>

      {error && <p className="text-destructive font-headline text-sm mt-2">{error}</p>}
    </form>
  );
};


export default function Waitlist() {
  return (
    <section id="early-access" className="py-16 md:py-24">
      <p className="font-headline text-muted-foreground text-sm">
        // 07 · early access
      </p>
      <h2 className="font-headline text-3xl font-bold text-foreground mt-2">
        Request access
      </h2>
      <p className="text-muted-foreground mt-4 mb-8">
        We&apos;re onboarding a small first wave. Tell us a bit about yourself.
      </p>

      <WaitlistForm />
    </section>
  );
}
