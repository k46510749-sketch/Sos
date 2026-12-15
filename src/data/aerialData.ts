export interface GroundCheckpoint {
  id: string;
  name: string;
  shortLabel: string;
  borough: string;
  addressNote: string;
  lat: number;
  lng: number;
  elevationFloorNote: string;
  matchedTimelineNote: string;
}

export interface TargetTailMeta {
  tail: string;
  modeSHex?: string;
  role: 'Primary Monitored Tail' | 'Secondary Fleet / Patrol Class';
  aircraftModel: string;
  serialNumber: string;
  yearOrCert: string;
  registeredOwner: string;
  ownerAddressOrBase: string;
  typicalRoutesAndHeliports: string;
  acousticProfile: string;
  notes: string;
}

export interface HeliportOverlapIntel {
  id: string;
  facility: string;
  code: string;
  civilN38blUsage: string;
  nypdBell429Usage: string;
  sharedLandingStatus: string;
  verificationMethod: string;
}

export interface VerifiedGroundAirInteraction {
  id: string;
  dateWindow: string;
  corridorName: string;
  coordinates: string;
  airspaceRelation: string;
  verifiedSource: string;
  evidentialNote: string;
}

export interface AltitudeDropAlert {
  id: string;
  tailNumber: string;
  timestamp: string;
  dateKey: string;
  checkpointId: string;
  checkpointName: string;
  distanceMiles: number;
  fromAltFt: number;
  toAltFt: number;
  dropFt: number;
}

export interface MonthlyAerialStat {
  monthKey: string; // YYYY-MM
  monthLabel: string;
  trackPings: number;
  sightingsCount: number;
  fiveBlockPasses: number;
  minAltitudeFt: number | null;
  altitudeDrops: number;
  tailsSeen: string[];
  checkpointsHit: string[];
}

export interface YoYComparisonSummary {
  currentWindowLabel: string;
  priorWindowLabel: string;
  currentTotalEvents: number;
  priorTotalEvents: number;
  currentFiveBlockPasses: number;
  priorFiveBlockPasses: number;
  currentMinAltFt: number | null;
  priorMinAltFt: number | null;
  currentAltitudeDrops: number;
  priorAltitudeDrops: number;
}

export interface HeliportRef {
  code: string;
  name: string;
  lat: number;
  lng: number;
  type: 'Heliport' | 'Airport';
  faaAccessRule: string;
  vfrFloorBand: string;
  fleetUsageNote: string;
}

export interface CorridorAltitudeProfile {
  checkpointId: string;
  corridorName: string;
  verifiedGpsDates: string;
  faaAirspaceRule: string;
  typicalPublishedBandFt: string;
  midpointEstimateAglFt: number;
  slantDistance6thFloorFt: number | null;
  crossingLikelihoodNote: string;
}

export interface PredictiveCrossPathPhase {
  id: string;
  monthWindow: string;
  verifiedGroundPresence: string;
  predictedCorridorWindow: string;
  n38blPattern: string;
  nypdPattern: string;
  publishedAltitudeBand: string;
  verificationNote: string;
}

export interface HelicopterTrackPoint {
  id: string;
  tailNumber: string;
  timestamp: string;
  dateKey: string; // YYYY-MM-DD
  lat: number;
  lng: number;
  altitudeFt: number | null;
  speedKts: number | null;
  heading: number | null;
  sourceFile: string;
  distanceToHomeMiles: number;
  withinFiveBlocks: boolean;
  nearestCheckpoint: string;
  nearestHeliport: string | null;
}

export interface ManualHelicopterSighting {
  id: string;
  tailNumber: string;
  date: string; // YYYY-MM-DD
  time: string;
  locationId: string;
  locationLabel: string;
  estimatedAltitudeFt: number;
  directionOrHeliport: string;
  noiseImpactNote: string;
}

export interface AcousticImpactRow {
  altitudeAglFt: number;
  slantDistance6thFloorFt: number;
  exteriorPeakDba: string;
  interior6thFloorDba: string;
  physicalImpact: string;
}

export const HOME_COORDS = {
  lat: 40.657101,
  lng: -73.920616,
  address: '9302 Kings Hwy (6th Floor), Brooklyn, NY 11212',
  floorElevationFt: 65, // ~6th floor height above street grade
};

// Standard NYC avenue/street 5-block radius is ~0.25 to 0.40 miles (default 0.35 miles = ~563 meters)
export const FIVE_BLOCK_RADIUS_MILES = 0.35;

export const TARGET_TAILS: TargetTailMeta[] = [
  {
    tail: 'N38BL',
    modeSHex: 'A45915',
    role: 'Primary Monitored Tail',
    aircraftModel: 'Bell 407 (Single-Engine Turboshaft, 7-Seat Rotorcraft)',
    serialNumber: '53368',
    yearOrCert: 'Manufactured 1999 · Active FAA Civil Registration · ICAO Hex A45915',
    registeredOwner: 'HELICOPTERS INC. (HQ: Cahokia, IL · Trust Reg: Wilmington, DE)',
    ownerAddressOrBase: '3422 Old Capitol Trail, Suite 321, Wilmington, DE 19808 · Sister Fleet: N37BL, N42BL',
    typicalRoutesAndHeliports:
      'Dual-role US operator: Helicopters Inc. is the largest U.S. ENG TV News helicopter provider/lessor and supplies Bell 407s (`N38BL`, `N37BL`, `N42BL`) for Blade NYC/NJ commuter hops between Kearny (`65NJ`), Linden (`KLDJ`), West 30th (`JRA`), Wall St (`JRB`), E. 34th (`6N5`), `KJFK`, `KTEB`, `KEWR`, and `KFRG`.',
    acousticProfile:
      '4-blade high-tip-speed main rotor produces sharp 60–110 Hz impulsive blade-vortex slap audible through 6th-floor residential windows.',
    notes:
      'Must be audited alongside PIA temporary hex codes and sister `Helicopters Inc.` ENG/Blade Bell 407s (`N37BL`, `N42BL`), because tail-only queries miss masked/leased aircraft. Query raw ADS-B Exchange by geographic coordinates (`40.657, -73.921`) as well as Mode S Hex `A45915`.',
  },
  {
    tail: 'N920PD',
    role: 'Secondary Fleet / Patrol Class',
    aircraftModel: 'Bell 429 GlobalRanger (Twin Pratt & Whitney PW207 Turboshaft)',
    serialNumber: '57233',
    yearOrCert: 'Built 2014 · Certificate Issued Aug 21, 2015 · Government/Normal (Repaired post-2021 JRB incident)',
    registeredOwner: 'New York City Police Department (NYPD Aviation Unit)',
    ownerAddressOrBase: 'Floyd Bennett Field (FAA LID: NY22), Brooklyn, NY (Jamaica Bay)',
    typicalRoutesAndHeliports:
      'Home-based at Floyd Bennett Field (`NY22`) ~4.78 mi SSE of 9302 Kings Hwy; departs/arrives NNW over Jamaica Bay & Paerdegat Basin for Precincts 67/69/73 (East Flatbush, Canarsie, Brownsville) and citywide responses. Tactical missions may suppress public ADS-B rebroadcast (`14 CFR § 91.225`).',
    acousticProfile:
      'Twin-engine heavy patrol rotorcraft equipped with FLIR/infrared turret; sustained low-frequency rumble during stationary orbiting/hovering.',
    notes:
      'Part of NYPD Aviation fleet alongside `N917PD`, `N918PD`, `N919PD` (Bell 429) and `N419PD` / Bell 407 / Subaru-Bell 412EPX variants.',
  },
  {
    tail: 'N917PD',
    role: 'Secondary Fleet / Patrol Class',
    aircraftModel: 'Bell 429 GlobalRanger (Twin Pratt & Whitney PW207 Turboshaft)',
    serialNumber: '57148',
    yearOrCert: 'NYPD Modernization Fleet (2013–2014 Delivery Batch) · Callsign: Finest 17',
    registeredOwner: 'New York City Police Department (NYPD Aviation Unit)',
    ownerAddressOrBase: 'Floyd Bennett Field (FAA LID: NY22), Brooklyn, NY',
    typicalRoutesAndHeliports:
      'Based at `NY22` (Floyd Bennett Field); Special Operations Bureau patrol, search-and-rescue, and citywide transit across Brooklyn, Manhattan, Bronx & Queens. Often appears via MLAT or PANYNJ radar when ADS-B Out is restricted.',
    acousticProfile:
      'Twin-engine Bell 429 rotorcraft; low-altitude departures/approaches out of Jamaica Bay pass north/northwest toward East Flatbush & Crown Heights.',
    notes:
      'Tracked across multi-tail geographic bounding-box checks and NYPD FOIL / FAA `N90` TRACON radar requests.',
  },
  {
    tail: 'N918PD',
    role: 'Secondary Fleet / Patrol Class',
    aircraftModel: 'Bell 429 GlobalRanger (Twin Pratt & Whitney PW207 Turboshaft)',
    serialNumber: '57188',
    yearOrCert: 'Sister Bell 429 to N917PD, N919PD & N920PD · Government/Normal',
    registeredOwner: 'New York City Police Department (NYPD Aviation Unit)',
    ownerAddressOrBase: 'Floyd Bennett Field (FAA LID: NY22), Brooklyn, NY',
    typicalRoutesAndHeliports:
      'Based at `NY22` (Floyd Bennett Field); operates across Hudson/East River VFR corridors, Jamaica Bay approach, JFK transitions, and Precinct 67/73 tactical hovers.',
    acousticProfile:
      'Twin-engine Bell 429 rotorcraft with FLIR suite; sustained acoustic pressure indoors when orbiting below 800 ft AGL.',
    notes:
      'Must be checked via PANYNJ `WebTrak` or FAA FOIA primary radar in case tactical flights drop off hobbyist ADS-B Exchange feeds.',
  },
];

export interface AircraftForensicDeepDiveItem {
  id: string;
  category: string;
  title: string;
  forensicReality: string;
  whyPriorLookupMissesIt: string;
  exactVerificationMethod: string;
}

