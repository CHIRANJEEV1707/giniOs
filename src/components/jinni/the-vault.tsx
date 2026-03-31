'use client';
import { cn } from '@/lib/utils';
import React from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const MemoryRow = ({ text, status, statusColor, isLast = false, scan }: { text: string, status: string, statusColor: string, isLast?: boolean, scan?: boolean }) => {
    return (
        <div className={cn("flex justify-between items-center text-sm py-2", !isLast && "border-b border-border/30", scan && 'scanline')}>
            <span className="font-headline text-muted-foreground">{text}</span>
            <span className={cn("text-xs px-2 py-0.5 rounded-[3px]", statusColor)}>{status}</span>
        </div>
    );
};

const VaultCard = ({ title, badgeText, badgeColor, children, label }: React.PropsWithChildren<{ title: string, badgeText: string, badgeColor: string, label: string }>) => (
    <div className="bg-card/80 border-[0.5px] border-border rounded-md flex-1">
        <div className="flex justify-between items-center px-4 py-3 border-b-[0.5px] border-inherit">
            <h3 className="font-headline">{title}</h3>
            <span className={cn("text-xs px-2 py-0.5 rounded-[3px]", badgeColor)}>{badgeText}</span>
        </div>
        <div className="p-4 md:p-6 space-y-4">
            {children}
            <p className="text-center font-headline text-xs text-muted-foreground mt-4">{label}</p>
        </div>
    </div>
);

const ComparisonRow = ({ label, cloudValue, jinniValue }: { label: string, cloudValue: string, jinniValue: string }) => (
    <div className="flex justify-between items-center text-sm py-2 border-b border-border/30 font-headline">
        <span className="text-muted-foreground w-1/3">{label}</span>
        <span className="text-destructive text-center w-1/3">{cloudValue}</span>
        <span className="text-secondary text-center w-1/3">{jinniValue}</span>
    </div>
);

export default function TheVault() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section id="the-vault" className="py-16 md:py-24">
            <p className="font-headline text-muted-foreground text-sm">
                // 04 · the vault
            </p>
            <h2 className="font-headline text-3xl font-bold text-foreground mt-2">
                Where your memory lives.
            </h2>
            <p className="text-muted-foreground mt-2 mb-8">
                Every AI remembers. The question is — on whose machine?
            </p>

            <div className="flex flex-col md:flex-row gap-4">
                <VaultCard title="CLOUD AI MEMORY" badgeText="their servers" badgeColor="bg-destructive/20 text-destructive" label="your data flows up ↑">
                    <div className="flex gap-2 justify-center">
                        {['AWS us-east', 'GCP eu-west', 'Azure ap-se', '+3 more'].map(loc => (
                             <span key={loc} className="text-xs px-2 py-0.5 rounded-[3px] bg-card text-muted-foreground border border-destructive/30">{loc}</span>
                        ))}
                    </div>
                    <div className="space-y-1 mt-4">
                        <MemoryRow text='"what medication am I taking?"' status="exposed" statusColor="bg-destructive/20 text-destructive" scan={!prefersReducedMotion} />
                        <MemoryRow text='"my salary is $94k..."' status="exposed" statusColor="bg-destructive/20 text-destructive" scan={!prefersReducedMotion} />
                        <MemoryRow text='"my home address is..."' status="exposed" statusColor="bg-destructive/20 text-destructive" scan={!prefersReducedMotion} />
                        <MemoryRow text='"remind me to call my therapist"' status="exposed" statusColor="bg-destructive/20 text-destructive" scan={!prefersReducedMotion} />
                        <MemoryRow text="+ 2,847 more stored queries" status="retained" statusColor="bg-destructive/20 text-destructive" isLast scan={!prefersReducedMotion} />
                    </div>
                </VaultCard>

                <VaultCard title="JINNI MEMORY" badgeText="your machine" badgeColor="bg-secondary/20 text-secondary" label="stays here ↓ lancedb">
                    <div className="flex justify-center items-center h-12">
                       <div className="border border-border rounded-md px-4 py-2 flex items-center gap-2">
                         <span className="relative flex h-3 w-3">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                         </span>
                         <span className="text-xs font-headline">YOUR DEVICE</span>
                       </div>
                    </div>
                    <div className="space-y-1 mt-4">
                        <MemoryRow text='"what medication am I taking?"' status="sealed" statusColor="bg-secondary/20 text-secondary" />
                        <MemoryRow text='"my salary is $94k..."' status="sealed" statusColor="bg-secondary/20 text-secondary" />
                        <MemoryRow text='"my home address is..."' status="sealed" statusColor="bg-secondary/20 text-secondary" />
                        <MemoryRow text='"remind me to call my therapist"' status="sealed" statusColor="bg-secondary/20 text-secondary" />
                        <MemoryRow text="+ everything else you've ever said" status="yours" statusColor="bg-secondary/20 text-secondary" isLast/>
                    </div>
                </VaultCard>
            </div>
            
            <div className="mt-12">
                <p className="font-headline text-muted-foreground text-sm mb-4">// MEMORY COMPARISON</p>
                <div className="bg-card/80 border-[0.5px] border-border rounded-md p-4">
                    <ComparisonRow label="stored location" cloudValue="their servers" jinniValue="your device" />
                    <ComparisonRow label="who can access it" cloudValue="corp + govt" jinniValue="only you" />
                    <ComparisonRow label="used for training" cloudValue="yes" jinniValue="never" />
                    <ComparisonRow label="deleted when you want" cloudValue="maybe" jinniValue="instantly" />
                    <ComparisonRow label="survives vendor shutdown" cloudValue="no" jinniValue="always" />
                </div>
            </div>
        </section>
    );
}
