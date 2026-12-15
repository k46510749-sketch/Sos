import { useEffect, useMemo, useState } from 'react';
import {
  COMPROMISED_ENTITIES,
  EXHIBITS,
  EmailAccountGroup,
  FRAUD_VECTORS,
  OPENAI_CHATGPT_FORENSIC_FINDINGS,
  PERSISTENCE_CHAIN,
  PLATFORM_ECOSYSTEM_PROFILES,
  PlatformId,
  SEPARATED_EMAIL_PROFILES,
  SUBPOENA_TARGETS,
  TIMELINE_EVENTS,
  VectorCategory,
} from './data/dossierData';
import { HelicopterTrackPoint, ManualHelicopterSighting } from './data/aerialData';
import LocationForensics from './components/LocationForensics';
import EvidenceExhibits, { SupplementalRecord } from './components/EvidenceExhibits';
import DayLookup from './components/DayLookup';
import AerialDossier from './components/AerialDossier';
import HealthDossier from './components/HealthDossier';
import { HEALTH_PLATFORM_EVIDENCE } from './data/healthData';
import {
  CameraSurveillanceDossier,
  FinancialFraudDossier,
  KidsSafetyDossier,
  RemoteControlDossier,
} from './components/SpecializedDossiers';
import CyberBullyingAdsDossier from './components/CyberBullyingAdsDossier';
import ExternalRevocationChecklist from './components/ExternalRevocationChecklist';
import MediaForensicAnalyzer from './components/MediaForensicAnalyzer';
import { useOwnerAuth } from './context/OwnerAuthContext';
import {
  ADS_COOKIE_YOUTUBE_LAYERS,
  CONTACT_CALENDAR_CAMERA_VECTORS,
  CYBER_BULLYING_PATTERNS,
  IOS_VPN_CERT_INVESTIGATION,
  UPLOADED_14_FILES_AUDIT,
} from './data/cyberBullyingAdsData';
import {
  AML_EMAIL_EXPOSURE_MATRIX,
  AML_VERIFICATION_CHECKS,
  FINANCIAL_FRAUD_RECORDS,
  WORLDWIDE_AML_STAGES,
} from './data/cyberForensicsData';
import { Download, Printer, Search, ArrowRight, ShieldAlert, FileCheck2 } from 'lucide-react';

type DossierTab =
  | 'cyber'
  | 'aerial'
  | 'health'
  | 'kids'
  | 'remote'
  | 'cameras'
  | 'financial'
  | 'owner'
  | 'bullying_ads';

const DOSSIER_TABS: Array<{ id: DossierTab; label: string; description: string }> = [
  { id: 'cyber', label: '01. Cyber & Day Lookup', description: 'Master Cyber, Carrier & Day Lookup Packet' },
  {
    id: 'aerial',
    label: '02. Helicopters (N38BL / PD)',
    description: 'FAA Registry, NY22 / Paerdegat Corridor & 6th-Floor Acoustic Packet',
  },
  {
    id: 'health',
    label: '03. Health & Biometrics',
    description: 'Separated Google, Apple, Microsoft & ChatGPT Health Evidence',
  },
  { id: 'kids', label: '04. Kids Safety & Privacy', description: 'Separate Minor Protection & Family Link Packet' },
  {
    id: 'remote',
    label: '05. Remote Control & iOS Logs',
    description: 'Remote Device Proof, iPhone18,5 Logs, Privacy Report & Maps Audit',
  },
  { id: 'cameras', label: '06. Camera Surveillance', description: 'Separate Nest, Apple Home, UBox & Alfred Packet' },
  {
    id: 'financial',
    label: '07. Financial & Global AML',
    description: 'Worldwide AML, Robinhood 1099-B (Yolandenestor), Stripe, PayPal API & 10-Email Packet',
  },
  {
    id: 'owner',
    label: '08. Owner Control & Media AI',
    description: 'Sole-Owner Lock, External Key Revocation & Gemini Video/Photo Analyzer',
  },
  {
    id: 'bullying_ads',
    label: '09. Cyber Bullying, IG/WA, VPN & Ads',
    description: 'Cyber Bullying, IG/WhatsApp/Calendar-to-Camera, School VPN/Certs & YouTube Ads',
  },
];