export const AIRCRAFT_FORENSIC_DEEP_DIVE: AircraftForensicDeepDiveItem[] = [
  {
    id: 'deep-no-charted-corridor',
    category: 'FAA Chart Audit',
    title: '1. No Official FAA Helicopter Corridor Exists Over Kings Hwy or East Flatbush',
    forensicReality:
      'Per the official FAA New York Helicopter Route Chart and NY VFR Terminal Area Chart (TAC), charted VFR helicopter corridors run along the Hudson River Exclusion, East River SFRA, Staten Island/Verrazzano, and Jamaica Bay shoreline—there is **no published FAA VFR route over 9302 Kings Hwy (East Flatbush / Brownsville / Paerdegat)**. Any helicopter directly above 9302 Kings Hwy is flying an unrouted cross-borough VFR transit or hovering beneath the `1,500 ft MSL` JFK Class B outer shelf.',
    whyPriorLookupMissesIt:
      'Earlier summaries assumed fixed scheduled "Kings Hwy corridor" traffic. In reality, unrouted cross-Brooklyn commuters, NJ tours, ENG news choppers, and police helicopters cross wherever ATC vectors or VFR clearance allow.',
    exactVerificationMethod:
      'Search **by exact geographic coordinates** (`40.657101, -73.920616` / 0.50 nm radius) across `PANYNJ WebTrak` and ADS-B Exchange Replay—NOT by assuming a single fixed corridor or single tail.',
  },
  {
    id: 'deep-nj-origin-kearny-linden',
    category: 'Origin & Fleet Blind Spot',
    title: '2. Kearny (`65NJ` HHI) & Linden (`KLDJ`) Flights Bypass Manhattan Tourist Bans',
    forensicReality:
      'While sightseeing flights out of NYC-owned Manhattan heliports (`JRB`) are barred from flying over residential Brooklyn land, commercial commuters and NJ-based tour/charter fleets launching from **Helo Holdings (`65NJ`, South Kearny NJ)** and **Linden (`KLDJ`, NJ)**—including `Blade` (`N38BL`, `N37BL`, `N42BL`), `Zip Aviation` (Bell 407GX / Bell 206L4 / S-76C++), and `HeliNY`—routinely cut straight across Crown Heights, East Flatbush (`9302 Kings Hwy`), Flatlands, and Canarsie toward `KJFK` and Long Island.',
    whyPriorLookupMissesIt:
      'Checking only Manhattan heliports (`JRA`/`JRB`/`6N5`) misses NJ-originating transits (`65NJ`/`KLDJ`) that make up a large share of non-NYPD rotorcraft crossing central and eastern Brooklyn.',
    exactVerificationMethod:
      'Filter `PANYNJ WebTrak` and Flightradar24 playback for departures/arrivals at `65NJ`, `KLDJ`, `KTEB`, `KJFK`, and `KFRG` crossing `40.657, -73.921`.',
  },
  {
    id: 'deep-pia-ladd-91225',
    category: 'Radar & Privacy Masking',
    title: '3. FAA `LADD`, `PIA` Randomized Hexes & Law-Enforcement `14 CFR § 91.225` Gaps',
    forensicReality:
      'Three federal privacy/security layers hide real helicopters from casual tail searches: (a) **FAA `LADD`** blocks tails from FlightAware/Flightradar24 (`FAA SWIM` feed); (b) **FAA `PIA` (Privacy ICAO Address)** lets an owner swap `A45915` (`N38BL`) for a **temporary randomized Mode S hex code**, so even ADS-B Exchange shows an anonymous/unlinked track; and (c) **Police/Government `§ 91.225` waivers** let NYPD (`N917PD`–`N920PD`, `N419PD`, Bell 412EPX) suppress public ADS-B Out, leaving weak **MLAT** tracks or complete low-altitude (<600 ft AGL) dropouts over Brooklyn.',
    whyPriorLookupMissesIt:
      'Searching Flightradar24 or ADS-B Exchange solely by typing `"N38BL"` or `"N920PD"` returns empty/partial results whenever `LADD`, `PIA`, or `§ 91.225` tactical masking is active.',
    exactVerificationMethod:
      'Use **FAA N90 TRACON primary/secondary radar via PANYNJ WebTrak** (free online) + **FAA Eastern Service Area FOIA** requesting *all* primary/Mode-S targets inside the 0.50 nm cylinder over `40.657101, -73.920616` regardless of `PIA`/`LADD` registration masking.',
  },
  {
    id: 'deep-eng-news-vs-jfk-jets',
    category: 'ENG News & JFK Fixed-Wing',
    title: '4. `Helicopters Inc.` ENG TV News Hovers vs. JFK Runway `13L`/`31L` Jet Paths',
    forensicReality:
      '`HELICOPTERS INC.` (Cahokia, IL) is primarily the largest U.S. **Electronic News Gathering (ENG) TV news** helicopter operator/lessor (`WABC`/`WNBC`/`WCBS`/`Fox5`/`WPIX`), which explains prolonged stationary hovers over Precinct 67/69/73 breaking incidents—distinguishable from rapid `Blade` point-to-point transits. Additionally, `9302 Kings Hwy` sits adjacent to **JFK Runway `13L/13R` Canarsie/Parkway Visual arrivals (`1,500–3,000 ft MSL`)** and **Runway `31L` climbing turns (`2,000–4,000+ ft MSL`)**.',
    whyPriorLookupMissesIt:
      'Conflating stationary ENG/NYPD hovers, NJ-to-JFK rotorcraft transits, and low-ceiling JFK jet vectors—or assuming `N38BL` flies predictable monthly schedules without raw radar uploads—weakens judicial credibility.',
    exactVerificationMethod:
      'Timestamp every indoor 6th-floor noise event to the exact **minute (UTC + EDT/EST)** and cross-check `WebTrak` + ADS-B Exchange bounding box to separate rotary ENG/NYPD hovers from Blade/NJ commuters and JFK jets.',
  },
];

export const NY22_FLOYD_BENNETT_FINDING = {
  question: 'Has N38BL Landed at Floyd Bennett Field Heliport (FAA LID: NY22)?',
  shortVerdict:
    'No routine civilian landing authority — Private-Use / PPR (NYPD & Rescue Official Business Only); requires raw ADS-B / PANYNJ WebTrak / FAA N90 radar trace upload to rule out emergency diversion or special PPR touchdown.',
  faaFacilityStatus:
    'NY22 (Floyd Bennett Field / NYPD Air Operations Heliport, 40.5910, -73.8907, 70×70 ft Helipad H1) is a Private-Use restricted government airfield inside Gateway National Recreation Area. FAA/AirNav airport remarks restrict landings strictly to Prior Permission Required (PPR) official NYPD, U.S. Coast Guard, and emergency rescue aircraft.',
  whySeenOverhead:
    'Civil Bell 407 N38BL (Mode S Hex A45915, HELICOPTERS INC.) is not cleared for routine passenger landings at NY22. However, unrouted NJ/Manhattan-to-JFK/East End VFR transitions (`65NJ`/`KLDJ`/`JRA` ↔ `KJFK`/`KFRG`) pass across South/Central Brooklyn beneath the 500–1,500 ft MSL Class B shelf adjacent to NY22 departures (`N917PD`, `N918PD`, `N919PD`, `N920PD`)—creating visual and acoustic overlap unless verified with timestamped radar.',
  verificationSteps:
    'Download delayed FAA radar tracks from PANYNJ WebTrak or historical ADS-B traces (bounding box around `40.657, -73.921` and Hex `A45915`) and import them below; the parser flags any coordinate within 0.75 mi of `40.5910, -73.8907` (NY22) below 150 ft AGL.',
};

export const HELIPORT_OVERLAP_INTELLIGENCE: HeliportOverlapIntel[] = [
  {
    id: 'ov-ny22',
    facility: 'Floyd Bennett Field (NYPD Aviation Base)',
    code: 'NY22',
    civilN38blUsage:
      'FAA Private-Use / PPR ONLY (official NYPD & rescue business). Civil rotorcraft N38BL (Hex A45915) is NOT permitted routine passenger or charter landings at NY22, though KJFK/KFRG/JRB VFR transitions pass directly adjacent over Jamaica Bay & Paerdegat Basin.',
    nypdBell429Usage:
      'Primary home base & hangar maintenance facility for N917PD, N918PD, and N920PD (~4.78 mi SSE of 9302 Kings Hwy and ~2.4 mi SE of Paerdegat Basin Park).',
    sharedLandingStatus: 'Restricted NYPD Base (PPR Only) · Adjacent South Brooklyn Flyover Overlap',
    verificationMethod:
      'Upload ADS-B tracks for Mode S Hex A45915 (N38BL) below to check for any sub-150 ft emergency/PPR touchdown within 0.75 mi of 40.5910, -73.8907.',
  },
  {
    id: 'ov-jfk',
    facility: 'John F. Kennedy International Airport (Heliport / GA Pads)',
    code: 'KJFK',
    civilN38blUsage: 'Core Blade Urban Air Mobility / Helicopters Inc. commercial shuttle destination for N38BL.',
    nypdBell429Usage: 'Routinely transited and accessed by NYPD Aviation (N917PD/N918PD/N920PD) for airport security, VIP movement, and airspace clearance.',
    sharedLandingStatus: 'Confirmed Shared Hub (Both Classes Operate Here)',
    verificationMethod: 'Request Port Authority of NY & NJ (PANYNJ) ramp/FBO movement logs & upload ADS-B CSV/JSON for JFK landing timestamp matches.',
  },
  {
    id: 'ov-manhattan',
    facility: 'Manhattan Heliports (Downtown Wall St / West 30th / East 34th)',
    code: 'JRB · JRA · 6N5',
    civilN38blUsage: 'Primary Manhattan terminals for N38BL Blade charter transfers (especially West 30th St JRA, Downtown JRB, and E. 34th St 6N5).',
    nypdBell429Usage: 'NYPD Bell 429s patrol Hudson/East River SFRA corridors and utilize Manhattan heliports (JRB / 6N5 / JRA) for VIP, UN, and emergency staging.',
    sharedLandingStatus: 'Confirmed Shared Heliport Network',
    verificationMethod: 'Subpoena/FOIA NYC EDC & Heliport Operators (JRB/6N5/JRA) manifest & landing logs to compare exact N38BL vs N917PD/N918PD/N920PD arrival times.',
  },
  {
    id: 'ov-kldj',
    facility: 'Linden Airport (NJ) & Teterboro (NJ)',
    code: 'KLDJ · KTEB',
    civilN38blUsage: 'Primary NJ refueling, staging, and maintenance hub for Blade/commercial NYC helicopters including Helicopters Inc. Bell 407 fleet (N38BL).',
    nypdBell429Usage: 'Occasional regional transit, maintenance, or mutual-aid staging corridor across NY/NJ airspace.',
    sharedLandingStatus: 'Primary Civil Base (KLDJ/KTEB) · Cross-Corridor Only for NYPD',
    verificationMethod: 'Upload 8-month ADS-B Exchange historical trace JSONs for N38BL, N920PD, N917PD, and N918PD to detect same-day pad overlap.',
  },
];

