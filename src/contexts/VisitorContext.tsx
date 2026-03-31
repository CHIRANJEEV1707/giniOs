'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export type VisitorData = {
  city: string | null;
  country: string | null;
  country_code: string | null;
  lat: number | null;
  lng: number | null;
};

const VisitorContext = createContext<VisitorData | null>(null);

export const VisitorProvider = ({ children }: { children: React.ReactNode }) => {
  const [visitorData, setVisitorData] = useState<VisitorData | null>(null);

  useEffect(() => {
    const fetchVisitorData = async () => {
      // Prevent fetching on server
      if (typeof window === 'undefined') return;
      
      try {
        const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
        if (res.ok) {
          const data = await res.json();
          const location = {
            city: data.city || null,
            country: data.country || null,
            country_code: data.country_code || null,
            lat: data.latitude ? parseFloat(data.latitude) : null,
            lng: data.longitude ? parseFloat(data.longitude) : null,
          };
          setVisitorData(location);
          
          supabase.from('visitors').insert([location]).then(({ error }) => {
            if (error) {
              console.error('Error logging visitor:', error.message);
            }
          });
        }
      } catch (error) {
        console.error('Failed to fetch visitor location:', error);
        setVisitorData({ city: null, country: null, country_code: null, lat: null, lng: null });
      }
    };

    fetchVisitorData();
  }, []);

  return (
    <VisitorContext.Provider value={visitorData}>
      {children}
    </VisitorContext.Provider>
  );
};

export const useVisitor = () => {
  return useContext(VisitorContext);
};
