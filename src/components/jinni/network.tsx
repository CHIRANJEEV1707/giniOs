'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNowStrict } from 'date-fns';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { geoPath, geoNaturalEarth1 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature as GeoJSONFeature, FeatureCollection as GeoJSONFeatureCollection, Geometry } from 'geojson';


const worldUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

type Point = {
  id: number;
  lat: number;
  lng: number;
  city?: string;
  country?: string;
  created_at: string;
};

type Activity = {
    id: number;
    type: 'VISITOR' | 'NODE';
    city: string;
    country: string;
    created_at: string;
};

const ActivityPill = ({ type }: { type: 'VISITOR' | 'NODE' }) => (
    <span className={cn(
        "font-headline text-xs px-2 py-0.5 rounded-[3px]",
        type === 'VISITOR' ? "bg-[#0d1e3d] text-[#4da8ff]" : "bg-[#0d2e1e] text-[#7dd3a8]"
    )}>
        [{type}]
    </span>
);

interface MapProps {
    visitors: Point[];
    nodes: Point[];
    newestNode: number | null;
    prefersReducedMotion: boolean;
    onNewestNodeAnimationEnd: () => void;
}

const Map = React.memo(function Map({ visitors, nodes, newestNode, prefersReducedMotion, onNewestNodeAnimationEnd }: MapProps) {
    const [geographies, setGeographies] = useState<GeoJSONFeature<Geometry, any>[]>([]);
    const width = 960;
    const height = 480;

    useEffect(() => {
        fetch(worldUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }
                return response.json();
            })
            .then(worldData => {
                if (worldData.objects.countries) {
                    const countries = feature(worldData, worldData.objects.countries) as GeoJSONFeatureCollection;
                    setGeographies(countries.features);
                }
            })
            .catch(error => console.error("Error fetching or parsing world data:", error));
    }, []);

    const projection = useMemo(() => {
        return geoNaturalEarth1()
            .scale(150)
            .translate([width / 2, height / 2]);
    }, []);

    const pathGenerator = geoPath().projection(projection);
    
    if (geographies.length === 0) {
        const paddingTop = `${(height/width) * 100}%`;
        return <div style={{width: '100%', paddingTop }} className="relative bg-[#0a0d12]" />;
    }

    return (
        <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{display: 'block'}}>
            <g>
                {geographies.map((geo, i) => (
                    <path
                        key={`geo-${i}`}
                        d={pathGenerator(geo) || ''}
                        fill="#0f1923"
                        stroke="#1a2535"
                        strokeWidth={0.5}
                    />
                ))}
            </g>
            <g>
                {visitors.map((v) => {
                    const coords = projection([v.lng, v.lat]);
                    if (!coords) return null;
                    return (
                        <circle
                            key={`visitor-${v.id}`}
                            cx={coords[0]}
                            cy={coords[1]}
                            r={3}
                            fill="#4da8ff"
                            className={prefersReducedMotion ? '' : 'animate-pulse-opacity'}
                            style={{ animationDelay: `${v.id % 20 * 100}ms` }}
                        />
                    );
                })}
            </g>
            <g>
                {nodes.map((n) => {
                    const coords = projection([n.lng, n.lat]);
                    if (!coords) return null;
                    return (
                        <g key={`node-${n.id}`}>
                            <circle cx={coords[0]} cy={coords[1]} r={4} fill="#7dd3a8" />
                            {newestNode === n.id && !prefersReducedMotion ? (
                               <circle 
                                    cx={coords[0]} 
                                    cy={coords[1]} 
                                    r={4} 
                                    fill="none" 
                                    stroke="#7dd3a8" 
                                    strokeWidth={2} 
                                    className="animate-ring-pulse" 
                                    onAnimationEnd={onNewestNodeAnimationEnd} />
                            ) : null}
                        </g>
                    );
                })}
            </g>
        </svg>
    );
});


