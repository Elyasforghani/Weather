'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, CloudRain, Sun, Wind, AlertTriangle, Thermometer, Sparkles } from 'lucide-react';
import { formatTemp } from './WeatherIcon';

const AQI_LABELS = {
  1: 'Good',
  2: 'Moderate',
  3: 'Sensitive',
  4: 'Unhealthy',
  5: 'Very Unhealthy',
  6: 'Hazardous',
};

const TONE_CLASSES = {
  sky: 'bg-sky-500/15 border-sky-400/25 text-sky-300',
  amber: 'bg-amber-500/15 border-amber-400/25 text-amber-300',
  cyan: 'bg-cyan-500/15 border-cyan-400/25 text-cyan-300',
  rose: 'bg-rose-500/15 border-rose-400/25 text-rose-300',
  slate: 'bg-white/[0.06] border-white/10 text-zinc-200',
};

function getUvLabel(uv) {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

function buildAdvisories(location, current, todayDay, unit) {
  if (!location || !current) return [];
  const items = [];

  const rainChance = todayDay?.daily_chance_of_rain ?? 0;
  if (rainChance >= 50) {
    items.push({
      id: 'rain',
      title: 'Rain Expected',
      message: `High chance of rain (${rainChance}%) — carry an umbrella today.`,
      Icon: CloudRain,
      tone: 'sky',
    });
  }

  const uv = current.uv ?? todayDay?.uv ?? 0;
  if (uv >= 6) {
    items.push({
      id: 'uv',
      title: 'High UV Advisory',
      message: `UV index is ${uv} (${getUvLabel(uv)}) — use sun protection outdoors.`,
      Icon: Sun,
      tone: 'amber',
    });
  }

  if ((current.wind_kph ?? 0) >= 30) {
    items.push({
      id: 'wind',
      title: 'Strong Wind',
      message: `Breezy conditions at ${Math.round(current.wind_kph)} km/h.`,
      Icon: Wind,
      tone: 'cyan',
    });
  }

  const aqiIndex = current.air_quality?.['us-epa-index'];
  if (aqiIndex >= 3) {
    items.push({
      id: 'aqi',
      title: 'Air Quality Alert',
      message: `Air quality is ${AQI_LABELS[aqiIndex] || 'Elevated'} — limit prolonged outdoor exertion.`,
      Icon: AlertTriangle,
      tone: 'rose',
    });
  }

  if (current.temp_c >= 35) {
    items.push({
      id: 'heat',
      title: 'Heat Advisory',
      message: `Currently ${formatTemp(current.temp_c, unit)}°${unit} — stay hydrated and seek shade.`,
      Icon: Thermometer,
      tone: 'rose',
    });
  } else if (current.temp_c <= 2) {
    items.push({
      id: 'cold',
      title: 'Cold Advisory',
      message: `Currently ${formatTemp(current.temp_c, unit)}°${unit} — dress in warm layers.`,
      Icon: Thermometer,
      tone: 'cyan',
    });
  }

  items.push({
    id: 'briefing',
    title: 'Daily Briefing',
    message: `Today in ${location.name}: ${current.condition?.text || 'Updating'}, High ${formatTemp(todayDay?.maxtemp_c, unit)}° / Low ${formatTemp(todayDay?.mintemp_c, unit)}°.`,
    Icon: Sparkles,
    tone: 'slate',
  });

  return items;
}

export default function WeatherAlertsPopover({ location, current, todayDay, unit = 'C' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const advisories = buildAdvisories(location, current, todayDay, unit);
  const hasActiveAlerts = advisories.length > 1;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Weather advisories and alerts"
        title="Weather advisories"
        className={`relative p-2.5 rounded-full border backdrop-blur-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
          open
            ? 'bg-white/[0.14] border-white/25 text-white'
            : 'bg-white/[0.06] border-white/[0.1] text-zinc-300 hover:bg-white/[0.1]'
        }`}
      >
        <Bell className="w-4 h-4" />
        {hasActiveAlerts && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#080a0f] animate-pulse"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Weather advisories"
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 z-50 rounded-3xl bg-[#0d111a]/95 backdrop-blur-2xl border border-white/12 shadow-2xl p-4"
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <div>
              <h3 className="text-sm font-semibold text-white">Weather Advisories</h3>
              <p className="text-[11px] text-zinc-400">
                {hasActiveAlerts
                  ? `${advisories.length - 1} active alert${advisories.length - 1 > 1 ? 's' : ''}`
                  : 'All clear for today'}
              </p>
            </div>
            {location?.name && (
              <span className="px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/10 text-[10px] font-medium text-zinc-300">
                {location.name}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-80 overflow-y-auto custom-scrollbar">
            {advisories.map(({ id, title, message, Icon, tone }) => (
              <div
                key={id}
                className="flex items-start gap-3 p-3 rounded-2xl bg-white/[0.035] border border-white/[0.07]"
              >
                <div className={`p-2 rounded-xl border shrink-0 ${TONE_CLASSES[tone] || TONE_CLASSES.slate}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">{title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