export const VERIFIED_GROUND_AIR_INTERACTIONS: VerifiedGroundAirInteraction[] = [
  {
    id: 'int-kings-hwy',
    dateWindow: 'Jun 29 – Aug 8, 2026 (18+ Visit Blocks)',
    corridorName: '9302 Kings Hwy (6th Floor Residence)',
    coordinates: '40.65710, -73.92062',
    airspaceRelation: '4.78 mi NNW of NYPD Floyd Bennett Field (NY22) & ~7.7 mi WNW of KJFK',
    verifiedSource: 'location-history_032f0f18.json & location-history_1eed7b98.json',
    evidentialNote:
      'Primary home anchor where 6th-floor window sits ~65 ft AGL above 1–4 story surrounding roofs, amplifying 60–110 Hz helicopter blade slap during evening and overnight passes.',
  },
  {
    id: 'int-paerdegat',
    dateWindow: 'Aug 15, 2026 · 01:47 AM',
    corridorName: 'Paerdegat Basin Park (Bergen Ave & Paerdegat Ave)',
    coordinates: '40.62470, -73.90540',
    airspaceRelation: 'Direct Jamaica Bay / NY22 NW Approach Gate (~2.4 mi NW of Floyd Bennett Field; 2.38 mi SSE of 9302 Kings Hwy)',
    verifiedSource: 'Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png (Apple Find My)',
    evidentialNote:
      '1:47 AM Find My screenshot documents Paerdegat Basin Park right between 9302 Kings Hwy and NY22 (Floyd Bennett Field), lying directly beneath Jamaica Bay helicopter ingress/egress.',
  },
  {
    id: 'int-herzl-sutter',
    dateWindow: 'Jul 17 · Jul 18 · Jul 20 · Jul 28, 2026',
    corridorName: 'Kings Hwy → Herzl St & Sutter Ave (Subway Walk)',
    coordinates: '40.66065, -73.91635',
    airspaceRelation: '0.32 mi NE of 9302 Kings Hwy (inside 5-block perimeter; aligned with East New York/JFK/E. 34th rotor transit)',
    verifiedSource: 'location-history_032f0f18.json',
    evidentialNote:
      'Corresponds to victim’s reported walking route turning onto Sutter Ave / Herzl St toward Sutter Ave–Rutland Rd station when N38BL overhead passes were observed.',
  },
  {
    id: 'int-montgomery-troy',
    dateWindow: 'Jul 22 · Jul 23 – Jul 27, 2026',
    corridorName: 'Montgomery St & Troy Ave (Crown Heights)',
    coordinates: '40.66470, -73.93640',
    airspaceRelation: '0.98 mi NW of 9302 Kings Hwy (Crown Heights / Eastern Pkwy corridor)',
    verifiedSource: 'location-history_032f0f18.json',
    evidentialNote:
      'Multi-day GPS cluster (40.66454,-73.93450 & 40.66508,-73.93379) overlapping the July 23–24 Mac OS Safari login and Google Maps Support Case 6-8383000041002.',
  },
  {
    id: 'int-park-utica',
    dateWindow: 'Jul 13 · Jul 14 · Jul 27 · Jul 28, 2026',
    corridorName: 'Park Pl & Utica Ave (Utica Ave Transit)',
    coordinates: '40.67250, -73.93090',
    airspaceRelation: '1.19 mi NNW of 9302 Kings Hwy along the straight NNW NY22 → East River aviation corridor',
    verifiedSource: 'location-history_032f0f18.json',
    evidentialNote:
      'Repeated ground presence verified on 4 distinct July dates along Utica Ave / Eastern Pkwy.',
  },
  {
    id: 'int-downtown-bk',
    dateWindow: 'Jun 30 · Jul 1 · Jul 28, 2026',
    corridorName: 'Downtown Brooklyn / Borough Hall & Livingston St',
    coordinates: '40.69080, -73.98805',
    airspaceRelation: '4.25 mi NW of home; 1.3 mi SE of Downtown Manhattan Heliport (JRB) across the East River',
    verifiedSource: 'location-history_032f0f18.json',
    evidentialNote:
      'Civic/court corridor (Kings County Supreme Court preparation noted in IC3 filing 528a1648bfc047bd983a96be3be9224c) sitting immediately adjacent to JRB rotorcraft traffic.',
  },
  {
    id: 'int-french-consulate',
    dateWindow: 'Jun 30 – Jul 1 · Jul 5, 2026',
    corridorName: 'Upper East Side / French Consulate Approach (E 60s–934 Fifth Ave)',
    coordinates: '40.77380, -73.96560',
    airspaceRelation: 'Adjacent to East River SFRA / E. 34th St (6N5) & Central Park cross-town rotor transit',
    verifiedSource: 'location-history_032f0f18.json (40.76062,-73.96094 & 40.76231,-73.96651)',
    evidentialNote:
      'GPS confirms victim presence in Upper East Side E 60s (<0.9 mi south of French Consulate 934 Fifth Ave) during the Boost Mobile SOS Mode lockout week.',
  },
];

export const GROUND_CHECKPOINTS: GroundCheckpoint[] = [
  {
    id: 'home-9302',
    name: '9302 Kings Hwy (Residence — 6th Floor)',
    shortLabel: '9302 Kings Hwy',
    borough: 'Brooklyn',
    addressNote: 'Primary residence & Place ID ChIJ7_o5EspdwokRpdTxHfYN0QA',
    lat: 40.657101,
    lng: -73.920616,
    elevationFloorNote: '6th Floor (~65 ft AGL), direct unobstructed acoustic line-of-sight above low-rise storefronts',
    matchedTimelineNote:
      'Recorded across 18+ visit blocks in location-history_032f0f18.json & location-history_1eed7b98.json (June 29 – Aug 8, 2026).',
  },
  {
    id: 'herzl-sutter',
    name: 'Kings Hwy → Herzl St & Sutter Ave (Train Corridor)',
    shortLabel: 'Herzl & Sutter',
    borough: 'Brooklyn',
    addressNote: 'Walking route down Kings Hwy turning onto Sutter Ave / Herzl St toward Sutter Ave–Rutland Rd (3) station',
    lat: 40.66065,
    lng: -73.91635,
    elevationFloorNote: 'Street-level walking & bus corridor ~0.32 miles northeast of 9302 Kings Hwy',
    matchedTimelineNote:
      'Matches real GPS stops at 40.66158, -73.91607 & 40.65545, -73.91544 on July 17, July 18, July 20, and July 28.',
  },
  {
    id: 'paerdegat-basin',
    name: 'Paerdegat Basin Park (Bergen Ave & Paerdegat Ave)',
    shortLabel: 'Paerdegat Basin',
    borough: 'Brooklyn',
    addressNote: 'Waterfront corridor between Kings Hwy & Floyd Bennett Field (NY22) shown in Find My (Aug 15, 01:47 AM)',
    lat: 40.6247,
    lng: -73.9054,
    elevationFloorNote: 'Open Jamaica Bay wetland basin ~2.38 mi SSE of 9302 Kings Hwy & ~2.4 mi NW of NYPD NY22 helipad',
    matchedTimelineNote:
      'Captured in Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png (Find My -> Paerdegat Basin Park, Bergen Ave & Paerdegat Ave).',
  },
  {
    id: 'park-utica',
    name: 'Park Pl & Utica Ave Corridor',
    shortLabel: 'Park & Utica',
    borough: 'Brooklyn',
    addressNote: 'Crown Heights North transit corridor (Utica Ave & Park Pl / Eastern Pkwy)',
    lat: 40.6725,
    lng: -73.9309,
    elevationFloorNote: 'Open commercial avenue corridor ~1.19 miles north-northwest of 9302 Kings Hwy',
    matchedTimelineNote:
      'Matches Eastern Pkwy/Utica transit & visits on July 13, July 14, July 27, and July 28 (40.67018, -73.92501).',
  },
  {
    id: 'montgomery-troy',
    name: 'Montgomery St & Troy Ave Corridor',
    shortLabel: 'Montgomery & Troy',
    borough: 'Brooklyn',
    addressNote: 'Crown Heights intersection near Empire Blvd & Utica/Albany Ave corridor',
    lat: 40.6647,
    lng: -73.9364,
    elevationFloorNote: 'Residential corridor ~0.98 miles northwest of 9302 Kings Hwy',
    matchedTimelineNote:
      'Matches real GPS cluster at 40.66454, -73.93450 & 40.66508, -73.93379 on July 22 and July 23–27.',
  },
  {
    id: 'downtown-bk',
    name: 'Downtown Brooklyn / Borough Hall Corridor',
    shortLabel: 'Downtown Brooklyn',
    borough: 'Brooklyn',
    addressNote: 'Fulton St, Livingston St & Flatbush Ave / Jay St civic & transit hub',
    lat: 40.690797,
    lng: -73.988045,
    elevationFloorNote: 'High-density civic/courthouse & subway hub ~4.25 miles northwest of 9302 Kings Hwy',
    matchedTimelineNote:
      'Matches real GPS visits at 40.69080, -73.98805, 40.69378, -73.98922 & 40.68457, -73.97698 on June 30, July 1, and July 28.',
  },
  {
    id: 'french-consulate',
    name: 'French Consulate / Upper East Side (934 Fifth Ave)',
    shortLabel: 'French Consulate / UES',
    borough: 'Manhattan',
    addressNote: 'Consulate General of France (934 Fifth Ave) & East 60s–70s corridor',
    lat: 40.7738,
    lng: -73.9656,
    elevationFloorNote: 'Upper East Side corridor adjacent to Central Park & East River helicopter routes',
    matchedTimelineNote:
      'Matches Upper East Side E 60s GPS stops (40.76062, -73.96094 & 40.76231, -73.96651) on June 30–July 1 and July 5 (~0.9 mi south of 934 Fifth Ave).',
  },
  {
    id: 'bronx',
    name: 'Bronx Transit & Cross-Borough Corridor',
    shortLabel: 'Bronx Corridor',
    borough: 'Bronx',
    addressNote: 'Bronx reference anchor (Cross Bronx / Grand Concourse corridor) for ADS-B & sighting matching',
    lat: 40.8448,
    lng: -73.8648,
    elevationFloorNote: 'Northern NYC corridor (~13.3 miles north of 9302 Kings Hwy)',
    matchedTimelineNote:
      'Outside the June 28–Aug 8 Location History JSON window; matches directly against imported ADS-B files & manual sightings.',
  },
  {
    id: 'queens',
    name: 'Queens Transit & Airspace Corridor',
    shortLabel: 'Queens Corridor',
    borough: 'Queens',
    addressNote: 'Queens reference anchor (Queens Blvd / Jamaica-Kew Gardens corridor) between KLGA & KJFK airspace',
    lat: 40.7282,
    lng: -73.7949,
    elevationFloorNote: 'Queens corridor (~8.2 miles northeast of 9302 Kings Hwy) under LaGuardia/JFK transitional shelves',
    matchedTimelineNote:
      'Outside the June 28–Aug 8 Location History JSON window; matches directly against imported ADS-B files & manual sightings.',
  },
];

