import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Snowflake, Wind, Droplets, Search } from 'lucide-react';

const WEATHER_PRESETS = {
  paris: { temp: 22, condition: 'Sunny', humidity: 45, wind: 12, icon: Sun, forecast: [
    { day: 'Wed', temp: 24, cond: 'Sunny' },
    { day: 'Thu', temp: 21, cond: 'Partly Cloudy' },
    { day: 'Fri', temp: 19, cond: 'Rainy' }
  ]},
  tokyo: { temp: 26, condition: 'Cloudy', humidity: 70, wind: 8, icon: Cloud, forecast: [
    { day: 'Wed', temp: 27, cond: 'Cloudy' },
    { day: 'Thu', temp: 28, cond: 'Sunny' },
    { day: 'Fri', temp: 24, cond: 'Rainy' }
  ]},
  london: { temp: 15, condition: 'Rainy', humidity: 85, wind: 20, icon: CloudRain, forecast: [
    { day: 'Wed', temp: 14, cond: 'Rainy' },
    { day: 'Thu', temp: 16, cond: 'Cloudy' },
    { day: 'Fri', temp: 17, cond: 'Sunny' }
  ]},
  newyork: { temp: 19, condition: 'Sunny', humidity: 50, wind: 15, icon: Sun, forecast: [
    { day: 'Wed', temp: 20, cond: 'Sunny' },
    { day: 'Thu', temp: 22, cond: 'Sunny' },
    { day: 'Fri', temp: 18, cond: 'Cloudy' }
  ]},
  swiss: { temp: 3, condition: 'Snowy', humidity: 90, wind: 25, icon: Snowflake, forecast: [
    { day: 'Wed', temp: 2, cond: 'Snowy' },
    { day: 'Thu', temp: 0, cond: 'Heavy Snow' },
    { day: 'Fri', temp: -2, cond: 'Windy' }
  ]},
  generic: { temp: 23, condition: 'Partly Cloudy', humidity: 55, wind: 10, icon: Cloud, forecast: [
    { day: 'Day 1', temp: 24, cond: 'Sunny' },
    { day: 'Day 2', temp: 22, cond: 'Cloudy' },
    { day: 'Day 3', temp: 25, cond: 'Sunny' }
  ]}
};

const DummyWeather = ({ defaultDestination }) => {
  const [destination, setDestination] = useState(defaultDestination || '');
  const [currentWeather, setCurrentWeather] = useState(WEATHER_PRESETS.generic);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultDestination) {
      setDestination(defaultDestination);
      loadWeatherData(defaultDestination);
    } else {
      loadWeatherData('Paris');
    }
  }, [defaultDestination]);

  const loadWeatherData = (destName) => {
    setLoading(true);
    setTimeout(() => {
      const cleanDest = destName.toLowerCase().replace(/\s+/g, '');
      const matched = Object.keys(WEATHER_PRESETS).find(key => cleanDest.includes(key));
      
      if (matched) {
        setCurrentWeather(WEATHER_PRESETS[matched]);
      } else {
        // Generate pseudo-random weather based on character codes of destination name
        const charSum = destName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const temp = 12 + (charSum % 18); // 12 - 30 deg
        const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Windy'];
        const cond = conditions[charSum % conditions.length];
        
        let icon = Sun;
        if (cond === 'Cloudy') icon = Cloud;
        if (cond === 'Rainy') icon = CloudRain;
        if (cond === 'Windy') icon = Wind;

        setCurrentWeather({
          temp,
          condition: cond,
          humidity: 45 + (charSum % 40),
          wind: 6 + (charSum % 18),
          icon,
          forecast: [
            { day: 'Day 1', temp: temp + 2, cond: conditions[(charSum + 1) % conditions.length] },
            { day: 'Day 2', temp: temp - 1, cond: conditions[(charSum + 2) % conditions.length] },
            { day: 'Day 3', temp: temp + 1, cond: conditions[(charSum + 3) % conditions.length] }
          ]
        });
      }
      setLoading(false);
    }, 400);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (destination.trim()) {
      loadWeatherData(destination.trim());
    }
  };

  const IconComponent = currentWeather.icon;

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Local Forecast
          </h3>
          <p className="text-xs text-slate-400">Simulated real-time forecast data</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-auto">
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Search destination..."
            className="w-full sm:w-48 bg-slate-900/60 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </form>
      </div>

      {loading ? (
        <div className="h-44 flex flex-col items-center justify-center gap-2">
          <div className="h-7 w-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-400">Loading forecast...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Main temperature and details */}
          <div className="md:col-span-6 flex items-center gap-5">
            <div className="p-4 bg-indigo-950/40 rounded-2xl border border-indigo-900/20 text-indigo-400">
              <IconComponent className="h-12 w-12 stroke-[1.5]" />
            </div>
            <div>
              <div className="flex items-start">
                <span className="text-4xl font-extrabold text-white tracking-tight">{currentWeather.temp}</span>
                <span className="text-lg font-semibold text-indigo-400 mt-0.5">°C</span>
              </div>
              <p className="text-sm font-semibold text-slate-200 mt-0.5">{currentWeather.condition}</p>
              <p className="text-xs text-slate-500">Destination: {destination}</p>
            </div>
          </div>

          {/* Wind and humidity specs */}
          <div className="md:col-span-6 grid grid-cols-2 gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-850">
            <div className="flex items-center gap-2.5">
              <Droplets className="h-4 w-4 text-sky-400" />
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Humidity</p>
                <p className="text-xs font-bold text-slate-200">{currentWeather.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Wind className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Wind Speed</p>
                <p className="text-xs font-bold text-slate-200">{currentWeather.wind} km/h</p>
              </div>
            </div>
          </div>

          {/* 3-day forecast items */}
          <div className="md:col-span-12 border-t border-slate-800/60 pt-4 mt-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">3-Day Forecast</h4>
            <div className="grid grid-cols-3 gap-3">
              {currentWeather.forecast.map((dayItem, idx) => {
                let DayIcon = Sun;
                if (dayItem.cond.includes('Cloudy')) DayIcon = Cloud;
                else if (dayItem.cond.includes('Rainy')) DayIcon = CloudRain;
                else if (dayItem.cond.includes('Snowy') || dayItem.cond.includes('Snow')) DayIcon = Snowflake;
                else if (dayItem.cond.includes('Windy')) DayIcon = Wind;

                return (
                  <div key={idx} className="p-3 bg-slate-900/30 rounded-xl border border-slate-850 flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400">{dayItem.day}</span>
                    <DayIcon className="h-4.5 w-4.5 text-indigo-400/90" />
                    <span className="text-xs font-bold text-white">{dayItem.temp}°C</span>
                    <span className="text-[9px] text-slate-500 text-center truncate w-full">{dayItem.cond}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DummyWeather;
