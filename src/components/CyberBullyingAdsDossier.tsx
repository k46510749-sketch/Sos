import { useMemo, useState } from 'react';
import {
  ADS_COOKIE_YOUTUBE_LAYERS,
  CONTACT_CALENDAR_CAMERA_VECTORS,
  CYBER_BULLYING_PATTERNS,
  IOS_VPN_CERT_INVESTIGATION,
  UPLOADED_14_FILES_AUDIT,
  UploadedAttachmentAuditRow,
} from '../data/cyberBullyingAdsData';
import { Lock, Search, ShieldAlert } from 'lucide-react';

const ATTACHMENT_CATEGORIES: Array<'All' | UploadedAttachmentAuditRow['category']> = [
  'All',
  'iOS Certificates & VPN Captures',
  'Ad-Tech & Browser Telemetry',
  'Scrubbed / Empty Export Anomaly',
  'Apple Legal & Transparency',
  'Developer & Video/GPU Tooling',
];

export default function CyberBullyingAdsDossier() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | UploadedAttachmentAuditRow['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAttachments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UPLOADED_14_FILES_AUDIT.filter((row) => {
      if (selectedCategory !== 'All' && row.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        row.fileName.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q) ||
        row.forensicSignificance.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="bg-slate-50">
      {/* Header / Briefing Summary */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            09. Cyber Bullying, IG/WhatsApp, School VPN &amp; Ad-Tech Infrastructure Investigation
          </p>
          <h1 className="mt-1.5 max-w-4xl text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Cyber Bullying, Contacts/Calendar Camera Exposure (iPhone, Facebook, Instagram, WhatsApp, Google), School VPN
            &amp; YouTube Ads Deep Dive
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
            Forensic breakdown explaining how cyber-bullying lockouts, iPhone Contacts + Calendar invitations, Instagram
            Accounts Center, and WhatsApp Linked Devices bridge to camera/audio visibility; how HTTP Client Hints (
            <span className="font-mono text-xs">Delegate-CH</span>), Meta Pixel/CAPI, YouTube telemetry, and OAuth
            connectors track sessions across phones; plus an exact cryptographic audit of your 13 uploaded iOS
            certificate screenshots (<span className="font-mono text-xs">IMG_4599–IMG_4611</span>) and suspected School /
            MDM VPN vectors.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Certificate Captures</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">13 Screenshots</div>
              <div className="mt-1 text-xs text-slate-600">
                AppleCare Signing Cert (11/10/25) · Root Chain OK
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Social / Messaging Vectors</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">5 Ecosystems</div>
              <div className="mt-1 text-xs text-slate-600">
                Apple · Facebook · Instagram · WhatsApp · Google
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Scrubbed History Exports</div>
              <div className="mt-1 font-mono text-xl font-bold text-red-700 tabular-nums">0 Rows Found</div>
              <div className="mt-1 text-xs text-slate-600">
                3 iCloud CSVs · support_history · Google My Activity
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-medium text-slate-500">Background Trackers &amp; OAuth</div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">6 Telemetry Layers</div>
              <div className="mt-1 text-xs text-slate-600">
                Delegate-CH · GA4 · YouTube · Meta CAPI · AI OAuth
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section E (Top-priority addition): School VPN, MDM & AppleCare Certificate Forensics */}
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-[1200px] px-6 space-y-6">
          <div className="rounded-lg border border-red-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                  09A. Suspected School VPN, MDM Profiles &amp; iOS Certificate Forensics (IMG_4599–IMG_4611)
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                  {IOS_VPN_CERT_INVESTIGATION.verdictHeadline}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  {IOS_VPN_CERT_INVESTIGATION.verdictExplanation}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 font-mono text-xs font-semibold text-red-800 shrink-0">
                <Lock className="h-4 w-4 text-red-700" />
                <span>Remote OTA / Re-Push Audit</span>
              </div>
            </div>

            {/* Why Deleting the VPN Makes It Come Right Back */}
            <div className="mt-6">
              <div className="border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                  Why Deleting the VPN Makes It Come Right Back (4 iOS Persistence Loops)
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Even when Apple PKI signed the outer `.mobileconfig` wrapper, remote APNs/MDM check-ins, ADE serial
                  locks, `NEVPNManager` apps, and iCloud Keychain/Backup restore deleted VPN configs automatically.
                </p>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {IOS_VPN_CERT_INVESTIGATION.persistenceLoops.map((loop) => (
                  <article key={loop.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">{loop.mechanismTitle}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{loop.howItReinstalls}</p>
                    <p className="mt-2.5 border-t border-slate-200 pt-2 text-[11px] leading-relaxed text-slate-600">
                      <strong className="text-slate-900">Your Case Correlation: </strong>
                      {loop.artifactCorrelation}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* 5-Step Stop-It-From-Coming-Back Eradication Sequence */}
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                5-Step &ldquo;Stop It From Coming Back&rdquo; Eradication Protocol
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-5">
                {IOS_VPN_CERT_INVESTIGATION.permanentRemovalProtocol.map((s) => (
                  <div key={s.step} className="rounded-md border border-slate-200 bg-white p-3">
                    <div className="font-mono text-[11px] font-bold text-red-700 tabular-nums">STEP 0{s.step}</div>
                    <h4 className="mt-1 text-xs font-semibold text-slate-900">{s.title}</h4>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">{s.exactAction}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified X.509 Table */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Certificate &amp; Role</th>
                    <th className="py-2 pr-3 font-semibold">Serial &amp; Validity</th>
                    <th className="py-2 pr-3 font-semibold">Key / OID / Revocation URI</th>
                    <th className="py-2 font-semibold">Forensic Determination</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {IOS_VPN_CERT_INVESTIGATION.certificateChainAudit.map((cert) => (
                    <tr key={cert.id} className="align-top">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-900">{cert.role}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-800">{cert.commonName}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">Issuer: {cert.issuerName}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] tabular-nums">
                        <div className="font-semibold text-slate-900">SN: {cert.serialNumber}</div>
                        <div className="mt-1 text-slate-700">From: {cert.validFrom}</div>
                        <div className="text-slate-700">To: {cert.validTo}</div>
                      </td>
                      <td className="py-3 pr-3 text-[11px] text-slate-700">
                        <div className="font-medium text-slate-900">{cert.keyAndSignature}</div>
                        <div className="mt-1 font-mono text-slate-600">{cert.purposeOrUsage}</div>
                        <div className="mt-1 font-mono text-slate-600 break-all">{cert.ocspOrCrlUri}</div>
                        <div className="mt-1 font-mono text-[10px] text-slate-500 break-all">
                          SHA-256: {cert.sha256Fingerprint}
                        </div>
                      </td>
                      <td className="py-3 text-xs leading-relaxed text-slate-700">{cert.forensicMeaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* How School VPN / MDM Works & Where to Inspect */}
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              {IOS_VPN_CERT_INVESTIGATION.schoolVpnAndMdmVectors.map((vpn) => (
                <article key={vpn.id} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{vpn.vectorTitle}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{vpn.technicalMechanism}</p>
                    <p className="mt-2 rounded border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800">
                      <strong className="text-red-700">What It Controls / Exposes: </strong>
                      {vpn.whatItRevealsOrControls}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-slate-200 pt-2.5 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Exact Screen to Inspect / Remove: </strong>
                    {vpn.howToVerifyOnIphone}
                  </div>
                </article>
              ))}
            </div>

            {/* Exhibit Strip for Uploaded Certificate Captures */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Key Captured Screens from Uploaded Batch (IMG_4599 – IMG_4611)
                </h3>
                <span className="font-mono text-[11px] text-slate-500">
                  13 Total Screenshots Logged in Evidence Chain
                </span>
              </div>
              <div className="mt-3 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                {IOS_VPN_CERT_INVESTIGATION.certificateGallery.map((img) => (
                  <figure key={img.id} className="overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                    <div className="flex h-40 items-center justify-center bg-slate-900/5 p-1.5">
                      <img
                        src={img.assetPath}
                        alt={img.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <figcaption className="border-t border-slate-200 bg-white p-2">
                      <div className="font-mono text-[10px] font-semibold text-slate-900 leading-tight">{img.title}</div>
                      <div className="mt-0.5 text-[10px] text-slate-600 leading-snug">{img.caption}</div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section B: Cyber Bullying & Coordinated Harassment Vectors */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              09B. Cyber Bullying &amp; Coordinated Harassment Mechanics
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Lockout Isolation, Instagram/WhatsApp Harassment &amp; Export Scrubbing Evidence
            </h2>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {CYBER_BULLYING_PATTERNS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-5"
              >
                <div>
                  <div className="font-mono text-[11px] font-semibold text-red-700">
                    {item.legalClassification}
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-slate-900">{item.patternTitle}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{item.harassmentMethod}</p>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
                  <strong className="text-slate-900">Measured Evidence: </strong>
                  {item.evidenceAndMetrics}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Contacts + Calendar -> Camera Exposure (Apple, Facebook, Instagram, WhatsApp, Google) */}
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              09C. Cross-Platform Contacts + Calendar -&gt; Camera &amp; Messaging Exposure
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              How Contacts &amp; Calendar Bridge to Camera / Video Visibility (iPhone, Facebook, Instagram, WhatsApp &amp; Google)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Isolates how external contacts or compromised platform admins bridge phonebook sync, calendar/invite links,
              Linked Devices (`Companion Mode`), and shared Home rosters into live camera, video-call, and surveillance
              exposure across all five ecosystems.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {CONTACT_CALENDAR_CAMERA_VECTORS.map((vec) => (
              <article key={vec.id} className="rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <h3 className="text-lg font-semibold text-slate-900">{vec.title}</h3>
                  <span className="font-mono text-xs font-semibold text-red-700">{vec.ecosystem}</span>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-3">
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      1. Contact Graph &amp; Handle Discovery
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{vec.contactBridge}</p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      2. Calendar &amp; Invite Link Trigger
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{vec.calendarTrigger}</p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                      3. Camera, Video &amp; Multi-Device Exposure
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{vec.cameraAndAudioSurface}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-3 text-xs sm:flex-row sm:justify-between">
                  <div>
                    <strong className="text-slate-900">Immediate Lockdown: </strong>
                    <span className="text-slate-700">{vec.remediationSteps}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 shrink-0 sm:max-w-xs sm:text-right">
                    {vec.supportingArtifacts}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section D: Deep Dive into Ads, Cookies, Client Hints, Meta CAPI & YouTube Background Connectors */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              09D. Ads, Cookies, Client Hints, Meta CAPI &amp; YouTube Background Connectors
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              How Ads, Cookies, HTTP Delegate-CH, YouTube &amp; Meta Connectors Track Identity Across Devices
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Even when you clear browser cookies or switch phones, modern ad exchanges, Meta CAPI, WhatsApp APNs push
              tokens, and background OAuth connectors correlate hardware hints, GA4 tags, and playback heartbeats.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {ADS_COOKIE_YOUTUBE_LAYERS.map((layer) => (
              <article
                key={layer.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-5"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{layer.layer}</div>
                  <div className="mt-1 font-mono text-[11px] font-semibold text-red-700 break-all">
                    {layer.domainOrIdentifier}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">{layer.mechanism}</p>
                  <div className="mt-3 rounded-md border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800">
                    <strong className="text-slate-900">Artifact Proof: </strong>
                    {layer.forensicProofInUploads}
                  </div>
                </div>
                <div className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                  <strong className="text-slate-900">Mitigation / Subpoena: </strong>
                  {layer.mitigationOrSubpoena}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Forensic Audit of All Uploaded Attachments & Certificate Captures */}
      <section className="bg-slate-50 py-10">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                09E. Complete Forensic Inventory of Uploaded Legal, Developer, Cert &amp; Telemetry Files
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                Evidence Attachment Audit (13 Cert Screenshots + {UPLOADED_14_FILES_AUDIT.length} Legal, Snapshot &amp;
                Telemetry Entries)
              </h2>
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search file, AppleCare, Delegate-CH..."
                className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {ATTACHMENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {filteredAttachments.map((row) => (
              <div key={row.id} className="grid gap-4 p-5 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <ShieldAlert className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{row.category}</span>
                  </div>
                  <h3 className="mt-1 font-mono text-xs font-semibold text-slate-900 break-words">
                    {row.fileName}
                  </h3>
                </div>
                <div className="min-w-0 lg:col-span-4 text-xs leading-relaxed text-slate-700">{row.summary}</div>
                <div className="min-w-0 lg:col-span-4 text-xs leading-relaxed text-slate-800">
                  <strong className="text-slate-900">Case Relevance: </strong>
                  {row.forensicSignificance}
                </div>
              </div>
            ))}
            {filteredAttachments.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">
                No uploaded attachment records match your search filter.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