export const NYC_HELIPORTS: HeliportRef[] = [
  {
    code: 'JRB',
    name: 'Downtown Manhattan / Wall St Heliport',
    lat: 40.7012,
    lng: -74.0091,
    type: 'Heliport',
    faaAccessRule: 'Public / Commercial Charter · NYC EDC',
    vfrFloorBand: 'Surface – 1,299 ft MSL (SFRA)',
    fleetUsageNote: 'Confirmed Shared Hub: N38BL Blade shuttles + NYPD Bell 429 security/VIP ops',
  },
  {
    code: 'JRA',
    name: 'West 30th Street Heliport',
    lat: 40.7545,
    lng: -74.0072,
    type: 'Heliport',
    faaAccessRule: 'Commercial Charter Terminal (Blade)',
    vfrFloorBand: 'Surface – 1,299 ft MSL (Hudson SFRA)',
    fleetUsageNote: 'Primary N38BL / Blade terminal; NYPD Hudson River SFRA staging',
  },
  {
    code: '6N5',
    name: 'East 34th Street Heliport',
    lat: 40.7426,
    lng: -73.9721,
    type: 'Heliport',
    faaAccessRule: 'Commercial / UN & Civic Ops',
    vfrFloorBand: 'Surface – 1,299 ft MSL (East River SFRA)',
    fleetUsageNote: 'Shared East River terminal near French Consulate / Midtown East',
  },
  {
    code: 'NY22',
    name: 'Floyd Bennett Field (NYPD Aviation / Helipad)',
    lat: 40.591,
    lng: -73.8907,
    type: 'Heliport',
    faaAccessRule: 'Private-Use / PPR Only (NYPD & Rescue Official Business)',
    vfrFloorBand: 'Surface – 500 ft MSL (Class B Floor)',
    fleetUsageNote: 'Home Base for N917PD, N918PD, N920PD; civil N38BL restricted without PPR',
  },
  {
    code: 'KJFK',
    name: 'John F. Kennedy International Airport',
    lat: 40.6413,
    lng: -73.7781,
    type: 'Airport',
    faaAccessRule: 'Class B Commercial & GA Helipads',
    vfrFloorBand: 'Surface – 500 / 800 ft MSL (ATC Cleared)',
    fleetUsageNote: 'Confirmed Shared Hub: Primary N38BL Blade JFK run + NYPD airport patrols',
  },
  {
    code: 'KFRG',
    name: 'Republic Airport (Farmingdale, NY)',
    lat: 40.7288,
    lng: -73.4134,
    type: 'Airport',
    faaAccessRule: 'Public Class D · East End Charter',
    vfrFloorBand: '500 – 1,500 ft MSL (Long Island Transit)',
    fleetUsageNote: 'Civil Blade / N38BL East End charter staging across Queens/Brooklyn corridors',
  },
  {
    code: 'KLGA',
    name: 'LaGuardia Airport',
    lat: 40.7769,
    lng: -73.874,
    type: 'Airport',
    faaAccessRule: 'Class B Commercial & ATC Helicopter Routes',
    vfrFloorBand: 'Surface – 1,500 ft MSL (East River / Queens Shelf)',
    fleetUsageNote: 'ATC-cleared N38BL & NYPD Bell 429 transits across Queens/Bronx corridors',
  },
  {
    code: 'KLDJ',
    name: 'Linden Airport (NJ Tour / Charter Base)',
    lat: 40.6174,
    lng: -74.2446,
    type: 'Airport',
    faaAccessRule: 'Public Class G/E · Civil Rotorcraft Base',
    vfrFloorBand: 'Surface – 800 ft MSL (Staten Island / Bayonne Transit)',
    fleetUsageNote: 'Primary NJ refueling/maintenance hub for Helicopters Inc. Bell 407 (N38BL)',
  },
  {
    code: 'KTEB',
    name: 'Teterboro Airport (NJ Charter / Helicopter Ops)',
    lat: 40.8501,
    lng: -74.0608,
    type: 'Airport',
    faaAccessRule: 'Class D · Executive Charter',
    vfrFloorBand: 'Surface – 1,200 ft MSL (Hudson Crossing)',
    fleetUsageNote: 'High-frequency N38BL Blade charter hub via West 30th (JRA)',
  },
  {
    code: 'KEWR',
    name: 'Newark Liberty International Airport',
    lat: 40.6895,
    lng: -74.1745,
    type: 'Airport',
    faaAccessRule: 'Class B Commercial Hub',
    vfrFloorBand: 'Surface – 800 ft MSL (Newark Bay VFR)',
    fleetUsageNote: 'Blade N38BL airport transfers; regional NYPD mutual-aid transit',
  },
  {
    code: '65NJ',
    name: 'Helo Holdings Inc. (HHI Kearny Heliport, NJ)',
    lat: 40.7429,
    lng: -74.1112,
    type: 'Heliport',
    faaAccessRule: 'Private/Commercial Charter Hub (Not bound by NYC EDC Pier-6 tour rules)',
    vfrFloorBand: 'Surface – 1,000 ft MSL (Hackensack / Newark Bay VFR)',
    fleetUsageNote: 'Major Blade / Helicopters Inc. / corporate staging base launching cross-Brooklyn KJFK/Hamptons transits',
  },
];

export const CORRIDOR_ALTITUDE_PROFILE: CorridorAltitudeProfile[] = [
  {
    checkpointId: 'paerdegat-basin',
    corridorName: 'Paerdegat Basin Park / NY22 Approach Gate',
    verifiedGpsDates: 'Aug 15, 2026 (01:47 AM Find My)',
    faaAirspaceRule: 'NY Class B Shelf (500 ft MSL floor) / Jamaica Bay coastal VFR route',
    typicalPublishedBandFt: '300 – 700 ft AGL (400 – 800 ft MSL)',
    midpointEstimateAglFt: 500,
    slantDistance6thFloorFt: null,
    crossingLikelihoodNote:
      'Directly in the NNW departure/arrival funnel 2.4 mi NW of NY22 (N917PD/N918PD/N920PD) and South Brooklyn KJFK civil VFR transits (N38BL).',
  },
  {
    checkpointId: 'home-9302',
    corridorName: '9302 Kings Hwy (6th Floor Residence)',
    verifiedGpsDates: 'Jun 29 – Aug 8, 2026 (18+ GPS Visit Blocks)',
    faaAirspaceRule: 'Beneath NY Class B 1,500 ft MSL shelf · NO official FAA-charted helicopter route (unrouted VFR transit + JFK 13L/31L overhead at 1,500–4,000 ft)',
    typicalPublishedBandFt: '500 – 1,400 ft AGL (Unrouted VFR)',
    midpointEstimateAglFt: 750,
    slantDistance6thFloorFt: 685,
    crossingLikelihoodNote:
      'Crossed by unrouted NJ/Manhattan↔JFK rotorcraft (`65NJ`/`KLDJ`/`JRA`), Precinct 67/73 NYPD/ENG hovers, and `1,500–4,000 ft` JFK 13L/31L fixed-wing paths—requiring timestamped radar to attribute any specific pass.',
  },
  {
    checkpointId: 'herzl-sutter',
    corridorName: 'Kings Hwy → Herzl St & Sutter Ave (Train Walk)',
    verifiedGpsDates: 'Jul 17 · Jul 18 · Jul 20 · Jul 28, 2026',
    faaAirspaceRule: '0.32 mi NE of 9302 Kings Hwy (inside 5-block radius) · Beneath 1,500 ft MSL JFK Class B outer shelf',
    typicalPublishedBandFt: '500 – 1,200 ft AGL (Unrouted VFR)',
    midpointEstimateAglFt: 700,
    slantDistance6thFloorFt: 635,
    crossingLikelihoodNote:
      'Matches victim walking turns toward Sutter Ave–Rutland Rd station; requires exact minute-level radar/WebTrak capture to pair any helicopter tail.',
  },
  {
    checkpointId: 'montgomery-troy',
    corridorName: 'Montgomery St & Troy Ave (Crown Heights)',
    verifiedGpsDates: 'Jul 22 · Jul 23 – Jul 27, 2026',
    faaAirspaceRule: 'Beneath NY Class B 1,500 ft MSL floor · Crown Heights cross-borough VFR traffic',
    typicalPublishedBandFt: '700 – 1,400 ft AGL',
    midpointEstimateAglFt: 850,
    slantDistance6thFloorFt: null,
    crossingLikelihoodNote:
      'Stop the Chop NY/NJ tracking confirms Crown Heights frequently sees unrouted NJ/Manhattan↔JFK commuter and charter detours.',
  },
  {
    checkpointId: 'park-utica',
    corridorName: 'Park Pl & Utica Ave Corridor',
    verifiedGpsDates: 'Jul 13 · Jul 14 · Jul 27 · Jul 28, 2026',
    faaAirspaceRule: 'Beneath NY Class B 1,500 ft MSL floor · Unrouted Crown Heights/Utica transit',
    typicalPublishedBandFt: '700 – 1,400 ft AGL',
    midpointEstimateAglFt: 850,
    slantDistance6thFloorFt: null,
    crossingLikelihoodNote:
      'Matches verified July 13, 14, 27, 28 phone GPS anchor; pair with PANYNJ WebTrak or ADS-B Replay for exact passing tails.',
  },
  {
    checkpointId: 'downtown-bk',
    corridorName: 'Downtown Brooklyn / Borough Hall',
    verifiedGpsDates: 'Jun 30 · Jul 1 · Jul 28, 2026',
    faaAirspaceRule: 'East River SFRA / JRB Approach (~1.3 mi SE of Wall St Heliport)',
    typicalPublishedBandFt: '300 – 900 ft AGL (Descending to JRB)',
    midpointEstimateAglFt: 550,
    slantDistance6thFloorFt: null,
    crossingLikelihoodNote:
      'Rotorcraft descending into Downtown Manhattan Heliport (JRB) routinely drop from 1,000 ft through 300–600 ft AGL over Brooklyn Bridge / Downtown Brooklyn.',
  },
  {
    checkpointId: 'french-consulate',
    corridorName: 'French Consulate / Upper East Side (934 Fifth Ave)',
    verifiedGpsDates: 'Jun 30 – Jul 1 · Jul 5, 2026 (E 60s GPS)',
    faaAirspaceRule: 'NY East River SFRA (Surface – 1,299 ft MSL) & Central Park 59th St cross-corridor',
    typicalPublishedBandFt: '500 – 1,299 ft MSL (6N5 / JRA Transition)',
    midpointEstimateAglFt: 800,
    slantDistance6thFloorFt: null,
    crossingLikelihoodNote:
      'East 34th St (6N5) departures and West 30th St (JRA) cross-town hops fly immediately adjacent to Fifth Ave / E 60s–70s.',
  },
];

