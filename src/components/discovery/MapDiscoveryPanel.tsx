import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Radar,
  Route,
  SquareDashed,
  Search,
  RotateCcw,
  Layers,
  Star,
  BookmarkCheck,
  Check,
  Globe,
  Navigation,
  X,
} from 'lucide-react';
import {
  GEO_PRESETS,
  haversineKm,
  type EnrichedLead,
  type LatLng,
} from '../../services/leadService.ts';
import { Badge } from '../ui/index.tsx';

type MapSelectionMode = 'RADIUS' | 'TWO_POINT';
type TwoPointShape = 'CORRIDOR' | 'BOX';

interface MapDiscoveryPanelProps {
  categories: string[];
  leads: EnrichedLead[];
  selectedIds: string[];
  searching: boolean;
  initialCenter?: LatLng;
  initialCategory?: string;
  initialRadiusKm?: number;
  onToggleSelect: (businessId: string) => void;
  onSaveLead: (businessId: string) => Promise<void>;
  onOpenStudio: (businessId: string) => void;
  onSearchRadius: (params: {
    center: LatLng;
    radiusKm: number;
    category: string;
    areaLabel?: string;
    country?: string;
    city?: string;
  }) => Promise<void>;
  onSearchTwoPoints: (params: {
    pointA: LatLng;
    pointB: LatLng;
    mode: TwoPointShape;
    corridorKm: number;
    category: string;
  }) => Promise<void>;
}

const WS_COLOR: Record<string, string> = {
  NONE: '#E07A5F',
  BROKEN: '#F87171',
  UNDER_CONSTRUCTION: '#FB923C',
  OUTDATED: '#60A5FA',
  WORKING: '#68D391',
};

const WS_TONE: Record<string, 'warning' | 'danger' | 'info' | 'success' | 'neutral'> = {
  NONE: 'warning',
  BROKEN: 'danger',
  UNDER_CONSTRUCTION: 'danger',
  OUTDATED: 'info',
  WORKING: 'success',
};

function makeCenterPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'gs-map-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#E07A5F;border:3px solid #12100E;box-shadow:0 0 0 4px rgba(224,122,95,0.35),0 4px 12px rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;color:#12100E;font-weight:800;font-size:11px;">●</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function makeEndpointIcon(label: 'A' | 'B'): L.DivIcon {
  const bg = label === 'A' ? '#E07A5F' : '#D4A373';
  return L.divIcon({
    className: 'gs-map-pin',
    html: `<div style="width:32px;height:32px;border-radius:9999px;background:${bg};border:3px solid #12100E;box-shadow:0 0 0 4px rgba(224,122,95,0.3),0 6px 14px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:#12100E;font-weight:900;font-size:13px;font-family:monospace;">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function makeBusinessPinIcon(score: number, status: string, isActive: boolean): L.DivIcon {
  const color = WS_COLOR[status] || '#E07A5F';
  const ring = isActive ? '0 0 0 4px rgba(244,235,217,0.75),' : '';
  return L.divIcon({
    className: 'gs-map-pin',
    html: `<div style="min-width:30px;height:24px;padding:0 6px;border-radius:9999px;background:${color};border:2px solid #12100E;box-shadow:${ring}0 4px 10px rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;color:#12100E;font-weight:800;font-size:10px;font-family:monospace;cursor:pointer;">${score}</div>`,
    iconSize: [34, 24],
    iconAnchor: [17, 12],
  });
}

function buildCorridorPolygon(a: LatLng, b: LatLng, widthKm: number): L.LatLngExpression[] {
  const midLatRad = (((a.lat + b.lat) / 2) * Math.PI) / 180;
  const kx = 111.32 * Math.cos(midLatRad);
  const ky = 110.574;
  const dx = (b.lng - a.lng) * kx;
  const dy = (b.lat - a.lat) * ky;
  const len = Math.hypot(dx, dy) || 1;
  // Unit perpendicular vector in km
  const px = (-dy / len) * widthKm;
  const py = (dx / len) * widthKm;
  const dLng = px / kx;
  const dLat = py / ky;
  return [
    [a.lat + dLat, a.lng + dLng],
    [b.lat + dLat, b.lng + dLng],
    [b.lat - dLat, b.lng - dLng],
    [a.lat - dLat, a.lng - dLng],
  ];
}

export const MapDiscoveryPanel: React.FC<MapDiscoveryPanelProps> = ({
  categories,
  leads,
  selectedIds,
  searching,
  initialCenter,
  initialCategory = 'All',
  initialRadiusKm = 5,
  onToggleSelect,
  onSaveLead,
  onOpenStudio,
  onSearchRadius,
  onSearchTwoPoints,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const businessLayerRef = useRef<L.LayerGroup | null>(null);

  const [mapMode, setMapMode] = useState<MapSelectionMode>('RADIUS');
  const [twoPointShape, setTwoPointShape] = useState<TwoPointShape>('CORRIDOR');
  const [tileTheme, setTileTheme] = useState<'dark' | 'street'>('dark');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('lhr-dha');
  const [category, setCategory] = useState<string>(initialCategory);

  const [center, setCenter] = useState<LatLng>(initialCenter || { lat: 31.4697, lng: 74.3762 });
  const [radiusKm, setRadiusKm] = useState<number>(initialRadiusKm);

  const [pointA, setPointA] = useState<LatLng | null>(null);
  const [pointB, setPointB] = useState<LatLng | null>(null);
  const [corridorKm, setCorridorKm] = useState<number>(1.5);

  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);

  // Refs to read latest state inside Leaflet click listener without re-creating map
  const modeRef = useRef(mapMode);
  modeRef.current = mapMode;
  const pointARef = useRef(pointA);
  pointARef.current = pointA;
  const pointBRef = useRef(pointB);
  pointBRef.current = pointB;

  const activeLead = activeLeadId ? leads.find((l) => l.business.id === activeLeadId) || null : null;
  const spanKm = pointA && pointB ? Number(haversineKm(pointA, pointB).toFixed(2)) : null;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 12,
      zoomControl: true,
    });

    const overlayGroup = L.layerGroup().addTo(map);
    const bizGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    overlayLayerRef.current = overlayGroup;
    businessLayerRef.current = bizGroup;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const clicked: LatLng = {
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      };
      if (modeRef.current === 'RADIUS') {
        setCenter(clicked);
      } else {
        if (!pointARef.current || (pointARef.current && pointBRef.current)) {
          setPointA(clicked);
          setPointB(null);
        } else {
          setPointB(clicked);
        }
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update tile layer when dark/street theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const url =
      tileTheme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      tileTheme === 'dark'
        ? '&copy; OpenStreetMap &copy; CARTO'
        : '&copy; OpenStreetMap contributors';

    tileLayerRef.current = L.tileLayer(url, {
      maxZoom: 19,
      attribution,
    }).addTo(map);
  }, [tileTheme]);

  // Redraw Radius Circle OR 2-Point Corridor/Box overlays
  useEffect(() => {
    const group = overlayLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (mapMode === 'RADIUS') {
      L.circle([center.lat, center.lng], {
        radius: radiusKm * 1000,
        color: '#E07A5F',
        weight: 2,
        fillColor: '#E07A5F',
        fillOpacity: 0.16,
        dashArray: '6 4',
      }).addTo(group);

      const marker = L.marker([center.lat, center.lng], {
        icon: makeCenterPinIcon(),
        draggable: true,
      }).addTo(group);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setCenter({ lat: Number(pos.lat.toFixed(5)), lng: Number(pos.lng.toFixed(5)) });
      });
    } else {
      if (pointA) {
        const mA = L.marker([pointA.lat, pointA.lng], {
          icon: makeEndpointIcon('A'),
          draggable: true,
        }).addTo(group);
        mA.on('dragend', () => {
          const pos = mA.getLatLng();
          setPointA({ lat: Number(pos.lat.toFixed(5)), lng: Number(pos.lng.toFixed(5)) });
        });
      }
      if (pointB) {
        const mB = L.marker([pointB.lat, pointB.lng], {
          icon: makeEndpointIcon('B'),
          draggable: true,
        }).addTo(group);
        mB.on('dragend', () => {
          const pos = mB.getLatLng();
          setPointB({ lat: Number(pos.lat.toFixed(5)), lng: Number(pos.lng.toFixed(5)) });
        });
      }
      if (pointA && pointB) {
        if (twoPointShape === 'BOX') {
          L.rectangle(
            [
              [pointA.lat, pointA.lng],
              [pointB.lat, pointB.lng],
            ],
            {
              color: '#D4A373',
              weight: 2,
              fillColor: '#E07A5F',
              fillOpacity: 0.16,
              dashArray: '6 4',
            }
          ).addTo(group);
        } else {
          // Corridor band + centerline A -> B
          L.polygon(buildCorridorPolygon(pointA, pointB, corridorKm), {
            color: '#E07A5F',
            weight: 1.5,
            fillColor: '#E07A5F',
            fillOpacity: 0.16,
            dashArray: '5 4',
          }).addTo(group);
          L.polyline(
            [
              [pointA.lat, pointA.lng],
              [pointB.lat, pointB.lng],
            ],
            {
              color: '#F4EBD9',
              weight: 2.5,
              dashArray: '8 6',
            }
          ).addTo(group);
        }
      }
    }
  }, [mapMode, center, radiusKm, pointA, pointB, twoPointShape, corridorKm]);

  // Redraw discovered business markers on map
  useEffect(() => {
    const group = businessLayerRef.current;
    if (!group) return;
    group.clearLayers();

    leads.forEach((lead) => {
      if (typeof lead.meta.lat !== 'number' || typeof lead.meta.lng !== 'number') return;
      const isActive = lead.business.id === activeLeadId;
      const marker = L.marker([lead.meta.lat, lead.meta.lng], {
        icon: makeBusinessPinIcon(lead.computedScore, lead.meta.websiteStatus, isActive),
      }).addTo(group);

      marker.on('click', () => {
        setActiveLeadId(lead.business.id);
      });
    });
  }, [leads, activeLeadId]);

  const handleJumpPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = GEO_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setCenter({ lat: p.lat, lng: p.lng });
    mapRef.current?.flyTo([p.lat, p.lng], 13, { duration: 0.7 });
  };

  const handleQuickTwoPointDemo = () => {
    // Set Point A (DHA Lahore) and Point B (Gulberg Lahore) relative to current view
    const a: LatLng = { lat: Number((center.lat - 0.018).toFixed(5)), lng: Number((center.lng + 0.014).toFixed(5)) };
    const b: LatLng = { lat: Number((center.lat + 0.022).toFixed(5)), lng: Number((center.lng - 0.016).toFixed(5)) };
    setPointA(a);
    setPointB(b);
    mapRef.current?.fitBounds(
      [
        [a.lat, a.lng],
        [b.lat, b.lng],
      ],
      { padding: [60, 60] }
    );
  };

  const handleRunMapSearch = async () => {
    if (mapMode === 'RADIUS') {
      const preset = GEO_PRESETS.find((p) => p.id === selectedPresetId);
      const isNearPreset = preset && haversineKm(center, { lat: preset.lat, lng: preset.lng }) < 4;
      await onSearchRadius({
        center,
        radiusKm,
        category,
        areaLabel: isNearPreset ? `${preset!.area}, ${preset!.city}` : undefined,
        country: isNearPreset ? preset!.country : undefined,
        city: isNearPreset ? preset!.city : undefined,
      });
    } else if (pointA && pointB) {
      await onSearchTwoPoints({
        pointA,
        pointB,
        mode: twoPointShape,
        corridorKm,
        category,
      });
    }
  };

  const plottedCount = leads.filter((l) => typeof l.meta.lat === 'number').length;

  return (
    <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden">
      {/* Top Map Controls Bar */}
      <div className="p-4 border-b border-[#26211C] space-y-3 bg-[#15120F]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Sub-mode Toggle: Radius vs 2-Points */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#100E0C] border border-[#2B241D]">
            <button
              type="button"
              onClick={() => setMapMode('RADIUS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mapMode === 'RADIUS'
                  ? 'bg-[#E07A5F] text-[#12100E]'
                  : 'text-[#9E9084] hover:text-[#F4EBD9]'
              }`}
            >
              <Radar className="w-3.5 h-3.5" />
              Radius Circle
            </button>
            <button
              type="button"
              onClick={() => setMapMode('TWO_POINT')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mapMode === 'TWO_POINT'
                  ? 'bg-[#E07A5F] text-[#12100E]'
                  : 'text-[#9E9084] hover:text-[#F4EBD9]'
              }`}
            >
              <Route className="w-3.5 h-3.5" />
              2-Point Area (A → B)
            </button>
          </div>

          {/* Right Controls: Jump Area + Category + Theme */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22]">
              <Navigation className="w-3.5 h-3.5 text-[#E07A5F]" />
              <select
                value={selectedPresetId}
                onChange={(e) => handleJumpPreset(e.target.value)}
                className="bg-transparent text-xs text-[#F4EBD9] focus:outline-none cursor-pointer"
                aria-label="Jump to city or area"
              >
                {GEO_PRESETS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#181512]">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] cursor-pointer"
              aria-label="Filter map category"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setTileTheme((t) => (t === 'dark' ? 'street' : 'dark'))}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1F1915] border border-[#332A22] text-xs text-[#C4B5A5] hover:text-[#F4EBD9] cursor-pointer"
              title="Switch map style"
            >
              <Layers className="w-3.5 h-3.5 text-[#E07A5F]" />
              {tileTheme === 'dark' ? 'Dark' : 'Street'}
            </button>
          </div>
        </div>

        {/* Mode-specific Controls */}
        {mapMode === 'RADIUS' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 text-xs text-[#C4B5A5]">
                <MapPin className="w-3.5 h-3.5 text-[#E07A5F]" />
                <span>Radius:</span>
                <span className="font-mono font-bold text-[#E07A5F] min-w-[46px]">{radiusKm} km</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={30}
                step={0.5}
                value={radiusKm}
                onChange={(e) => setRadiusKm(parseFloat(e.target.value))}
                className="flex-1 max-w-xs accent-[#E07A5F] cursor-pointer"
              />
              <div className="flex items-center gap-1">
                {[1, 3, 5, 10, 20].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setRadiusKm(km)}
                    className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                      radiusKm === km
                        ? 'bg-[#E07A5F]/20 text-[#E07A5F] border border-[#E07A5F]/50 font-bold'
                        : 'bg-[#1F1915] text-[#9E9084] border border-[#2B241D] hover:text-[#F4EBD9]'
                    }`}
                  >
                    {km}km
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={searching}
              onClick={handleRunMapSearch}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-60 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              {searching ? 'Scanning Map...' : `Search ${radiusKm} km Radius`}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#100E0C] border border-[#2B241D]">
                <button
                  type="button"
                  onClick={() => setTwoPointShape('CORRIDOR')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                    twoPointShape === 'CORRIDOR'
                      ? 'bg-[#29221C] text-[#F4EBD9] font-semibold'
                      : 'text-[#8C7F73]'
                  }`}
                >
                  <Route className="w-3 h-3 text-[#E07A5F]" /> Route Corridor
                </button>
                <button
                  type="button"
                  onClick={() => setTwoPointShape('BOX')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                    twoPointShape === 'BOX'
                      ? 'bg-[#29221C] text-[#F4EBD9] font-semibold'
                      : 'text-[#8C7F73]'
                  }`}
                >
                  <SquareDashed className="w-3 h-3 text-[#D4A373]" /> Area Box
                </button>
              </div>

              {twoPointShape === 'CORRIDOR' && (
                <div className="flex items-center gap-2 text-[#C4B5A5]">
                  <span className="text-[11px] text-[#8C7F73]">Width:</span>
                  <input
                    type="range"
                    min={0.5}
                    max={5}
                    step={0.5}
                    value={corridorKm}
                    onChange={(e) => setCorridorKm(parseFloat(e.target.value))}
                    className="w-24 accent-[#E07A5F] cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-[#E07A5F]">±{corridorKm} km</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleQuickTwoPointDemo}
                className="px-2.5 py-1 rounded-lg bg-[#201A14] hover:bg-[#2B231D] border border-[#332A22] text-[11px] text-[#D4A373] cursor-pointer"
              >
                Auto-Drop A & B
              </button>

              {(pointA || pointB) && (
                <button
                  type="button"
                  onClick={() => {
                    setPointA(null);
                    setPointB(null);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#9E9084] hover:text-[#F4EBD9] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={searching || !pointA || !pointB}
              onClick={handleRunMapSearch}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-45 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              {searching
                ? 'Scanning A → B...'
                : spanKm
                ? `Find Between A & B (${spanKm} km)`
                : 'Select Points A & B'}
            </button>
          </div>
        )}
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative h-[430px] w-full bg-[#12100E]">
        <div ref={mapContainerRef} className="h-full w-full z-0" />

        {/* Floating Live Instruction Pill */}
        <div className="absolute top-3 left-14 z-[400] max-w-[calc(100%-5rem)] pointer-events-none">
          <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-[#14110E]/90 backdrop-blur-md border border-[#332A22] text-[11px] text-[#E5D7C3] shadow-lg">
            {mapMode === 'RADIUS' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#E07A5F]" />
                <span>
                  Click anywhere on map or drag center pin · <strong className="font-mono text-[#E07A5F]">{center.lat.toFixed(3)}, {center.lng.toFixed(3)}</strong>
                </span>
              </>
            ) : !pointA ? (
              <>
                <span className="px-1.5 py-0.5 rounded bg-[#E07A5F] text-[#12100E] font-mono font-bold text-[10px]">Step 1</span>
                <span>Click on the map to drop <strong>Point A</strong> (start area)</span>
              </>
            ) : !pointB ? (
              <>
                <span className="px-1.5 py-0.5 rounded bg-[#D4A373] text-[#12100E] font-mono font-bold text-[10px]">Step 2</span>
                <span>Now click on the map to drop <strong>Point B</strong> (end area)</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#68D391]" />
                <span>
                  Zone ready: <strong>A → B</strong> ({spanKm} km) · Drag pins to adjust or click <strong>Find Between A & B</strong>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Selected Business Pin Inspector Card */}
        {activeLead && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-80 z-[400] rounded-xl bg-[#181512]/95 backdrop-blur-md border border-[#E07A5F]/50 p-3.5 shadow-2xl space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-xs text-[#F4EBD9] truncate">{activeLead.business.name}</div>
                <div className="text-[11px] text-[#8C7F73] truncate">
                  {activeLead.business.category} · {activeLead.business.location}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveLeadId(null)}
                className="p-1 text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer"
                aria-label="Close card"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#F4EBD9]">
                <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                {activeLead.business.rating.toFixed(1)} ({activeLead.business.reviewCount})
              </span>
              <Badge tone={WS_TONE[activeLead.meta.websiteStatus] || 'neutral'}>
                {activeLead.meta.websiteStatus}
              </Badge>
              {typeof activeLead.meta.distanceKm === 'number' && (
                <span className="font-mono text-[#D4A373]">{activeLead.meta.distanceKm} km</span>
              )}
              <span className="font-mono font-bold text-[#E07A5F] ml-auto">
                {activeLead.computedScore}/100
              </span>
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onToggleSelect(activeLead.business.id)}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${
                  selectedIds.includes(activeLead.business.id)
                    ? 'bg-[#E07A5F]/20 border-[#E07A5F] text-[#E07A5F]'
                    : 'bg-[#201B16] border-[#332A22] text-[#C4B5A5] hover:text-[#F4EBD9]'
                }`}
              >
                <Check className="w-3 h-3" />
                {selectedIds.includes(activeLead.business.id) ? 'Selected' : 'Select'}
              </button>
              <button
                type="button"
                disabled={activeLead.meta.saved}
                onClick={() => onSaveLead(activeLead.business.id)}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#68D391]/15 border border-[#68D391]/40 text-[#68D391] text-[11px] font-semibold cursor-pointer disabled:opacity-60"
              >
                <BookmarkCheck className="w-3 h-3" />
                {activeLead.meta.saved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => onOpenStudio(activeLead.business.id)}
                className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-[11px] font-bold cursor-pointer"
              >
                <Globe className="w-3 h-3" /> Demo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Legend Bar */}
      <div className="px-4 py-2.5 border-t border-[#26211C] bg-[#14110E] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#8C7F73]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E07A5F]" /> No Website
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F87171]" /> Broken
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" /> Outdated
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#68D391]" /> Working
          </span>
        </div>
        <span className="font-mono text-[#C4B5A5]">
          {plottedCount} business pin{plottedCount === 1 ? '' : 's'} shown on map
        </span>
      </div>
    </div>
  );
};
