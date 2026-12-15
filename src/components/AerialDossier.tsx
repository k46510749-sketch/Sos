import { useEffect, useMemo, useState } from 'react';
import {
  ACOUSTIC_REFERENCE_TABLE,
  AIRCRAFT_DATA_RETRIEVAL_GUIDE,
  AIRCRAFT_FORENSIC_DEEP_DIVE,
  CORRIDOR_ALTITUDE_PROFILE,
  FIVE_BLOCK_RADIUS_MILES,
  GOOGLE_EARTH_REALITY_NOTE,
  GROUND_CHECKPOINTS,
  HELIPORT_OVERLAP_INTELLIGENCE,
  HOME_COORDS,
  HelicopterTrackPoint,
  ManualHelicopterSighting,
  NY22_FLOYD_BENNETT_FINDING,
  NYC_HELIPORTS,
  PREDICTIVE_CROSSPATH_TIMELINE,
  TARGET_TAILS,
  VERIFIED_GROUND_AIR_INTERACTIONS,
  buildGoogleEarthKml,
  computeHeliportAndAltitudeSummary,
  computeMonthlyAndYoYStats,
  haversineMiles,
  parseFlightFile,
} from '../data/aerialData';
import type { RawLocationEntry } from './LocationForensics';
import {
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileUp,
  Globe,
  Info,
  MapPin,
  Plane,
  Plus,
  Printer,
  Trash2,
  TrendingDown,
  Volume2,
} from 'lucide-react';

interface AerialDossierProps {
  helicopterTracks: HelicopterTrackPoint[];
  onTracksChange: (tracks: HelicopterTrackPoint[]) => void;
  manualSightings: ManualHelicopterSighting[];
  onManualSightingsChange: (sightings: ManualHelicopterSighting[]) => void;
}

function parseGeoStr(geo?: string): { lat: number; lng: number } | null {
  if (!geo || !geo.startsWith('geo:')) return null;
  const [a, b] = geo.replace('geo:', '').split(',');
  const lat = Number.parseFloat(a);
  const lng = Number.parseFloat(b);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}

function estimateNoiseAt6thFloor(altitudeAglFt: number): {
  slantFt: number;
  exteriorDba: number;
  interiorDba: number;
} {
  const effectiveVerticalFt = Math.max(50, altitudeAglFt - HOME_COORDS.floorElevationFt);
  // Inverse-square attenuation referenced to ~91 dBA @ 350 ft slant for light turbine helicopter
  const dbDrop = 20 * Math.log10(effectiveVerticalFt / 350);
  const exteriorDba = Math.round(Math.max(58, Math.min(108, 91 - dbDrop)));
  const interiorDba = Math.max(44, exteriorDba - 16); // Typical double-hung NYC apartment window attenuation (~15-18 dB)
  return { slantFt: effectiveVerticalFt, exteriorDba, interiorDba };
}