export const PREDICTIVE_CROSSPATH_TIMELINE: PredictiveCrossPathPhase[] = [
  {
    id: 'pred-2026-06',
    monthWindow: 'June 2026 (Jun 21 – Jun 30)',
    verifiedGroundPresence:
      'Verified GPS: 9302 Kings Hwy (Jun 29–30), Downtown Brooklyn (Jun 30), Upper East Side / French Consulate (Jun 30).',
    predictedCorridorWindow: 'Unverified overhead status (0 ADS-B/radar rows attached yet) — ground dates locked for June 29–30.',
    n38blPattern: 'Query `65NJ`/`KLDJ`/`JRA` ↔ `KJFK` & `PIA` temporary hexes inside bounding box `40.64–40.67, -73.94–-73.90`.',
    nypdPattern: 'Check `N917PD`–`N920PD` & `MLAT`/PANYNJ `WebTrak` primary radar returns for Precinct 67/73 & NY22.',
    publishedAltitudeBand: 'No charted route over Kings Hwy (VFR < 1,500 ft MSL Class B shelf)',
    verificationNote: 'Ground GPS verified; DO NOT assume tail identity without WebTrak/ADS-B/FAA radar timestamp match.',
  },
  {
    id: 'pred-2026-07',
    monthWindow: 'July 2026 (Jul 1 – Jul 31)',
    verifiedGroundPresence:
      'Verified GPS: 9302 Kings Hwy (14+ blocks), Herzl & Sutter (Jul 17, 18, 20, 28), Park & Utica (Jul 13, 14, 27, 28), Montgomery & Troy (Jul 22–27), UES (Jul 5), Downtown BK (Jul 28).',
    predictedCorridorWindow:
      'Primary ground correlation month — exact minute-by-minute radar pull needed to separate Blade/NJ charters, ENG TV news hovers, NYPD, and JFK 13L/31L jets.',
    n38blPattern: 'Pull Flightradar24 / ADS-B Replay for `N38BL` (`A45915`), `N37BL`, `N42BL` + any `PIA` hexes on Jul 13–28.',
    nypdPattern: 'Cross-check PANYNJ `WebTrak` primary radar & NYPD FOIL logs to catch `§ 91.225` unbroadcast tactical hovers.',
    publishedAltitudeBand: 'Rotorcraft VFR: 500–1,400 ft AGL · JFK 13L/31L Jets: 1,500–4,000 ft MSL',
    verificationNote: 'Ground GPS verified across 14+ July blocks; import radar CSV/KML above to lock real tail attributions.',
  },
  {
    id: 'pred-2026-08',
    monthWindow: 'August 2026 (Aug 1 – Aug 31)',
    verifiedGroundPresence:
      'Verified GPS: 9302 Kings Hwy (through Aug 8 JSON end) + Apple Find My Paerdegat Basin Park (Aug 15, 01:47 AM).',
    predictedCorridorWindow:
      'Aug 15 `01:47 AM` Paerdegat Basin Find My anchor sits 2.4 mi NW of `NY22`—requires overnight ADS-B Replay / WebTrak check (`05:30–06:00 UTC`).',
    n38blPattern: 'Verify late-night civil/charter vs. ENG news traffic in `04:00–07:00 UTC` Replay window.',
    nypdPattern: 'Overnight `NY22` Bell 429/412 FLIR activity often relies on `MLAT` or primary TRACON radar (`WebTrak`).',
    publishedAltitudeBand: '500 ft MSL Class B shelf at NY22 / Paerdegat · 1,500 ft MSL shelf at Kings Hwy',
    verificationNote: 'Find My capture verified Aug 15; requires historical radar CSV/KML upload for tail proof.',
  },
  {
    id: 'pred-2026-09-10',
    monthWindow: 'September – October 2026',
    verifiedGroundPresence: 'Post-Aug 8 GPS export window (awaiting Takeout update or manual sighting entries).',
    predictedCorridorWindow:
      'UN General Assembly (Sept) elevates East River SFRA (`6N5` / UES) traffic; outer Brooklyn passes require exact date/time radar logs.',
    n38blPattern: 'Pull geographic bounding-box ADS-B Replay + `PANYNJ WebTrak` for specific logged disturbance timestamps.',
    nypdPattern: 'Audit UNGA / citywide tactical patrols via FAA FOIA cylinder request & NYPD Aviation dispatch FOIL.',
    publishedAltitudeBand: 'East River SFRA: 500–1,299 ft MSL · Central Brooklyn VFR: < 1,500 ft MSL',
    verificationNote: 'Log exact minute/date sightings below to correlate against radar exports.',
  },
  {
    id: 'pred-2026-11-12',
    monthWindow: 'November – December 2026',
    verifiedGroundPresence:
      'Brooklyn home anchor (9302 Kings Hwy) corroborated via Nov 28 Cablevision Brooklyn & Dec 11 AT&T mobile telemetry.',
    predictedCorridorWindow:
      'Current window: `PANYNJ WebTrak` and ADS-B Exchange recent Replay provide immediate minute-by-minute radar verification without FOIA wait.',
    n38blPattern: 'Check recent 60–90 days directly on `WebTrak` (`9302 Kings Hwy` click) + ADS-B Exchange bounding box.',
    nypdPattern: 'Check `WebTrak` non-civil / unassigned radar tracks alongside `N917PD`–`N920PD` & `N419PD`.',
    publishedAltitudeBand: 'No charted route over Kings Hwy; JFK Class B shelf 1,500 ft MSL overhead',
    verificationNote: 'Verify live/recent Nov–Dec passes on WebTrak & ADS-B Replay immediately while within short retention windows.',
  },
];

export const ACOUSTIC_REFERENCE_TABLE: AcousticImpactRow[] = [
  {
    altitudeAglFt: 300,
    slantDistance6thFloorFt: 235,
    exteriorPeakDba: '94 – 101 dBA',
    interior6thFloorDba: '76 – 85 dBA',
    physicalImpact:
      'Severe window/wall vibration, speech impossible indoors, acute sleep disruption, surpasses OSHA/NYC residential limits.',
  },
  {
    altitudeAglFt: 500,
    slantDistance6thFloorFt: 435,
    exteriorPeakDba: '88 – 94 dBA',
    interior6thFloorDba: '70 – 78 dBA',
    physicalImpact:
      'Loud turbine whine & main-rotor blade slap (60–110 Hz) penetrating closed residential windows; audible rattle on 6th floor.',
  },
  {
    altitudeAglFt: 750,
    slantDistance6thFloorFt: 685,
    exteriorPeakDba: '83 – 89 dBA',
    interior6thFloorDba: '65 – 72 dBA',
    physicalImpact:
      'Sustained intrusive rumble indoors (equivalent to heavy freight truck inside room); interrupts phone/work calls.',
  },
  {
    altitudeAglFt: 1000,
    slantDistance6thFloorFt: 935,
    exteriorPeakDba: '79 – 85 dBA',
    interior6thFloorDba: '61 – 68 dBA',
    physicalImpact:
      'Clearly audible over ambient city noise inside 6th-floor apartment; repeated passes create cumulative stress.',
  },
];

export function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestCheckpoint(lat: number, lng: number): { name: string; miles: number } {
  let best = GROUND_CHECKPOINTS[0];
  let bestDist = Infinity;
  for (const cp of GROUND_CHECKPOINTS) {
    const d = haversineMiles(lat, lng, cp.lat, cp.lng);
    if (d < bestDist) {
      bestDist = d;
      best = cp;
    }
  }
  return { name: best.shortLabel, miles: bestDist };
}

export function detectHeliportProximity(lat: number, lng: number, thresholdMiles = 0.75): string | null {
  for (const hp of NYC_HELIPORTS) {
    const d = haversineMiles(lat, lng, hp.lat, hp.lng);
    if (d <= thresholdMiles) {
      return `${hp.code} (${hp.name})`;
    }
  }
  return null;
}

function normalizeTail(raw: string | undefined): string {
  const clean = (raw || 'UNKNOWN').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  return clean || 'UNKNOWN';
}

