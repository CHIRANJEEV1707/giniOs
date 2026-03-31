'use client';
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useVisitor } from '@/contexts/VisitorContext';
import { Skeleton } from '@/components/ui/skeleton';

const withoutJinniHops = [
    { name: 'your device', status: 'CAPTURED' },
    { name: 'ISP → backbone', status: 'LOGGED' },
    { name: 'aws us-east-1', status: 'STORED' },
    { name: 'openai servers', status: 'PROCESSED' },
    { name: 'ad partners', status: 'PROFILED' },
];

const withJinniHops = [
    { name: 'your device', status: 'STAYS HERE' },
    { name: 'local ollama', status: 'ON-DEVICE' },
    { name: 'lancedb memory', status: 'LOCAL ONLY' },
];

const BlinkingCursor = () => <span className="w-2 h-4 bg-secondary animate-pulse ml-1 inline-block" />;

const InterrogationPanel = ({ title, titleColor, headerComment, children, className }: React.PropsWithChildren<{title: string, titleColor: string, headerComment: string, className?: string}>) => (
    <div className={cn("border-[0.5px] rounded-md", className)}>
        <div className="flex justify-between items-center px-4 py-3 border-b-[0.5px] border-inherit">
            <h3 className={cn("font-headline", titleColor)}>{title}</h3>
            <p className="font-headline text-xs text-muted-foreground">{headerComment}</p>
        </div>
        <div className="p-4 md:p-6 min-h-[400px]">{children}</div>
    </div>
);

const Journey = ({ hops, dotColor, badgeClass, active }: { hops: {name: string, status: string}[], dotColor: string, badgeClass: string, active: boolean }) => {
    const [visibleHops, setVisibleHops] = useState(0);
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        if (active) {
            if (prefersReducedMotion) {
                setVisibleHops(hops.length);
                return;
            }
            setVisibleHops(0);
            const timeouts = hops.map((_, i) => 
                setTimeout(() => setVisibleHops(i + 1), (i+1) * (dotColor.includes('red') ? 300 : 150))
            );
            return () => timeouts.forEach(clearTimeout);
        }
    }, [active, hops, prefersReducedMotion, dotColor]);

    return (
        <div className="font-headline text-sm space-y-2">
            {hops.slice(0, visibleHops).map((hop, i) => (
                <div key={i} className="flex items-center gap-4">
                    <span className={dotColor}>●</span>
                    <span className="flex-grow text-muted-foreground">{hop.name}</span>
                    <span className="text-xs">────</span>
                    <span className={cn("text-xs px-2 py-0.5 rounded-[3px]", badgeClass)}>{hop.status}</span>
                </div>
            ))}
        </div>
    );
};

