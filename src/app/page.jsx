'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { Search, Bookmark, BookmarkCheck, User } from 'lucide-react';
import useFetch from './useFetch';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import RadarCard from './components/RadarCard';
import CitiesCard from './components/CitiesCard';
import DailyForecast from './components/DailyForecast';
import SummaryChart from './components/SummaryChart';
import WeatherAlertsPopover from './components/WeatherAlertsPopover';
import AtmosphericInsightsCard, { getWeatherTip } from './components/AtmosphericInsightsCard';
import ReportsView from './components/ReportsView';
import WeatherIcon, { formatTemp } from './components/WeatherIcon';

const DEFAULT_CITIES = ['Tehran', 'London', 'New York', 'Tokyo', 'Dubai'];
const STORAGE_KEY = 'atmos_saved_cities';
const RECENT_STORAGE_KEY = 'atmos_recent_cities';

function getAmbientGlow(condition = '') {
  const text = condition.toLowerCase();
  if (text.includes('thunder') || text.includes('storm')) {
    return {
      top: 'bg-indigo-500/20',
      bottom: 'bg-amber-500/10',
      accent: 'from-slate-900 via-[#090c14] to-[#080a0f]',
    };
  }
  if (text.includes('rain') || text.includes('drizzle')) {
    return {
      top: 'bg-sky-500/20',
      bottom: 'bg-blue-600/15',
      accent: 'from-[#0a1322] via-[#090d16] to-[#080a0f]',
    };
  }
  if (text.includes('snow') || text.includes('ice')) {
    return {
      top: 'bg-cyan-300/15',
      bottom: 'bg-indigo-400/15',
      accent: 'from-[#0e1726] via-[#0a0f18] to-[#080a0f]',
    };
  }
  if (text.includes('sun') || text.includes('clear')) {
    return {
      top: 'bg-amber-500/15',
      bottom: 'bg-sky-500/12',
      accent: 'from-[#141112] via-[#0a0d14] to-[#080a0f]',
    };
  }
  return {
    top: 'bg-slate-400/15',
    bottom: 'bg-sky-500/10',
    accent: 'from-[#0e121b] via-[#090b10] to-[#080a0f]',
  };
}

function WeatherSkeleton() {
  return (
    <div className="w-full max-w-[1400px] mx-auto animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-5 mt-2">
      <div className="lg:col-span-4 h-[330px] rounded-3xl bg-white/[0.04] border border-white/[0.07]" />
      <div className="lg:col-span-5 h-[330px] rounded-3xl bg-white/[0.04] border border-white/[0.07]" />
      <div className="lg:col-span-3 h-[330px] rounded-3xl bg-white/[0.04] border border-white/[0.07]" />
      <div className="lg:col-span-4 h-[310px] rounded-3xl bg-white/[0.04] border border-white/[0.07]" />
      <div className="lg:col-span-8 h-[310px] rounded-3xl bg-white/[0.04] border border-white/[0.07]" />
    </div>
  );
}

function WeatherDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'overview';

  const [city, setCity] = useState('Tehran');
  const [unit, setUnit] = useState('C');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [savedCities, setSavedCities] = useState(DEFAULT_CITIES);
  const [recentCities, setRecentCities] = useState([]);

  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchInputRef = useRef(null);
  const bentoRef = useRef(null);

  const { data, loading } = useFetch(`/api/weather?q=${encodeURIComponent(city)}`);

  // Hydrate saved & recent cities from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedCities(parsed);
        }
      }
      const rawRecent = localStorage.getItem(RECENT_STORAGE_KEY);
      if (rawRecent) {
        const parsedRecent = JSON.parse(rawRecent);
        if (Array.isArray(parsedRecent)) {
          setRecentCities(parsedRecent);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const recordRecentCity = (name) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    setRecentCities((prev) => {
      const next = [cleaned, ...prev.filter((c) => c.toLowerCase() !== cleaned.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const persistCities = (list) => {
    setSavedCities(list);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  };

  const resolvedCityName = data?.location?.name || city;
  const isCitySaved = savedCities.some(
    (c) => c.toLowerCase() === resolvedCityName.toLowerCase()
  );

  const toggleSaveCity = () => {
    if (isCitySaved) {
      if (savedCities.length <= 1) return;
      persistCities(
        savedCities.filter((c) => c.toLowerCase() !== resolvedCityName.toLowerCase())
      );
    } else {
      persistCities([resolvedCityName, ...savedCities.slice(0, 7)]);
    }
  };

  const handleRemoveCity = (name) => {
    if (savedCities.length <= 1) return;
    persistCities(savedCities.filter((c) => c.toLowerCase() !== name.toLowerCase()));
  };

  const selectCity = (name, goOverview = false) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    setCity(cleaned);
    setSelectedDayIndex(0);
    setShowSuggestions(false);
    setSuggestions([]);
    recordRecentCity(cleaned);
    if (goOverview) router.push('/');
  };

  const handleInputChange = async (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (val.trim().length >= 3) {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(val)}`);
        const results = await res.json();
        setSuggestions(Array.isArray(results) ? results : []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      selectCity(inputValue);
      setInputValue('');
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // Subtle entrance animation when data or view changes
  useEffect(() => {
    if (!data || loading || !bentoRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.bento-item',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, bentoRef);

    return () => ctx.revert();
  }, [data?.location?.name, view, loading]);

  const ambient = getAmbientGlow(data?.current?.condition?.text);
  const days = data?.forecast?.forecastday || [];
  const activeDay = days[selectedDayIndex] || days[0];

  return (
    <div
      className={`relative w-full min-h-screen bg-gradient-to-b ${ambient.accent} px-4 sm:px-6 lg:px-8 py-5 sm:py-6 overflow-x-clip`}
    >
      {/* Ambient Atmospheric Glow Orbs */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed -top-32 left-1/4 w-[520px] h-[520px] rounded-full blur-[130px] opacity-60 transition-colors duration-1000 ${ambient.top}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-0 right-1/4 w-[460px] h-[460px] rounded-full blur-[140px] opacity-50 transition-colors duration-1000 ${ambient.bottom}`}
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto flex flex-col gap-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Pill */}
          <div className="relative flex-1 min-w-[220px] max-w-md z-30">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
              placeholder="Search for location..."
              aria-label="Search for a city"
              autoComplete="off"
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.08] focus:bg-white/[0.1] border border-white/[0.1] text-sm text-white placeholder:text-zinc-400 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-all"
            />

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute top-full left-0 right-0 mt-2 rounded-2xl bg-[#0d111a]/95 backdrop-blur-2xl border border-white/12 shadow-2xl overflow-hidden max-h-64 overflow-y-auto custom-scrollbar z-50">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onMouseDown={() => {
                        selectCity(s.name, view === 'cities');
                        setInputValue('');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-white/[0.08] transition-colors border-b border-white/[0.06] last:border-0 flex flex-col cursor-pointer"
                    >
                      <span className="text-sm font-medium text-white">{s.name}</span>
                      <span className="text-xs text-zinc-400">
                        {[s.region, s.country].filter(Boolean).join(', ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {loading && data && (
              <span className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-[11px] font-medium text-sky-300 animate-pulse">
                Updating...
              </span>
            )}

            {/* °C / °F Toggle */}
            <div
              className="inline-flex items-center p-1 rounded-full bg-white/[0.06] border border-white/[0.1] backdrop-blur-xl"
              role="group"
              aria-label="Temperature unit"
            >
              {['C', 'F'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  aria-pressed={unit === u}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    unit === u
                      ? 'bg-white/[0.16] text-white border border-white/15'
                      : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>

            {/* Save / Unsave City */}
            <button
              type="button"
              onClick={toggleSaveCity}
              aria-label={isCitySaved ? 'Remove city from saved list' : 'Save city'}
              title={isCitySaved ? 'Saved' : 'Save city'}
              className={`p-2.5 rounded-full border backdrop-blur-xl transition-all cursor-pointer ${
                isCitySaved
                  ? 'bg-sky-500/20 border-sky-400/35 text-sky-300'
                  : 'bg-white/[0.06] border-white/[0.1] text-zinc-300 hover:bg-white/[0.1]'
              }`}
            >
              {isCitySaved ? (
                <BookmarkCheck className="w-4 h-4" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>

            {/* Weather Advisories Bell */}
            <WeatherAlertsPopover
              location={data?.location}
              current={data?.current}
              todayDay={days[0]?.day}
              unit={unit}
            />

            {/* Creator Link */}
            <Link
              href="/components/Creator"
              aria-label="Creator profile"
              className="flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-zinc-200 transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Main View Area */}
        {!data && loading && <WeatherSkeleton />}

        {data?.error && (
          <div className="glass-panel rounded-3xl p-8 max-w-md mx-auto text-center mt-10 border-red-400/25">
            <p className="text-red-300 font-medium">{data.error.message || 'Unable to load weather data.'}</p>
            <button
              type="button"
              onClick={() => selectCity('Tehran')}
              className="mt-4 px-5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white cursor-pointer"
            >
              Reset to Tehran
            </button>
          </div>
        )}

        {data && !data.error && (
          <div ref={bentoRef} className="w-full">
            {view === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Row 1 */}
                <div className="bento-item lg:col-span-4">
                  <CurrentWeatherCard
                    location={data.location}
                    current={data.current}
                    todayDay={days[0]?.day}
                    unit={unit}
                  />
                </div>
                <div className="bento-item lg:col-span-5">
                  <RadarCard
                    lat={data.location.lat}
                    lon={data.location.lon}
                    cityName={data.location.name}
                    className="h-80 lg:h-full min-h-[300px]"
                  />
                </div>
                <div className="bento-item lg:col-span-3">
                  <CitiesCard
                    activeCity={data.location.name}
                    onSelectCity={(name) => selectCity(name)}
                    unit={unit}
                    mode="compact"
                    savedCities={savedCities}
                    onViewAll={() => router.push('/?view=cities')}
                  />
                </div>

                {/* Row 2 */}
                <div className="bento-item lg:col-span-4">
                  <DailyForecast
                    days={days}
                    selectedDayIndex={selectedDayIndex}
                    onSelectDay={setSelectedDayIndex}
                    unit={unit}
                    mode="compact"
                  />
                </div>
                <div className="bento-item lg:col-span-8">
                  <SummaryChart day={activeDay} current={data.current} unit={unit} />
                </div>

                {/* Row 3 */}
                <div className="bento-item lg:col-span-12">
                  <AtmosphericInsightsCard current={data.current} day={activeDay} />
                </div>
              </div>
            )}

            {view === 'radar' && (
              <div className="flex flex-col gap-4">
                <div className="bento-item glass-panel rounded-3xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <WeatherIcon
                      condition={data.current?.condition?.text}
                      isDay={data.current?.is_day}
                      className="w-11 h-11"
                    />
                    <div>
                      <h2 className="text-base font-semibold text-white">
                        {data.location.name}, {data.location.country}
                      </h2>
                      <p className="text-xs text-zinc-400 capitalize">
                        {data.current?.condition?.text} · Live Precipitation & Clouds
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {savedCities.slice(0, 5).map((name) => {
                      const active = name.toLowerCase() === data.location.name.toLowerCase();
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => selectCity(name)}
                          className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-500/20 border-sky-400/35 text-sky-200'
                              : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/[0.1]'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                    <span className="text-2xl font-light text-white tabular-nums ml-2">
                      {formatTemp(data.current?.temp_c, unit)}°{unit}
                    </span>
                  </div>
                </div>
                <div className="bento-item">
                  <RadarCard
                    lat={data.location.lat}
                    lon={data.location.lon}
                    cityName={data.location.name}
                    className="h-[64vh] min-h-[420px]"
                  />
                </div>
              </div>
            )}

            {view === 'forecast' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="bento-item lg:col-span-5">
                  <DailyForecast
                    days={days}
                    selectedDayIndex={selectedDayIndex}
                    onSelectDay={setSelectedDayIndex}
                    unit={unit}
                    mode="full"
                  />
                </div>
                <div className="bento-item lg:col-span-7 flex flex-col gap-5">
                  <SummaryChart day={activeDay} current={data.current} unit={unit} />
                  <AtmosphericInsightsCard current={data.current} day={activeDay} />
                </div>
              </div>
            )}

            {view === 'reports' && (
              <div className="bento-item">
                <ReportsView
                  location={data.location}
                  current={data.current}
                  days={days}
                  unit={unit}
                />
              </div>
            )}

            {view === 'cities' && (
              <div className="bento-item">
                <CitiesCard
                  activeCity={data.location.name}
                  onSelectCity={(name, goOverview) => selectCity(name, goOverview)}
                  unit={unit}
                  mode="full"
                  savedCities={savedCities}
                  recentCities={recentCities}
                  currentTip={getWeatherTip(data.current, activeDay)}
                  onRemoveCity={handleRemoveCity}
                  onFocusSearch={() => searchInputRef.current?.focus()}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<WeatherSkeleton />}>
      <WeatherDashboard />
    </Suspense>
  );
}
