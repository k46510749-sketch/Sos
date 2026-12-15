import { useEffect, useMemo, useState } from 'react';
import {
  HEALTH_ARTIFACTS_CUSTODY,
  HEALTH_PLATFORM_EVIDENCE,
  HealthPlatformId,
  NOV_28_KILL_CHAIN,
} from '../data/healthData';
import { HEALTH_BLUETOOTH_INVESTIGATION } from '../data/cyberForensicsData';
import {
  Activity,
  AlertTriangle,
  Download,
  FileCheck2,
  HeartPulse,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

interface SymptomLogEntry {
  id: string;
  date: string;
  time: string;
  platformOrSource: string;
  heartRateOrMetric: string;
  symptomAndContext: string;
}

const HEALTH_SYMPTOM_STORAGE_KEY = 'federal_dossier_health_symptoms_v1';

const PLATFORM_FILTER_TABS: Array<{ id: 'all' | HealthPlatformId; label: string }> = [
  { id: 'all', label: 'All 4 Platforms' },
  { id: 'google', label: 'Google' },
  { id: 'apple', label: 'Apple' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'chatgpt', label: 'ChatGPT / OpenAI' },
];

export default function HealthDossier() {
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | HealthPlatformId>('all');
  const [symptomLogs, setSymptomLogs] = useState<SymptomLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HEALTH_SYMPTOM_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [date, setDate] = useState('2026-11-28');
  const [time, setTime] = useState('13:38');
  const [platformOrSource, setPlatformOrSource] = useState('Apple Watch / HealthKit');
  const [heartRateOrMetric, setHeartRateOrMetric] = useState('');
  const [symptomAndContext, setSymptomAndContext] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(HEALTH_SYMPTOM_STORAGE_KEY, JSON.stringify(symptomLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [symptomLogs]);

  const visiblePlatforms = useMemo(() => {
    if (selectedPlatform === 'all') return HEALTH_PLATFORM_EVIDENCE;
    return HEALTH_PLATFORM_EVIDENCE.filter((p) => p.id === selectedPlatform);
  }, [selectedPlatform]);

  function handleAddSymptom(e: React.FormEvent) {
    e.preventDefault();
    if (!symptomAndContext.trim()) return;
    setSymptomLogs((prev) => [
      {
        id: `hlth-${Date.now()}`,
        date,
        time: time || '—',
        platformOrSource,
        heartRateOrMetric: heartRateOrMetric.trim() || 'Not specified',
        symptomAndContext: symptomAndContext.trim(),
      },
      ...prev,
    ]);
    setHeartRateOrMetric('');
    setSymptomAndContext('');
  }

  function handleExportHealthJson() {
    const payload = {
      dossierTitle: 'Separated Health, Biometric & Medical Portal Forensic Dossier',
      generatedAt: new Date().toISOString(),
      separatedPlatformEvidence: HEALTH_PLATFORM_EVIDENCE,
      nov28HealthConnectorKillChain: NOV_28_KILL_CHAIN,
      appleWatchAndHealthKitBoundary: HEALTH_BLUETOOTH_INVESTIGATION,
      artifactChainOfCustody: HEALTH_ARTIFACTS_CUSTODY,
      investigatorSymptomAndSleepLogs: symptomLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'health-biometrics-4platform-dossier.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-slate-50">
      {/* Executive Header */}
      <section className="bg-white pb-10 pt-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                Separate Dossier 07 · Cross-Platform Health, Biometric &amp; EHR Exposure Audit
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                Health, Biometrics &amp; Medical Portal Evidence Across Google, Apple, Microsoft &amp; ChatGPT
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-700">
                Isolates every verified health-data exposure, active HealthKit / Apple Health connector, EHR credential
                leak, and automated cloud interaction across all four ecosystems—while maintaining strict scientific and
                judicial accuracy on what iPhone / Apple Watch sensors can and cannot physically do.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleExportHealthJson}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Export Health JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Health Dossier
              </button>
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">OpenAI Health Connectors</div>
              <div className="mt-1 font-mono text-2xl font-bold text-red-700 tabular-nums">3 Active (R/W)</div>
              <div className="mt-1 text-xs text-slate-600">
                Olympic · Apple Health · Health (Nov 28, 13:38 UTC)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Google EHR &amp; Health Vault</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">OnPatient + Fit</div>
              <div className="mt-1 text-xs text-slate-600">
                2 OnPatient logins in Chrome Sync + Google Health HTML
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Apple Watch / Shortcuts Surface</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">57 Samples + Admin</div>
              <div className="mt-1 text-xs text-slate-600">
                BackgroundShortcutRunner +enterprise (2FA: No)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Microsoft ASN Interaction</div>
              <div className="mt-1 font-mono text-2xl font-bold text-red-700 tabular-nums">9.129.55.52 (+43m)</div>
              <div className="mt-1 text-xs text-slate-600">
                Python/3.13 aiohttp logout after Health &amp; Passkeys
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-[1200px] px-6 space-y-8">
          {/* 01. Separated 4-Platform Evidence Matrix */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  01. Separated Platform Health &amp; Biometric Evidence
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Google · Apple · Microsoft · ChatGPT / OpenAI — Isolated Health Records
                </h2>
              </div>

              <div className="no-print flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
                {PLATFORM_FILTER_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedPlatform(tab.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedPlatform === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {visiblePlatforms.map((plat) => (
                <article
                  key={plat.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/60 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{plat.platformName}</h3>
                      <p className="text-xs text-slate-600">{plat.subtitle}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-red-700 shrink-0">
                      {plat.severity} Priority · Separated Record
                    </span>
                  </div>

                  <div className="mt-4 grid gap-5 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Accounts, Endpoints &amp; Connector IDs
                        </div>
                        <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-900">
                          {plat.accountsAndEndpoints.map((acc) => (
                            <li key={acc} className="leading-snug">
                              • {acc}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="border-t border-slate-200 pt-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Developer / Auth Surface Overlap
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">{plat.developerAndAuthOverlap}</p>
                      </div>
                    </div>

                    <div className="space-y-3 lg:col-span-5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Verified Health, Sensor &amp; EHR Evidence
                      </div>
                      <ul className="space-y-2 text-xs leading-relaxed text-slate-800">
                        {plat.verifiedHealthAndBiometricFindings.map((finding) => (
                          <li key={finding} className="rounded border border-slate-200 bg-white p-2.5">
                            {finding}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 lg:col-span-3">
                      <div className="rounded-md border border-slate-200 bg-white p-3.5 text-xs">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Source Exhibits &amp; Dates
                        </div>
                        <p className="mt-1 font-mono text-[11px] leading-relaxed text-slate-800">
                          {plat.sourceFilesAndDates}
                        </p>
                      </div>
                      <div className="rounded-md border border-red-200 bg-red-50/40 p-3.5 text-xs">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-red-800">
                          Subpoena &amp; Clinical Action
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-800">{plat.subpoenaAndClinicalNextSteps}</p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 02. Nov 28 Health Connector + Passkey + Microsoft ASN Kill-Chain */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  02. Exact Nov 28, 2026 Cross-Platform Correlation (OpenAI + Apple Health + Microsoft ASN)
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  111-Minute Sequence: Finances → 3 Health Connectors → Dual Passkeys → Python aiohttp Client
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-red-700 shrink-0">
                <Activity className="h-4 w-4" />
                <span>is_read_only: false · auth_status: ACTIVE</span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Timestamp (UTC)</th>
                    <th className="py-2 pr-3 font-semibold">Network / Source</th>
                    <th className="py-2 pr-3 font-semibold">Observed Action &amp; ID</th>
                    <th className="py-2 font-semibold">Forensic Significance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {NOV_28_KILL_CHAIN.map((step) => (
                    <tr key={step.timestampUtc} className="align-top">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-red-700 tabular-nums whitespace-nowrap">
                        {step.timestampUtc}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-800">{step.actorOrNetwork}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-900">{step.action}</div>
                        <div className="font-mono text-[11px] text-slate-500">{step.artifactId}</div>
                      </td>
                      <td className="py-2.5 text-slate-700">{step.forensicSignificance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 03. Hardware-Accurate Apple Watch / HealthKit / Physiology Boundary */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  03. Judicial &amp; Hardware Technical Boundary (Apple Watch · HealthKit · Wi-Fi · BLE)
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  What Compromised Health / Developer Apps Can vs. Cannot Physically Trigger on the Body
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 shrink-0">
                <HeartPulse className="h-4 w-4 text-red-700" />
                <span>Evidentiary Precision Standard</span>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {HEALTH_BLUETOOTH_INVESTIGATION.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{item.vector}</h3>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        item.capabilityStatus === 'Technically Possible'
                          ? 'text-red-700'
                          : item.capabilityStatus === 'Partial / Indirect'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                      }`}
                    >
                      Verdict: {item.capabilityStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{item.mechanism}</p>
                  <div className="mt-2 grid gap-3 border-t border-slate-200/80 pt-2 text-xs md:grid-cols-2">
                    <div>
                      <span className="font-semibold text-slate-900">Evidence / Technical Boundary: </span>
                      <span className="text-slate-600">{item.evidenceOrBoundary}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Forensic / Clinical Action: </span>
                      <span className="text-slate-600">{item.forensicAction}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 04. Artifact Chain-of-Custody Audit */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <FileCheck2 className="h-4 w-4 text-slate-700" />
              <h2 className="text-lg font-semibold text-slate-900">
                04. Health &amp; Reference File Chain-of-Custody Classification
              </h2>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {HEALTH_ARTIFACTS_CUSTODY.map((item) => (
                <div key={item.fileName} className="rounded-md border border-slate-200 bg-slate-50/70 p-4 text-xs">
                  <div className="font-mono font-semibold text-slate-900">{item.fileName}</div>
                  <div className="mt-0.5 font-medium text-red-700">
                    {item.classification} · {item.platform}
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-700">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 05. Interactive Biometric / Symptom / Sleep Disruption Ledger */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <ShieldAlert className="h-4 w-4 text-red-700" />
                  <span>05. Clinical &amp; Biometric Correlation Log</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Log Heart-Rate Spikes, HealthKit Anomalies &amp; Sleep-Disruption Events
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Record timestamped Apple Watch heart-rate readings, forged HealthKit entries, or physical fatigue /
                  sweating episodes alongside concurrent helicopter passes or cyber lockouts.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                {symptomLogs.length} logged entries
              </span>
            </div>

            <form onSubmit={handleAddSymptom} className="no-print mt-4 grid gap-3 sm:grid-cols-12">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2 font-mono text-xs sm:col-span-2"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2 font-mono text-xs sm:col-span-2"
              />
              <select
                value={platformOrSource}
                onChange={(e) => setPlatformOrSource(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
              >
                <option value="Apple Watch / HealthKit">Apple Watch / HealthKit</option>
                <option value="Google Fit / OnPatient">Google Fit / OnPatient</option>
                <option value="ChatGPT Health Connector">ChatGPT Health Connector</option>
                <option value="Microsoft Session Window">Microsoft Session Window</option>
                <option value="6th-Fl Helicopter Sleep Impact">6th-Fl Helicopter Sleep Impact</option>
              </select>
              <input
                type="text"
                value={heartRateOrMetric}
                onChange={(e) => setHeartRateOrMetric(e.target.value)}
                placeholder="BPM / Metric (e.g. 132 BPM)"
                className="rounded-md border border-slate-200 px-3 py-2 font-mono text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={symptomAndContext}
                onChange={(e) => setSymptomAndContext(e.target.value)}
                placeholder="Describe symptom, unrecognized Health sourceBundleIdentifier, or concurrent alert..."
                className="rounded-md border border-slate-200 px-3 py-2 text-xs sm:col-span-3"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 sm:col-span-1"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            {symptomLogs.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-100 border-t border-slate-200 text-xs">
                {symptomLogs.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-4 py-2.5">
                    <div>
                      <span className="font-mono font-semibold text-slate-900">
                        {entry.date} · {entry.time}
                      </span>{' '}
                      · <span className="font-semibold text-red-700">{entry.platformOrSource}</span> ·{' '}
                      <span className="font-mono text-slate-800">{entry.heartRateOrMetric}</span>
                      <p className="mt-0.5 text-slate-600">{entry.symptomAndContext}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSymptomLogs(symptomLogs.filter((i) => i.id !== entry.id))}
                      aria-label={`Remove health entry ${entry.date}`}
                      className="no-print rounded p-1 text-slate-400 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50/50 p-3 text-xs text-slate-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Tip: Export your raw Apple Health <span className="font-mono">export.xml</span> from the Health app
                  and check any heart-rate or sleep record whose <span className="font-mono">sourceName</span> is not
                  your physical Apple Watch or iPhone.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
