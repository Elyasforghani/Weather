'use client';

import { useState, useId } from 'react';
import {
  LuThermometerSun,
  LuEye,
  LuGauge,
  LuCloudy,
  LuSun,
  LuWind,
  LuDroplets,
  LuLeaf,
} from 'react-icons/lu';
import WeatherIcon, { formatTemp } from './WeatherIcon';

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'hourly', label: 'Hourly' },
  { id: 'details', label: 'More Details' },
];

const AQI_LABELS = {
  1: 'Good',
  2: 'Moderate',
  3: 'Sensitive',
  4: 'Unhealthy',
  5: 'Very Unhealthy',
  6: 'Hazardous',
};

function formatHour(timeStr = '', isNow = false) {
  if (isNow) return 'Now';
  const part = timeStr.split(' ')[1];
  if (!part) return '';
  const hour = parseInt(part.split(':')[0], 10);
  if (Number.isNaN(hour)) return part;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h = hour % 12 || 12;
  return `${h} ${ampm}`;
}

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function SummaryChart({ day, current, unit = 'C' }) {
  const [activeTab, setActiveTab] = useState('summary');
  const gradId = useId().replace(/:/g, '');
  const hours = day?.hour || [];

  // Sample 8 evenly spaced hours across the day for the wave summary
  const sampled = hours.filter((_, idx) => idx % 3 === 0).slice(0, 8);

  const svgWidth = 680;
  const svgHeight = 140;
  const padX = 36;
  const padTop = 34;
  const padBottom = 20;

  const temps = sampled.map((h) => Number(formatTemp(h.temp_c, unit)));
  const minT = temps.length ? Math.min(...temps) : 0;
  const maxT = temps.length ? Math.max(...temps) : 10;
  const range = Math.max(maxT - minT, 4);

  const points = sampled.map((h, i) => {
    const x =
      sampled.length > 1
        ? padX + (i * (svgWidth - padX * 2)) / (sampled.length - 1)
        : svgWidth / 2;
    const norm = (Number(formatTemp(h.temp_c, unit)) - minT) / range;
    const y = svgHeight - padBottom - norm * (svgHeight - padTop - padBottom);
    return { x, y, hour: h, temp: formatTemp(h.temp_c, unit) };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${svgHeight} L ${points[0].x} ${svgHeight} Z`
      : '';

  const aqiIndex = current?.air_quality?.['us-epa-index'];
  const detailItems = [
    {
      label: 'Feels Like',
      value: `${formatTemp(current?.feelslike_c, unit)}°${unit}`,
      Icon: LuThermometerSun,
      color: 'text-rose-400',
    },
    {
      label: 'Humidity',
      value: `${current?.humidity ?? '--'}%`,
      Icon: LuDroplets,
      color: 'text-sky-400',
    },
    {
      label: 'Wind',
      value: `${Math.round(current?.wind_kph ?? 0)} km/h ${current?.wind_dir ?? ''}`,
      Icon: LuWind,
      color: 'text-cyan-300',
    },
    {
      label: 'Visibility',
      value: `${current?.vis_km ?? '--'} km`,
      Icon: LuEye,
      color: 'text-slate-300',
    },
    {
      label: 'Pressure',
      value: `${current?.pressure_mb ?? '--'} mb`,
      Icon: LuGauge,
      color: 'text-purple-300',
    },
    {
      label: 'Cloud Cover',
      value: `${current?.cloud ?? '--'}%`,
      Icon: LuCloudy,
      color: 'text-zinc-300',
    },
    {
      label: 'UV Index',
      value: `${current?.uv ?? '--'}`,
      Icon: LuSun,
      color: 'text-amber-300',
    },
    {
      label: 'Air Quality',
      value: aqiIndex ? `${aqiIndex} · ${AQI_LABELS[aqiIndex] || 'N/A'}` : 'N/A',
      Icon: LuLeaf,
      color: 'text-emerald-400',
    },
  ];

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-5 h-full">
      {/* Header + Accessible Tablist */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Summary</h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">{day?.date || 'Today'}</p>
        </div>

        <div
          role="tablist"
          aria-label="Weather summary views"
          className="inline-flex items-center gap-1 p-1 rounded-2xl bg-zinc-950/60 border border-white/[0.08]"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  selected
                    ? 'bg-white/[0.12] text-white border border-white/15'
                    : 'text-zinc-400 border border-transparent hover:text-zinc-200'
                }`}
              >
                {tab.label}
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panel: Summary Wave Chart */}
      <div
        role="tabpanel"
        aria-labelledby="tab-summary"
        hidden={activeTab !== 'summary'}
        className="flex-1 flex flex-col justify-between gap-3 overflow-x-auto scrollbar-hide"
      >
        <div className="min-w-[520px] flex flex-col gap-2">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-36 sm:h-44 overflow-visible"
            role="img"
            aria-label="Temperature wave trend"
          >
            <defs>
              <linearGradient id={`${gradId}-fill`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
                <stop offset="65%" stopColor="#6366F1" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#080A0F" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${gradId}-stroke`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>

            {areaPath && <path d={areaPath} fill={`url(#${gradId}-fill)`} />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={`url(#${gradId}-stroke)`}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {points.map((pt, i) => (
              <g key={pt.hour.time || i}>
                <line
                  x1={pt.x}
                  y1={pt.y + 6}
                  x2={pt.x}
                  y2={svgHeight}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="3 4"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#0b0e15"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={pt.y - 12}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="13"
                  fontWeight="500"
                >
                  {pt.temp}°
                </text>
              </g>
            ))}
          </svg>

          {/* Aligned Icons / Rain % / Time Row */}
          <div className="grid grid-cols-8 gap-1 px-2 text-center">
            {sampled.map((h, i) => (
              <div key={h.time || i} className="flex flex-col items-center gap-1.5">
                <WeatherIcon
                  condition={h.condition?.text}
                  isDay={h.is_day}
                  className="w-7 h-7"
                />
                <span className="text-[11px] font-medium text-sky-400 tabular-nums">
                  {h.chance_of_rain ?? 0}%
                </span>
                <span className="text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
                  {formatHour(h.time, i === 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Panel: Hourly Strip */}
      <div
        role="tabpanel"
        aria-labelledby="tab-hourly"
        hidden={activeTab !== 'hourly'}
        className="flex-1 flex items-center"
      >
        <div className="flex gap-2.5 overflow-x-auto custom-scrollbar pb-2 w-full snap-x">
          {hours.map((h, i) => (
            <div
              key={h.time || i}
              className={`shrink-0 snap-start w-[74px] py-3.5 px-2 rounded-2xl flex flex-col items-center gap-2 border transition-colors ${
                i === 0
                  ? 'bg-white/[0.11] border-white/20 text-white'
                  : 'bg-white/[0.03] border-white/[0.07] text-zinc-300 hover:bg-white/[0.07]'
              }`}
            >
              <span className="text-[11px] text-zinc-400 tabular-nums">
                {formatHour(h.time, i === 0)}
              </span>
              <WeatherIcon condition={h.condition?.text} isDay={h.is_day} className="w-9 h-9" />
              <span className="text-sm font-semibold text-white tabular-nums">
                {formatTemp(h.temp_c, unit)}°
              </span>
              <span className="text-[10px] text-sky-400 tabular-nums">
                {h.chance_of_rain ?? 0}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tab Panel: More Details Telemetry Grid */}
      <div
        role="tabpanel"
        aria-labelledby="tab-details"
        hidden={activeTab !== 'details'}
        className="flex-1"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 h-full">
          {detailItems.map(({ label, value, Icon, color }) => (
            <div
              key={label}
              className="glass-subcard rounded-2xl p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center gap-2 text-zinc-400">
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-xs">{label}</span>
              </div>
              <p className="text-base font-semibold text-white tabular-nums">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