export default function Network() {
    const [nodes, setNodes] = useState<Point[]>([]);
    const [visitors, setVisitors] = useState<Point[]>([]);
    const [nodeCount, setNodeCount] = useState(0);
    const [newestNode, setNewestNode] = useState<number | null>(null);
    const [activity, setActivity] = useState<Activity[]>([]);
    const prefersReducedMotion = useReducedMotion();

    const fetchInitialData = useCallback(async () => {
        const { count, error: countError } = await supabase.from('waitlist').select('*', { count: 'exact', head: true });
        if (count) setNodeCount(count);

        const { data: nodesData, error: nodesError } = await supabase.from('waitlist').select('id, lat, lng, city, country, created_at').not('lat', 'is', null);
        if (nodesData) setNodes(nodesData as Point[]);

        const { data: visitorsData, error: visitorsError } = await supabase.from('visitors').select('id, lat, lng, city, country, created_at').not('lat', 'is', null);
        if (visitorsData) setVisitors(visitorsData as Point[]);
        
        const combined = [
            ...(nodesData || []).map(n => ({...n, type: 'NODE' as const})),
            ...(visitorsData || []).map(v => ({...v, type: 'VISITOR' as const}))
        ].filter(i => i.city && i.country).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        setActivity(combined.slice(0, 10));

    }, []);

    useEffect(() => {
        fetchInitialData();

        const nodeChannel = supabase.channel('waitlist_realtime')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'waitlist' }, (payload) => {
                const newNode = payload.new as Point;
                setNodeCount(c => c + 1);
                if (newNode.lat && newNode.lng) {
                    setNodes(prev => [...prev, newNode]);
                    setNewestNode(newNode.id);
                }
                if (newNode.city && newNode.country) {
                    setActivity(prev => [{...newNode, type: 'NODE'}, ...prev].slice(0, 10));
                }
            }).subscribe();

        const visitorChannel = supabase.channel('visitors_realtime')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'visitors' }, (payload) => {
                const newVisitor = payload.new as Point;
                if (newVisitor.lat && newVisitor.lng) {
                    setVisitors(prev => [...prev, newVisitor]);
                }
                if (newVisitor.city && newVisitor.country) {
                    setActivity(prev => [{...newVisitor, type: 'VISITOR'}, ...prev].slice(0, 10));
                }
            }).subscribe();

        return () => {
            supabase.removeChannel(nodeChannel);
            supabase.removeChannel(visitorChannel);
        };
    }, [fetchInitialData]);
    
    const [time, setTime] = useState(Date.now());
    useEffect(() => {
      const interval = setInterval(() => setTime(Date.now()), 60000);
      return () => clearInterval(interval);
    }, []);

    const onNewestNodeAnimationEnd = useCallback(() => {
        setNewestNode(null);
    }, []);

    return (
        <section id="network" className="py-16 md:py-24">
            <div className="bg-card/90 border-[0.5px] border-border rounded-[4px] p-4 md:p-6 font-headline text-muted-foreground text-sm space-y-1">
                <p>// JINNI.network</p>
                <p> &gt; nodes online: <span className="text-secondary">{nodeCount.toLocaleString()}</span></p>
                <p> &gt; locations: city-level only</p>
                <p> &gt; data stored per node: 0 bytes</p>
                <p> &gt; // each dot is someone who chose local-first</p>
            </div>
            
            <div className="mt-8 bg-[#0a0d12] border-[0.5px] border-border rounded-[4px] overflow-hidden">
                <Map 
                  nodes={nodes}
                  visitors={visitors}
                  newestNode={newestNode}
                  prefersReducedMotion={prefersReducedMotion}
                  onNewestNodeAnimationEnd={onNewestNodeAnimationEnd}
                />
            </div>
            
            <div className="mt-4 bg-card/90 border-[0.5px] border-border rounded-[4px] p-4 md:p-6 font-headline text-sm space-y-3">
               {activity.map((item) => (
                    <div key={`${item.type}-${item.id}`} className="flex items-center gap-4">
                        <ActivityPill type={item.type} />
                        <span className="text-foreground">{item.city}, {item.country}</span>
                        <span className="flex-grow border-b border-dashed border-border/30"></span>
                        <span className="text-muted-foreground">{formatDistanceToNowStrict(new Date(item.created_at), { addSuffix: true })}</span>
                    </div>
               ))}
            </div>

            <div className="text-center text-xs text-[#334155] font-headline mt-8 space-y-1">
                <p>// contrast: google assistant has logged 4.2B queries today.</p>
                <p>// jinni nodes logged: 0. by design.</p>
            </div>
        </section>
    );
}
