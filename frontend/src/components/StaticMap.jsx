import React from 'react';
import { MapPin } from 'lucide-react';

const StaticMap = ({ destination }) => {
  const query = destination || 'Paris, France';
  
  // Safe embed wrapper pointing to Google Maps search results embed format (no API key needed)
  const iframeUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-emerald-950/40 rounded-xl text-emerald-400 border border-emerald-900/20">
          <MapPin className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Destination Map</h3>
          <p className="text-xs text-slate-400">Geographic locator for {query}</p>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[220px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900/60 shadow-inner relative">
        <iframe
          title="TravoBuddy Destination Map"
          width="100%"
          height="100%"
          style={{ 
            border: 0, 
            filter: 'grayscale(1) invert(0.9) contrast(1.2) opacity(0.85)' // Custom dark mode styled map
          }}
          loading="lazy"
          allowFullScreen
          src={iframeUrl}
        />
      </div>
    </div>
  );
};

export default StaticMap;