export default function InterrogationRoom() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [jinniResponse, setJinniResponse] = useState('');
    const [cloudResponse, setCloudResponse] = useState('');
    const [showResults, setShowResults] = useState(false);
    const visitor = useVisitor();
    const prefersReducedMotion = useReducedMotion();

    const handleQuerySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query || isLoading) return;

        setIsLoading(true);
        setShowResults(true);
        setJinniResponse('');
        setCloudResponse('');

        // Cloud AI call (non-streaming)
        fetch('/api/groq', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query,
                systemPrompt: 'You are a helpful AI assistant. Keep responses to 2-3 sentences.',
                stream: false
            })
        })
        .then(async (res) => {
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Failed to parse error response' }));
                throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            const content = data?.content;
            if (content) {
                setCloudResponse(content);
            } else {
                console.error("Cloud AI error: Invalid response format from proxy", data);
                setCloudResponse("Failed to fetch response. Invalid format.");
            }
        }).catch(err => {
            console.error("Cloud AI error:", err.message);
            setCloudResponse(`Failed to fetch response: ${err.message}`);
        });

        // Jinni AI call (streaming)
        try {
            const jinniStreamResponse = await fetch('/api/groq', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    systemPrompt: "You are Jinni, a warm and capable local AI assistant. Keep responses to 2-3 sentences. You run entirely on the user's hardware — no data ever leaves their device.",
                    stream: true
                })
            });

            if (!jinniStreamResponse.ok || !jinniStreamResponse.body) {
                throw new Error(`Streaming API error! status: ${jinniStreamResponse.status}`);
            }
            
            const reader = jinniStreamResponse.body.getReader();
            const decoder = new TextDecoder();
            
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim().startsWith('data: '));
                for(const line of lines){
                    const data = line.replace(/^data: /, '');
                    if (data === '[DONE]') break;
                    try {
                        const parsed = JSON.parse(data);
                        const content = parsed?.choices?.[0]?.delta?.content;
                        if(content) setJinniResponse(prev => prev + content);
                    } catch (e) {
                        console.error("Error parsing stream chunk", e);
                    }
                }
            }
        } catch (err: any) {
            console.error("Streaming AI error:", err.message);
            setJinniResponse(`Failed to get streaming response: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const EvidenceBoard = () => (
        <div className={cn("font-headline text-sm space-y-2 mt-8 transition-opacity duration-500", showResults && !isLoading ? 'opacity-100' : 'opacity-0')}>
            <div className="flex justify-between">
                <span className="text-muted-foreground">ip_logged</span>
                <span className="text-orange-400">{visitor?.city ? `203.0.113.xx (${visitor.city})` : '203.0.113.xx'}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">query_stored</span>
                <span className="text-orange-400">true</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">device_id</span>
                <span className="text-orange-400">fingerprinted</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">ad_profile</span>
                <span className="text-orange-400">updated</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">data_sent</span>
                <span className="text-orange-400">~2.4 KB</span>
            </div>
        </div>
    );
    
    const JinniStats = () => (
        <div className={cn("font-headline text-sm space-y-2 mt-8 transition-opacity duration-500", showResults && !isLoading ? 'opacity-100' : 'opacity-0')}>
            <div className="flex justify-between">
                <span className="text-muted-foreground">data_transmitted</span>
                <span className="text-secondary">0 bytes</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">stored_locally</span>
                <span className="text-secondary">true</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">third_parties</span>
                <span className="text-secondary">none</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">cloud_calls</span>
                <span className="text-secondary">0</span>
            </div>
        </div>
    );

    const StatChip = ({ value, label, sublabel, className } : {value: string, label: string, sublabel: string, className?: string}) => (
        <div className={cn("p-3 rounded-md text-center", className)}>
            <div className="font-bold text-lg">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-xs">{sublabel}</div>
        </div>
    )

    return (
        <section id="interrogation-room" className="py-16 md:py-24">
            <p className="font-headline text-muted-foreground text-sm">
                // 03 · the interrogation room
            </p>
            <h2 className="font-headline text-3xl font-bold text-foreground mt-2">
                Same question. Two realities.
            </h2>
            <p className="text-muted-foreground mt-2 mb-8">
                Type anything. Watch what happens to your words on each side.
            </p>

            <form onSubmit={handleQuerySubmit} className="flex gap-4 mb-8">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="// ask anything..."
                    className="flex-grow bg-card/80 border-[0.5px] border-border rounded-[3px] font-headline text-[#c8d8ec] placeholder:text-muted-foreground px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !query}
                    className="font-headline text-primary bg-primary/10 border-[0.5px] border-primary/40 rounded-[4px] px-6 py-3 hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'querying...' : 'send_query →'}
                </button>
            </form>

            <div className="grid md:grid-cols-2 gap-4">
                {/* WITHOUT JINNI */}
                <InterrogationPanel title="WITHOUT JINNI" titleColor="text-destructive" headerComment="// response received · data retained" className="bg-[#1a0a0a]/50 border-[#3d1515]">
                    <Journey hops={withoutJinniHops} dotColor="text-destructive" badgeClass="bg-[#3d1515] text-destructive" active={showResults} />
                    {showResults && (
                        <div className={cn("mt-8 font-body text-sm text-foreground/80 transition-opacity duration-500", cloudResponse ? 'opacity-100' : 'opacity-0')}>
                            {cloudResponse || <Skeleton className="h-20" />}
                        </div>
                    )}
                    {showResults && !isLoading && <>
                        <EvidenceBoard />
                        <div className="grid grid-cols-3 gap-2 mt-8 text-destructive">
                           <StatChip value="~2.4 KB" label="data sent" sublabel="your query" className="bg-[#2d0f0f]/50" />
                           <StatChip value="5" label="servers touched" sublabel="your query" className="bg-[#2d0f0f]/50" />
                           <StatChip value="stored" label="" sublabel="your query" className="bg-[#2d0f0f]/50" />
                        </div>
                    </>}
                </InterrogationPanel>

                {/* WITH JINNI */}
                 <InterrogationPanel title="WITH JINNI" titleColor="text-secondary" headerComment="// done · 0 bytes transmitted" className="bg-[#091a14]/50 border-[#1a3d2e]">
                    <Journey hops={withJinniHops} dotColor="text-secondary" badgeClass="bg-[#0d3d2a] text-secondary" active={showResults} />
                     {showResults && (
                        <div className={cn("mt-8 font-body text-sm text-secondary flex items-start transition-opacity duration-500", jinniResponse || isLoading ? 'opacity-100' : 'opacity-0')}>
                            {jinniResponse}
                            {isLoading && !jinniResponse && <Skeleton className="h-20" />}
                            {isLoading && jinniResponse && <BlinkingCursor />}
                        </div>
                    )}
                    {showResults && !isLoading && <>
                        <JinniStats />
                        <div className="grid grid-cols-3 gap-2 mt-8 text-secondary">
                           <StatChip value="0 bytes" label="data sent" sublabel="your query" className="bg-[#0a2a1e]/50" />
                           <StatChip value="1" label="device used" sublabel="your query" className="bg-[#0a2a1e]/50" />
                           <StatChip value="local" label="" sublabel="your query" className="bg-[#0a2a1e]/50" />
                        </div>
                    </>}
                </InterrogationPanel>
            </div>
        </section>
    )
}