function toDateKey(ts: string): string {
  if (!ts) return 'Unknown Date';
  const trimmed = ts.trim();
  const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const d = new Date(trimmed);
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10);
  }
  return 'Unknown Date';
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseFlightFile(
  fileName: string,
  text: string,
  radiusMiles = FIVE_BLOCK_RADIUS_MILES,
): HelicopterTrackPoint[] {
  const points: HelicopterTrackPoint[] = [];
  const lower = fileName.toLowerCase();
  const trimmed = text.trim();

  // Attempt JSON / GeoJSON parsing first
  if (lower.endsWith('.json') || lower.endsWith('.geojson') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      // GeoJSON FeatureCollection
      if (parsed && parsed.type === 'FeatureCollection' && Array.isArray(parsed.features)) {
        parsed.features.forEach((feat: Record<string, unknown>, idx: number) => {
          const props = (feat.properties as Record<string, unknown>) || {};
          const geom = (feat.geometry as Record<string, unknown>) || {};
          const tail = normalizeTail(
            String(props.registration || props.tail || props.callsign || props.flight || props.r || 'N38BL?'),
          );
          if (geom.type === 'Point' && Array.isArray(geom.coordinates)) {
            const lng = Number(geom.coordinates[0]);
            const lat = Number(geom.coordinates[1]);
            const alt = geom.coordinates[2] !== undefined ? Number(geom.coordinates[2]) : Number(props.altitude ?? props.alt ?? NaN);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              const ts = String(props.timestamp || props.time || props.utc || '');
              const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
              const cp = findNearestCheckpoint(lat, lng);
              points.push({
                id: `${fileName}-${idx}`,
                tailNumber: tail,
                timestamp: ts,
                dateKey: toDateKey(ts),
                lat,
                lng,
                altitudeFt: Number.isNaN(alt) ? null : alt,
                speedKts: props.speed ? Number(props.speed) : null,
                heading: props.heading ? Number(props.heading) : null,
                sourceFile: fileName,
                distanceToHomeMiles: homeDist,
                withinFiveBlocks: homeDist <= radiusMiles,
                nearestCheckpoint: cp.name,
                nearestHeliport: detectHeliportProximity(lat, lng),
              });
            }
          } else if (geom.type === 'LineString' && Array.isArray(geom.coordinates)) {
            (geom.coordinates as unknown[][]).forEach((coord, cIdx) => {
              const lng = Number(coord[0]);
              const lat = Number(coord[1]);
              const alt = coord[2] !== undefined ? Number(coord[2]) : null;
              if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
                const ts = String(props.timestamp || props.time || '');
                const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
                const cp = findNearestCheckpoint(lat, lng);
                points.push({
                  id: `${fileName}-${idx}-${cIdx}`,
                  tailNumber: tail,
                  timestamp: ts,
                  dateKey: toDateKey(ts),
                  lat,
                  lng,
                  altitudeFt: alt !== null && !Number.isNaN(alt) ? alt : null,
                  speedKts: null,
                  heading: null,
                  sourceFile: fileName,
                  distanceToHomeMiles: homeDist,
                  withinFiveBlocks: homeDist <= radiusMiles,
                  nearestCheckpoint: cp.name,
                  nearestHeliport: detectHeliportProximity(lat, lng),
                });
              }
            });
          }
        });
        return points;
      }

      // Generic JSON array or { trace: [...] } / { aircraft: [...] } (ADS-B Exchange / FR24)
      const list: Record<string, unknown>[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.trace)
        ? parsed.trace
        : Array.isArray(parsed?.aircraft)
        ? parsed.aircraft
        : Array.isArray(parsed?.data)
        ? parsed.data
        : [];
      const defaultTail = normalizeTail(String(parsed?.r || parsed?.registration || parsed?.tail || fileName.split('.')[0]));

      list.forEach((row, idx) => {
        if (Array.isArray(row) && row.length >= 4) {
          // ADS-B Exchange trace array: [offsetSec, lat, lng, alt_baro, gs, track, ...]
          const baseTime = typeof parsed?.timestamp === 'number' ? parsed.timestamp : 0;
          const tsSec = baseTime + Number(row[0] || 0);
          const lat = Number(row[1]);
          const lng = Number(row[2]);
          const alt = Number(row[3]);
          const gs = row[4] !== undefined ? Number(row[4]) : null;
          const hdg = row[5] !== undefined ? Number(row[5]) : null;
          if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            const iso = tsSec > 1000000000 ? new Date(tsSec * 1000).toISOString() : '';
            const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
            const cp = findNearestCheckpoint(lat, lng);
            points.push({
              id: `${fileName}-${idx}`,
              tailNumber: defaultTail,
              timestamp: iso,
              dateKey: toDateKey(iso),
              lat,
              lng,
              altitudeFt: Number.isNaN(alt) ? null : alt,
              speedKts: gs !== null && !Number.isNaN(gs) ? gs : null,
              heading: hdg !== null && !Number.isNaN(hdg) ? hdg : null,
              sourceFile: fileName,
              distanceToHomeMiles: homeDist,
              withinFiveBlocks: homeDist <= radiusMiles,
              nearestCheckpoint: cp.name,
              nearestHeliport: detectHeliportProximity(lat, lng),
            });
          }
          return;
        }

        const lat = Number(row.lat ?? row.latitude ?? row.Lat ?? row.Latitude);
        const lng = Number(row.lon ?? row.lng ?? row.longitude ?? row.Lon ?? row.Longitude);
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
          const tail = normalizeTail(
            String(row.registration ?? row.r ?? row.tail ?? row.callsign ?? row.flight ?? row.hex ?? defaultTail),
          );
          const rawAlt = row.altitude ?? row.alt ?? row.alt_baro ?? row.alt_geom ?? row.Altitude;
          const alt = rawAlt !== undefined ? Number(rawAlt) : null;
          const ts = String(row.timestamp ?? row.time ?? row.utc ?? row.UTC ?? row.datetime ?? '');
          const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
          const cp = findNearestCheckpoint(lat, lng);
          points.push({
            id: `${fileName}-${idx}`,
            tailNumber: tail,
            timestamp: ts,
            dateKey: toDateKey(ts),
            lat,
            lng,
            altitudeFt: alt !== null && !Number.isNaN(alt) ? alt : null,
            speedKts: row.speed !== undefined ? Number(row.speed) : row.gs !== undefined ? Number(row.gs) : null,
            heading: row.heading !== undefined ? Number(row.heading) : row.track !== undefined ? Number(row.track) : null,
            sourceFile: fileName,
            distanceToHomeMiles: homeDist,
            withinFiveBlocks: homeDist <= radiusMiles,
            nearestCheckpoint: cp.name,
            nearestHeliport: detectHeliportProximity(lat, lng),
          });
        }
      });
      if (points.length > 0) return points;
    } catch {
      // Fall through to CSV / KML parser
    }
  }

  // KML <gx:Track> (<when> + <gx:coord>lng lat altM</gx:coord>) and <Placemark>/<coordinates>lng,lat,alt</coordinates>
  if (lower.endsWith('.kml') || trimmed.includes('<kml')) {
    const fileTailMatch = fileName.match(/N[0-9A-Z]{2,5}/i);
    const defaultKmlTail = normalizeTail(fileTailMatch ? fileTailMatch[0] : fileName.split('.')[0]);

    const placemarks = Array.from(trimmed.matchAll(/<Placemark[\s\S]*?<\/Placemark>/gi));
    const blocksToScan = placemarks.length > 0 ? placemarks.map((m) => m[0]) : [trimmed];

    blocksToScan.forEach((pmXml, pIdx) => {
      const nameMatch = pmXml.match(/<name>([\s\S]*?)<\/name>/i);
      const pmName = nameMatch ? nameMatch[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
      const pmTailMatch = pmName.match(/\b(N[0-9A-Z]{2,5})\b/i);
      const tail = normalizeTail(pmTailMatch ? pmTailMatch[1] : defaultKmlTail);

      // 1) Parse Google Earth / Flightradar24 <gx:Track> pairs (<when> + <gx:coord>)
      const gxTracks = Array.from(pmXml.matchAll(/<gx:Track[\s\S]*?<\/gx:Track>/gi));
      if (gxTracks.length > 0) {
        gxTracks.forEach((trackMatch, gIdx) => {
          const trackXml = trackMatch[0];
          const whens = Array.from(trackXml.matchAll(/<when>([\s\S]*?)<\/when>/gi)).map((w) => w[1].trim());
          const gxCoords = Array.from(trackXml.matchAll(/<gx:coord>([\s\S]*?)<\/gx:coord>/gi)).map((c) =>
            c[1].trim(),
          );
          gxCoords.forEach((coordStr, cIdx) => {
            const parts = coordStr.split(/\s+/);
            const lng = Number(parts[0]);
            const lat = Number(parts[1]);
            const altM = parts[2] !== undefined ? Number(parts[2]) : NaN;
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              const ts = whens[cIdx] || '';
              const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
              const cp = findNearestCheckpoint(lat, lng);
              points.push({
                id: `${fileName}-gx-${pIdx}-${gIdx}-${cIdx}`,
                tailNumber: tail,
                timestamp: ts,
                dateKey: toDateKey(ts),
                lat,
                lng,
                altitudeFt: Number.isNaN(altM) ? null : Math.round(altM * 3.28084),
                speedKts: null,
                heading: null,
                sourceFile: fileName,
                distanceToHomeMiles: homeDist,
                withinFiveBlocks: homeDist <= radiusMiles,
                nearestCheckpoint: cp.name,
                nearestHeliport: detectHeliportProximity(lat, lng),
              });
            }
          });
        });
      }

      // 2) Parse standard KML <coordinates> blocks inside Placemark
      const tsMatch = pmXml.match(/<TimeStamp>[\s\S]*?<when>([\s\S]*?)<\/when>[\s\S]*?<\/TimeStamp>/i) ||
        pmXml.match(/<when>([\s\S]*?)<\/when>/i);
      const pmTimestamp = tsMatch ? tsMatch[1].trim() : '';

      const coordBlocks = Array.from(pmXml.matchAll(/<coordinates>([\s\S]*?)<\/coordinates>/gi));
      coordBlocks.forEach((block, bIdx) => {
        const tuples = block[1].trim().split(/\s+/);
        tuples.forEach((tuple, tIdx) => {
          const [lngStr, latStr, altStr] = tuple.split(',');
          const lng = Number(lngStr);
          const lat = Number(latStr);
          const altM = altStr !== undefined ? Number(altStr) : NaN;
          if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
            const cp = findNearestCheckpoint(lat, lng);
            points.push({
              id: `${fileName}-${pIdx}-${bIdx}-${tIdx}`,
              tailNumber: tail,
              timestamp: pmTimestamp,
              dateKey: toDateKey(pmTimestamp),
              lat,
              lng,
              altitudeFt: Number.isNaN(altM) ? null : Math.round(altM * 3.28084),
              speedKts: null,
              heading: null,
              sourceFile: fileName,
              distanceToHomeMiles: homeDist,
              withinFiveBlocks: homeDist <= radiusMiles,
              nearestCheckpoint: cp.name,
              nearestHeliport: detectHeliportProximity(lat, lng),
            });
          }
        });
      });
    });
    return points;
  }

  // CSV parsing (FlightRadar24, FlightAware, ADS-B Exchange, custom spreadsheets)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length >= 2) {
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idxLat = headers.findIndex((h) => h === 'lat' || h === 'latitude');
    const idxLng = headers.findIndex((h) => h === 'lon' || h === 'lng' || h === 'longitude');
    const idxPos = headers.findIndex((h) => h.includes('position')); // FR24 "Position" = "40.657,-73.920"
    const idxTail = headers.findIndex((h) =>
      ['registration', 'tail', 'tail_number', 'callsign', 'flight', 'hex', 'aircraft'].some((k) => h.includes(k)),
    );
    const idxAlt = headers.findIndex((h) => h.includes('alt'));
    const idxSpeed = headers.findIndex((h) => h.includes('speed') || h === 'gs');
    const idxHeading = headers.findIndex((h) => h.includes('dir') || h.includes('head') || h.includes('track'));
    const idxTime = headers.findIndex((h) => h.includes('utc') || h.includes('time') || h.includes('date'));

    const fallbackTail = normalizeTail(fileName.match(/N[0-9A-Z]{2,5}/i)?.[0] || fileName.split('.')[0]);

    for (let r = 1; r < lines.length; r += 1) {
      const cols = parseCsvLine(lines[r]);
      let lat = idxLat >= 0 ? Number(cols[idxLat]) : NaN;
      let lng = idxLng >= 0 ? Number(cols[idxLng]) : NaN;

      if ((Number.isNaN(lat) || Number.isNaN(lng)) && idxPos >= 0 && cols[idxPos]) {
        const [pLat, pLng] = cols[idxPos].replace(/"/g, '').split(',');
        lat = Number(pLat);
        lng = Number(pLng);
      }

      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

      const tail = idxTail >= 0 && cols[idxTail] ? normalizeTail(cols[idxTail]) : fallbackTail;
      const alt = idxAlt >= 0 && cols[idxAlt] ? Number(cols[idxAlt]) : null;
      const speed = idxSpeed >= 0 && cols[idxSpeed] ? Number(cols[idxSpeed]) : null;
      const heading = idxHeading >= 0 && cols[idxHeading] ? Number(cols[idxHeading]) : null;
      const ts = idxTime >= 0 && cols[idxTime] ? cols[idxTime] : '';
      const homeDist = haversineMiles(lat, lng, HOME_COORDS.lat, HOME_COORDS.lng);
      const cp = findNearestCheckpoint(lat, lng);

      points.push({
        id: `${fileName}-${r}`,
        tailNumber: tail,
        timestamp: ts,
        dateKey: toDateKey(ts),
        lat,
        lng,
        altitudeFt: alt !== null && !Number.isNaN(alt) ? alt : null,
        speedKts: speed !== null && !Number.isNaN(speed) ? speed : null,
        heading: heading !== null && !Number.isNaN(heading) ? heading : null,
        sourceFile: fileName,
        distanceToHomeMiles: homeDist,
        withinFiveBlocks: homeDist <= radiusMiles,
        nearestCheckpoint: cp.name,
        nearestHeliport: detectHeliportProximity(lat, lng),
      });
    }
  }

  return points;
}

export function detectAltitudeDrops(
  tracks: HelicopterTrackPoint[],
  checkpointRadiusMiles = 1.0,
  minDropFt = 150,
): AltitudeDropAlert[] {
  const byTail = new Map<string, HelicopterTrackPoint[]>();
  for (const pt of tracks) {
    if (pt.altitudeFt === null) continue;
    const arr = byTail.get(pt.tailNumber);
    if (arr) arr.push(pt);
    else byTail.set(pt.tailNumber, [pt]);
  }

  const alerts: AltitudeDropAlert[] = [];

  for (const [tailNumber, list] of byTail.entries()) {
    const sorted = [...list].sort((a, b) => {
      if (a.timestamp && b.timestamp) return a.timestamp.localeCompare(b.timestamp);
      return 0;
    });

    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      if (prev.altitudeFt === null || curr.altitudeFt === null) continue;
      const dropFt = prev.altitudeFt - curr.altitudeFt;
      if (dropFt < minDropFt) continue;

      // Check nearest checkpoint to destination point
      let nearestCp = GROUND_CHECKPOINTS[0];
      let nearestDist = Infinity;
      for (const cp of GROUND_CHECKPOINTS) {
        const d = haversineMiles(curr.lat, curr.lng, cp.lat, cp.lng);
        if (d < nearestDist) {
          nearestDist = d;
          nearestCp = cp;
        }
      }

      if (nearestDist <= checkpointRadiusMiles) {
        alerts.push({
          id: `drop-${tailNumber}-${i}-${curr.dateKey}`,
          tailNumber,
          timestamp: curr.timestamp || curr.dateKey,
          dateKey: curr.dateKey,
          checkpointId: nearestCp.id,
          checkpointName: nearestCp.shortLabel,
          distanceMiles: nearestDist,
          fromAltFt: prev.altitudeFt,
          toAltFt: curr.altitudeFt,
          dropFt,
        });
      }
    }
  }

  return alerts.sort((a, b) => b.dropFt - a.dropFt);
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildLast8Months(anchorYear = 2026, anchorMonth1Based = 12): Array<{ key: string; label: string }> {
  const months: Array<{ key: string; label: string }> = [];
  for (let offset = 7; offset >= 0; offset -= 1) {
    let m = anchorMonth1Based - offset;
    let y = anchorYear;
    while (m <= 0) {
      m += 12;
      y -= 1;
    }
    const mm = String(m).padStart(2, '0');
    months.push({
      key: `${y}-${mm}`,
      label: `${MONTH_NAMES[m - 1]} ${y}`,
    });
  }
  return months;
}

