'use client';

import { CloudRain, Droplets, Wind } from 'lucide-react';
import WeatherIcon, { formatTemp } from './WeatherIcon';

function formatDayLabel(dateStr, index) {
  const dateObj = new Date(`${dateStr}T00:00:00`);
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNum = dateObj.getDate();
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
  return {
    title: index === 0 ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'long' }),
    compactDate: index === 0 ? 'Today' : `${dayNum} ${month}, ${weekday}`,
  };
}

export default function DailyForecast({
  days = [],
  selectedDayIndex = 0,
  onSelectDay,
  unit = 'C',
  mode = 'compact',
}) {
  if (!days || days.length === 0) return null;

  const selectedDay = days[selectedDayIndex] || days[0];

  if (mode === 'full') {
    return (
      <div className="flex flex-col gap-5 w-full">
        {/* Highlight Hero Card for Selected Day */}
        <section className="glass-panel rounded-3xl p-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <WeatherIcon
                condition={selectedDay.day?.condition?.text}
                isDay={1}
                className="w-24 h-24 drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
              />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-400">
                  {formatDayLabel(selectedDay.date, selectedDayIndex).title} · {selectedDay.date}
                </p>
                <p className="text-lg font-medium text-white mt-1 capitalize">
                  {selectedDay.day?.condition?.text}
                </p>
              </div>
            </div>

            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-5xl sm:text-6xl font-light text-white">
                {formatTemp(selectedDay.day?.maxtemp_c, unit)}°
              </span>
              <span className="text-2xl text-zinc-500 mx-1">/</span>
              <span className="text-3xl font-light text-zinc-400">
                {formatTemp(selectedDay.day?.mintemp_c, unit)}°
              </span>
            </div>
          </div>

          <div className="glass-subcard rounded-2xl p-4 grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center text-center gap-1.5">
              <CloudRain className="w-4 h-4 text-sky-400" />
              <span className="text-sm font-semibold text-white tabular-nums">
                {selectedDay.day?.daily_chance_of_rain ?? 0}%
              </span>
              <span className="text-[11px] text-zinc-400">Precipitation</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <Droplets className="w-4 h-4 text-cyan-300" />
              <span className="text-sm font-semibold text-white tabular-nums">
                {selectedDay.day?.avghumidity ?? 0}%
              </span>
              <span className="text-[11px] text-zinc-400">Avg Humidity</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <Wind className="w-4 h-4 text-slate-300" />
              <span className="text-sm font-semibold text-white tabular-nums">
                {Math.round(selectedDay.day?.maxwind_kph ?? 0)} km/h
              </span>
              <span className="text-[11px] text-zinc-400">Max Wind</span>
            </div>
          </div>
        </section>

        {/* Full 7-Day Interactive List */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between px-2 pb-2">
            <h3 className="text-sm font-semibold text-white">7-Day Outlook</h3>
            <span className="text-xs text-zinc-400">Select a day to inspect</span>
          </div>

          {days.map((day, index) => {
            const isSelected = index === selectedDayIndex;
            const { title } = formatDayLabel(day.date, index);
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDay?.(index)}
                className={`w-full grid grid-cols-12 items-center gap-2 px-4 py-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-white/[0.11] border-white/20 text-white shadow-inner'
                    : 'bg-transparent border-transparent text-zinc-300 hover:bg-white/[0.05] hover:border-white/[0.08]'
                }`}
              >
                <span className="col-span-4 sm:col-span-3 text-sm font-medium text-white truncate">
                  {title}
                </span>
                <div className="col-span-4 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                  <WeatherIcon condition={day.day?.condition?.text} isDay={1} className="w-9 h-9" />
                  <span className="hidden sm:inline text-xs text-zinc-400 truncate">
                    {day.day?.condition?.text}
                  </span>
                </div>
                <span className="col-span-2 text-xs text-sky-400 tabular-nums text-center">
                  {day.day?.daily_chance_of_rain ?? 0}%
                </span>
                <div className="col-span-2 sm:col-span-3 flex items-center justify-end gap-2 text-sm tabular-nums">
                  <span className="font-semibold text-white">
                    {formatTemp(day.day?.maxtemp_c, unit)}°
                  </span>
                  <span className="text-zinc-500">
                    {formatTemp(day.day?.mintemp_c, unit)}°
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <section className="glass-panel rounded-3xl p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Forecast</h3>
        <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300">
          7 Days
        </span>
      </div>

      <div className="flex flex-col gap-1.5 flex-1 justify-between">
        {days.map((day, index) => {
          const isSelected = index === selectedDayIndex;
          const { compactDate } = formatDayLabel(day.date, index);
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay?.(index)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-white/[0.11] border-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'bg-transparent border-transparent text-zinc-300 hover:bg-white/[0.05] hover:border-white/[0.08]'
              }`}
            >
              <div className="flex items-center gap-3">
                <WeatherIcon condition={day.day?.condition?.text} isDay={1} className="w-8 h-8" />
                <div className="text-sm tabular-nums">
                  <span className="font-semibold text-white">
                    {formatTemp(day.day?.maxtemp_c, unit)}°
                  </span>
                  <span className="text-zinc-500 mx-1">/</span>
                  <span className="text-zinc-400">
                    {formatTemp(day.day?.mintemp_c, unit)}°
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-sky-400/90 tabular-nums hidden sm:inline">
                  {day.day?.daily_chance_of_rain ?? 0}%
                </span>
                <span className={`text-xs ${isSelected ? 'text-white font-medium' : 'text-zinc-400'}`}>
                  {compactDate}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
