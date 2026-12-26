'use client';

import { useId } from 'react';

export function formatTemp(tempC, unit = 'C') {
  if (tempC === undefined || tempC === null || Number.isNaN(Number(tempC))) return '--';
  const value = unit === 'F' ? (Number(tempC) * 9) / 5 + 32 : Number(tempC);
  return Math.round(value);
}

export default function WeatherIcon({ condition = '', isDay = 1, className = 'w-16 h-16' }) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const text = condition.toLowerCase();

  const isThunder = text.includes('thunder') || text.includes('storm') || text.includes('lightning');
  const isSnow =
    text.includes('snow') || text.includes('sleet') || text.includes('ice') || text.includes('blizzard') || text.includes('flurr');
  const isRain =
    !isThunder &&
    (text.includes('rain') || text.includes('drizzle') || text.includes('shower'));
  const isFog = text.includes('fog') || text.includes('mist') || text.includes('haze') || text.includes('smoke');
  const isPartly =
    text.includes('partly') || text.includes('patchy') || (text.includes('sun') && text.includes('cloud'));
  const isCloudy = text.includes('cloud') || text.includes('overcast');
  const isClear = !isThunder && !isSnow && !isRain && !isFog && !isPartly && !isCloudy;

  const cloudGrad = `${id}-cloud`;
  const cloudBackGrad = `${id}-cloud-back`;
  const sunGrad = `${id}-sun`;
  const sunGlow = `${id}-sun-glow`;
  const boltGrad = `${id}-bolt`;
  const dropGrad = `${id}-drop`;
  const moonGrad = `${id}-moon`;
  const shadowId = `${id}-shadow`;

  const CloudShape = ({ offsetY = 0, scale = 1, dark = false }) => (
    <g
      transform={`translate(0 ${offsetY}) scale(${scale})`}
      filter={dark ? undefined : `url(#${shadowId})`}
    >
      <path
        d="M19 46h28.5c5.8 0 10.5-4.4 10.5-9.8 0-4.9-3.8-9-8.8-9.7C47.4 19.6 41.2 15 33.8 15c-7.8 0-14.3 5.7-15.4 13.1C13.6 29 10 33 10 37.9 10 42.4 14 46 19 46Z"
        fill={`url(#${dark ? cloudBackGrad : cloudGrad})`}
      />
      {!dark && (
        <ellipse
          cx="29"
          cy="24.5"
          rx="10"
          ry="5.5"
          fill="white"
          fillOpacity="0.45"
        />
      )}
    </g>
  );

  const SunOrb = ({ cx = 41, cy = 22, r = 11.5 }) => (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.55} fill={`url(#${sunGlow})`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${sunGrad})`} />
      <ellipse
        cx={cx - r * 0.25}
        cy={cy - r * 0.28}
        rx={r * 0.42}
        ry={r * 0.24}
        transform={`rotate(-25 ${cx - r * 0.25} ${cy - r * 0.28})`}
        fill="white"
        fillOpacity="0.42"
      />
    </g>
  );

  const MoonShape = ({ cx = 36, cy = 26, scale = 1 }) => (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <circle cx="0" cy="0" r="16" fill={`url(#${sunGlow})`} opacity="0.35" />
      <path
        d="M6.5-12.2a13 13 0 1 0 9.7 19.4A10.8 10.8 0 0 1 6.5-12.2Z"
        fill={`url(#${moonGrad})`}
      />
      <circle cx="10" cy="-7" r="1.4" fill="#E0E7FF" opacity="0.9" />
      <circle cx="15" cy="1" r="1" fill="#E0E7FF" opacity="0.7" />
    </g>
  );

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={cloudGrad} x1="16" y1="15" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>

        <linearGradient id={cloudBackGrad} x1="16" y1="15" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0.85" />
        </linearGradient>

        <radialGradient id={sunGrad} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EA580C" />
        </radialGradient>

        <radialGradient id={sunGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={boltGrad} x1="28" y1="36" x2="36" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <linearGradient id={dropGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient id={moonGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#C7D2FE" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>

        <filter id={shadowId} x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.35" />
        </filter>
      </defs>

      {isClear && (isDay ? <SunOrb cx={32} cy={32} r={15} /> : <MoonShape cx={31} cy={32} scale={1.25} />)}

      {isPartly && (
        <>
          {isDay ? <SunOrb cx={41} cy={22} r={11.5} /> : <MoonShape cx={42} cy={20} scale={0.85} />}
          <CloudShape offsetY={4} scale={0.96} />
        </>
      )}

      {isCloudy && !isPartly && !isFog && (
        <>
          <CloudShape offsetY={-4} scale={0.78} dark />
          <CloudShape offsetY={4} scale={0.95} />
        </>
      )}

      {isFog && (
        <>
          <CloudShape offsetY={-2} scale={0.92} />
          <rect x="13" y="45" width="38" height="3.5" rx="1.75" fill="#CBD5E1" fillOpacity="0.55" />
          <rect x="19" y="51.5" width="28" height="3" rx="1.5" fill="#94A3B8" fillOpacity="0.45" />
        </>
      )}

      {isRain && (
        <>
          {isDay && text.includes('patchy') && <SunOrb cx={43} cy={18} r={9} />}
          <CloudShape offsetY={-3} scale={0.96} />
          <g>
            <path d="M22 47c0 0-3.2 4.3-3.2 6.5a3.2 3.2 0 1 0 6.4 0C25.2 51.3 22 47 22 47Z" fill={`url(#${dropGrad})`} />
            <path d="M33 49c0 0-3.2 4.3-3.2 6.5a3.2 3.2 0 1 0 6.4 0C36.2 53.3 33 49 33 49Z" fill={`url(#${dropGrad})`} />
            <path d="M44 47c0 0-3.2 4.3-3.2 6.5a3.2 3.2 0 1 0 6.4 0C47.2 51.3 44 47 44 47Z" fill={`url(#${dropGrad})`} />
          </g>
        </>
      )}

      {isThunder && (
        <>
          <CloudShape offsetY={-4} scale={0.98} />
          <path
            d="M34.5 38h-6.8l-3.7 10.5h5.8L27.2 59 41 44.5h-6.2L34.5 38Z"
            fill={`url(#${boltGrad})`}
            stroke="#FEF9C3"
            strokeOpacity="0.5"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="49" r="1.4" fill="#FDE047" opacity="0.8" />
          <circle cx="45" cy="50" r="1.2" fill="#FDE047" opacity="0.7" />
        </>
      )}

      {isSnow && (
        <>
          <CloudShape offsetY={-3} scale={0.96} />
          <g fill="#E0F2FE">
            <circle cx="22" cy="51" r="2.6" opacity="0.95" />
            <circle cx="33" cy="54" r="2.9" opacity="0.95" />
            <circle cx="44" cy="50.5" r="2.5" opacity="0.95" />
            <circle cx="27.5" cy="46.5" r="1.6" opacity="0.7" />
            <circle cx="38.5" cy="46.5" r="1.6" opacity="0.7" />
          </g>
        </>
      )}
    </svg>
  );
}
