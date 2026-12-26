'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Plus, Clock, Lightbulb } from 'lucide-react';
import WeatherIcon, { formatTemp } from './WeatherIcon';

function formatTime(localtime = '') {
  const timePart = localtime.split(' ')[1];
  if (!timePart) return '';
  const [hStr, mStr] = timePart.split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return timePart;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr} ${ampm}`;
}

export default function CitiesCard({
  activeCity,
  onSelectCity,
  unit = 'C',
  mode = 'compact',
  savedCities = [],
  recentCities = [],
  currentTip = '',
  onRemoveCity,
  onViewAll,
  onFocusSearch,
}) {
  const [cityData, setCityData] = useState({});
  const fetchedRef = useRef(new Set());

  useEffect(() => {
    let cancelled = false;

    const toFetch = savedCities.filter((c) => !fetchedRef.current.has(c.toLowerCase()));
    if (toFetch.length === 0) return;

    toFetch.forEach((cityName) => {
      const key = cityName.toLowerCase();
      fetchedRef.current.add(key);

      fetch(`/api/weather?q=${encodeURIComponent(cityName)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !data || data.error) return;
          setCityData((prev) => ({ ...prev, [key]: data }));
        })
        .catch(() => {
          fetchedRef.current.delete(key);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [savedCities]);

  if (mode === 'full') {
    return (
      <section className="flex flex-col gap-4 w-full max-w-3xl mx-auto">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-xl font-semibold text-white">Saved Cities</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Tap a city to load its live forecast and radar
            </p>
          </div>
          {onFocusSearch && (
            <button
              type="button"
              onClick={onFocusSearch}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add City
            </button>
          )}
        </div>

        {recentCities.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-1">
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mr-1">
              <Clock className="w-3.5 h-3.5" />
              Recent:
            </span>
            {recentCities.map((cityName) => (
              <button
                key={cityName}
                type="button"
                onClick={() => onSelectCity(cityName, true)}
                className="px-3 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-xs text-zinc-200 transition-colors cursor-pointer"
              >
                {cityName}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5">
          {savedCities.map((cityName) => {
            const info = cityData[cityName.toLowerCase()];
            const isSelected = activeCity?.toLowerCase() === cityName.toLowerCase();

            return (
              <div
                key={cityName}
                className={`group relative glass-panel glass-panel-hover rounded-3xl p-5 flex items-center justify-between gap-4 cursor-pointer ${
                  isSelected ? 'border-sky-400/40 bg-sky-500/[0.07]' : ''
                }`}
                onClick={() => onSelectCity(cityName, true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCity(cityName, true);
                  }
                }}
              >
                <div className="flex items-center gap-5 min-w-0">
                  <span className="text-4xl sm:text-5xl font-light text-white tabular-nums w-20 shrink-0">
                    {info ? `${formatTemp(info.current?.temp_c, unit)}°` : '--'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate">
                      {info?.current?.condition?.text || 'Loading...'}
                    </p>
                    <p className="text-xs text-zinc-400 truncate mt-1">
                      {info?.location?.name || cityName}
                      {info?.location?.localtime ? `, ${formatTime(info.location.localtime)}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <WeatherIcon
                    condition={info?.current?.condition?.text || ''}
                    isDay={info?.current?.is_day ?? 1}
                    className="w-16 h-16"
                  />
                  {savedCities.length > 1 && onRemoveCity && (
                    <button
                      type="button"
                      aria-label={`Remove ${cityName}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveCity(cityName);
                      }}
                      className="p-2 rounded-full text-zinc-500 hover:text-red-300 hover:bg-red-500/15 opacity-70 group-hover:opacity-100 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {currentTip && (
          <div className="rounded-2xl p-4 bg-gradient-to-br from-sky-500/[0.11] via-indigo-500/[0.07] to-transparent border border-sky-400/20 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-white">Weather Tip</p>
              <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{currentTip}</p>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="glass-panel rounded-3xl p-5 flex flex-col gap-3.5 h-full">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">Popular Cities</h3>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs text-zinc-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            View more
          </button>
        )}
      </div>

      {/* Horizontal strip on mobile, vertical list on desktop */}
      <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible scrollbar-hide pb-1 lg:pb-0">
        {savedCities.slice(0, 5).map((cityName) => {
          const info = cityData[cityName.toLowerCase()];
          const isSelected = activeCity?.toLowerCase() === cityName.toLowerCase();

          return (
            <button
              key={cityName}
              type="button"
              onClick={() => onSelectCity(cityName)}
              className={`shrink-0 lg:shrink w-44 lg:w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-white/[0.11] border-white/20 text-white'
                  : 'bg-white/[0.025] border-white/[0.05] text-zinc-300 hover:bg-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <WeatherIcon
                  condition={info?.current?.condition?.text || ''}
                  isDay={info?.current?.is_day ?? 1}
                  className="w-8 h-8"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {info?.location?.name || cityName}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {info?.current?.condition?.text || 'Loading...'}
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium text-white tabular-nums shrink-0">
                {info ? `${formatTemp(info.current?.temp_c, unit)}°` : '--'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