const MATRIX_FILTERS: Array<'All' | VectorCategory> = [
  'All',
  'Accounts & Family',
  'Carrier & Hardware',
  'Developer & Cloud',
  'Surveillance IoT',
  'Financial & Fraud',
];

const TIMELINE_FILTERS = [
  'All',
  'Unauthorized Access',
  'Carrier / SIM',
  'Device Migration',
  'Support & Exports',
  'Financial & IoT',
] as const;

const AERIAL_TRACKS_STORAGE_KEY = 'federal_dossier_aerial_tracks_v1';
const AERIAL_SIGHTINGS_STORAGE_KEY = 'federal_dossier_aerial_sightings_v1';

const PLATFORM_TABS: Array<{ id: 'all' | PlatformId; label: string }> = [
  { id: 'all', label: 'All 5 Platforms' },
  { id: 'apple', label: 'Apple' },
  { id: 'google', label: 'Google' },
  { id: 'chatgpt', label: 'ChatGPT / OpenAI' },
  { id: 'meta', label: 'Meta' },
  { id: 'microsoft', label: 'Microsoft' },
];

const EMAIL_GROUP_FILTERS: Array<{ id: 'All' | EmailAccountGroup; label: string }> = [
  { id: 'All', label: 'All 9 Emails' },
  { id: 'Apple ID', label: 'Apple / iCloud (4)' },
  { id: 'Google Account', label: 'Adult Google (3)' },
  { id: 'Minor Family Link', label: 'Minor Family Link (2)' },
];

