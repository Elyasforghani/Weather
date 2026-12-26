'use client'
import { useEffect, useRef, useState } from 'react'
import { CloudRain, Cloud, Map as MapIcon } from 'lucide-react'

const LAYERS = {
  radar: { label: 'Rain', icon: CloudRain, activeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40 shadow-lg shadow-sky-500/10' },
  clouds: { label: 'Clouds', icon: Cloud, activeClass: 'bg-white/15 text-white border-white/25 shadow-lg shadow-black/20' },
  none: { label: 'Clear', icon: MapIcon, activeClass: 'bg-zinc-600/25 text-zinc-200 border-zinc-400/30' }
}

export default function RadarCard({
  lat = 35.6892,
  lon = 51.389,
  cityName = '',
  className = 'h-80 lg:h-full min-h-[280px]',
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)
  const overlayRef = useRef(null)
  const LRef = useRef(null)
  const rainDataRef = useRef(null)
  const isInitRef = useRef(false)
  const [activeLayer, setActiveLayer] = useState('radar')
  const [zoomLevel, setZoomLevel] = useState(9)

  // Init Map
  useEffect(() => {
    let mounted = true

    const init = async () => {
      if (!mapRef.current || isInitRef.current) return

      const L = (await import('leaflet')).default
      await import('leaflet/dist/leaflet.css')
      LRef.current = L

      if (mapRef.current._leaflet_id) {
        mapRef.current._leaflet_id = null
      }

      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        maxZoom: 18,
        minZoom: 3,
      }).setView([lat, lon], 6)

      if (!mounted) {
        map.remove()
        return
      }

      mapInstanceRef.current = map
      isInitRef.current = true

      setTimeout(() => {
        if (!mapInstanceRef.current) return
        map.invalidateSize()
        map.setView([lat, lon], 8, { animate: true })
      }, 150)

      map.on('zoomend', () => setZoomLevel(map.getZoom()))

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        { maxZoom: 19 }
      ).addTo(map)

      addPin(L, lat, lon, cityName)

      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json')
        const data = await res.json()
        rainDataRef.current = data
        applyLayer('radar')
      } catch {
        // Silent fail
      }
    }

    init()

    return () => {
      mounted = false
      isInitRef.current = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
        overlayRef.current = null
        LRef.current = null
        rainDataRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Move pin when city changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current || !LRef.current) return
    mapInstanceRef.current.setView([lat, lon], 8, { animate: true, duration: 1 })
    markerRef.current.setLatLng([lat, lon])
    markerRef.current.setIcon(createPinIcon(LRef.current, cityName))
  }, [lat, lon, cityName])

  // Swap overlay when user toggles layer
  useEffect(() => {
    applyLayer(activeLayer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLayer])

  function createPinIcon(L, name) {
    return L.divIcon({
      html: `
        <div style="position:relative;width:26px;height:26px;">
          <div style="position:absolute;inset:-6px;border-radius:50%;background:rgba(56,189,248,0.28);filter:blur(6px);"></div>
          <div style="
            position:relative;width:26px;height:26px;background:#38bdf8;
            border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
            box-shadow:0 0 14px rgba(56,189,248,0.65);
          "></div>
          <div style="
            position:absolute;top:-34px;left:50%;transform:translateX(-50%);
            background:rgba(9,11,16,0.92);color:#fff;padding:3px 10px;
            border-radius:8px;font-size:11px;white-space:nowrap;
            border:1px solid rgba(255,255,255,0.14);font-family:system-ui,sans-serif;
            backdrop-filter:blur(8px);box-shadow:0 4px 12px rgba(0,0,0,0.4);
          ">${name || 'Location'}</div>
        </div>
      `,
      className: 'custom-pin',
      iconSize: [26, 26],
      iconAnchor: [13, 26],
    })
  }

  function addPin(L, latVal, lonVal, name) {
    const marker = L.marker([latVal, lonVal], { icon: createPinIcon(L, name) }).addTo(mapInstanceRef.current)
    markerRef.current = marker
  }

  function applyLayer(type) {
    if (!mapInstanceRef.current || !LRef.current || !rainDataRef.current) return

    const map = mapInstanceRef.current
    const L = LRef.current

    if (overlayRef.current) {
      map.removeLayer(overlayRef.current)
      overlayRef.current = null
    }

    if (type === 'none') return

    let url = null
    const data = rainDataRef.current

    if (type === 'radar') {
      const frames = data.radar?.past
      if (frames?.length > 0) {
        url = `https://tilecache.rainviewer.com${frames[frames.length - 1].path}/256/{z}/{x}/{y}/2/0_0.png`
      }
    } else if (type === 'clouds') {
      const frames = data.satellite?.infrared
      if (frames?.length > 0) {
        url = `https://tilecache.rainviewer.com${frames[frames.length - 1].path}/256/{z}/{x}/{y}/0/0_0.png`
      }
    }

    if (url) {
      overlayRef.current = L.tileLayer(url, {
        opacity: 0.72,
        maxZoom: 18,
        maxNativeZoom: 8,
      }).addTo(map)
    }
  }

  const isZoomWarning = activeLayer !== 'none' && zoomLevel > 8

  return (
    <div className={`glass-panel rounded-3xl overflow-hidden relative group w-full ${className}`}>
      {/* Map container */}
      <div ref={mapRef} className="absolute inset-0 z-0 bg-[#0b0e14] cursor-grab active:cursor-grabbing" />

      {/* Edge vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_55px_rgba(8,10,15,0.85)] pointer-events-none z-[5]" />

      {/* Zoom warning */}
      {isZoomWarning && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 bg-zinc-950/85 backdrop-blur-md text-zinc-300 text-[10px] px-3 py-1 rounded-full border border-white/12 pointer-events-none whitespace-nowrap">
          Zoom out for live radar overlay
        </div>
      )}

      {/* Layer toggle pills */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-zinc-950/75 backdrop-blur-xl border border-white/10 text-[11px] font-medium text-zinc-200">
          Live Radar
        </span>
        <div className="flex gap-1.5 pointer-events-auto bg-zinc-950/75 backdrop-blur-xl p-1 rounded-2xl border border-white/10 mx-auto sm:mx-0">
          {Object.entries(LAYERS).map(([key, { label, icon: Icon, activeClass }]) => {
            const isActive = activeLayer === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveLayer(key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? activeClass
                    : 'bg-transparent text-zinc-400 border-transparent hover:bg-white/[0.06] hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom info bar */}
      <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-[#080a0f]/95 via-[#080a0f]/60 to-transparent z-10 pointer-events-none flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-zinc-100">{cityName ? `${cityName} Radar` : 'Live Weather Map'}</p>
          <p className="text-[10px] text-zinc-400">Scroll to zoom · Drag to pan</p>
        </div>

        {activeLayer === 'radar' && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-950/80 backdrop-blur-md border border-white/10">
            <span className="text-[9px] text-zinc-400">Light</span>
            <span className="w-12 h-1.5 rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 via-amber-400 to-rose-500" />
            <span className="text-[9px] text-zinc-400">Heavy</span>
          </div>
        )}
      </div>
    </div>
  )
}