export default function AerialDossier({
  helicopterTracks,
  onTracksChange,
  manualSightings,
  onManualSightingsChange,
}: AerialDossierProps) {
  const [radiusMiles, setRadiusMiles] = useState(FIVE_BLOCK_RADIUS_MILES);
  const [selectedTailFilter, setSelectedTailFilter] = useState<'ALL' | string>('ALL');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [rawLocations, setRawLocations] = useState<RawLocationEntry[]>([]);
  const [calcAltitudeFt, setCalcAltitudeFt] = useState(500);
  const [copiedFoia, setCopiedFoia] = useState(false);

  // Manual sighting form state
  const [tailNumber, setTailNumber] = useState('N38BL');
  const [sightingDate, setSightingDate] = useState('2026-07-17');
  const [sightingTime, setSightingTime] = useState('08:55');
  const [locationId, setLocationId] = useState(GROUND_CHECKPOINTS[1].id);
  const [estimatedAltitudeFt, setEstimatedAltitudeFt] = useState('500');
  const [directionOrHeliport, setDirectionOrHeliport] = useState('');
  const [noiseImpactNote, setNoiseImpactNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/assets/aistudio/location-history_032f0f18.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setRawLocations(data);
      })
      .catch(() => {
        // Ignore if missing
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);
    let added = 0;
    const accumulated: HelicopterTrackPoint[] = [...helicopterTracks];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      try {
        const text = await file.text();
        const parsed = parseFlightFile(file.name, text, radiusMiles);
        if (parsed.length > 0) {
          accumulated.push(...parsed);
          added += parsed.length;
        }
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : `Failed parsing ${file.name}`);
      }
    }

    if (added === 0) {
      setUploadError(
        'No valid latitude/longitude flight coordinates were detected. Please upload ADS-B Exchange JSON, FlightRadar24 CSV, GeoJSON, or KML flight track files.',
      );
    } else {
      onTracksChange(accumulated);
      setUploadStatus(`Imported ${added.toLocaleString()} flight track coordinates across ${files.length} file(s).`);
    }
    e.target.value = '';
  }

  function handleAddManualSighting(e: React.FormEvent) {
    e.preventDefault();
    const alt = Number.parseInt(estimatedAltitudeFt, 10);
    if (!tailNumber.trim() || !sightingDate.trim()) {
      setFormError('Enter an aircraft tail number (e.g. N38BL) and date.');
      return;
    }
    setFormError(null);
    const cp = GROUND_CHECKPOINTS.find((c) => c.id === locationId) ?? GROUND_CHECKPOINTS[0];
    const next: ManualHelicopterSighting = {
      id: `sight-${Date.now()}`,
      tailNumber: tailNumber.trim().toUpperCase(),
      date: sightingDate,
      time: sightingTime || 'Unknown',
      locationId: cp.id,
      locationLabel: cp.name,
      estimatedAltitudeFt: Number.isNaN(alt) ? 500 : alt,
      directionOrHeliport: directionOrHeliport.trim() || 'Observed overhead / low pass',
      noiseImpactNote: noiseImpactNote.trim(),
    };
    onManualSightingsChange([next, ...manualSightings]);
    setDirectionOrHeliport('');
    setNoiseImpactNote('');
  }

  function handleDeleteSighting(id: string) {
    onManualSightingsChange(manualSightings.filter((s) => s.id !== id));
  }

  // Re-evaluate 5-block radius & tail filter whenever controls change
  const evaluatedTracks = useMemo(() => {
    return helicopterTracks
      .map((pt) => ({
        ...pt,
        withinFiveBlocks: pt.distanceToHomeMiles <= radiusMiles,
      }))
      .filter((pt) => (selectedTailFilter === 'ALL' ? true : pt.tailNumber === selectedTailFilter));
  }, [helicopterTracks, radiusMiles, selectedTailFilter]);

  const filteredSightings = useMemo(() => {
    return manualSightings.filter((s) =>
      selectedTailFilter === 'ALL' ? true : s.tailNumber.toUpperCase() === selectedTailFilter,
    );
  }, [manualSightings, selectedTailFilter]);

  const { last8Months, yoyComparison, altitudeDrops } = useMemo(
    () => computeMonthlyAndYoYStats(evaluatedTracks, filteredSightings, radiusMiles),
    [evaluatedTracks, filteredSightings, radiusMiles],
  );

  const heliportAndAltSummary = useMemo(
    () => computeHeliportAndAltitudeSummary(evaluatedTracks, filteredSightings, radiusMiles),
    [evaluatedTracks, filteredSightings, radiusMiles],
  );

  // Summarize by Tail Number (N38BL + others) & check Shared Heliport landings
  const tailSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        tailNumber: string;
        totalPings: number;
        withinFiveBlocksPings: number;
        distinctDaysNearHome: Set<string>;
        minAltitudeFt: number | null;
        heliportsVisited: Set<string>;
        checkpointsMatched: Set<string>;
      }
    >();

    for (const pt of evaluatedTracks) {
      let entry = map.get(pt.tailNumber);
      if (!entry) {
        entry = {
          tailNumber: pt.tailNumber,
          totalPings: 0,
          withinFiveBlocksPings: 0,
          distinctDaysNearHome: new Set(),
          minAltitudeFt: null,
          heliportsVisited: new Set(),
          checkpointsMatched: new Set(),
        };
        map.set(pt.tailNumber, entry);
      }
      entry.totalPings += 1;
      if (pt.withinFiveBlocks) {
        entry.withinFiveBlocksPings += 1;
        if (pt.dateKey !== 'Unknown Date') entry.distinctDaysNearHome.add(pt.dateKey);
      }
      if (pt.altitudeFt !== null && (entry.minAltitudeFt === null || pt.altitudeFt < entry.minAltitudeFt)) {
        entry.minAltitudeFt = pt.altitudeFt;
      }
      if (pt.nearestHeliport) entry.heliportsVisited.add(pt.nearestHeliport);
      entry.checkpointsMatched.add(pt.nearestCheckpoint);
    }

    // Merge manual sightings into tail summary
    for (const ms of manualSightings) {
      let entry = map.get(ms.tailNumber);
      if (!entry) {
        entry = {
          tailNumber: ms.tailNumber,
          totalPings: 0,
          withinFiveBlocksPings: 0,
          distinctDaysNearHome: new Set(),
          minAltitudeFt: null,
          heliportsVisited: new Set(),
          checkpointsMatched: new Set(),
        };
        map.set(ms.tailNumber, entry);
      }
      entry.totalPings += 1;
      const cp = GROUND_CHECKPOINTS.find((c) => c.id === ms.locationId);
      if (cp && haversineMiles(cp.lat, cp.lng, HOME_COORDS.lat, HOME_COORDS.lng) <= radiusMiles) {
        entry.withinFiveBlocksPings += 1;
        entry.distinctDaysNearHome.add(ms.date);
      }
      if (entry.minAltitudeFt === null || ms.estimatedAltitudeFt < entry.minAltitudeFt) {
        entry.minAltitudeFt = ms.estimatedAltitudeFt;
      }
      entry.checkpointsMatched.add(cp ? cp.shortLabel : ms.locationLabel);
      if (ms.directionOrHeliport) {
        NYC_HELIPORTS.forEach((hp) => {
          if (ms.directionOrHeliport.toUpperCase().includes(hp.code)) {
            entry!.heliportsVisited.add(`${hp.code} (${hp.name})`);
          }
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.tailNumber === 'N38BL') return -1;
      if (b.tailNumber === 'N38BL') return 1;
      return b.withinFiveBlocksPings - a.withinFiveBlocksPings;
    });
  }, [evaluatedTracks, manualSightings, radiusMiles]);

  // Shared Heliport Detection: which heliports were used by N38BL AND at least one other aircraft?
  const sharedHeliportMatches = useMemo(() => {
    const heliportMap = new Map<string, Set<string>>();
    for (const s of tailSummaries) {
      s.heliportsVisited.forEach((hp) => {
        if (!heliportMap.has(hp)) heliportMap.set(hp, new Set());
        heliportMap.get(hp)!.add(s.tailNumber);
      });
    }
    return Array.from(heliportMap.entries()).map(([heliport, tails]) => ({
      heliport,
      tails: Array.from(tails),
      includesN38BL: tails.has('N38BL'),
      sharedByMultiple: tails.size > 1,
    }));
  }, [tailSummaries]);

  // Ground Checkpoint Match Counts from Real Google Location History (location-history_032f0f18.json)
  const checkpointGroundStats = useMemo(() => {
    return GROUND_CHECKPOINTS.map((cp) => {
      let phoneLocationHits = 0;
      const sampleDates = new Set<string>();
      for (const entry of rawLocations) {
        const pt =
          parseGeoStr(entry.visit?.topCandidate?.placeLocation) ??
          parseGeoStr(entry.activity?.start) ??
          parseGeoStr(entry.timelinePath?.[0]?.point);
        if (!pt) continue;
        const dist = haversineMiles(pt.lat, pt.lng, cp.lat, cp.lng);
        if (dist <= 0.35) {
          phoneLocationHits += 1;
          const m = entry.startTime.match(/^(\d{4}-\d{2}-\d{2})/);
          if (m) sampleDates.add(m[1]);
        }
      }

      const aerialPingsNearCheckpoint = evaluatedTracks.filter((t) => {
        return haversineMiles(t.lat, t.lng, cp.lat, cp.lng) <= radiusMiles;
      }).length;

      const manualNearCheckpoint = manualSightings.filter((s) => s.locationId === cp.id).length;

      return {
        ...cp,
        phoneLocationHits,
        sampleDates: Array.from(sampleDates).slice(0, 6),
        aerialMatches: aerialPingsNearCheckpoint + manualNearCheckpoint,
      };
    });
  }, [rawLocations, evaluatedTracks, manualSightings, radiusMiles]);

  const totalWithinFiveBlocks =
    evaluatedTracks.filter((t) => t.withinFiveBlocks).length +
    filteredSightings.filter((s) => {
      const cp = GROUND_CHECKPOINTS.find((c) => c.id === s.locationId);
      return cp ? haversineMiles(cp.lat, cp.lng, HOME_COORDS.lat, HOME_COORDS.lng) <= radiusMiles : false;
    }).length;

  const n38blSummary = tailSummaries.find((t) => t.tailNumber === 'N38BL');
  const acousticEstimate = estimateNoiseAt6thFloor(calcAltitudeFt);

  function handleExportAerialJson() {
    const payload = {
      dossierTitle: 'Separate Judicial Aerial Harassment & Aviation Dossier (N38BL, N920PD, N917PD, N918PD)',
      generatedAt: new Date().toISOString(),
      residenceAnchor: HOME_COORDS,
      fiveBlockRadiusMiles: radiusMiles,
      ny22FloydBennettFinding: NY22_FLOYD_BENNETT_FINDING,
      monitoredFleet: TARGET_TAILS,
      heliportOverlapIntelligence: HELIPORT_OVERLAP_INTELLIGENCE,
      heliportFacilityCounts: heliportAndAltSummary.heliportFacilityCounts,
      altitudeAverageSummary: {
        avgAltitudeAglFt: heliportAndAltSummary.avgAltitudeAglFt,
        avgFiveBlockAltitudeFt: heliportAndAltSummary.avgFiveBlockAltitudeFt,
        avgSlantDistance6thFloorFt: heliportAndAltSummary.avgSlantDistance6thFloorFt,
        lowPassUnder800FtCount: heliportAndAltSummary.lowPassUnder800FtCount,
      },
      corridorAltitudeProfile: CORRIDOR_ALTITUDE_PROFILE,
      predictiveCrossPathTimeline: PREDICTIVE_CROSSPATH_TIMELINE,
      verifiedGroundAirInteractions: VERIFIED_GROUND_AIR_INTERACTIONS,
      groundCheckpoints: checkpointGroundStats,
      last8MonthsTimeline: last8Months,
      yearOverYearComparison: yoyComparison,
      altitudeDropAlerts: altitudeDrops,
      tailSummaries: tailSummaries.map((t) => ({
        ...t,
        distinctDaysNearHome: Array.from(t.distinctDaysNearHome),
        heliportsVisited: Array.from(t.heliportsVisited),
        checkpointsMatched: Array.from(t.checkpointsMatched),
      })),
      sharedHeliportMatches,
      acousticReferenceTable: ACOUSTIC_REFERENCE_TABLE,
      manualSightings,
      importedTrackPointsCount: evaluatedTracks.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aerial-harassment-n38bl-pd-dossier.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportGoogleEarthKml() {
    const kmlText = buildGoogleEarthKml(evaluatedTracks, filteredSightings, radiusMiles);
    const blob = new Blob([kmlText], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '9302-kings-hwy-n38bl-google-earth.kml';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCopyFoiaText() {
    const foiaPrompt =
      'Request under FOIA (5 U.S.C. § 552) to FAA Eastern Service Area: All historical primary radar, secondary Mode A/C/S, and ADS-B track telemetry (timestamps UTC, registration/tail, permanent or temporary PIA ICAO hex, latitude, longitude, barometric/geometric altitude, groundspeed, squawk) for EVERY aircraft within a 0.50 nautical mile cylinder centered at 40.657101, -73.920616 (9302 Kings Hwy, Brooklyn, NY 11212) from Surface to 2,500 ft AGL covering June 1, 2026 through December 31, 2026—specifically including LADD/PIA-masked aircraft, civil rotorcraft N38BL (Hex A45915) / sister Helicopters Inc. Bell 407s, Kearny (65NJ) / Linden (KLDJ) rotorcraft, and NYPD Aviation aircraft (N920PD, N917PD, N918PD, N919PD, N419PD).';
    navigator.clipboard?.writeText(foiaPrompt);
    setCopiedFoia(true);
    setTimeout(() => setCopiedFoia(false), 1800);
  }

  return (
    <div className="bg-slate-50">
      {/* Hero Banner for Aerial Harassment Dossier */}
      <section className="bg-white pb-10 pt-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Separate Judicial Briefing · Aviation &amp; Acoustic Surveillance Dossier
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                Aerial Harassment, 5-Block Proximity &amp; Multi-Tail Aviation Dossier
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-700">
                Dedicated evidentiary dossier prepared for judicial review regarding repeated low-altitude helicopter
                passes—monitoring <span className="font-mono font-semibold text-slate-900">N38BL</span> alongside{' '}
                <span className="font-mono font-semibold text-slate-900">N920PD, N917PD, N918PD</span>—over{' '}
                <span className="font-semibold text-slate-900">9302 Kings Hwy (6th Floor), Brooklyn, NY 11212</span> and
                correlating ground presence across Brooklyn (Kings Hwy, Herzl &amp; Sutter, Park &amp; Utica, Montgomery
                &amp; Troy, Downtown Brooklyn), Manhattan (French Consulate / Upper East Side), the Bronx, and Queens.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleExportGoogleEarthKml}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5" />
                Export Google Earth (.kml)
              </button>
              <button
                type="button"
                onClick={handleExportAerialJson}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Export Aerial JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Aerial Dossier
              </button>
            </div>
          </div>

          {/* Transparent Attachment Verification Notice */}
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-slate-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold text-slate-900">FAA Registry &amp; Attachment Verification Audit: </span>
              Live FAA aircraft registry and NY airspace intelligence for{' '}
              <span className="font-mono font-semibold">N38BL</span> (1999 Bell 407, S/N 53368, Helicopters Inc.) and
              NYPD Aviation Bell 429s <span className="font-mono font-semibold">N920PD</span>,{' '}
              <span className="font-mono font-semibold">N917PD</span>, and{' '}
              <span className="font-mono font-semibold">N918PD</span> (Floyd Bennett Field{' '}
              <span className="font-mono">NY22</span>) is now populated below alongside your{' '}
              <span className="font-mono">Find My</span> screenshot at{' '}
              <span className="font-semibold">Paerdegat Basin Park</span> (Aug 15, 01:47 AM) and GPS timeline JSONs.
              Across all 54 uploaded workspace files—including the newest batch (
              <span className="font-mono">IC3 528a1648bfc047bd983a96be3be9224c</span>,{' '}
              <span className="font-mono">location-history_1eed7b98.json</span>,{' '}
              <span className="font-mono">Nest/Apple Home PNGs</span>, empty{' '}
              <span className="font-mono">iCloudWebSearch.csv</span>, blank <span className="font-mono">Safari Oct 6 PDF</span>,{' '}
              <span className="font-mono">Whistl Anti-Slavery PDF</span>, and public DOJ{' '}
              <span className="font-mono">U.S. v. Microsoft</span> <span className="font-mono">213460*.pdf</span>
              )—raw ADS-B telemetry CSV/JSON files for those four tail numbers have not yet been attached. Upload ADS-B
              Exchange or FlightRadar24 tracks below to compute automated ping-by-ping altitude drops.
            </div>
          </div>

          {/* 4-Column Aerial KPI Strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">5-Block Passes (9302 Kings Hwy)</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {totalWithinFiveBlocks} Passes
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                Within {radiusMiles.toFixed(2)} mi radius (~5 NYC blocks)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Primary Tail (N38BL · Hex A45915)</div>
              <div className="mt-1 font-mono text-2xl font-bold text-red-700 tabular-nums">
                {n38blSummary ? `${n38blSummary.withinFiveBlocksPings} / ${n38blSummary.totalPings}` : 'Bell 407 · S/N 53368'}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {n38blSummary?.minAltitudeFt !== null && n38blSummary?.minAltitudeFt !== undefined
                  ? `N38BL lowest: ${n38blSummary.minAltitudeFt} ft AGL`
                  : 'HELICOPTERS INC. (Blade) · 4 Tails FAA-Verified'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Average Altitude &amp; 6th-Fl Clearance</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {heliportAndAltSummary.avgAltitudeAglFt !== null
                  ? `${heliportAndAltSummary.avgAltitudeAglFt} ft AGL`
                  : '500–800 ft VFR'}
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                {heliportAndAltSummary.avgSlantDistance6thFloorFt !== null
                  ? `Avg slant to 6th fl: ${heliportAndAltSummary.avgSlantDistance6thFloorFt} ft · ${heliportAndAltSummary.lowPassUnder800FtCount} ≤800 ft`
                  : 'Published Class B / South BK VFR corridor shelf'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Floyd Bennett Field (NY22) Audit</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                PPR Only · {NYC_HELIPORTS.length} Hubs
              </div>
              <div className="mt-1 text-xs text-slate-600">
                NYPD base only; N38BL crosses adjacent Class B shelf
              </div>
            </div>
          </div>

          {/* Direct Answer Panel: Does N38BL Land at Floyd Bennett Field (NY22)? */}
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/80 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                  Direct Aviation Inquiry · FAA Airspace &amp; Helipad Restriction Audit
                </p>
                <h2 className="mt-0.5 text-lg font-semibold text-slate-900">{NY22_FLOYD_BENNETT_FINDING.question}</h2>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-900">
                FAA LID: NY22 · N38BL Hex: A45915
              </span>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2 text-xs leading-relaxed text-slate-700">
                <p>
                  <strong className="text-slate-900">Verdict: </strong>
                  {NY22_FLOYD_BENNETT_FINDING.shortVerdict}
                </p>
                <p>
                  <strong className="text-slate-900">FAA Facility Status: </strong>
                  {NY22_FLOYD_BENNETT_FINDING.faaFacilityStatus}
                </p>
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-slate-700">
                <p>
                  <strong className="text-slate-900">Why N38BL Overlaps NY22 Patrols Overhead: </strong>
                  {NY22_FLOYD_BENNETT_FINDING.whySeenOverhead}
                </p>
                <p>
                  <strong className="text-slate-900">How to Prove/Rule Out Any Touchdown: </strong>
                  {NY22_FLOYD_BENNETT_FINDING.verificationSteps}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Search Intelligence: FAA Fleet Registry, Shared Heliports & Ground-Air Interactions */}
      <section className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1200px] px-6 space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              00. Verified FAA Aircraft Registry &amp; Operator Profiles (N38BL · N920PD · N917PD · N918PD)
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              Civil Charter Rotorcraft (Helicopters Inc. / Blade) vs. NYPD Aviation Unit (Floyd Bennett Field NY22)
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {TARGET_TAILS.map((t) => (
                <article
                  key={t.tail}
                  className={`rounded-lg border p-5 ${
                    t.tail === 'N38BL' ? 'border-red-200 bg-red-50/30' : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <div className="inline-flex items-center gap-2">
                      <Plane className={`h-4 w-4 ${t.tail === 'N38BL' ? 'text-red-700' : 'text-slate-700'}`} />
                      <span className="font-mono text-base font-bold text-slate-900">{t.tail}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-red-700">
                      S/N {t.serialNumber}
                      {t.modeSHex ? ` · Hex ${t.modeSHex}` : ''} · {t.role}
                    </span>
                  </div>
                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div>
                      <dt className="inline font-semibold text-slate-900">Model &amp; Cert: </dt>
                      <dd className="inline text-slate-700">
                        {t.aircraftModel} ({t.yearOrCert})
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-slate-900">Registered Owner: </dt>
                      <dd className="inline text-slate-800">{t.registeredOwner}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-slate-900">FAA Base / Address: </dt>
                      <dd className="inline font-mono text-[11px] text-slate-700">{t.ownerAddressOrBase}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-slate-900">NYC/NJ Heliport Network: </dt>
                      <dd className="inline text-slate-700">{t.typicalRoutesAndHeliports}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-slate-900">Acoustic Profile: </dt>
                      <dd className="inline text-slate-700">{t.acousticProfile}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <div className="mt-8 rounded-lg border border-red-200 bg-red-50/40 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                00A. Deep Forensic Aviation Findings — Correcting Prior Airspace &amp; Tail Assumptions
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">
                Why Tail-Only Lookups &amp; Fixed-Route Assumptions Miss Real Brooklyn Overflights
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {AIRCRAFT_FORENSIC_DEEP_DIVE.map((item) => (
                  <article key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="font-mono text-[11px] font-semibold text-red-700">{item.category}</div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{item.forensicReality}</p>
                    <div className="mt-2.5 border-t border-slate-200 pt-2 text-[11px] leading-relaxed text-slate-600">
                      <strong className="text-slate-900">Why Prior Lookup Missed It: </strong>
                      {item.whyPriorLookupMissesIt}
                    </div>
                    <div className="mt-1.5 text-[11px] leading-relaxed text-slate-800">
                      <strong className="text-red-700">Exact Forensic Fix: </strong>
                      {item.exactVerificationMethod}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Shared Heliport & Airspace Corridor Overlap Table */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              00B. Does N38BL Land at the Same Heliports as N920PD, N917PD &amp; N918PD?
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">
              Verified Heliport Base Separation vs. Shared Staging Hubs &amp; Approach Corridors
            </h3>
            <div className="mt-4 overflow-x-auto rounded-md border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-2.5 font-semibold">Facility &amp; Code</th>
                    <th className="px-4 py-2.5 font-semibold">N38BL (Helicopters Inc. / Blade)</th>
                    <th className="px-4 py-2.5 font-semibold">N917PD / N918PD / N920PD (NYPD)</th>
                    <th className="px-4 py-2.5 font-semibold">Overlap Finding &amp; Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {HELIPORT_OVERLAP_INTELLIGENCE.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{row.facility}</div>
                        <div className="font-mono text-[11px] font-semibold text-red-700">{row.code}</div>
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-slate-700 max-w-xs">{row.civilN38blUsage}</td>
                      <td className="px-4 py-3 leading-relaxed text-slate-700 max-w-xs">{row.nypdBell429Usage}</td>
                      <td className="px-4 py-3 leading-relaxed text-slate-800 max-w-xs">
                        <div className="font-semibold text-slate-900">{row.sharedLandingStatus}</div>
                        <div className="mt-0.5 text-[11px] text-slate-600">{row.verificationMethod}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verified Ground-to-Air Interaction Ledger */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              00C. Verified Ground Presence &amp; Airspace Approach Interaction Ledger
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">
              Every Documented GPS / Find My Checkpoint Aligned Against NYC Rotorcraft Corridors
            </h3>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-2.5 font-semibold">Verified Date / Window</th>
                    <th className="px-4 py-2.5 font-semibold">Ground Corridor &amp; GPS</th>
                    <th className="px-4 py-2.5 font-semibold">Airspace / Heliport Alignment</th>
                    <th className="px-4 py-2.5 font-semibold">Evidence Source &amp; Significance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {VERIFIED_GROUND_AIR_INTERACTIONS.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {item.dateWindow}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{item.corridorName}</div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums">{item.coordinates}</div>
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-red-800 max-w-xs">{item.airspaceRelation}</td>
                      <td className="px-4 py-3 leading-relaxed text-slate-700 max-w-sm">
                        <div className="font-mono text-[11px] text-slate-500">{item.verifiedSource}</div>
                        <p className="mt-0.5">{item.evidentialNote}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Flight Log Importer + 5-Block Radius Control */}
      <section className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    01. Flight Track Importer (ADS-B / FlightRadar24 / KML / GeoJSON)
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    Load Your Helicopter Track Files (N38BL &amp; Other Tail Numbers)
                  </h2>
                </div>
                {helicopterTracks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onTracksChange([]);
                      setUploadStatus(null);
                    }}
                    className="no-print text-xs font-medium text-red-700 hover:underline"
                  >
                    Clear Imported Tracks
                  </button>
                )}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Select one or more exported flight files (<span className="font-mono">.csv</span>,{' '}
                <span className="font-mono">.json</span>, <span className="font-mono">.geojson</span>, or{' '}
                <span className="font-mono">.kml</span>). The parser extracts tail numbers, timestamps, altitudes, and
                exact coordinates locally in your browser.
              </p>

              <label className="no-print mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-slate-900 hover:bg-slate-100/70 transition-colors">
                <FileUp className="h-6 w-6 text-slate-600" />
                <span className="mt-2 text-xs font-semibold text-slate-900">
                  Choose Helicopter CSV / JSON / GeoJSON / KML Files
                </span>
                <span className="mt-1 text-[11px] text-slate-500">
                  Supports multi-file selection (e.g., N38BL + other aircraft logs)
                </span>
                <input
                  type="file"
                  multiple
                  accept=".csv,.json,.geojson,.kml,.txt"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>

              {uploadStatus && <p className="mt-3 text-xs font-medium text-emerald-700">{uploadStatus}</p>}
              {uploadError && <p className="mt-3 text-xs font-medium text-red-700">{uploadError}</p>}
            </div>

            {/* 5-Block Radius Calibration */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                5-Block Proximity Perimeter
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">9302 Kings Hwy Perimeter</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Centered on <span className="font-mono text-slate-800">40.657101, -73.920616</span>. In Brooklyn, 5
                street blocks spans roughly 0.25 to 0.40 miles (default 0.35 mi / 563 meters).
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Selected 5-Block Radius</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {radiusMiles.toFixed(2)} mi ({Math.round(radiusMiles * 1609.34)} m)
                  </span>
                </div>
                <input
                  type="range"
                  min="0.20"
                  max="0.60"
                  step="0.05"
                  value={radiusMiles}
                  onChange={(e) => setRadiusMiles(Number(e.target.value))}
                  className="mt-2 w-full accent-slate-900"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400">
                  <span>0.20 mi (~3 blocks)</span>
                  <span>0.35 mi (~5 blocks)</span>
                  <span>0.60 mi (~8 blocks)</span>
                </div>
              </div>
            </div>
          </div>

          {/* 01B. Google Earth Reality Check & Step-by-Step Guide to Get Historical Aircraft Data */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  01B. Google Earth Compatibility &amp; Step-by-Step Aircraft Data Retrieval Guide
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  {GOOGLE_EARTH_REALITY_NOTE.headline}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {GOOGLE_EARTH_REALITY_NOTE.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportGoogleEarthKml}
                className="no-print inline-flex items-center gap-2 rounded-md border border-slate-300 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="h-3.5 w-3.5" />
                Download Ready-to-Open Google Earth .KML
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {AIRCRAFT_DATA_RETRIEVAL_GUIDE.map((src) => (
                <article
                  key={src.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{src.sourceName}</h3>
                      <span className="font-mono text-[11px] font-semibold text-red-700">{src.costAndAccess}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-slate-600">
                      Best for: <span className="text-slate-900">{src.bestFor}</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-500">{src.googleEarthCompatibility}</div>
                    <ol className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5 text-xs leading-relaxed text-slate-700 list-decimal pl-4">
                      {src.quickSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="no-print mt-4 border-t border-slate-200 pt-3">
                    <a
                      href={src.directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-red-700 hover:underline"
                    >
                      {src.directUrlLabel}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  Copyable FAA FOIA Radar/ADS-B Track Request (For Official Court-Certified Logs)
                </span>
                <button
                  type="button"
                  onClick={handleCopyFoiaText}
                  className="no-print inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                >
                  {copiedFoia ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedFoia ? 'Copied FOIA Request' : 'Copy FOIA Wording'}
                </button>
              </div>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-slate-700">
                Request under FOIA (5 U.S.C. § 552) to FAA Eastern Service Area: All historical primary radar, secondary
                Mode A/C/S, and ADS-B track telemetry (timestamps UTC, registration/tail, permanent or temporary PIA ICAO
                hex, latitude, longitude, barometric/geometric altitude, groundspeed, squawk) for EVERY aircraft within
                a 0.50 nautical mile cylinder centered at 40.657101, -73.920616 (9302 Kings Hwy, Brooklyn, NY 11212)
                from Surface to 2,500 ft AGL covering June 1, 2026 through December 31, 2026—specifically including
                LADD/PIA-masked aircraft, civil rotorcraft N38BL (Hex A45915) / sister Helicopters Inc. Bell 407s,
                Kearny (65NJ) / Linden (KLDJ) rotorcraft, and NYPD Aviation aircraft (N920PD, N917PD, N918PD, N919PD,
                N419PD).
              </p>
            </div>
          </div>

          {/* Ground-to-Air Corridor Matching (Real GPS History vs Aircraft) */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  02. Ground-to-Air Route Correlation ({GROUND_CHECKPOINTS.length} NYC Checkpoints)
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Brooklyn (incl. Paerdegat Basin / NY22), French Consulate / Upper East Side, Bronx &amp; Queens
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Your exported Google Location History (<span className="font-mono text-xs">location-history_032f0f18.json</span>{' '}
                  &amp; <span className="font-mono text-xs">location-history_1eed7b98.json</span>) plus the Aug 15{' '}
                  <span className="font-mono text-xs">Find My</span> capture confirm exact GPS presence across
                  Brooklyn (including Paerdegat Basin Park along the NY22 approach) and Upper East Side near the French
                  Consulate.
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedTailFilter('ALL')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedTailFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Tails
                </button>
                {TARGET_TAILS.map((t) => (
                  <button
                    key={t.tail}
                    type="button"
                    onClick={() => setSelectedTailFilter(t.tail)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                      selectedTailFilter === t.tail
                        ? 'bg-white text-red-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.tail}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {checkpointGroundStats.map((cp) => (
                <div key={cp.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                        <MapPin className="h-3.5 w-3.5 text-red-700" />
                        {cp.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                        {cp.borough} · {cp.lat.toFixed(5)}, {cp.lng.toFixed(5)}
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs tabular-nums">
                      <div className="font-semibold text-slate-900">{cp.phoneLocationHits} GPS hits</div>
                      <div className="text-[11px] text-red-700">{cp.aerialMatches} aircraft matches</div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{cp.addressNote}</p>
                  <p className="mt-1.5 text-xs text-slate-600">{cp.matchedTimelineNote}</p>
                  {cp.sampleDates.length > 0 && (
                    <div className="mt-2 font-mono text-[11px] text-slate-700">
                      Verified GPS Dates: {cp.sampleDates.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Shared Heliport Landing & Tail Number Comparison */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                03. Fleet &amp; Shared Heliport Correlation (N38BL · N920PD · N917PD · N918PD)
              </p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">
                Aircraft Tail Counts &amp; Shared Heliport / Airport Landings
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Compares <span className="font-mono font-semibold text-slate-900">N38BL</span> against{' '}
                <span className="font-mono font-semibold text-slate-900">N920PD</span>,{' '}
                <span className="font-mono font-semibold text-slate-900">N917PD</span>,{' '}
                <span className="font-mono font-semibold text-slate-900">N918PD</span>, and any other tails in your
                imported flight logs or sightings to identify shared landing facilities.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Tail #</th>
                      <th className="py-2 pr-3 font-semibold text-right">5-Block Passes</th>
                      <th className="py-2 pr-3 font-semibold text-right">Min Alt</th>
                      <th className="py-2 pr-3 font-semibold">Corridors</th>
                      <th className="py-2 font-semibold">Heliports Detected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tailSummaries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500">
                          Import ADS-B flight files for N38BL, N920PD, N917PD, or N918PD (or log visual sightings below)
                          to populate tail-by-tail heliport correlations.
                        </td>
                      </tr>
                    ) : (
                      tailSummaries.map((row) => (
                        <tr key={row.tailNumber}>
                          <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900">
                            {row.tailNumber}
                            {row.tailNumber === 'N38BL' && (
                              <span className="ml-1.5 text-[11px] font-medium text-red-700">(Primary)</span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-900">
                            {row.withinFiveBlocksPings} ({row.distinctDaysNearHome.size}d)
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-800">
                            {row.minAltitudeFt !== null ? `${row.minAltitudeFt} ft` : '—'}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-700">
                            {Array.from(row.checkpointsMatched).join(', ') || '—'}
                          </td>
                          <td className="py-2.5 text-slate-700">
                            {Array.from(row.heliportsVisited).join('; ') || 'None in file'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Shared Heliport Overlap Check
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">
                Does N38BL Land at the Same Heliport as N920PD / N917PD / N918PD?
              </h3>
              {sharedHeliportMatches.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  Once flight tracks containing takeoff/landing coordinates are imported (or heliport codes like{' '}
                  <span className="font-mono">JRB</span>, <span className="font-mono">JRA</span>,{' '}
                  <span className="font-mono">6N5</span>, <span className="font-mono">NY22</span>,{' '}
                  <span className="font-mono">KLDJ</span>, <span className="font-mono">KTEB</span> are logged), shared
                  landing facilities between <span className="font-mono font-semibold">N38BL</span> and{' '}
                  <span className="font-mono font-semibold">N920PD / N917PD / N918PD</span> flag here automatically.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 text-xs">
                  {sharedHeliportMatches.map((m) => (
                    <li key={m.heliport} className="py-2.5">
                      <div className="font-semibold text-slate-900">{m.heliport}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-700">
                        Aircraft: {m.tails.join(', ')}
                        {m.sharedByMultiple && m.includesN38BL && (
                          <span className="ml-2 font-semibold text-red-700">· SHARED LANDING WITH N38BL</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Heliport Facility Counts & Airspace Floor Roster (All 10 NYC/NJ Hubs) */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  03B. Heliport Facility Counts &amp; FAA VFR Floor Matrix ({NYC_HELIPORTS.length} Regional Hubs)
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Heliport Landing / Proximity Counts, Airspace Ceilings &amp; Average Altitude by Facility
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {heliportAndAltSummary.heliportFacilityCounts.reduce((acc, h) => acc + h.totalHits, 0)} Logged Facility
                Hits · {NYC_HELIPORTS.length} Monitored Pads
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Code</th>
                    <th className="py-2 pr-3 font-semibold">Heliport / Airport</th>
                    <th className="py-2 pr-3 font-semibold">FAA Access &amp; VFR Shelf</th>
                    <th className="py-2 pr-3 font-semibold text-right">Track Pings</th>
                    <th className="py-2 pr-3 font-semibold text-right">Sightings</th>
                    <th className="py-2 pr-3 font-semibold text-right">Avg Alt</th>
                    <th className="py-2 font-semibold">Matched Tails &amp; Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {heliportAndAltSummary.heliportFacilityCounts.map((hp) => (
                    <tr key={hp.code} className={hp.code === 'NY22' ? 'bg-amber-50/40' : ''}>
                      <td className="py-2.5 pr-3 font-mono font-bold text-red-700">{hp.code}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-900">{hp.name}</div>
                        <div className="text-[11px] text-slate-500">{hp.faaAccessRule}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-700">{hp.vfrFloorBand}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-900">{hp.trackPings}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-900">{hp.sightingHits}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-800">
                        {hp.avgAltitudeFt !== null ? `${hp.avgAltitudeFt} ft` : '—'}
                      </td>
                      <td className="py-2.5 text-slate-700 max-w-xs">
                        {hp.tailsMatched.length > 0 && (
                          <div className="font-mono text-[11px] font-semibold text-red-700">
                            Tails: {hp.tailsMatched.join(', ')}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-600">{hp.fleetUsageNote}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 8-Month Month-to-Month Cross-Path Timeline, YoY Comparison & Altitude Drop Detection */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  04. 8-Month Cross-Path Timeline, Year-over-Year Comparison &amp; Altitude Drops
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Month-by-Month Cross-Path Audit (May – Dec 2026 vs. Prior Year) &amp; Proximity Descent Alerts
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <Calendar className="h-4 w-4 text-slate-700" />
                <span>Rolling 8-Month Window · Automated Descent Check</span>
              </div>
            </div>

            {/* Year-over-Year Comparison Grid */}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {yoyComparison.currentWindowLabel}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Total Cross-Path Events</dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {yoyComparison.currentTotalEvents}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">5-Block Home Passes</dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-red-700 tabular-nums">
                      {yoyComparison.currentFiveBlockPasses}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Lowest Recorded Alt</dt>
                    <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {yoyComparison.currentMinAltFt !== null ? `${yoyComparison.currentMinAltFt} ft AGL` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Altitude Drops Near Site</dt>
                    <dd className="mt-0.5 font-mono text-base font-semibold text-red-700 tabular-nums">
                      {yoyComparison.currentAltitudeDrops} drops
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {yoyComparison.priorWindowLabel} (Baseline Comparison)
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Total Baseline Events</dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {yoyComparison.priorTotalEvents}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">5-Block Home Passes</dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {yoyComparison.priorFiveBlockPasses}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Lowest Prior-Year Alt</dt>
                    <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {yoyComparison.priorMinAltFt !== null ? `${yoyComparison.priorMinAltFt} ft AGL` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Prior-Year Drops Near Site</dt>
                    <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {yoyComparison.priorAltitudeDrops} drops
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* 8-Month Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Month</th>
                    <th className="py-2 pr-3 font-semibold text-right">ADS-B Pings</th>
                    <th className="py-2 pr-3 font-semibold text-right">Sightings</th>
                    <th className="py-2 pr-3 font-semibold text-right">5-Block Passes</th>
                    <th className="py-2 pr-3 font-semibold text-right">Min Alt</th>
                    <th className="py-2 pr-3 font-semibold text-right">Alt Drops</th>
                    <th className="py-2 pr-3 font-semibold">Tails Observed</th>
                    <th className="py-2 font-semibold">Corridors Matched</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {last8Months.map((row) => (
                    <tr key={row.monthKey}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900">{row.monthLabel}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">{row.trackPings}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                        {row.sightingsCount}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-semibold tabular-nums text-red-700">
                        {row.fiveBlockPasses}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-800">
                        {row.minAltitudeFt !== null ? `${row.minAltitudeFt} ft` : '—'}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-800">
                        {row.altitudeDrops}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-slate-700">
                        {row.tailsSeen.length > 0 ? row.tailsSeen.join(', ') : '—'}
                      </td>
                      <td className="py-2.5 text-slate-600">
                        {row.checkpointsHit.length > 0 ? row.checkpointsHit.join(', ') : 'No logs for month'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Live Empirical Average Altitude Strip + Corridor FAA Altitude Averages */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Empirical Avg Alt (All Tracks)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {heliportAndAltSummary.avgAltitudeAglFt !== null
                    ? `${heliportAndAltSummary.avgAltitudeAglFt} ft AGL`
                    : 'Awaiting ADS-B'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Computed from uploaded tracks &amp; sightings
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  5-Block Home Avg Altitude
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-red-700 tabular-nums">
                  {heliportAndAltSummary.avgFiveBlockAltitudeFt !== null
                    ? `${heliportAndAltSummary.avgFiveBlockAltitudeFt} ft AGL`
                    : '500–1,000 ft VFR'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Inside {radiusMiles.toFixed(2)} mi of 9302 Kings Hwy
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Avg 6th-Fl Slant Clearance
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {heliportAndAltSummary.avgSlantDistance6thFloorFt !== null
                    ? `${heliportAndAltSummary.avgSlantDistance6thFloorFt} ft`
                    : '435–935 ft'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Altitude minus 65 ft 6th-floor window height
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Low Passes (≤ 800 ft AGL)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {heliportAndAltSummary.lowPassUnder800FtCount} Pings
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  High-noise indoor vibration threshold
                </div>
              </div>
            </div>

            {/* Verification Audit Matrix (Verified Ground GPS × Required Radar Pulls) */}
            <div className="mt-8">
              <div className="border-b border-slate-200 pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  04B. Ground GPS vs. Airspace Verification Matrix (No Unverified Tail Attribution)
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Month-by-Month Verified Ground Dates &amp; Required Bounding-Box Radar Queries
                </h3>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr className="border-b border-slate-200">
                      <th className="px-3 py-2.5 font-semibold">Month Window</th>
                      <th className="px-3 py-2.5 font-semibold">Verified Phone GPS Dates</th>
                      <th className="px-3 py-2.5 font-semibold">Verification Status &amp; Next Check</th>
                      <th className="px-3 py-2.5 font-semibold">Civil / PIA vs. Police Radar Target</th>
                      <th className="px-3 py-2.5 font-semibold">FAA Airspace Shelf</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {PREDICTIVE_CROSSPATH_TIMELINE.map((phase) => (
                      <tr key={phase.id} className="align-top">
                        <td className="px-3 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {phase.monthWindow}
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-slate-700 max-w-xs">
                          {phase.verifiedGroundPresence}
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-slate-800 max-w-xs">
                          <div className="font-medium text-slate-900">{phase.predictedCorridorWindow}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{phase.verificationNote}</div>
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-slate-700 max-w-xs">
                          <div>
                            <strong className="text-red-700">N38BL:</strong> {phase.n38blPattern}
                          </div>
                          <div className="mt-1">
                            <strong className="text-slate-900">NYPD:</strong> {phase.nypdPattern}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] font-semibold text-red-700 max-w-[180px]">
                          {phase.publishedAltitudeBand}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Corridor Altitude Average & 6th-Floor Clearance Table */}
            <div className="mt-8">
              <div className="border-b border-slate-200 pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  04C. Corridor Altitude Averages &amp; 6th-Floor Vertical Clearance (FAA Class B / SFRA Reference)
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  How Low Helicopters Cross Each Verified Brooklyn &amp; Manhattan Location
                </h3>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr className="border-b border-slate-200">
                      <th className="px-3 py-2.5 font-semibold">Ground Corridor</th>
                      <th className="px-3 py-2.5 font-semibold">FAA Airspace Shelf</th>
                      <th className="px-3 py-2.5 font-semibold">Published VFR Band</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Corridor Midpoint</th>
                      <th className="px-3 py-2.5 font-semibold">Cross-Path &amp; Acoustic Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {CORRIDOR_ALTITUDE_PROFILE.map((cp) => (
                      <tr key={cp.checkpointId} className="align-top">
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-900">{cp.corridorName}</div>
                          <div className="font-mono text-[11px] text-slate-500">{cp.verifiedGpsDates}</div>
                        </td>
                        <td className="px-3 py-3 text-slate-700 max-w-xs">{cp.faaAirspaceRule}</td>
                        <td className="px-3 py-3 font-mono font-semibold text-red-700 whitespace-nowrap">
                          {cp.typicalPublishedBandFt}
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          ~{cp.midpointEstimateAglFt} ft AGL
                          {cp.slantDistance6thFloorFt !== null && (
                            <div className="text-[11px] font-normal text-slate-500">
                              {cp.slantDistance6thFloorFt} ft to 6th fl
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-slate-700 max-w-sm">
                          {cp.crossingLikelihoodNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Altitude Drop Alerts Near Victim Locations */}
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <TrendingDown className="h-4 w-4 text-red-700" />
                <span>Automated Altitude-Drop Detection Near Victim Checkpoints (Drop ≥ 150 ft within 1.0 mi)</span>
              </div>
              {altitudeDrops.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  No altitude drops ≥ 150 ft detected yet because no sequential ADS-B track files have been uploaded.
                  Once you upload historical flight files for 2025 and 2026 (including N38BL Hex A45915, N920PD, N917PD,
                  and N918PD), every descent near your residence, walking intersections, Downtown Brooklyn, French
                  Consulate, Bronx, or Queens checkpoints will list automatically below with exact before/after altitudes.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Tail</th>
                        <th className="py-2 pr-3 font-semibold">Date / Time</th>
                        <th className="py-2 pr-3 font-semibold">Nearest Location</th>
                        <th className="py-2 pr-3 font-semibold text-right">Distance</th>
                        <th className="py-2 pr-3 font-semibold text-right">Altitude Drop</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {altitudeDrops.slice(0, 25).map((d) => (
                        <tr key={d.id}>
                          <td className="py-2 pr-3 font-mono font-semibold text-slate-900">{d.tailNumber}</td>
                          <td className="py-2 pr-3 font-mono text-slate-700 tabular-nums">{d.timestamp}</td>
                          <td className="py-2 pr-3 text-slate-900">{d.checkpointName}</td>
                          <td className="py-2 pr-3 text-right font-mono tabular-nums text-slate-700">
                            {d.distanceMiles.toFixed(2)} mi
                          </td>
                          <td className="py-2 pr-3 text-right font-mono font-semibold text-red-700 tabular-nums">
                            {d.fromAltFt} → {d.toAltFt} ft (-{d.dropFt} ft)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Judicial Acoustic & 6th-Floor Altitude Brief */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  05. Judicial Briefing — Acoustic &amp; Altitude Evidence
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Why a Low-Altitude Helicopter Outside a 6th-Floor Apartment (9302 Kings Hwy) Is Severe
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <Volume2 className="h-4 w-4 text-red-700" />
                <span>Slant-Range &amp; Structural Resonance Assessment</span>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 text-sm leading-relaxed text-slate-700 lg:col-span-6">
                <p>
                  <strong className="text-slate-900">1. Reduced Slant Distance on the 6th Floor:</strong> A 6th-floor
                  apartment window sits roughly <strong className="text-slate-900">60–75 feet above street grade</strong>
                  . Because most surrounding residential and commercial storefronts along Kings Highway are 1 to 4
                  stories tall, a 6th-floor unit sits above surrounding roofline sound barriers and has an unobstructed
                  direct line-of-sight to passing rotorcraft.
                </p>
                <p>
                  <strong className="text-slate-900">2. Acoustic Doubling &amp; Blade-Vortex Impulse:</strong> Under
                  inverse-square acoustic physics, cutting distance in half increases sound pressure by{' '}
                  <strong className="text-slate-900">+6 dB</strong>. Furthermore, helicopters generate impulsive{' '}
                  <strong className="text-slate-900">60–110 Hz main-rotor blade slap</strong> (low-frequency energy that
                  passes directly through glass windows and vibrates wall cavities far more intensely than street traffic).
                </p>
                <p>
                  <strong className="text-slate-900">3. Regulatory &amp; Judicial Context:</strong> Under{' '}
                  <span className="font-mono text-xs text-slate-900">14 CFR § 91.119(d)</span>, helicopters may only
                  operate below fixed-wing minimums if conducted without hazard or persistent nuisance to persons on the
                  ground. Under <span className="font-mono text-xs text-slate-900">NYC Admin. Code § 24-218</span>{' '}
                  (Noise Control Code) and <span className="font-mono text-xs text-slate-900">NYS Penal Law § 240.26</span>,
                  repeated low-altitude passes matching a resident&apos;s exact walking routes and home floor warrant FAA
                  FSDO investigation and judicial protective review.
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">6th-Floor Slant-Range Noise Estimator</span>
                    <span className="font-mono font-semibold text-red-700 tabular-nums">
                      {calcAltitudeFt} ft AGL → ~{acousticEstimate.exteriorDba} dBA Ext / ~{acousticEstimate.interiorDba}{' '}
                      dBA Indoors
                    </span>
                  </div>
                  <input
                    type="range"
                    min="250"
                    max="1500"
                    step="50"
                    value={calcAltitudeFt}
                    onChange={(e) => setCalcAltitudeFt(Number(e.target.value))}
                    className="mt-3 w-full accent-slate-900"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500">
                    <span>250 ft AGL</span>
                    <span>500 ft AGL</span>
                    <span>1,000 ft AGL</span>
                    <span>1,500 ft AGL</span>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-2 font-semibold">Alt (AGL)</th>
                        <th className="px-3 py-2 font-semibold">6th-Fl Dist</th>
                        <th className="px-3 py-2 font-semibold">Indoor Level</th>
                        <th className="px-3 py-2 font-semibold">Observed Effect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ACOUSTIC_REFERENCE_TABLE.map((row) => (
                        <tr key={row.altitudeAglFt}>
                          <td className="px-3 py-2 font-mono font-semibold text-slate-900 tabular-nums">
                            {row.altitudeAglFt} ft
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-700 tabular-nums">
                            {row.slantDistance6thFloorFt} ft
                          </td>
                          <td className="px-3 py-2 font-mono font-semibold text-red-700 tabular-nums">
                            {row.interior6thFloorDba}
                          </td>
                          <td className="px-3 py-2 text-slate-600">{row.physicalImpact}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Manual Helicopter Sighting Log */}
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  06. Visual Sighting &amp; Flight Pass Log
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Log N38BL, N920PD, N917PD &amp; N918PD Sightings by Corridor
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {filteredSightings.length} logged sightings
              </span>
            </div>

            <div className="no-print mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500">Quick-fill Tail:</span>
              {TARGET_TAILS.map((t) => (
                <button
                  key={t.tail}
                  type="button"
                  onClick={() => setTailNumber(t.tail)}
                  className={`rounded border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                    tailNumber === t.tail
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.tail}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddManualSighting} className="no-print mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div>
                <label className="block text-[11px] font-medium text-slate-600">Tail Number</label>
                <input
                  type="text"
                  value={tailNumber}
                  onChange={(e) => setTailNumber(e.target.value)}
                  placeholder="N38BL"
                  className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600">Date</label>
                <input
                  type="date"
                  value={sightingDate}
                  onChange={(e) => setSightingDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600">Time</label>
                <input
                  type="time"
                  value={sightingTime}
                  onChange={(e) => setSightingTime(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600">Intersection / Home</label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {GROUND_CHECKPOINTS.map((cp) => (
                    <option key={cp.id} value={cp.id}>
                      {cp.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600">Est. Alt (ft AGL)</label>
                <input
                  type="number"
                  value={estimatedAltitudeFt}
                  onChange={(e) => setEstimatedAltitudeFt(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Sighting
                </button>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <input
                  type="text"
                  value={directionOrHeliport}
                  onChange={(e) => setDirectionOrHeliport(e.target.value)}
                  placeholder="Flight direction or heliport (e.g. Heading toward JRB / KLDJ / turning left on Sutter)"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <input
                  type="text"
                  value={noiseImpactNote}
                  onChange={(e) => setNoiseImpactNote(e.target.value)}
                  placeholder="Acoustic / visual note (e.g. Shook 6th floor window while walking to Sutter station)"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </form>

            {formError && <p className="mt-2 text-xs text-red-700">{formError}</p>}

            {filteredSightings.length > 0 ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Tail</th>
                      <th className="py-2 pr-4 font-semibold">Date &amp; Time</th>
                      <th className="py-2 pr-4 font-semibold">Location Checkpoint</th>
                      <th className="py-2 pr-4 font-semibold text-right">Est. Alt</th>
                      <th className="py-2 pr-4 font-semibold">Direction / Note</th>
                      <th className="no-print py-2 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSightings.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">
                          <span className="inline-flex items-center gap-1.5">
                            <Plane className="h-3.5 w-3.5 text-red-700" />
                            {s.tailNumber}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-slate-800 tabular-nums">
                          {s.date} · {s.time}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-900">{s.locationLabel}</td>
                        <td className="py-2.5 pr-4 text-right font-mono text-red-700 tabular-nums">
                          {s.estimatedAltitudeFt} ft
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600">
                          {s.directionOrHeliport} {s.noiseImpactNote ? `— ${s.noiseImpactNote}` : ''}
                        </td>
                        <td className="no-print py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteSighting(s.id)}
                            aria-label={`Delete sighting ${s.tailNumber} on ${s.date}`}
                            className="rounded px-2 py-1 text-slate-500 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                No manual sightings recorded yet. Use the fields above to log sightings of N38BL, N920PD, N917PD, or
                N918PD across Brooklyn, French Consulate (UES), Bronx, or Queens.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