export default function App() {
  const { isSoleOwner, signingIn, signInAsOwner } = useOwnerAuth();
  const [activeDossier, setActiveDossier] = useState<DossierTab>('cyber');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selectedPlatformTab, setSelectedPlatformTab] = useState<'all' | PlatformId>('all');
  const [selectedEmailGroup, setSelectedEmailGroup] = useState<'All' | EmailAccountGroup>('All');
  const [matrixFilter, setMatrixFilter] = useState<'All' | VectorCategory>('All');
  const [matrixSearch, setMatrixSearch] = useState('');
  const [timelineFilter, setTimelineFilter] = useState<(typeof TIMELINE_FILTERS)[number]>('All');
  const [supplementalRecords, setSupplementalRecords] = useState<SupplementalRecord[]>([]);

  const [helicopterTracks, setHelicopterTracks] = useState<HelicopterTrackPoint[]>(() => {
    try {
      const saved = localStorage.getItem(AERIAL_TRACKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [manualSightings, setManualSightings] = useState<ManualHelicopterSighting[]>(() => {
    try {
      const saved = localStorage.getItem(AERIAL_SIGHTINGS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AERIAL_TRACKS_STORAGE_KEY, JSON.stringify(helicopterTracks));
    } catch {
      // Ignore quota exceeded for large CSVs
    }
  }, [helicopterTracks]);

  useEffect(() => {
    try {
      localStorage.setItem(AERIAL_SIGHTINGS_STORAGE_KEY, JSON.stringify(manualSightings));
    } catch {
      // Ignore storage errors
    }
  }, [manualSightings]);

  const filteredEntities = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    return COMPROMISED_ENTITIES.filter((item) => {
      if (matrixFilter !== 'All' && item.category !== matrixFilter) return false;
      if (!q) return true;
      return (
        item.identifier.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.observedVector.toLowerCase().includes(q) ||
        item.sharedPattern.toLowerCase().includes(q) ||
        item.subpoenaTarget.toLowerCase().includes(q)
      );
    });
  }, [matrixFilter, matrixSearch]);

  const filteredTimeline = useMemo(() => {
    if (timelineFilter === 'All') return TIMELINE_EVENTS;
    return TIMELINE_EVENTS.filter((ev) => ev.category === timelineFilter);
  }, [timelineFilter]);

  const visiblePlatformProfiles = useMemo(() => {
    if (selectedPlatformTab === 'all') return PLATFORM_ECOSYSTEM_PROFILES;
    return PLATFORM_ECOSYSTEM_PROFILES.filter((p) => p.id === selectedPlatformTab);
  }, [selectedPlatformTab]);

  const visibleEmailProfiles = useMemo(() => {
    if (selectedEmailGroup === 'All') return SEPARATED_EMAIL_PROFILES;
    return SEPARATED_EMAIL_PROFILES.filter((e) => e.group === selectedEmailGroup);
  }, [selectedEmailGroup]);

  function handleExportJson() {
    const payload = {
      dossierTitle: 'Federal Cyber-Forensic Master Dossier',
      generatedAt: new Date().toISOString(),
      ic3SubmissionId: '528a1648bfc047bd983a96be3be9224c',
      persistenceMechanism: PERSISTENCE_CHAIN,
      separatedPlatformProfiles: PLATFORM_ECOSYSTEM_PROFILES,
      separatedEmailProfiles: SEPARATED_EMAIL_PROFILES,
      separatedHealthPlatformEvidence: HEALTH_PLATFORM_EVIDENCE,
      openaiChatGptFindings: OPENAI_CHATGPT_FORENSIC_FINDINGS,
      compromisedEntities: COMPROMISED_ENTITIES,
      fraudAndLaunderingVectors: FRAUD_VECTORS,
      chronologicalTimeline: TIMELINE_EVENTS,
      exhibits: EXHIBITS,
      subpoenaPreservationTargets: SUBPOENA_TARGETS,
      supplementalInvestigatorRecords: supplementalRecords,
      aerialSightings: manualSightings,
      cyberBullyingAndAdsAudit: {
        patterns: CYBER_BULLYING_PATTERNS,
        contactCalendarCameraVectors: CONTACT_CALENDAR_CAMERA_VECTORS,
        adsCookiesYoutubeLayers: ADS_COOKIE_YOUTUBE_LAYERS,
        iosVpnAndCertInvestigation: IOS_VPN_CERT_INVESTIGATION,
        uploadedFilesAudit: UPLOADED_14_FILES_AUDIT,
      },
      worldwideMoneyLaunderingAudit: {
        stages: WORLDWIDE_AML_STAGES,
        financialAndLaunderingRails: FINANCIAL_FRAUD_RECORDS,
        emailExposureMatrix: AML_EMAIL_EXPOSURE_MATRIX,
        verificationProtocol: AML_VERIFICATION_CHECKS,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'federal-cyber-forensic-master-dossier.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function jumpToCyberSection(hash: string) {
    setActiveDossier('cyber');
    setTimeout(() => {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  const activeMechanism = PERSISTENCE_CHAIN[activeStepIndex] ?? PERSISTENCE_CHAIN[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
          <button
            type="button"
            onClick={() => jumpToCyberSection('#overview')}
            className="text-left text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Federal Cyber Dossier
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => jumpToCyberSection('#overview')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => jumpToCyberSection('#platform-breakdown')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Platforms &amp; Dev
            </button>
            <button
              type="button"
              onClick={() => jumpToCyberSection('#day-lookup')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Find Any Day
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveDossier('bullying_ads');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeDossier === 'bullying_ads' ? 'font-semibold text-red-700 underline underline-offset-4' : ''
              }`}
            >
              Bullying, VPN &amp; Ads
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveDossier('owner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeDossier === 'owner' ? 'font-semibold text-slate-900 underline underline-offset-4' : ''
              }`}
            >
              Owner &amp; Media AI
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Briefing
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Dossier Switcher */}
      <div className="no-print border-b border-slate-200 bg-slate-100/80">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {DOSSIER_TABS.map((tab) => {
              const active = activeDossier === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDossier(tab.id)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? tab.id === 'aerial' || tab.id === 'bullying_ads'
                        ? 'bg-white text-red-700 shadow-xs'
                        : 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-slate-500">
              {DOSSIER_TABS.find((t) => t.id === activeDossier)?.description}
            </span>
            {isSoleOwner ? (
              <button
                type="button"
                onClick={() => setActiveDossier('owner')}
                className="font-mono font-semibold text-emerald-700 hover:underline whitespace-nowrap"
              >
                Owner Verified
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInAsOwner()}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
              >
                {signingIn ? 'Signing In...' : 'Sign in (Owner)'}
              </button>
            )}
          </div>
        </div>
      </div>

      {activeDossier === 'aerial' ? (
        <main>
          <AerialDossier
            helicopterTracks={helicopterTracks}
            onTracksChange={setHelicopterTracks}
            manualSightings={manualSightings}
            onManualSightingsChange={setManualSightings}
          />
        </main>
      ) : activeDossier === 'health' ? (
        <main>
          <HealthDossier />
        </main>
      ) : activeDossier === 'kids' ? (
        <main>
          <KidsSafetyDossier />
        </main>
      ) : activeDossier === 'remote' ? (
        <main>
          <RemoteControlDossier />
        </main>
      ) : activeDossier === 'cameras' ? (
        <main>
          <CameraSurveillanceDossier />
        </main>
      ) : activeDossier === 'financial' ? (
        <main>
          <FinancialFraudDossier />
        </main>
      ) : activeDossier === 'bullying_ads' ? (
        <main>
          <CyberBullyingAdsDossier />
        </main>
      ) : activeDossier === 'owner' ? (
        <main>
          <ExternalRevocationChecklist />
          <MediaForensicAnalyzer />
        </main>
      ) : (
        <main>
          {/* Hero / Executive Federal Briefing */}
          <section id="overview" className="bg-white pb-12 pt-10">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="grid items-stretch gap-8 lg:grid-cols-12">
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                      Consolidated Law Enforcement &amp; Cyber-Forensic Briefing · 2026
                    </p>
                    <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                      Cross-Platform Identity, Carrier SIM &amp; Financial Fraud Investigation Dossier
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
                      This dossier synthesizes device telemetry, security alerts, carrier disputes, and location
                      archives into a single chain of evidence for federal investigators. It demonstrates how an
                      attacker maintained persistent access across three iPhone XRs, a carrier migration from Boost
                      Mobile to AT&amp;T with a brand-new iPhone 17e and new phone number, brand-new Apple and Gmail
                      accounts, and an iPhone 16e purchased June 21, 2026—by exploiting shared family supervision,
                      cross-platform developer enrollments, IoT camera rosters, and fraudulent SIM blacklisting.
                    </p>
                  </div>

                  <div className="no-print mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Case JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDossier('aerial');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors whitespace-nowrap"
                    >
                      Open Separate N38BL Helicopter Dossier
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDossier('bullying_ads');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors whitespace-nowrap"
                    >
                      Cyber Bullying, IG/WA, School VPN &amp; Ads Deep Dive
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDossier('owner');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      Open Video/Photo Analyzer &amp; Revocation
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Clean Case Metadata Sheet */}
                <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Primary Case Identifiers
                      </span>
                      <span className="font-mono text-xs font-semibold text-red-700">Active Investigation</span>
                    </div>
                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Primary Residence Anchor</dt>
                        <dd className="text-right font-medium text-slate-900">
                          9302 Kings Hwy (6th Fl), Brooklyn, NY
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">FBI IC3 Submission ID</dt>
                        <dd className="font-mono text-right font-semibold text-red-700">
                          528a1648bfc047bd983a96be3be9224c
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Google Cases (Maps / Removals)</dt>
                        <dd className="flex flex-wrap justify-end gap-x-1.5 font-mono text-right font-semibold text-slate-900 tabular-nums">
                          <span className="whitespace-nowrap">6-8383000041002</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">2-1124000041043</span>
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Apple IDs Compromised</dt>
                        <dd className="font-mono text-right text-slate-900">
                          mackenzypaul@icloud.com · paul.j24@icloud.com · skiplarosn11@gmail.com
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Google Accounts</dt>
                        <dd className="font-mono text-right text-slate-900">
                          skiplarson11@gmail.com · k46510749@gmail.com · pmackmanog55@gmail.com
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Minor Family Link Accounts</dt>
                        <dd className="font-mono text-right text-slate-900">
                          jaidenpaul709@gmail.com · jordanpaul2@gmail.com
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                        <dt className="text-slate-500">Hardware &amp; Carriers</dt>
                        <dd className="text-right font-medium text-slate-900">
                          3× iPhone XR · iPhone 17e (AT&amp;T) · iPhone 16e (Boost / June 21)
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Unauthorized Endpoints</dt>
                        <dd className="flex flex-wrap justify-end gap-x-1.5 text-right font-medium text-red-700">
                          <span className="whitespace-nowrap">Windows PC (Jun 29–Jul 7)</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">Mac OS Safari (Jul 23–24)</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Key Findings Strip */}
              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-xs font-medium text-slate-500">Targeted Email Identities</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">9 Emails</div>
                  <div className="mt-1 text-xs text-slate-600">4 Apple/iCloud (+enterprise) · 3 Google · 2 Minor</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-xs font-medium text-slate-500">Hardware &amp; Carrier Chain</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">5 Devices / 2 Carriers</div>
                  <div className="mt-1 text-xs text-slate-600">Boost Mobile to AT&amp;T · SOS Mode SIM Lockout</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-xs font-medium text-slate-500">Geolocation Evidence</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">70 vs. 0 Records</div>
                  <div className="mt-1 text-xs text-slate-600">Brooklyn/NYC JSON vs. Empty Secondary Archive</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-xs font-medium text-slate-500">IoT, Dev &amp; Financial Rails</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    5 Platforms · 4 Cams
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    Apple · Google · ChatGPT · Meta · Microsoft
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Unified Day-by-Day Correlation Lookup ("Find Any Day") */}
          <DayLookup
            supplementalRecords={supplementalRecords}
            helicopterTracks={helicopterTracks}
            manualSightings={manualSightings}
          />

          {/* Section 01: How the Attacker Followed Every New Phone & Carrier */}
          <section id="attack-pattern" className="border-t border-slate-200 bg-white py-12">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                  01. Technical Persistence Analysis
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                  Why Switching Carriers, Phone Numbers, and iPhones Did Not Stop the Compromise
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  To a non-technical reviewer, an attacker following a victim onto a brand-new AT&amp;T line, a new
                  iPhone 17e with a new number, and new Apple/Gmail IDs within one week appears anomalous. In practice,
                  it relies on five interlocking control planes documented in the attached logs.
                </p>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <div className="flex flex-col gap-2 lg:col-span-5">
                  {PERSISTENCE_CHAIN.map((item, idx) => {
                    const active = idx === activeStepIndex;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => setActiveStepIndex(idx)}
                        className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                          active
                            ? 'border-slate-900 bg-slate-50 text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                            active ? 'text-red-700' : 'text-slate-400'
                          }`}
                        >
                          0{item.step}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{item.title}</div>
                          <div className="mt-1 text-xs leading-relaxed text-slate-600">{item.plainSummary}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-6 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="font-mono text-xs font-semibold text-red-700">
                      STAGE 0{activeMechanism.step} OF 05
                    </span>
                    <span className="text-xs text-slate-500">Forensic Mechanism Detail</span>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold text-slate-900">{activeMechanism.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeMechanism.plainSummary}</p>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Observed Technical Mechanism
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {activeMechanism.technicalMechanism}
                      </p>
                    </div>

                    <div className="rounded-md border border-slate-200 bg-white p-4">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Why Clean Hardware / New Carrier Migration Failed to Isolate
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {activeMechanism.whyFreshDeviceFailed}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Separated Platform & Developer Audit + Deep ChatGPT / OpenAI Evidence */}
          <section id="platform-breakdown" className="border-t border-slate-200 bg-white py-12">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                    01B. Separated Platform &amp; Developer Control-Plane Audit
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    Apple, Google, ChatGPT / OpenAI, Meta &amp; Microsoft — Separated Side-by-Side
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Each ecosystem is isolated below to show federal investigators both its distinct account/technical
                    trail and the identical developer-portal blueprint repeated across all five platforms (API keys,
                    OAuth federation, excluded Enterprise/Business workspaces, and payment connectors).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {PLATFORM_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedPlatformTab(tab.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedPlatformTab === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platform Cards */}
              <div className="mt-6 space-y-4">
                {visiblePlatformProfiles.map((profile) => (
                  <article
                    key={profile.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/50 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <h3 className="text-lg font-semibold text-slate-900">{profile.platformName}</h3>
                      <span className="font-mono text-xs font-semibold text-red-700">
                        {profile.severity} Priority · Separated Ecosystem Record
                      </span>
                    </div>

                    <div className="mt-4 grid gap-5 lg:grid-cols-12">
                      <div className="min-w-0 lg:col-span-4 space-y-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Platform Identifiers &amp; Accounts
                          </div>
                          <ul className="mt-1.5 space-y-1 font-mono text-xs text-slate-900">
                            {profile.accountsAndIdentifiers.map((acc) => (
                              <li key={acc} className="leading-snug">
                                • {acc}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="border-t border-slate-200/80 pt-3">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Billing &amp; Financial Rail
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            {profile.billingAndFinancialRail}
                          </p>
                        </div>
                      </div>

                      <div className="min-w-0 lg:col-span-4 space-y-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Developer &amp; Enterprise / Business Surface
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-800">
                            {profile.developerAndOrgSurface}
                          </p>
                        </div>
                        <div className="border-t border-slate-200/80 pt-3">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            OAuth, API &amp; Persistence Vector
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            {profile.oauthAndApiControlPlane}
                          </p>
                        </div>
                      </div>

                      <div className="min-w-0 lg:col-span-4 space-y-3">
                        <div className="rounded-md border border-slate-200 bg-white p-3.5">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                            Cross-Platform Developer Similarity
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-800">
                            {profile.developerSimilarityPattern}
                          </p>
                        </div>
                        <div className="text-xs">
                          <span className="font-semibold text-slate-900">Verified Files: </span>
                          <span className="font-mono text-[11px] text-slate-600">{profile.verifiedEvidenceBasis}</span>
                        </div>
                        <div className="text-xs">
                          <span className="font-semibold text-slate-900">Subpoena Target: </span>
                          <span className="text-slate-700">{profile.subpoenaTarget}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Dedicated Deep Forensic Findings: ChatGPT / OpenAI 11-File Privacy Export */}
              <div className="mt-10 rounded-lg border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
                  <div className="max-w-3xl">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-red-700">
                      Deep Forensic Audit · OpenAI / ChatGPT Export (11 Files · user-Xs2gL6pOpcKH16L8KkQYP0Du)
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-slate-900">
                      Key Evidence Uncovered in ChatGPT Account, Auth, Connector &amp; Billing Logs
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Primary verified discoveries from skiplarson11@gmail.com (Nov 19 – Dec 11, 2026), showing the
                      exact Mac OS Safari MFA purge, Cloudflare proxy connector installs, Microsoft Azure ASN token
                      overlaps, unrestricted org API policy, and ChatGPT Business workspace export exclusion.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                    Exhibit I · {OPENAI_CHATGPT_FORENSIC_FINDINGS.length} Verified Findings
                  </span>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {OPENAI_CHATGPT_FORENSIC_FINDINGS.map((finding) => (
                    <article
                      key={finding.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-red-700 tabular-nums">
                            {finding.timestampUtc}
                          </span>
                          <span className="font-medium text-slate-500">{finding.category}</span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-semibold text-slate-900">{finding.title}</h4>
                        <div className="mt-1 font-mono text-[11px] text-slate-600">
                          {finding.networkAttribution}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-700">{finding.summary}</p>
                        <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
                          {finding.forensicArtifacts.map((artifact) => (
                            <li key={artifact} className="font-mono text-[11px] leading-snug text-slate-800">
                              • {artifact}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-3 border-t border-slate-100 pt-2 font-mono text-[11px] text-slate-500">
                        Source: {finding.sourceFiles}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 02: Master Account, Carrier, IoT & Financial Compromise Matrix */}
          <section id="accounts-iot" className="border-t border-slate-200 bg-slate-50 py-12">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                    02. Compromised Infrastructure &amp; Similarity Matrix
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    Unified Account, Carrier, Developer, Surveillance &amp; Financial Ledger
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Every affected identity, hardware asset, developer portal, camera platform, and financial rail
                    mapped to its shared compromise pattern and federal subpoena target.
                  </p>
                </div>
              </div>

              {/* 02A. Separated Email-by-Email Breakdown */}
              <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      02A. Separated Email-by-Email Compromise Dossier (All 9 Addresses Isolated)
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">
                      Individual Attribution by Email Address — Apple IDs, Adult Gmail, Minor Family Link &amp;
                      +enterprise Alias
                    </h3>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
                    {EMAIL_GROUP_FILTERS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedEmailGroup(tab.id)}
                        className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedEmailGroup === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visibleEmailProfiles.map((em) => (
                    <article
                      key={em.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-slate-500">{em.group}</span>
                          <span
                            className={`font-mono font-semibold ${
                              em.severity === 'Critical' ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {em.severity}
                          </span>
                        </div>
                        <h4 className="mt-1 break-all font-mono text-sm font-bold text-slate-900">{em.email}</h4>
                        <div className="mt-0.5 text-xs font-medium text-slate-700">{em.ownerRole}</div>

                        <dl className="mt-3 space-y-2 border-t border-slate-200/80 pt-3 text-xs">
                          <div>
                            <dt className="font-semibold text-slate-900">Linked Hardware / Sessions</dt>
                            <dd className="mt-0.5 text-slate-700">{em.devicesLinked}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-slate-900">Developer, OAuth &amp; Admin Abuse</dt>
                            <dd className="mt-0.5 leading-relaxed text-slate-700">{em.developerAndOrgAbuse}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-slate-900">Financial &amp; Camera Links</dt>
                            <dd className="mt-0.5 leading-relaxed text-slate-700">{em.financialAndCameraLinks}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-2.5 text-[11px]">
                        <div className="font-mono text-slate-600">
                          <strong className="font-sans text-slate-900">Evidence: </strong>
                          {em.evidenceTrail}
                        </div>
                        <div className="text-slate-700">
                          <strong className="text-slate-900">Subpoena: </strong>
                          {em.subpoenaAction}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                  {MATRIX_FILTERS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMatrixFilter(cat)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        matrixFilter === cat
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full lg:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={matrixSearch}
                    onChange={(e) => setMatrixSearch(e.target.value)}
                    placeholder="Search email, carrier, camera, bank..."
                    className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* High-Density Investigation Table */}
              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr className="border-b border-slate-200">
                      <th className="px-4 py-3 font-semibold">Identifier / Asset</th>
                      <th className="px-4 py-3 font-semibold">Category &amp; Role</th>
                      <th className="px-4 py-3 font-semibold">Observed Compromise Vector</th>
                      <th className="px-4 py-3 font-semibold">Cross-Platform Similarity</th>
                      <th className="px-4 py-3 font-semibold">Subpoena Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredEntities.map((item) => (
                      <tr key={item.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-mono text-xs font-semibold text-slate-900">{item.identifier}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {item.platform} ·{' '}
                            <span
                              className={
                                item.severity === 'Critical'
                                  ? 'font-semibold text-red-700'
                                  : item.severity === 'High'
                                  ? 'font-semibold text-amber-700'
                                  : 'text-slate-700'
                              }
                            >
                              {item.severity} Priority
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <div className="font-medium text-slate-900">{item.category}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{item.role}</div>
                        </td>
                        <td className="px-4 py-3 leading-relaxed text-slate-700 max-w-xs">{item.observedVector}</td>
                        <td className="px-4 py-3 leading-relaxed text-slate-700 max-w-xs">{item.sharedPattern}</td>
                        <td className="px-4 py-3 leading-relaxed text-slate-600 max-w-xs">{item.subpoenaTarget}</td>
                      </tr>
                    ))}
                    {filteredEntities.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                          No compromised entities match your search or category filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Money Laundering, Subscription Mapping & Surveillance Architecture */}
              <div className="mt-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                    03. Cross-Platform Fraud &amp; Money Laundering Architecture
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    Subscription Mapping, Developer Accounts &amp; Multi-Bank / iTunes Fraud
                  </h2>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {FRAUD_VECTORS.map((fv) => (
                    <article
                      key={fv.id}
                      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="text-xs font-medium text-slate-500">{fv.platforms.join(' · ')}</div>
                        <h3 className="mt-1.5 text-base font-semibold text-slate-900">{fv.domain}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-700">{fv.mechanism}</p>
                      </div>
                      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs">
                        <div>
                          <span className="font-semibold text-slate-900">Financial / Billing Trail: </span>
                          <span className="text-slate-600">{fv.billingOrMoneyTrail}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">Corroborating Basis: </span>
                          <span className="text-slate-600">{fv.evidenceSummary}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Chronological Incident & Carrier Timeline */}
              <div className="mt-12 border-t border-slate-200 pt-10">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900">
                      Chronological Attack, Carrier &amp; Log Correlation Timeline
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Correlates physical device purchases, carrier SIM lockouts, unauthorized PC/Mac logins, and export
                      records.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                    {TIMELINE_FILTERS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTimelineFilter(cat)}
                        className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          timelineFilter === cat
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                  {filteredTimeline.map((ev) => (
                    <div key={ev.id} className="grid gap-3 p-4 sm:grid-cols-12 sm:items-start">
                      <div className="sm:col-span-3">
                        <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {ev.dateLabel}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {ev.category} ·{' '}
                          <span className={ev.severity === 'Critical' ? 'font-semibold text-red-700' : 'text-slate-600'}>
                            {ev.severity}
                          </span>
                        </div>
                      </div>
                      <div className="sm:col-span-6">
                        <div className="text-sm font-semibold text-slate-900">{ev.title}</div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{ev.detail}</p>
                      </div>
                      <div className="sm:col-span-3 sm:text-right">
                        <div className="font-mono text-[11px] font-medium text-slate-800">{ev.deviceOrAccount}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">{ev.sourceExhibit}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 04: Real Parsed Location History JSON Forensics */}
          <LocationForensics />

          {/* Section 05: Photographic & Log Exhibits + Investigator Supplemental Ledger */}
          <EvidenceExhibits onSupplementalChange={setSupplementalRecords} />

          {/* Section 06: Federal Subpoena & 18 U.S.C. § 2703(f) Preservation Matrix */}
          <section id="subpoena-guide" className="border-t border-slate-200 bg-white py-12">
            <div className="mx-auto max-w-[1200px] px-6">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                    06. Law Enforcement Action Plan
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    18 U.S.C. § 2703(f) Preservation &amp; Subpoena Checklist
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Immediate preservation targets for FBI IC3 / Cyber Crimes / Secret Service Financial Crimes Task
                    Force. Note that Google Drive/Photos trash retention is 30 days and Workspace audit logs generally
                    retain 6 months.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <ShieldAlert className="h-4 w-4 text-red-700" />
                  <span>Time-sensitive log preservation required</span>
                </div>
              </div>

              <div className="mt-6 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/40">
                {SUBPOENA_TARGETS.map((item) => (
                  <div key={item.provider} className="grid gap-4 p-5 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-3">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <FileCheck2 className="h-4 w-4 shrink-0 text-slate-700" />
                        <span className="text-sm">{item.provider}</span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{item.legalRationale}</p>
                    </div>
                    <div className="min-w-0 lg:col-span-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Target Identifiers
                      </div>
                      <p className="mt-1 font-mono text-xs leading-relaxed text-slate-800">{item.targetIdentifiers}</p>
                    </div>
                    <div className="min-w-0 lg:col-span-5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Specific Records to Request
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">{item.recordsRequested}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Federal Cyber &amp; Aerial Harassment Master Dossier · Consolidated Evidence Packet</span>
          <div className="no-print flex items-center gap-4">
            <button
              type="button"
              onClick={handleExportJson}
              className="font-medium text-slate-700 hover:text-slate-900 transition-colors"
            >
              Download Cyber JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-medium text-slate-700 hover:text-slate-900 transition-colors"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
