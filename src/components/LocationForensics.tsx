import { useEffect, useMemo, useState } from 'react';
import { MapPin, Navigation, AlertTriangle, Search } from 'lucide-react';

interface VisitRecord {
  hierarchyLevel?: string;
  probability?: string;
  isTimelessVisit?: string;
  topCandidate?: {
    probability?: string;
    semanticType?: string;
    placeID?: string;
    placeLocation?: string;
  };
}

interface ActivityRecord {
  probability?: string;
  start?: string;
  end?: string;
  distanceMeters?: string;
  topCandidate?: {
    type?: string;
    probability?: string;
  };
}

interface TimelinePathPoint {
  point: string;
  durationMinutesOffsetFromStartTime: string;
}

export interface RawLocationEntry {
  startTime: string;
  endTime: string;
  visit?: VisitRecord;
  activity?: ActivityRecord;
  timelinePath?: TimelinePathPoint[];
}

interface ParsedGeoPoint {
  index: number;
  kind: 'visit' | 'activity' | 'path';
  startTime: string;
  endTime: string;
  durationHours: number;
  lat: number;
  lng: number;
  endLat?: number;
  endLng?: number;
  label: string;
  placeId?: string;
  semanticType?: string;
  distanceMeters?: number;
  probability?: number;
  boroughZone: string;
}