export function computeMonthlyAndYoYStats(
  tracks: HelicopterTrackPoint[],
  sightings: ManualHelicopterSighting[],
  radiusMiles = FIVE_BLOCK_RADIUS_MILES,
): {
  last8Months: MonthlyAerialStat[];
  yoyComparison: YoYComparisonSummary;
  altitudeDrops: AltitudeDropAlert[];
} {
  const altitudeDrops = detectAltitudeDrops(tracks, 1.0, 150);
  const windowMonths = buildLast8Months(2026, 12); // May 2026 – Dec 2026
  const currentKeys = new Set(windowMonths.map((m) => m.key));
  const priorKeys = new Set(windowMonths.map((m) => `${Number(m.key.slice(0, 4)) - 1}${m.key.slice(4)}`));

  const monthMap = new Map<
    string,
    {
      monthKey: string;
      monthLabel: string;
      trackPings: number;
      sightingsCount: number;
      fiveBlockPasses: number;
      minAltitudeFt: number | null;
      altitudeDrops: number;
      tailsSeen: Set<string>;
      checkpointsHit: Set<string>;
    }
  >();

  for (const m of windowMonths) {
    monthMap.set(m.key, {
      monthKey: m.key,
      monthLabel: m.label,
      trackPings: 0,
      sightingsCount: 0,
      fiveBlockPasses: 0,
      minAltitudeFt: null,
      altitudeDrops: 0,
      tailsSeen: new Set(),
      checkpointsHit: new Set(),
    });
  }

  let currentTotalEvents = 0;
  let priorTotalEvents = 0;
  let currentFiveBlockPasses = 0;
  let priorFiveBlockPasses = 0;
  let currentMinAltFt: number | null = null;
  let priorMinAltFt: number | null = null;
  let currentAltitudeDrops = 0;
  let priorAltitudeDrops = 0;

  for (const pt of tracks) {
    const mk = pt.dateKey && pt.dateKey.length >= 7 ? pt.dateKey.slice(0, 7) : '';
    const isWithinFive = pt.distanceToHomeMiles <= radiusMiles;

    if (currentKeys.has(mk)) {
      currentTotalEvents += 1;
      if (isWithinFive) currentFiveBlockPasses += 1;
      if (pt.altitudeFt !== null && (currentMinAltFt === null || pt.altitudeFt < currentMinAltFt)) {
        currentMinAltFt = pt.altitudeFt;
      }
      const bucket = monthMap.get(mk);
      if (bucket) {
        bucket.trackPings += 1;
        if (isWithinFive) bucket.fiveBlockPasses += 1;
        if (pt.altitudeFt !== null && (bucket.minAltitudeFt === null || pt.altitudeFt < bucket.minAltitudeFt)) {
          bucket.minAltitudeFt = pt.altitudeFt;
        }
        bucket.tailsSeen.add(pt.tailNumber);
        bucket.checkpointsHit.add(pt.nearestCheckpoint);
      }
    } else if (priorKeys.has(mk)) {
      priorTotalEvents += 1;
      if (isWithinFive) priorFiveBlockPasses += 1;
      if (pt.altitudeFt !== null && (priorMinAltFt === null || pt.altitudeFt < priorMinAltFt)) {
        priorMinAltFt = pt.altitudeFt;
      }
    }
  }

  for (const s of sightings) {
    const mk = s.date && s.date.length >= 7 ? s.date.slice(0, 7) : '';
    const cp = GROUND_CHECKPOINTS.find((c) => c.id === s.locationId);
    const isWithinFive = cp ? haversineMiles(cp.lat, cp.lng, HOME_COORDS.lat, HOME_COORDS.lng) <= radiusMiles : false;

    if (currentKeys.has(mk)) {
      currentTotalEvents += 1;
      if (isWithinFive) currentFiveBlockPasses += 1;
      if (currentMinAltFt === null || s.estimatedAltitudeFt < currentMinAltFt) {
        currentMinAltFt = s.estimatedAltitudeFt;
      }
      const bucket = monthMap.get(mk);
      if (bucket) {
        bucket.sightingsCount += 1;
        if (isWithinFive) bucket.fiveBlockPasses += 1;
        if (bucket.minAltitudeFt === null || s.estimatedAltitudeFt < bucket.minAltitudeFt) {
          bucket.minAltitudeFt = s.estimatedAltitudeFt;
        }
        bucket.tailsSeen.add(s.tailNumber);
        bucket.checkpointsHit.add(cp ? cp.shortLabel : s.locationLabel);
      }
    } else if (priorKeys.has(mk)) {
      priorTotalEvents += 1;
      if (isWithinFive) priorFiveBlockPasses += 1;
      if (priorMinAltFt === null || s.estimatedAltitudeFt < priorMinAltFt) {
        priorMinAltFt = s.estimatedAltitudeFt;
      }
    }
  }

  for (const drop of altitudeDrops) {
    const mk = drop.dateKey && drop.dateKey.length >= 7 ? drop.dateKey.slice(0, 7) : '';
    if (currentKeys.has(mk)) {
      currentAltitudeDrops += 1;
      const bucket = monthMap.get(mk);
      if (bucket) bucket.altitudeDrops += 1;
    } else if (priorKeys.has(mk)) {
      priorAltitudeDrops += 1;
    }
  }

  const last8Months: MonthlyAerialStat[] = Array.from(monthMap.values()).map((b) => ({
    monthKey: b.monthKey,
    monthLabel: b.monthLabel,
    trackPings: b.trackPings,
    sightingsCount: b.sightingsCount,
    fiveBlockPasses: b.fiveBlockPasses,
    minAltitudeFt: b.minAltitudeFt,
    altitudeDrops: b.altitudeDrops,
    tailsSeen: Array.from(b.tailsSeen),
    checkpointsHit: Array.from(b.checkpointsHit),
  }));

  return {
    last8Months,
    yoyComparison: {
      currentWindowLabel: 'Past 8 Months (May – Dec 2026)',
      priorWindowLabel: 'Prior-Year Window (May – Dec 2025)',
      currentTotalEvents,
      priorTotalEvents,
      currentFiveBlockPasses,
      priorFiveBlockPasses,
      currentMinAltFt,
      priorMinAltFt,
      currentAltitudeDrops,
      priorAltitudeDrops,
    },
    altitudeDrops,
  };
}

export interface HeliportFacilityCount {
  code: string;
  name: string;
  type: 'Heliport' | 'Airport';
  faaAccessRule: string;
  vfrFloorBand: string;
  fleetUsageNote: string;
  trackPings: number;
  sightingHits: number;
  totalHits: number;
  tailsMatched: string[];
  avgAltitudeFt: number | null;
}

export function computeHeliportAndAltitudeSummary(
  tracks: HelicopterTrackPoint[],
  sightings: ManualHelicopterSighting[],
  radiusMiles = FIVE_BLOCK_RADIUS_MILES,
): {
  avgAltitudeAglFt: number | null;
  avgFiveBlockAltitudeFt: number | null;
  avgSlantDistance6thFloorFt: number | null;
  lowPassUnder800FtCount: number;
  heliportFacilityCounts: HeliportFacilityCount[];
} {
  const allAltitudes: number[] = [];
  const fiveBlockAltitudes: number[] = [];

  for (const pt of tracks) {
    if (pt.altitudeFt !== null) {
      allAltitudes.push(pt.altitudeFt);
      if (pt.distanceToHomeMiles <= radiusMiles) fiveBlockAltitudes.push(pt.altitudeFt);
    }
  }
  for (const s of sightings) {
    allAltitudes.push(s.estimatedAltitudeFt);
    const cp = GROUND_CHECKPOINTS.find((c) => c.id === s.locationId);
    if (cp && haversineMiles(cp.lat, cp.lng, HOME_COORDS.lat, HOME_COORDS.lng) <= radiusMiles) {
      fiveBlockAltitudes.push(s.estimatedAltitudeFt);
    }
  }

  const avgAltitudeAglFt =
    allAltitudes.length > 0 ? Math.round(allAltitudes.reduce((sum, v) => sum + v, 0) / allAltitudes.length) : null;
  const avgFiveBlockAltitudeFt =
    fiveBlockAltitudes.length > 0
      ? Math.round(fiveBlockAltitudes.reduce((sum, v) => sum + v, 0) / fiveBlockAltitudes.length)
      : null;
  const avgRef = avgFiveBlockAltitudeFt ?? avgAltitudeAglFt;
  const avgSlantDistance6thFloorFt =
    avgRef !== null ? Math.max(50, avgRef - HOME_COORDS.floorElevationFt) : null;
  const lowPassUnder800FtCount = allAltitudes.filter((a) => a <= 800).length;

  const heliportFacilityCounts: HeliportFacilityCount[] = NYC_HELIPORTS.map((hp) => {
    const matchedTracks = tracks.filter(
      (pt) => pt.nearestHeliport?.startsWith(`${hp.code} (`) || haversineMiles(pt.lat, pt.lng, hp.lat, hp.lng) <= 0.75,
    );
    const matchedSightings = sightings.filter((s) =>
      s.directionOrHeliport.toUpperCase().includes(hp.code),
    );
    const tails = new Set<string>();
    const alts: number[] = [];
    for (const pt of matchedTracks) {
      tails.add(pt.tailNumber);
      if (pt.altitudeFt !== null) alts.push(pt.altitudeFt);
    }
    for (const s of matchedSightings) {
      tails.add(s.tailNumber);
      alts.push(s.estimatedAltitudeFt);
    }
    return {
      code: hp.code,
      name: hp.name,
      type: hp.type,
      faaAccessRule: hp.faaAccessRule,
      vfrFloorBand: hp.vfrFloorBand,
      fleetUsageNote: hp.fleetUsageNote,
      trackPings: matchedTracks.length,
      sightingHits: matchedSightings.length,
      totalHits: matchedTracks.length + matchedSightings.length,
      tailsMatched: Array.from(tails),
      avgAltitudeFt: alts.length > 0 ? Math.round(alts.reduce((sum, v) => sum + v, 0) / alts.length) : null,
    };
  });

  return {
    avgAltitudeAglFt,
    avgFiveBlockAltitudeFt,
    avgSlantDistance6thFloorFt,
    lowPassUnder800FtCount,
    heliportFacilityCounts,
  };
}

export interface AircraftDataSourceGuideItem {
  id: string;
  sourceName: string;
  costAndAccess: string;
  googleEarthCompatibility: string;
  bestFor: string;
  quickSteps: string[];
  directUrl: string;
  directUrlLabel: string;
}

export const GOOGLE_EARTH_REALITY_NOTE = {
  headline: 'Important Technical Fact About Google Earth vs. Historical Flight Logs',
  summary:
    'Google Earth itself does not record or store live/historical ADS-B helicopter flight tracks (its satellite photos only show static snapshots from occasional mapping dates). However, Google Earth reads .kml/.kmz 3D flight files natively—so you export timestamped .kml or .csv tracks from ADS-B Exchange, Flightradar24, FlightAware, or OpenSky, open them in Google Earth to inspect 3D altitude above 9302 Kings Hwy, AND upload the exact same .kml/.csv/.json file here to build your automated harassment timeline.',
};

