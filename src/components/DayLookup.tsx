import { useEffect, useMemo, useState } from 'react';
import { Calendar, MapPin, Navigation, ShieldAlert, Plane } from 'lucide-react';
import { TIMELINE_EVENTS } from '../data/dossierData';
import {
  GROUND_CHECKPOINTS,
  HelicopterTrackPoint,
  ManualHelicopterSighting,
  findNearestCheckpoint,
} from '../data/aerialData';
import type { RawLocationEntry } from './LocationForensics';
import type { SupplementalRecord } from './EvidenceExhibits';
import { filterTimelineEventsForDate } from '../utils/forensicUtils';

interface DayLookupProps {
  supplementalRecords: SupplementalRecord[];
  helicopterTracks: HelicopterTrackPoint[];
  manualSightings: ManualHelicopterSighting[];
}

const KEY_DATES = [
  { date: '2026-06-21', label: 'Jun 21 · iPhone 16e' },
  { date: '2026-06-29', label: 'Jun 29 · SIM SOS & PC' },
  { date: '2026-06-30', label: 'Jun 30 · Google Removals' },
  { date: '2026-07-04', label: 'Jul 04 · Password Reset' },
  { date: '2026-07-07', label: 'Jul 07 · Takeout Export' },
  { date: '2026-07-16', label: 'Jul 16 · FBI IC3 Filed' },
  { date: '2026-07-17', label: 'Jul 17 · Herzl / HubLogs' },
  { date: '2026-07-20', label: 'Jul 20 · Sutter/Kings Hwy' },
  { date: '2026-07-23', label: 'Jul 23 · Mac OS & Case' },
  { date: '2026-07-24', label: 'Jul 24 · iPhone17,5 / Mac' },
  { date: '2026-07-27', label: 'Jul 27 · Nest Premium' },
  { date: '2026-07-28', label: 'Jul 28 · Utica/Sutter' },
  { date: '2026-08-04', label: 'Aug 04 · Audio/BT Keep' },
  { date: '2026-08-08', label: 'Aug 08 · Apple Sysdiag' },
  { date: '2026-08-15', label: 'Aug 15 · Find My NY22' },
  { date: '2026-10-23', label: 'Oct 23 · Boost/FCC Esc' },
  { date: '2026-11-09', label: 'Nov 09 · +enterprise Admin' },
  { date: '2026-11-19', label: 'Nov 19 · OpenAI MFA Purge' },
  { date: '2026-11-28', label: 'Nov 28 · Passkey/Health' },
  { date: '2026-12-03', label: 'Dec 03 · iPhone18,5 Log' },
  { date: '2026-12-05', label: 'Dec 05 · Cloudflare/Dev' },
  { date: '2026-12-11', label: 'Dec 11 · Azure Token 13.83' },
  { date: '2026-12-14', label: 'Dec 14 · Baseline Audit' },
];

function parseGeoStr(geo?: string): { lat: number; lng: number } | null {
  if (!geo || !geo.startsWith('geo:')) return null;
  const [a, b] = geo.replace('geo:', '').split(',');
  const lat = Number.parseFloat(a);
  const lng = Number.parseFloat(b);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}

function isoDatePortion(iso: string): string {
  const m = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}

