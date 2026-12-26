'use client';

import { CloudRain, Droplets, Wind, Sun } from 'lucide-react';
import WeatherIcon, { formatTemp } from './WeatherIcon';

function formatLocalTime(localtime = '') {
  const timePart = localtime.split(' ')[1];
  if (!timePart) return '';
  const [hStr, mStr] = timePart.split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return timePart;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr} ${ampm}`;
}

export default function CurrentWeatherCard({ location, current, todayDay, unit = 'C' }) {
  if (!location || !current) return null;

  const rainChance = todayDay?.daily_chance_of_rain ?? 0;
  const maxTemp = todayDay?.maxtemp_c;
  const minTemp = todayDay?.mintemp_c;

  const quickStats = [
    {
      label: 'Precipitation',
      value: `${rainChance}%`,
      Icon: CloudRain,
      color: 'text-sky-400',
    },
    {
      label: 'Humidity',
      value: `${current.humidity}%`,
      Icon: Droplets,
      color: 'text-cyan-300',
    },
    {
      label: 'Wind Speed',
      value: `${Math.round(current.wind_kph)} km/h`,
      Icon: Wind,
      color: 'text-slate-300',
    },
    {
      label: 'UV Index',
      value: `${current.uv ?? 0}`,
      Icon: Sun,
      color: 'text-amber-300',
      desktopOnly: true,
    },
  ];

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-400">
            Current Weather
          </p>
          <p className="text-xs text-zinc-500 mt-1 tabular-nums">
            {formatLocalTime(location.localtime)}
          </p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-semibold text-white leading-tight">{location.name}</h2>
          <p className="text-xs text-zinc-400 truncate max-w-[140px]">{location.country}</p>
        </div>
      </div>

      {/* Main Temp + Glossy Icon */}
      <div className="flex items-center justify-between sm:justify-center gap-4 sm:gap-6 py-2">
        <WeatherIcon
          condition={current.condition?.text}
          isDay={current.is_day}
          className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
        />

        <div className="flex flex-col">
          <div className="flex items-start leading-none">
            <span className="text-6xl xl:text-7xl font-light tracking-tight text-white tabular-nums">
              {formatTemp(current.temp_c, unit)}
            </span>
            <span className="text-2xl font-light text-zinc-400 mt-1 ml-0.5">°{unit}</span>
          </div>
          <p className="text-sm font-medium text-zinc-200 mt-2 capitalize">
            {current.condition?.text}
          </p>
          {maxTemp !== undefined && minTemp !== undefined && (
            <p className="text-xs text-zinc-400 mt-1 tabular-nums">
              H: {formatTemp(maxTemp, unit)}° · L: {formatTemp(minTemp, unit)}°
            </p>
          )}
        </div>
      </div>

      {/* Bottom Stats Sub-card */}
      <div className="glass-subcard rounded-2xl p-3.5 grid grid-cols-3 sm:grid-cols-4 gap-2">
        {quickStats.map(({ label, value, Icon, color, desktopOnly }) => (
          <div
            key={label}
            className={`${desktopOnly ? 'hidden sm:flex' : 'flex'} flex-col items-center text-center gap-1.5`}
          >
            <Icon className={`w-4 h-4 ${color}`} strokeWidth={1.8} />
            <span className="text-sm font-semibold text-white tabular-nums leading-none">
              {value}
            </span>
            <span className="text-[10px] text-zinc-400 leading-tight">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
