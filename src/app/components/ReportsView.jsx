'use client';

import { Thermometer, TrendingUp, CloudRain, Wind } from 'lucide-react';
import WeatherIcon, { formatTemp } from './WeatherIcon';
import AtmosphericInsightsCard from './AtmosphericInsightsCard';

function getShortDay(dateStr, index) {
  if (index === 0) return 'Today';
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

export default function ReportsView({ location, current, days = [], unit = 'C' }) {
  if (!days || days.length === 0) return null;

  const avgTempC =
    days.reduce((sum, d) => sum + (d.day?.avgtemp_c ?? 0), 0) / days.length;

  let highDay = days[0];
  let lowDay = days[0];
  let peakWindDay = days[0];
  let totalRainChance = 0;

  days.forEach((d) => {
    if ((d.day?.maxtemp_c ?? -Infinity) > (highDay.day?.maxtemp_c ?? -Infinity)) {
      highDay = d;
    }
    if ((d.day?.mintemp_c ?? Infinity) < (lowDay.day?.mintemp_c ?? Infinity)) {
      lowDay = d;
    }
    if ((d.day?.maxwind_kph ?? -Infinity) > (peakWindDay.day?.maxwind_kph ?? -Infinity)) {
      peakWindDay = d;
    }
    totalRainChance += d.day?.daily_chance_of_rain ?? 0;
  });

  const avgRainChance = Math.round(totalRainChance / days.length);
  const globalMin = Math.min(...days.map((d) => d.day?.mintemp_c ?? 0));
  const globalMax = Math.max(...days.map((d) => d.day?.maxtemp_c ?? 1));
  const span = Math.max(globalMax - globalMin, 1);

  const highDayLabel = new Date(`${highDay.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
  });
  const lowDayLabel = new Date(`${lowDay.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
  });
  const windDayLabel = new Date(`${peakWindDay.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
  });

  const kpis = [
    {
      label: 'Weekly Avg Temp',
      value: `${formatTemp(avgTempC, unit)}°${unit}`,
      sub: location?.name || '7-day mean',
      Icon: Thermometer,
      accent: 'text-sky-300 bg-sky-500/15 border-sky-400/20',
    },
    {
      label: 'Weekly High / Low',
      value: `${formatTemp(highDay.day?.maxtemp_c, unit)}° / ${formatTemp(lowDay.day?.mintemp_c, unit)}°`,
      sub: `${highDayLabel} high · ${lowDayLabel} low`,
      Icon: TrendingUp,
      accent: 'text-amber-300 bg-amber-500/15 border-amber-400/20',
    },
    {
      label: 'Avg Rain Chance',
      value: `${avgRainChance}%`,
      sub: 'Across next 7 days',
      Icon: CloudRain,
      accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/20',
    },
    {
      label: 'Peak Wind Speed',
      value: `${Math.round(peakWindDay.day?.maxwind_kph ?? 0)} km/h`,
      sub: `Strongest on ${windDayLabel}`,
      Icon: Wind,
      accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/20',
    },
  ];

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, Icon, accent }) => (
          <div key={label} className="glass-panel rounded-3xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-zinc-400">{label}</span>
              <div className={`p-2 rounded-xl border ${accent}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-light text-white tabular-nums tracking-tight">
              {value}
            </p>
            <p className="text-[11px] text-zinc-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* 2-Column Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Temperature Range */}
        <section className="glass-panel rounded-3xl p-5 sm:p-6 lg:col-span-6 flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-semibold text-white">7-Day Temperature Range</h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Daily lows and highs relative to the weekly spread
            </p>
          </div>

          <div className="flex flex-col gap-3 flex-1 justify-between">
            {days.map((d, i) => {
              const minC = d.day?.mintemp_c ?? 0;
              const maxC = d.day?.maxtemp_c ?? 0;
              const leftPct = ((minC - globalMin) / span) * 100;
              const widthPct = Math.max(((maxC - minC) / span) * 100, 6);

              return (
                <div
                  key={d.date}
                  className="grid grid-cols-12 items-center gap-2.5 text-sm"
                >
                  <span className="col-span-3 sm:col-span-2 text-xs font-medium text-zinc-200">
                    {getShortDay(d.date, i)}
                  </span>
                  <div className="col-span-2 flex justify-center">
                    <WeatherIcon
                      condition={d.day?.condition?.text}
                      isDay={1}
                      className="w-7 h-7"
                    />
                  </div>
                  <span className="col-span-1 text-right text-xs text-zinc-400 tabular-nums">
                    {formatTemp(minC, unit)}°
                  </span>
                  <div className="col-span-5 sm:col-span-6 h-2 rounded-full bg-white/[0.08] relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>
                  <span className="col-span-1 text-left text-xs font-semibold text-white tabular-nums">
                    {formatTemp(maxC, unit)}°
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7-Day Precipitation & Humidity */}
        <section className="glass-panel rounded-3xl p-5 sm:p-6 lg:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">Precipitation & Humidity</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Daily rain probability vs average humidity
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" />
                Rain %
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400/80" />
                Humidity %
              </span>
            </div>
          </div>

          <div className="flex-1 flex items-end justify-between gap-2 sm:gap-3 pt-4 min-h-[210px]">
            {days.map((d, i) => {
              const rain = Math.min(Math.max(d.day?.daily_chance_of_rain ?? 0, 0), 100);
              const humidity = Math.min(Math.max(d.day?.avghumidity ?? 0, 0), 100);

              return (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <div className="w-full flex items-end justify-center gap-1 h-40">
                    <div className="flex flex-col items-center justify-end h-full w-3 sm:w-4 gap-1">
                      <span className="text-[9px] text-sky-300 tabular-nums">{rain}</span>
                      <div className="w-full rounded-t-md bg-white/[0.06] flex items-end flex-1 max-h-[120px]">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-sky-300 transition-all duration-500"
                          style={{ height: `${Math.max(rain, 4)}%` }}
                          title={`Rain chance: ${rain}%`}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-end h-full w-3 sm:w-4 gap-1">
                      <span className="text-[9px] text-indigo-300 tabular-nums">{humidity}</span>
                      <div className="w-full rounded-t-md bg-white/[0.06] flex items-end flex-1 max-h-[120px]">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-indigo-600/90 to-indigo-300/90 transition-all duration-500"
                          style={{ height: `${Math.max(humidity, 4)}%` }}
                          title={`Avg humidity: ${humidity}%`}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-zinc-400">{getShortDay(d.date, i)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Atmospheric Insights */}
      <AtmosphericInsightsCard current={current} day={days[0]} />
    </div>
  );
}