function dateFallsInRange(targetDate: string, startIso: string, endIso: string): boolean {
  const s = isoDatePortion(startIso);
  const e = isoDatePortion(endIso);
  if (!s || !e) return false;
  return targetDate >= s && targetDate <= e;
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function DayLookup({
  supplementalRecords,
  helicopterTracks,
  manualSightings,
}: DayLookupProps) {
  const [selectedDate, setSelectedDate] = useState('2026-07-17');
  const [rawLocations, setRawLocations] = useState<RawLocationEntry[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/assets/aistudio/location-history_032f0f18.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) {
          setRawLocations(Array.isArray(data) ? data : []);
          setLoadingLocations(false);
        }
      })
      .catch(() => {
        if (active) setLoadingLocations(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const dayTimeline = useMemo(
    () => filterTimelineEventsForDate(TIMELINE_EVENTS, selectedDate),
    [selectedDate],
  );

  const dayLocations = useMemo(() => {
    return rawLocations
      .filter((entry) => dateFallsInRange(selectedDate, entry.startTime, entry.endTime))
      .map((entry, idx) => {
        let coords: { lat: number; lng: number } | null = null;
        let label = 'Telemetry';
        let kind: 'visit' | 'activity' | 'path' = 'visit';

        if (entry.visit?.topCandidate) {
          coords = parseGeoStr(entry.visit.topCandidate.placeLocation);
          label = entry.visit.topCandidate.semanticType || 'Visit';
          kind = 'visit';
        } else if (entry.activity) {
          coords = parseGeoStr(entry.activity.start) ?? parseGeoStr(entry.activity.end);
          label = entry.activity.topCandidate?.type || 'Transit';
          kind = 'activity';
        } else if (entry.timelinePath?.length) {
          coords = parseGeoStr(entry.timelinePath[0].point);
          label = `Path (${entry.timelinePath.length} pts)`;
          kind = 'path';
        }

        const nearest = coords ? findNearestCheckpoint(coords.lat, coords.lng) : null;
        return {
          idx,
          kind,
          label,
          startTime: entry.startTime,
          endTime: entry.endTime,
          coords,
          nearestCheckpoint: nearest,
        };
      });
  }, [rawLocations, selectedDate]);

  const daySupplemental = useMemo(
    () => supplementalRecords.filter((r) => r.dateOccurred === selectedDate),
    [supplementalRecords, selectedDate],
  );

  const dayAerialTracks = useMemo(
    () => helicopterTracks.filter((t) => t.dateKey === selectedDate),
    [helicopterTracks, selectedDate],
  );

  const dayManualSightings = useMemo(
    () => manualSightings.filter((s) => s.date === selectedDate),
    [manualSightings, selectedDate],
  );

  const totalMatches =
    dayTimeline.length +
    dayLocations.length +
    daySupplemental.length +
    dayAerialTracks.length +
    dayManualSightings.length;

  const matchedCorridors = useMemo(() => {
    const set = new Set<string>();
    dayLocations.forEach((loc) => {
      if (loc.nearestCheckpoint && loc.nearestCheckpoint.miles <= 0.45) {
        const full = GROUND_CHECKPOINTS.find((c) => c.shortLabel === loc.nearestCheckpoint?.name);
        set.add(full ? full.name : loc.nearestCheckpoint.name);
      }
    });
    return Array.from(set);
  }, [dayLocations]);

  return (
    <section id="day-lookup" className="border-t border-slate-200 bg-slate-50 py-10">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              Unified Date Correlation
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Find Any Day Across Locations, Cyber Alerts &amp; Helicopter Sightings
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pick any calendar date to cross-check your phone&apos;s real GPS presence (9302 Kings Hwy, Herzl &amp;
              Sutter, Park &amp; Utica, Montgomery &amp; Troy) against cyber alerts, fraud records, and aircraft passes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="unified-day-picker" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Inspect Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                id="unified-day-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 font-mono text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Quick-Jump Active Evidence Dates */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {KEY_DATES.map((item) => (
            <button
              key={item.date}
              type="button"
              onClick={() => setSelectedDate(item.date)}
              className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                selectedDate === item.date
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Summary Strip for Chosen Date */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-700">
            <span className="font-mono font-semibold text-slate-900 tabular-nums">{selectedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{dayLocations.length} GPS Location Logs</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{dayTimeline.length} Cyber/Carrier Alerts</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {dayAerialTracks.length + dayManualSightings.length} Helicopter Sightings/Pings
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{daySupplemental.length} Bank/Fraud Entries</span>
          </div>
          {matchedCorridors.length > 0 && (
            <div className="font-medium text-slate-900">
              Ground Match: {matchedCorridors.join(' · ')}
            </div>
          )}
        </div>

        {loadingLocations ? (
          <div className="mt-4 h-36 animate-pulse rounded-lg border border-slate-200 bg-white" />
        ) : totalMatches === 0 ? (
          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-900">
              No logged records found for <span className="font-mono">{selectedDate}</span>.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select one of the highlighted incident dates above, or upload helicopter ADS-B logs / attach new daily
              records in the Aerial or Exhibits sections.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {/* Location Presence for This Day */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <MapPin className="h-3.5 w-3.5" />
                  Ground Location History ({dayLocations.length})
                </span>
              </div>
              {dayLocations.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No GPS entries recorded on {selectedDate}.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 text-xs">
                  {dayLocations.map((loc) => (
                    <li key={loc.idx} className="flex items-start justify-between gap-3 py-2">
                      <div>
                        <div className="font-medium text-slate-900 inline-flex items-center gap-1.5">
                          {loc.kind === 'activity' ? (
                            <Navigation className="h-3 w-3 text-amber-600" />
                          ) : (
                            <MapPin className="h-3 w-3 text-slate-600" />
                          )}
                          {loc.label}
                          {loc.nearestCheckpoint && loc.nearestCheckpoint.miles <= 0.45 && (
                            <span className="font-mono text-[11px] font-semibold text-red-700">
                              · Near {loc.nearestCheckpoint.name} ({loc.nearestCheckpoint.miles.toFixed(2)} mi)
                            </span>
                          )}
                        </div>
                        {loc.coords && (
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                            {loc.coords.lat.toFixed(5)}, {loc.coords.lng.toFixed(5)}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-slate-600 tabular-nums">
                        {formatShortTime(loc.startTime)}–{formatShortTime(loc.endTime)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Cyber Alerts, Financial Records & Helicopter Sightings for This Day */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Cyber, Fraud &amp; Aerial Matches (
                  {dayTimeline.length + daySupplemental.length + dayAerialTracks.length + dayManualSightings.length})
                </span>
              </div>

              <div className="mt-3 space-y-3 text-xs">
                {dayTimeline.map((ev) => (
                  <div key={ev.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-[11px] font-semibold text-red-700">
                      {ev.category} · {ev.deviceOrAccount}
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">{ev.title}</div>
                    <p className="mt-1 leading-relaxed text-slate-600">{ev.detail}</p>
                  </div>
                ))}

                {dayManualSightings.map((s) => (
                  <div key={s.id} className="rounded-md border border-amber-200 bg-amber-50/50 p-3">
                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-800">
                      <Plane className="h-3 w-3" />
                      {s.tailNumber} · {s.time} · {s.estimatedAltitudeFt} ft AGL
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">{s.locationLabel}</div>
                    <p className="mt-1 text-slate-700">
                      {s.directionOrHeliport} {s.noiseImpactNote ? `· ${s.noiseImpactNote}` : ''}
                    </p>
                  </div>
                ))}

                {dayAerialTracks.slice(0, 6).map((pt) => (
                  <div key={pt.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-[11px] font-semibold text-slate-900">
                      {pt.tailNumber} · {pt.altitudeFt !== null ? `${pt.altitudeFt} ft` : 'Alt N/A'} ·{' '}
                      {pt.distanceToHomeMiles.toFixed(2)} mi from 9302 Kings Hwy
                    </div>
                    <div className="mt-0.5 text-slate-600">
                      Nearest checkpoint: {pt.nearestCheckpoint}{' '}
                      {pt.nearestHeliport ? `· Heliport: ${pt.nearestHeliport}` : ''}
                    </div>
                  </div>
                ))}

                {daySupplemental.map((rec) => (
                  <div key={rec.id} className="rounded-md border border-slate-200 bg-white p-3">
                    <div className="font-mono text-[11px] font-semibold text-slate-900">
                      {rec.category} · {rec.institutionOrPlatform} · {rec.referenceNumber}
                    </div>
                    <div className="mt-0.5 text-slate-700">Impact: {rec.amountOrImpact}</div>
                  </div>
                ))}

                {dayTimeline.length +
                  daySupplemental.length +
                  dayAerialTracks.length +
                  dayManualSightings.length ===
                  0 && (
                  <p className="text-slate-500">
                    No cyber alerts or helicopter logs attached to {selectedDate} yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