function parseGeo(geoStr?: string): { lat: number; lng: number } | null {
  if (!geoStr || !geoStr.startsWith('geo:')) return null;
  const parts = geoStr.replace('geo:', '').split(',');
  if (parts.length !== 2) return null;
  const lat = Number.parseFloat(parts[0]);
  const lng = Number.parseFloat(parts[1]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}

function classifyZone(lat: number, lng: number): string {
  if (lat >= 40.72) return 'Manhattan (Village / Upper East Side)';
  if (lat >= 40.688 && lng <= -73.975) return 'Downtown Brooklyn';
  if (lat >= 40.695 && lng > -73.95) return 'Bushwick / Williamsburg';
  if (lat >= 40.654 && lat <= 40.662 && lng >= -73.925 && lng <= -73.912) {
    return 'East Flatbush / Brownsville Hub (Primary Anchor)';
  }
  if (lat >= 40.646 && lat <= 40.665 && lng >= -73.955 && lng < -73.93) {
    return 'Prospect Lefferts / Winthrop St Corridor';
  }
  if (lat < 40.64 && lng < -73.98) return 'Borough Park';
  return 'Central Brooklyn';
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function LocationForensics() {
  const [entries, setEntries] = useState<RawLocationEntry[]>([]);
  const [secondaryCount, setSecondaryCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<'all' | 'visit' | 'activity' | 'path'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPoint, setSelectedPoint] = useState<ParsedGeoPoint | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [primaryRes, secondaryRes] = await Promise.all([
          fetch('/assets/aistudio/location-history_032f0f18.json'),
          fetch('/assets/aistudio/location-history_ace810d7.json'),
        ]);
        if (!primaryRes.ok) {
          throw new Error(`Primary location archive returned ${primaryRes.status}`);
        }
        const primaryJson: RawLocationEntry[] = await primaryRes.json();
        const secondaryJson: RawLocationEntry[] = secondaryRes.ok ? await secondaryRes.json() : [];
        if (active) {
          setEntries(Array.isArray(primaryJson) ? primaryJson : []);
          setSecondaryCount(Array.isArray(secondaryJson) ? secondaryJson.length : 0);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load location history JSON');
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const parsedPoints = useMemo<ParsedGeoPoint[]>(() => {
    const out: ParsedGeoPoint[] = [];
    entries.forEach((entry, index) => {
      const startMs = new Date(entry.startTime).getTime();
      const endMs = new Date(entry.endTime).getTime();
      const durationHours =
        !Number.isNaN(startMs) && !Number.isNaN(endMs)
          ? Math.max(0, (endMs - startMs) / 3600000)
          : 0;

      if (entry.visit?.topCandidate) {
        const geo = parseGeo(entry.visit.topCandidate.placeLocation);
        if (geo) {
          out.push({
            index,
            kind: 'visit',
            startTime: entry.startTime,
            endTime: entry.endTime,
            durationHours,
            lat: geo.lat,
            lng: geo.lng,
            label: entry.visit.topCandidate.semanticType || 'Unknown Visit',
            placeId: entry.visit.topCandidate.placeID,
            semanticType: entry.visit.topCandidate.semanticType,
            probability: entry.visit.probability ? Number.parseFloat(entry.visit.probability) : undefined,
            boroughZone: classifyZone(geo.lat, geo.lng),
          });
        }
      } else if (entry.activity) {
        const startGeo = parseGeo(entry.activity.start);
        const endGeo = parseGeo(entry.activity.end);
        const anchor = startGeo ?? endGeo;
        if (anchor) {
          out.push({
            index,
            kind: 'activity',
            startTime: entry.startTime,
            endTime: entry.endTime,
            durationHours,
            lat: anchor.lat,
            lng: anchor.lng,
            endLat: endGeo?.lat,
            endLng: endGeo?.lng,
            label: entry.activity.topCandidate?.type || 'movement',
            distanceMeters: entry.activity.distanceMeters
              ? Number.parseFloat(entry.activity.distanceMeters)
              : undefined,
            probability: entry.activity.probability
              ? Number.parseFloat(entry.activity.probability)
              : undefined,
            boroughZone: classifyZone(anchor.lat, anchor.lng),
          });
        }
      } else if (entry.timelinePath && entry.timelinePath.length > 0) {
        const firstGeo = parseGeo(entry.timelinePath[0].point);
        const lastGeo = parseGeo(entry.timelinePath[entry.timelinePath.length - 1].point);
        if (firstGeo) {
          out.push({
            index,
            kind: 'path',
            startTime: entry.startTime,
            endTime: entry.endTime,
            durationHours,
            lat: firstGeo.lat,
            lng: firstGeo.lng,
            endLat: lastGeo?.lat,
            endLng: lastGeo?.lng,
            label: `Timeline Path (${entry.timelinePath.length} waypoints)`,
            boroughZone: classifyZone(firstGeo.lat, firstGeo.lng),
          });
        }
      }
    });
    return out;
  }, [entries]);

  const placeClusters = useMemo(() => {
    const map = new Map<
      string,
      {
        placeId: string;
        semanticType: string;
        lat: number;
        lng: number;
        zone: string;
        visits: number;
        totalHours: number;
      }
    >();
    for (const p of parsedPoints) {
      if (p.kind !== 'visit' || !p.placeId) continue;
      const existing = map.get(p.placeId);
      if (existing) {
        existing.visits += 1;
        existing.totalHours += p.durationHours;
      } else {
        map.set(p.placeId, {
          placeId: p.placeId,
          semanticType: p.semanticType || 'Unknown',
          lat: p.lat,
          lng: p.lng,
          zone: p.boroughZone,
          visits: 1,
          totalHours: p.durationHours,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalHours - a.totalHours);
  }, [parsedPoints]);

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return parsedPoints.filter((pt) => {
      if (kindFilter !== 'all' && pt.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        pt.label.toLowerCase().includes(q) ||
        (pt.placeId && pt.placeId.toLowerCase().includes(q)) ||
        pt.boroughZone.toLowerCase().includes(q) ||
        `${pt.lat.toFixed(4)},${pt.lng.toFixed(4)}`.includes(q)
      );
    });
  }, [parsedPoints, kindFilter, searchQuery]);

  // SVG bounding box computed directly from the dataset coordinates
  const bounds = useMemo(() => {
    const lats = parsedPoints.map((p) => p.lat);
    const lngs = parsedPoints.map((p) => p.lng);
    const minLat = lats.length ? Math.min(...lats) - 0.008 : 40.62;
    const maxLat = lats.length ? Math.max(...lats) + 0.008 : 40.77;
    const minLng = lngs.length ? Math.min(...lngs) - 0.008 : -74.01;
    const maxLng = lngs.length ? Math.max(...lngs) + 0.008 : -73.89;
    return { minLat, maxLat, minLng, maxLng };
  }, [parsedPoints]);

  function project(lat: number, lng: number): { x: number; y: number } {
    const width = 640;
    const height = 380;
    const x = ((lng - bounds.minLng) / Math.max(0.0001, bounds.maxLng - bounds.minLng)) * (width - 64) + 32;
    const y =
      height -
      32 -
      ((lat - bounds.minLat) / Math.max(0.0001, bounds.maxLat - bounds.minLat)) * (height - 64);
    return { x, y };
  }

  const visitCount = parsedPoints.filter((p) => p.kind === 'visit').length;
  const activityCount = parsedPoints.filter((p) => p.kind === 'activity').length;
  const pathCount = parsedPoints.filter((p) => p.kind === 'path').length;
  const activeInspect = selectedPoint ?? filteredPoints[0] ?? null;

  return (
    <section id="location-log" className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              04. Geospatial &amp; Timeline Forensics
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Google Location History Audit (June 28 – August 8, 2026)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Parsed directly from attached Google Takeout telemetry exports. Compares the 70-record primary
              JSON (<span className="font-mono text-xs text-slate-800">location-history_032f0f18.json</span>)
              against the blank secondary export (<span className="font-mono text-xs text-slate-800">location-history_ace810d7.json</span>).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
            <span>Primary Export: {entries.length} entries</span>
            <span aria-hidden="true">·</span>
            <span>Secondary Export: {secondaryCount ?? 0} entries (Empty Array)</span>
          </div>
        </div>

        {secondaryCount === 0 && !loading && (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold text-slate-900">Forensic Discrepancy Detected: </span>
              The second attached location export (<span className="font-mono text-xs">location-history_ace810d7.json</span>)
              contains <span className="font-mono text-xs font-semibold">[]</span> (zero records), while the primary export
              retains 70 movement and dwell records. Because Google Maps Timeline stores history per-device unless encrypted cloud
              backup is enabled, an empty secondary archive alongside Google Maps Support Case{' '}
              <span className="font-mono text-xs font-semibold">6-8383000041002</span> indicates either device/account
              splitting or Timeline deletion on a secondary session.
            </div>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-4 lg:grid-cols-12">
            <div className="h-[380px] animate-pulse rounded-lg border border-slate-200 bg-slate-100 lg:col-span-7" />
            <div className="h-[380px] animate-pulse rounded-lg border border-slate-200 bg-slate-100 lg:col-span-5" />
          </div>
        ) : error ? (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            Unable to parse location telemetry: {error}
          </div>
        ) : (
          <>
            {/* Interactive Spatial Plot + Selected Coordinate Inspector */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 p-4 lg:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    Brooklyn &amp; Manhattan Coordinate Projection (Click any node)
                  </span>
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <span>Visits ({visitCount})</span>
                    <span aria-hidden="true">·</span>
                    <span>Transit ({activityCount})</span>
                    <span aria-hidden="true">·</span>
                    <span>Paths ({pathCount})</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
                  <svg
                    viewBox="0 0 640 380"
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label="Spatial projection of 70 Google Location History coordinates across Brooklyn and Manhattan"
                  >
                    {/* Subtle lat/lng graticule */}
                    {[0.2, 0.4, 0.6, 0.8].map((t) => (
                      <g key={t}>
                        <line
                          x1={32}
                          y1={32 + t * (380 - 64)}
                          x2={608}
                          y2={32 + t * (380 - 64)}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <line
                          x1={32 + t * (640 - 64)}
                          y1={32}
                          x2={32 + t * (640 - 64)}
                          y2={348}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      </g>
                    ))}

                    {/* Activity & Path vectors */}
                    {filteredPoints
                      .filter((p) => p.endLat !== undefined && p.endLng !== undefined)
                      .map((p) => {
                        const s = project(p.lat, p.lng);
                        const e = project(p.endLat!, p.endLng!);
                        return (
                          <line
                            key={`vec-${p.index}`}
                            x1={s.x}
                            y1={s.y}
                            x2={e.x}
                            y2={e.y}
                            stroke={p.kind === 'activity' ? '#94A3B8' : '#CBD5E1'}
                            strokeWidth={p.kind === 'activity' ? 1.5 : 1}
                            strokeOpacity={0.75}
                          />
                        );
                      })}

                    {/* Nodes */}
                    {filteredPoints.map((p) => {
                      const pos = project(p.lat, p.lng);
                      const isSelected = activeInspect?.index === p.index;
                      const isPrimaryAnchor = p.placeId === 'ChIJ7_o5EspdwokRpdTxHfYN0QA';
                      const fill = isPrimaryAnchor
                        ? '#DC2626'
                        : p.kind === 'visit'
                        ? '#0F172A'
                        : p.kind === 'activity'
                        ? '#D97706'
                        : '#64748B';
                      const radius = isSelected ? 7 : isPrimaryAnchor ? 6 : p.kind === 'visit' ? 4.5 : 3;
                      return (
                        <g
                          key={`pt-${p.index}`}
                          className="cursor-pointer"
                          onClick={() => setSelectedPoint(p)}
                        >
                          {isSelected && (
                            <circle
                              cx={pos.x}
                              cy={pos.y}
                              r={12}
                              fill="none"
                              stroke="#0F172A"
                              strokeWidth="1.5"
                            />
                          )}
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={radius}
                            fill={fill}
                            fillOpacity={p.kind === 'path' ? 0.6 : 0.9}
                            stroke="#FFFFFF"
                            strokeWidth="1"
                          />
                        </g>
                      );
                    })}

                    {/* Axis coordinate labels */}
                    <text x="32" y="20" className="fill-slate-400 text-[10px] font-mono">
                      {bounds.maxLat.toFixed(3)}°N (Manhattan)
                    </text>
                    <text x="32" y="368" className="fill-slate-400 text-[10px] font-mono">
                      {bounds.minLat.toFixed(3)}°N (South Brooklyn)
                    </text>
                    <text x="495" y="368" className="fill-slate-400 text-[10px] font-mono">
                      {bounds.maxLng.toFixed(3)}°W
                    </text>
                  </svg>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600" />
                      Primary Anchor (40.6571, -73.9206)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-900" />
                      Visit Stop
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-600" />
                      Transit / Activity
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Selected Record Detail + Top Place ID Clusters */}
              <div className="min-w-0 flex flex-col gap-4 lg:col-span-5">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Selected Telemetry Record
                    </span>
                    {activeInspect && (
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        Record #{activeInspect.index + 1} / {entries.length}
                      </span>
                    )}
                  </div>

                  {activeInspect ? (
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Type / Classification</dt>
                        <dd className="font-medium text-slate-900 text-right">{activeInspect.label}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Corridor / Zone</dt>
                        <dd className="font-medium text-slate-900 text-right">{activeInspect.boroughZone}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Window (EDT/UTC)</dt>
                        <dd className="font-mono text-xs text-slate-800 tabular-nums text-right">
                          {formatDateTime(activeInspect.startTime)} → {formatDateTime(activeInspect.endTime)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Coordinates</dt>
                        <dd className="font-mono text-xs text-slate-800 tabular-nums">
                          {activeInspect.lat.toFixed(6)}, {activeInspect.lng.toFixed(6)}
                        </dd>
                      </div>
                      {activeInspect.placeId && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Google Place ID</dt>
                          <dd className="font-mono text-xs text-slate-800 truncate max-w-[230px]">
                            {activeInspect.placeId}
                          </dd>
                        </div>
                      )}
                      {activeInspect.distanceMeters !== undefined && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Distance</dt>
                          <dd className="font-mono text-xs text-slate-800 tabular-nums">
                            {Math.round(activeInspect.distanceMeters).toLocaleString()} m (
                            {(activeInspect.distanceMeters / 1609.34).toFixed(2)} mi)
                          </dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">No record matches the current filter.</p>
                  )}
                </div>

                {/* Top Dwell Place IDs */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Top Dwell Hubs by Cumulative Hours
                  </h3>
                  <div className="mt-3 divide-y divide-slate-200">
                    {placeClusters.slice(0, 5).map((cluster) => (
                      <div key={cluster.placeId} className="flex items-start justify-between gap-3 py-2.5 text-xs">
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">{cluster.zone}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500 truncate">
                            {cluster.placeId} · {cluster.lat.toFixed(4)}, {cluster.lng.toFixed(4)}
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono tabular-nums">
                          <div className="font-semibold text-slate-900">{cluster.totalHours.toFixed(1)} hrs</div>
                          <div className="text-[11px] text-slate-500">{cluster.visits} visits</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Filterable Full Location Telemetry Table */}
            <div className="mt-8 rounded-lg border border-slate-200 bg-white">
              <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {(
                    [
                      { id: 'all', label: `All (${parsedPoints.length})` },
                      { id: 'visit', label: `Visits (${visitCount})` },
                      { id: 'activity', label: `Transit (${activityCount})` },
                      { id: 'path', label: `Paths (${pathCount})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setKindFilter(tab.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        kindFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter Place ID, street corridor, mode..."
                    className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="max-h-[340px] overflow-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 text-slate-600">
                    <tr className="border-b border-slate-200">
                      <th className="px-4 py-2.5 font-semibold">#</th>
                      <th className="px-4 py-2.5 font-semibold">Timestamp Window</th>
                      <th className="px-4 py-2.5 font-semibold">Type / Mode</th>
                      <th className="px-4 py-2.5 font-semibold">Corridor &amp; Coordinates</th>
                      <th className="px-4 py-2.5 font-semibold">Place ID</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Duration / Dist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPoints.map((pt) => {
                      const active = activeInspect?.index === pt.index;
                      return (
                        <tr
                          key={pt.index}
                          onClick={() => setSelectedPoint(pt)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-slate-100' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono text-slate-500 tabular-nums">{pt.index + 1}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-800 whitespace-nowrap tabular-nums">
                            {formatDateTime(pt.startTime)} → {formatDateTime(pt.endTime)}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            <span className="inline-flex items-center gap-1.5">
                              {pt.kind === 'visit' ? (
                                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                              ) : (
                                <Navigation className="h-3.5 w-3.5 text-amber-600" />
                              )}
                              {pt.label}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-700">
                            <div>{pt.boroughZone}</div>
                            <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {pt.lat.toFixed(5)}, {pt.lng.toFixed(5)}
                            </div>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                            {pt.placeId ? pt.placeId : '—'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                            {pt.kind === 'visit'
                              ? `${pt.durationHours.toFixed(1)} hrs`
                              : pt.distanceMeters !== undefined
                              ? `${Math.round(pt.distanceMeters).toLocaleString()} m`
                              : `${pt.durationHours.toFixed(1)} hrs`}
                          </td>
                        </tr>
                      );
                    })}
                    {filteredPoints.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                          No geolocation records match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
