'use client';

import { Leaf, Sun, Sunrise, Sunset, Moon, Lightbulb } from 'lucide-react';

const AQI_META = {
  1: { label: 'Good', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25' },
  2: { label: 'Moderate', color: 'text-amber-300 bg-amber-500/15 border-amber-400/25' },
  3: { label: 'Sensitive', color: 'text-orange-300 bg-orange-500/15 border-orange-400/25' },
  4: { label: 'Unhealthy', color: 'text-rose-300 bg-rose-500/15 border-rose-400/25' },
  5: { label: 'Very Unhealthy', color: 'text-purple-300 bg-purple-500/15 border-purple-400/25' },
  6: { label: 'Hazardous', color: 'text-red-300 bg-red-500/15 border-red-400/25' },
};

function getUvMeta(uv) {
  if (uv <= 2) return { label: 'Low', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25' };
  if (uv <= 5) return { label: 'Moderate', color: 'text-amber-300 bg-amber-500/15 border-amber-400/25' };
  if (uv <= 7) return { label: 'High', color: 'text-orange-300 bg-orange-500/15 border-orange-400/25' };
  if (uv <= 10) return { label: 'Very High', color: 'text-rose-300 bg-rose-500/15 border-rose-400/25' };
  return { label: 'Extreme', color: 'text-purple-300 bg-purple-500/15 border-purple-400/25' };
}

export function getWeatherTip(current, day) {
  const condition = (current?.condition?.text || day?.day?.condition?.text || '').toLowerCase();
  const rainChance = day?.day?.daily_chance_of_rain ?? 0;
  const uv = current?.uv ?? day?.day?.uv ?? 0;
  const wind = current?.wind_kph ?? 0;
  const temp = current?.temp_c ?? 20;

  if (condition.includes('thunder') || condition.includes('storm')) {
    return 'Thunderstorms in the area — best to stay indoors and unplug sensitive electronics if lightning is nearby.';
  }
  if (condition.includes('snow') || condition.includes('ice') || condition.includes('blizzard')) {
    return 'Snow or icy conditions expected — wear insulated boots and allow extra travel time on the roads.';
  }
  if (rainChance >= 55 || condition.includes('rain') || condition.includes('drizzle')) {
    return 'Wet weather ahead — pack a compact umbrella and a water-resistant jacket before heading out.';
  }
  if (uv >= 6) {
    return 'Strong UV levels right now — apply SPF 30+ sunscreen, wear sunglasses, and aim for shade around midday.';
  }
  if (wind >= 30) {
    return 'Gusty winds are picking up — secure loose outdoor items and expect a cooler wind chill.';
  }
  if (temp >= 34) {
    return 'Warm conditions outside — drink plenty of water and avoid intense outdoor workouts during peak afternoon heat.';
  }
  if (temp <= 4) {
    return 'Crisp, cold air today — layer up with a warm coat, especially for early morning or late evening trips.';
  }
  return 'Comfortable skies right now — a great window for a walk, errands, or keeping the windows cracked for fresh air.';
}

export default function AtmosphericInsightsCard({ current, day }) {
  const aqi = current?.air_quality;
  const aqiIndex = aqi?.['us-epa-index'] ?? 1;
  const aqiMeta = AQI_META[aqiIndex] || AQI_META[1];
  const aqiPercent = Math.min(Math.max((aqiIndex / 6) * 100, 12), 100);

  const uv = Number(current?.uv ?? day?.day?.uv ?? 0);
  const uvMeta = getUvMeta(uv);
  const uvPercent = Math.min(Math.max((uv / 11) * 100, 6), 100);

  const astro = day?.astro || {};
  const tip = getWeatherTip(current, day);

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">Atmospheric Insights</h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Air quality, UV radiation, and astronomical schedule
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Air Quality & UV Gauges */}
        <div className="lg:col-span-5 glass-subcard rounded-2xl p-4 flex flex-col justify-between gap-4">
          {/* AQI */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-zinc-300">
                <Leaf className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-medium">Air Quality (EPA)</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${aqiMeta.color}`}>
                {aqi ? `${aqiIndex} · ${aqiMeta.label}` : 'N/A'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-500"
                style={{ width: `${aqi ? aqiPercent : 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
              <span>PM2.5: {aqi?.pm2_5 !== undefined ? `${aqi.pm2_5.toFixed(1)} µg/m³` : '--'}</span>
              <span>PM10: {aqi?.pm10 !== undefined ? `${aqi.pm10.toFixed(1)} µg/m³` : '--'}</span>
            </div>
          </div>

          <div className="h-px bg-white/[0.06]" />

          {/* UV */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-zinc-300">
                <Sun className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-medium">UV Index</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${uvMeta.color}`}>
                {uv} · {uvMeta.label}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 transition-all duration-500"
                style={{ width: `${uvPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sun & Moon Schedule */}
        <div className="lg:col-span-4 glass-subcard rounded-2xl p-4 grid grid-cols-3 gap-2 items-center">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="p-2.5 rounded-2xl bg-amber-500/12 border border-amber-400/20 text-amber-300">
              <Sunrise className="w-4 h-4" />
            </div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">Sunrise</span>
            <span className="text-xs font-semibold text-white tabular-nums">
              {astro.sunrise || '--'}
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-2">
            <div className="p-2.5 rounded-2xl bg-orange-500/12 border border-orange-400/20 text-orange-300">
              <Sunset className="w-4 h-4" />
            </div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">Sunset</span>
            <span className="text-xs font-semibold text-white tabular-nums">
              {astro.sunset || '--'}
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-2">
            <div className="p-2.5 rounded-2xl bg-indigo-500/12 border border-indigo-400/20 text-indigo-300">
              <Moon className="w-4 h-4" />
            </div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">Moon</span>
            <span className="text-xs font-semibold text-white leading-tight">
              {astro.moon_phase || '--'}
            </span>
          </div>
        </div>

        {/* Contextual Weather Tip */}
        <div className="lg:col-span-3 rounded-2xl p-4 bg-gradient-to-br from-sky-500/[0.12] via-indigo-500/[0.08] to-transparent border border-sky-400/20 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2 text-sky-300">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span className="text-xs font-semibold">Smart Weather Tip</span>
          </div>
          <p className="text-xs text-zinc-200 leading-relaxed">{tip}</p>
        </div>
      </div>
    </section>
  );
}