export const AIRCRAFT_DATA_RETRIEVAL_GUIDE: AircraftDataSourceGuideItem[] = [
  {
    id: 'src-webtrak',
    sourceName: '1. Port Authority PANYNJ WebTrak (Official FAA N90 Radar Playback)',
    costAndAccess: 'Free · Official FAA Airport Surveillance Radar (Catches PIA & Un-tagged Targets)',
    googleEarthCompatibility: 'Interactive Street-Level Playback Over 9302 Kings Hwy + Noise Complaint Export',
    bestFor: 'Every aircraft (helicopters, Kearny/Linden charters, NYPD, JFK jets) over 9302 Kings Hwy—even when ADS-B is masked',
    quickSteps: [
      'Open Port Authority WebTrak (`webtrak.emsbk.com/panynj`), enter `9302 Kings Hwy, Brooklyn, NY 11212` into the address/map locator, and pick Historical Replay.',
      'Unlike hobbyist ADS-B sites, WebTrak receives **official FAA TRACON radar**—showing exact altitude, speed, origin (`65NJ`, `KLDJ`, `KJFK`, `JRA`, `JRB`, `NY22`), and aircraft type even if `LADD` or `PIA` is enabled.',
      'Log the exact minute, altitude, and origin/tail displayed and file synchronized FAA/PANYNJ noise records.',
    ],
    directUrl: 'https://webtrak.emsbk.com/panynj',
    directUrlLabel: 'Open PANYNJ WebTrak (FAA Radar Replay)',
  },
  {
    id: 'src-adsbx',
    sourceName: '2. ADS-B Exchange (Geographic Replay Around 9302 Kings Hwy — Not Tail-Only)',
    costAndAccess: 'Free · No FAA LADD Filtering · Shows PIA Hexes & MLAT',
    googleEarthCompatibility: 'Downloads JSON trace / KML Replay -> Open in Google Earth or Upload Here',
    bestFor: 'Catching ALL unblocked + PIA-masked helicopters crossing `40.657, -73.921` (plus `A45915` N38BL & MLAT NYPD)',
    quickSteps: [
      'Open the pre-centered `9302 Kings Hwy` map link (`lat=40.657&lon=-73.921`) WITHOUT filtering by a single tail number first.',
      'Click the clock/Replay icon in the top-left panel and scrub to the exact UTC time window of any sighting (NYC EST = UTC + 5h, EDT = UTC + 4h) to catch **PIA temporary hexes**, `N37BL`/`N38BL`/`N42BL`, Zip, HeliNY, ENG news, or MLAT `PD` choppers.',
      'Click any track crossing Kings Hwy, export its Trace/KML, and drop it into the Importer above.',
    ],
    directUrl: 'https://globe.adsbexchange.com/?lat=40.657&lon=-73.921&zoom=14',
    directUrlLabel: 'Open ADS-B Exchange Centered on 9302 Kings Hwy',
  },
  {
    id: 'src-fr24',
    sourceName: '3. Flightradar24 & FlightAware Playback (KML + CSV Export)',
    costAndAccess: 'Free (7–14 days) · Paid Silver/Gold for multi-month KML/CSV history',
    googleEarthCompatibility: 'Native 1-Click "Download KML" (`<gx:Track>` for Google Earth 3D) & CSV',
    bestFor: 'Clean `<gx:Track>` timestamped `.kml` exports for identified civil tails (`N38BL`, `N37BL`, `N42BL`, Zip, HeliNY)',
    quickSteps: [
      'Note: FAA `LADD` & `PIA` aircraft are scrubbed/masked on FlightAware and FR24—always cross-verify missing timestamps against PANYNJ WebTrak and ADS-B Exchange.',
      'For visible flights over Brooklyn, click the flight track -> "Playback" / "Export KML" (`<gx:Track>`) or CSV.',
      'Upload the downloaded `.kml` or `.csv` here—our parser converts `<gx:Track>` timestamps and altitudes automatically.',
    ],
    directUrl: 'https://www.flightradar24.com/40.66,-73.92/13',
    directUrlLabel: 'Open Flightradar24 Map at 9302 Kings Hwy',
  },
  {
    id: 'src-faa-foia',
    sourceName: '4. FAA N90 TRACON FOIA Cylinder + NYC EDC / NYPD FOIL',
    costAndAccess: 'Official Government Radar · Catches `14 CFR § 91.225` & PIA Masked Flights',
    googleEarthCompatibility: 'FAA returns CSV/Excel lat/lon/alt -> Import Directly Here & Export 3D KML',
    bestFor: 'Court-certified multi-month radar logs of EVERY aircraft (masked or unmasked) over 9302 Kings Hwy',
    quickSteps: [
      'Submit a free FOIA at `efoia.faa.gov` to FAA Eastern Service Area requesting **ALL** primary radar, secondary Mode A/C/S, and ADS-B targets (including `LADD` and `PIA` masked hexes) within 0.50 nm of `40.657101, -73.920616` (`0–2,500 ft AGL`).',
      'Separately request NYPD Aviation Unit (`NY22`) dispatch/hover logs for Precincts 67/69/73 via NYC FOIL and NJ (`65NJ`/`KLDJ`) ramp movements via operator logs.',
      'Upload the returned FAA CSV here to generate court-ready altitude-drop tables and Google Earth `.kml` overlays.',
    ],
    directUrl: 'https://efoia.faa.gov/',
    directUrlLabel: 'Open FAA Electronic FOIA Portal',
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildPerimeterCircleCoords(lat: number, lng: number, miles: number, steps = 48): string {
  const latDegPerMile = 1 / 69.0;
  const lngDegPerMile = 1 / (69.172 * Math.cos((lat * Math.PI) / 180));
  const coords: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const theta = (i / steps) * 2 * Math.PI;
    const pLat = lat + miles * Math.sin(theta) * latDegPerMile;
    const pLng = lng + miles * Math.cos(theta) * lngDegPerMile;
    coords.push(`${pLng.toFixed(6)},${pLat.toFixed(6)},120`);
  }
  return coords.join(' ');
}

export function buildGoogleEarthKml(
  tracks: HelicopterTrackPoint[],
  sightings: ManualHelicopterSighting[],
  radiusMiles = FIVE_BLOCK_RADIUS_MILES,
): string {
  const perimeterCoords = buildPerimeterCircleCoords(HOME_COORDS.lat, HOME_COORDS.lng, radiusMiles);

  const checkpointPlacemarks = GROUND_CHECKPOINTS.map(
    (cp) => `    <Placemark>
      <name>${escapeXml(cp.shortLabel)}</name>
      <description>${escapeXml(`${cp.name} | ${cp.addressNote} | ${cp.matchedTimelineNote}`)}</description>
      <styleUrl>#checkpointPin</styleUrl>
      <Point>
        <coordinates>${cp.lng.toFixed(6)},${cp.lat.toFixed(6)},20</coordinates>
      </Point>
    </Placemark>`,
  ).join('\n');

  const heliportPlacemarks = NYC_HELIPORTS.map(
    (hp) => `    <Placemark>
      <name>${escapeXml(`${hp.code} · ${hp.name}`)}</name>
      <description>${escapeXml(`${hp.faaAccessRule} | ${hp.vfrFloorBand} | ${hp.fleetUsageNote}`)}</description>
      <styleUrl>#heliportPin</styleUrl>
      <Point>
        <coordinates>${hp.lng.toFixed(6)},${hp.lat.toFixed(6)},10</coordinates>
      </Point>
    </Placemark>`,
  ).join('\n');

  // Group imported tracks by tailNumber so each aircraft renders as a 3D flight path in Google Earth
  const tracksByTail = new Map<string, HelicopterTrackPoint[]>();
  for (const pt of tracks) {
    const arr = tracksByTail.get(pt.tailNumber);
    if (arr) arr.push(pt);
    else tracksByTail.set(pt.tailNumber, [pt]);
  }

  const trackPlacemarks = Array.from(tracksByTail.entries())
    .map(([tail, pts]) => {
      const sorted = [...pts].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      const coordLines = sorted
        .map((p) => {
          const altMeters = p.altitudeFt !== null ? (p.altitudeFt * 0.3048).toFixed(1) : '180';
          return `${p.lng.toFixed(6)},${p.lat.toFixed(6)},${altMeters}`;
        })
        .join(' ');
      return `    <Placemark>
      <name>${escapeXml(`${tail} Track (${sorted.length} pings)`)}</name>
      <description>${escapeXml(`Imported flight track for ${tail}. Open track points in dossier Tab 02 for altitude drops.`)}</description>
      <styleUrl>#flightPathStyle</styleUrl>
      <LineString>
        <extrude>1</extrude>
        <tessellate>1</tessellate>
        <altitudeMode>absolute</altitudeMode>
        <coordinates>${coordLines}</coordinates>
      </LineString>
    </Placemark>`;
    })
    .join('\n');

  const sightingPlacemarks = sightings
    .map((s) => {
      const cp = GROUND_CHECKPOINTS.find((c) => c.id === s.locationId) ?? GROUND_CHECKPOINTS[0];
      const altMeters = (s.estimatedAltitudeFt * 0.3048).toFixed(1);
      const isoDate = s.date && s.time && s.time !== 'Unknown' ? `${s.date}T${s.time}:00` : s.date;
      return `    <Placemark>
      <name>${escapeXml(`${s.tailNumber} Sighting (${s.date} ${s.time})`)}</name>
      <description>${escapeXml(`${s.locationLabel} · Est ${s.estimatedAltitudeFt} ft AGL · ${s.directionOrHeliport} ${s.noiseImpactNote}`)}</description>
      ${isoDate ? `<TimeStamp><when>${escapeXml(isoDate)}</when></TimeStamp>` : ''}
      <styleUrl>#sightingPin</styleUrl>
      <Point>
        <altitudeMode>relativeToGround</altitudeMode>
        <coordinates>${cp.lng.toFixed(6)},${cp.lat.toFixed(6)},${altMeters}</coordinates>
      </Point>
    </Placemark>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>9302 Kings Hwy Aerial Harassment &amp; N38BL / NY22 Correlation Map</name>
    <description>Generated for Google Earth inspection. Includes 9302 Kings Hwy (${radiusMiles.toFixed(2)} mi 5-block perimeter), verified GPS corridors, NYC/NJ heliports, and any imported ADS-B/sighting tracks.</description>
    <Style id="homePerimeterStyle">
      <LineStyle><color>ff0000cc</color><width>3</width></LineStyle>
      <PolyStyle><color>330000cc</color></PolyStyle>
    </Style>
    <Style id="flightPathStyle">
      <LineStyle><color>ff0000ff</color><width>3</width></LineStyle>
      <PolyStyle><color>440000ff</color></PolyStyle>
    </Style>
    <Style id="checkpointPin">
      <IconStyle><color>ff00aaff</color><scale>1.1</scale></IconStyle>
    </Style>
    <Style id="heliportPin">
      <IconStyle><color>ffff8800</color><scale>1.0</scale></IconStyle>
    </Style>
    <Style id="sightingPin">
      <IconStyle><color>ff0000ff</color><scale>1.2</scale></IconStyle>
    </Style>
    <Folder>
      <name>1. Home Perimeter &amp; Verified GPS Corridors</name>
      <Placemark>
        <name>9302 Kings Hwy (${radiusMiles.toFixed(2)} mi / 5-Block Perimeter)</name>
        <description>${escapeXml(HOME_COORDS.address)}</description>
        <styleUrl>#homePerimeterStyle</styleUrl>
        <Polygon>
          <altitudeMode>relativeToGround</altitudeMode>
          <outerBoundaryIs>
            <LinearRing>
              <coordinates>${perimeterCoords}</coordinates>
            </LinearRing>
          </outerBoundaryIs>
        </Polygon>
      </Placemark>
${checkpointPlacemarks}
    </Folder>
    <Folder>
      <name>2. Regional Heliports &amp; NYPD Base (NY22)</name>
${heliportPlacemarks}
    </Folder>
    <Folder>
      <name>3. Imported Aircraft Tracks &amp; Visual Sightings</name>
${trackPlacemarks}
${sightingPlacemarks}
    </Folder>
  </Document>
</kml>`;
}


