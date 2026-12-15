import { SeverityLevel } from './dossierData';

export type HealthPlatformId = 'google' | 'apple' | 'microsoft' | 'chatgpt';

export interface HealthPlatformEvidence {
  id: HealthPlatformId;
  platformName: string;
  subtitle: string;
  severity: SeverityLevel;
  accountsAndEndpoints: string[];
  verifiedHealthAndBiometricFindings: string[];
  developerAndAuthOverlap: string;
  sourceFilesAndDates: string;
  subpoenaAndClinicalNextSteps: string;
}

export interface Nov28HealthKillChainStep {
  timestampUtc: string;
  actorOrNetwork: string;
  action: string;
  artifactId: string;
  forensicSignificance: string;
}

export interface HealthArtifactCustodyItem {
  fileName: string;
  classification: 'Victim Health Export' | 'OpenAI / ChatGPT Health Telemetry' | 'Pending Local iPhone Upload' | 'Non-Victim Public / Web Artifact';
  platform: string;
  summary: string;
}

export const HEALTH_PLATFORM_EVIDENCE: HealthPlatformEvidence[] = [
  {
    id: 'google',
    platformName: 'Google (Fit / Takeout · Chrome OnPatient EHR · Location Sleep Logs)',
    subtitle: 'Medical Portal Exposure, Google Health Export & Nighttime Geolocation Correlation',
    severity: 'Critical',
    accountsAndEndpoints: [
      'k46510749@gmail.com (Profile "K" · Chrome Sync · Windows PC Jun 29–Jul 7 & Mac OS Safari Jul 23–24)',
      'skiplarson11@gmail.com · pmackmanog55@gmail.com',
      'onpatient.com EHR logins: mackenzypaul@icloud.com & mackenzypaul.com',
    ],
    verifiedHealthAndBiometricFindings: [
      'My_health_data_b89feb4d: Google Data Export Archive Contents HTML reference for exported Google Fit / Fitbit health data.',
      'Chrome_Passwords_b4c046bb.csv: Saved credentials for OnPatient (https://onpatient.com/ — DrChrono patient medical/EHR portal) under two username variants sharing an Apple-generated password triplet.',
      'location-history_032f0f18.json & Google_Cloud_Data_Audit_b7320161: Nighttime & early-morning location/Personal Safety sharing surfaces across Maps, Messages, Find Hub, and Family Link remain active even when Maps Timeline is toggled off.',
      'sub-saharan_42414d15.html: Saved AHA Journals 404 error page (Circulation DOI 10.1161/CIR.0000000000001303) — separated cleanly as a non-diagnostic web page rather than medical telemetry.',
    ],
    developerAndAuthOverlap:
      'Any unrecognized desktop session holding Google OAuth / Chrome Sync cookies on k46510749@gmail.com (Windows PC Jun 29–Jul 7; Mac OS Safari Jul 23–24) gained direct access to saved OnPatient EHR credentials alongside Google Fit/Takeout archives.',
    sourceFilesAndDates:
      'My_health_data_b89feb4d · Chrome_Passwords_b4c046bb.csv (rows 15–16) · Google_Cloud_Data_Audit_b7320161 · location-history_032f0f18.json',
    subpoenaAndClinicalNextSteps:
      'Subpoena Google LLC (LERS) for Google Fit / Takeout access IPs & Chrome Sync session tokens (Jun 29–Jul 24); subpoena OnPatient / DrChrono for EHR portal access logs; reset OnPatient password immediately.',
  },
  {
    id: 'apple',
    platformName: 'Apple (HealthKit · Apple Watch · BackgroundShortcutRunner · +enterprise Admin)',
    subtitle: 'iOS / WatchOS Biometric Read-Write Surface, Shortcuts SQLite & Hardware Boundaries',
    severity: 'Critical',
    accountsAndEndpoints: [
      'mackenzypaul@icloud.com · paul.j24@icloud.com · skiplarosn11@gmail.com',
      'mackenzypaul+enterprise@icloud.com (Admin · 2FA: No · Joined 2026-11-09 22:33)',
      'iPhone18,5 (iPhone OS 27.0.1 Build 24A446) · 3x iPhone XR · iPhone 17e · iPhone 16e',
    ],
    verifiedHealthAndBiometricFindings: [
      'Health_7161f840: Apple Health export summary confirming tracked step counts, active energy burned, walking-running distance, and app/sensor permissions.',
      'Paste_December_13__2026_-_10_01PM_0fe5bf78: Dec 3, 2026 microstackshot on iPhone18,5 logs BackgroundShortcutRunner (57 samples, 1,384.47 uWh) via UNKNOWN [88, 142] executing WorkflowKit/ToolKit SQLite alongside installd/lsd app registrations (distinct from the 1.07 GB mobileassetd / Apple Foundation Models download).',
      'App_Privacy_Report_v4_2026-12-04T12_36_26.ndjson & Apple_Intelligence_Report.json: Referenced as file:///var/mobile/Library/SMS/Attachments/... paths; ready for browser upload in Dossier 04 to extract exact HealthKit/sensor bundle IDs.',
      'Hardware/Physiological Boundary: An Apple Developer / TestFlight / Shortcuts workflow can read HealthKit metrics, inject forged HKQuantitySample heart-rate records, trigger jarring Watch Taptic vibrations, or heat the Watch case via continuous BLE/GPS drain—but optical PPG LEDs and BLE radios CANNOT electrically force human sweat glands or cardiac rhythm.',
    ],
    developerAndAuthOverlap:
      'Xcode 26 developer artifacts plus the 2FA-disabled mackenzypaul+enterprise@icloud.com Admin seat (god_2026-11-09_a5f80993.csv) create the exact MDM/provisioning surface capable of authorizing WatchOS/iOS companion apps or Health-linked Shortcuts.',
    sourceFilesAndDates:
      'Health_7161f840 · god_2026-11-09_a5f80993.csv (Nov 9, 2026) · Paste_Dec_13 iPhone18,5 Stackshot (Dec 3, 2026) · Xcode_26_Release_Notes',
    subpoenaAndClinicalNextSteps:
      'Export raw Apple Health XML and audit sourceBundleIdentifier on anomalous heart-rate spikes; check Settings > General > VPN & Device Management & Shortcuts > Automation; obtain medical evaluation documenting sleep deprivation / stress.',
  },
  {
    id: 'microsoft',
    platformName: 'Microsoft (Azure ASNs 9.129.55.52 & 13.83.237.187 · Windows PC · Live)',
    subtitle: 'Headless Python Client Executing Within Minutes of Health Connector & Passkey Events',
    severity: 'Critical',
    accountsAndEndpoints: [
      'IP 9.129.55.52 · ASN: Microsoft Corporation (Des Moines, US) · Python/3.13 aiohttp/3.14.4',
      'IP 13.83.237.187 · ASN: Microsoft Corporation (San Jose, US) · OAuth token_issued',
      'Unrecognized Windows PC (Jun 29–Jul 7, 2026) · account.live.com (Chrome_Passwords_b4c046bb.csv)',
    ],
    verifiedHealthAndBiometricFindings: [
      'Nov 28, 2026 14:21:48 UTC: Exactly 43 minutes after three write-capable Health/Apple Health connectors were enabled in ChatGPT and 3 minutes after two passkey_creation_started events (14:18:52/59 UTC), a headless script at Microsoft Corp ASN 9.129.55.52 (User-Agent: Python/3.13 aiohttp/3.14.4) executed logout_user_session.',
      'Dec 11, 2026 01:03:42 UTC: One second after the victim authenticated on AT&T mobile (01:03:41 UTC), Microsoft Corp ASN 13.83.237.187 triggered token_issued for client app_VobLQkaUJ26fhfjugJVuGSEt.',
      'June 29–July 7, 2026: Unrecognized Windows PC session hijacked Google k46510749@gmail.com (housing OnPatient EHR & Google Fit/Takeout) during the Boost Mobile SOS Mode cellular lockout.',
      'Chain-of-Custody Separation: Uploaded files 213460_5046d11d.pdf and 213460-1_5046d11d.pdf are public 1998 DOJ antitrust testimony PDFs (U.S. v. Microsoft Corp., Prof. Edward W. Felten) and are excluded from victim breach claims.',
    ],
    developerAndAuthOverlap:
      'Proves programmatic automation hosted on Microsoft Corporation cloud infrastructure (Python aiohttp) interacting with the victim’s account tokens immediately surrounding Health connector enrollment, passkey starts, and mobile logins.',
    sourceFilesAndDates:
      'personal_info_0ea6e742.json (Nov 28 14:21:48 UTC & Dec 11 01:03:42 UTC) · user_authentications-1_a39a00d3.csv · Recent_security_activity_2a7e0e27',
    subpoenaAndClinicalNextSteps:
      'Serve Microsoft Legal Compliance for Azure VM/container/App Service tenant ownership of 9.129.55.52 (2026-11-28 14:21:48 UTC) and 13.83.237.187 (2026-12-11 01:03:42 UTC), plus account.live.com sign-in logs.',
  },
  {
    id: 'chatgpt',
    platformName: 'ChatGPT / OpenAI (3 Write-Capable Health & Apple Health Connectors)',
    subtitle: 'Active Non-Read-Only Health Connectors Installed Nov 28, 2026 + Business Workspace Blind Spot',
    severity: 'Critical',
    accountsAndEndpoints: [
      'skiplarson11@gmail.com · user-Xs2gL6pOpcKH16L8KkQYP0Du · org-KNTjNJHvi15EIjfUemz57iqC',
      'Connector 1: health ("Olympic") — is_read_only: false · auth_status: ACTIVE',
      'Connector 2: Apple Health — is_read_only: false · auth_status: ACTIVE',
      'Connector 3: health (plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac) — is_read_only: false · ACTIVE',
    ],
    verifiedHealthAndBiometricFindings: [
      'Nov 28, 2026 13:38:05 UTC: First-party connector "health" (display_name: "Olympic", "Explore your health data") added with auth_status: ACTIVE and is_read_only: false.',
      'Nov 28, 2026 13:38:13 UTC: Connector "Apple Health" ("Explore your health and fitness data") added with auth_status: ACTIVE and is_read_only: false.',
      'Nov 28, 2026 13:38:19 UTC: Third health connector (plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac) added within a 14-second burst, 68 minutes after Finances ("Ledger") was added at 12:30:34 UTC.',
      'Export Blind Spot & 4-Day Expiry: report_837e77a7.html states both "The data download report will remain available to you for 4 days" and "This export excludes data in ChatGPT Business workspaces", while org-KNTjNJHvi15EIjfUemz57iqC enforces api_key_creation_policy: "ALLOW_ALL".',
    ],
    developerAndAuthOverlap:
      'Occurs 9 days after the Nov 19 Mac OS Safari password reset deleted 3 iOS push-auth MFA devices, and 43 minutes before Microsoft ASN 9.129.55.52 (Python aiohttp) closed a session—followed Dec 5 by Cloudflare proxy logins installing 1Password Dev Tools, PayPal, and gmail.modify.',
    sourceFilesAndDates:
      'history_aeeb61d5.json (12:30–13:38 UTC) · snapshot_341fc276.json · personal_info_0ea6e742.json · report_837e77a7.html',
    subpoenaAndClinicalNextSteps:
      'Immediately revoke all 3 Health/Apple Health connectors inside ChatGPT Settings > Apps & Connectors; subpoena OpenAI LLC for OAuth scopes, Health query audit logs, API key usage, and omitted ChatGPT Business workspace data.',
  },
];

export const NOV_28_KILL_CHAIN: Nov28HealthKillChainStep[] = [
  {
    timestampUtc: '2026-11-28 12:30:34 UTC',
    actorOrNetwork: 'OpenAI Connector Registry (history_aeeb61d5.json)',
    action: 'Installed Finances ("Ledger") Connector (is_read_only: false, ACTIVE)',
    artifactId: 'plugin_connector_1p / Finances',
    forensicSignificance: 'Arms live financial data connector 68 minutes prior to the health-connector burst.',
  },
  {
    timestampUtc: '2026-11-28 13:38:05 UTC',
    actorOrNetwork: 'OpenAI Connector Registry (history_aeeb61d5.json)',
    action: 'Installed Health ("Olympic") Connector (is_read_only: false, ACTIVE)',
    artifactId: 'health · Olympic',
    forensicSignificance: 'First of three health/biometric connectors linked to account user-Xs2gL6pOpcKH16L8KkQYP0Du.',
  },
  {
    timestampUtc: '2026-11-28 13:38:13 UTC',
    actorOrNetwork: 'OpenAI Connector Registry (history_aeeb61d5.json)',
    action: 'Installed Apple Health Connector (is_read_only: false, ACTIVE)',
    artifactId: 'Apple Health · Explore health & fitness',
    forensicSignificance: 'Directly bridges iPhone/Apple Watch HealthKit telemetry into ChatGPT connector layer.',
  },
  {
    timestampUtc: '2026-11-28 13:38:19 UTC',
    actorOrNetwork: 'OpenAI Connector Registry (snapshot_341fc276.json)',
    action: 'Installed 3rd Health Connector (is_read_only: false, ACTIVE)',
    artifactId: 'plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac',
    forensicSignificance: 'Completes 14-second burst enabling 3 active, non-read-only Health connectors simultaneously.',
  },
  {
    timestampUtc: '2026-11-28 14:18:52 & :59 UTC',
    actorOrNetwork: 'Cablevision Brooklyn IPv6 (2600:4808:5855:4500:ecf7:df00:81b:da07)',
    action: 'Dual passkey_creation_started Events',
    artifactId: '6b0ae2cca338... & 6b0ae2d3531c...',
    forensicSignificance: 'Two WebAuthn/passkey enrollments initiated 40 minutes after Health/Apple Health activation.',
  },
  {
    timestampUtc: '2026-11-28 14:21:48 UTC',
    actorOrNetwork: '9.129.55.52 · Microsoft Corp ASN AS8075 (Des Moines, US)',
    action: 'Headless Python/3.13 aiohttp/3.14.4 Client Executed logout_user_session',
    artifactId: 'User-Agent: Python/3.13 aiohttp/3.14.4',
    forensicSignificance: 'Automated Microsoft Azure-hosted script interacts with the session 3 minutes after passkey starts.',
  },
];

export const HEALTH_ARTIFACTS_CUSTODY: HealthArtifactCustodyItem[] = [
  {
    fileName: 'history_aeeb61d5.json & snapshot_341fc276.json',
    classification: 'OpenAI / ChatGPT Health Telemetry',
    platform: 'ChatGPT / OpenAI + Apple Health',
    summary:
      'Primary smoking-gun logs showing exact UTC timestamps (Nov 28, 2026 13:38:05–19 UTC) for Health (Olympic), Apple Health, and plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac—all ACTIVE and is_read_only: false.',
  },
  {
    fileName: 'Health_7161f840 & My_health_data_b89feb4d',
    classification: 'Victim Health Export',
    platform: 'Apple Health & Google Takeout',
    summary:
      'Reviewed guidance/index records from your Apple Health export (steps, active energy, distance, sensor/app access) and Google Data Export HTML archive (Google Fit / Fitbit).',
  },
  {
    fileName: 'Chrome_Passwords_b4c046bb.csv (rows 15–16)',
    classification: 'Victim Health Export',
    platform: 'Google Chrome Sync ↔ OnPatient EHR',
    summary:
      'Confirms personal medical/EHR portal onpatient.com credentials (mackenzypaul@icloud.com & mackenzypaul.com) sat inside the compromised Chrome password vault.',
  },
  {
    fileName: 'App_Privacy_Report_v4_2026-12-04T12_36_26.ndjson',
    classification: 'Pending Local iPhone Upload',
    platform: 'Apple iOS Privacy Report',
    summary:
      'Submitted only as a local file:///var/mobile/Library/SMS/Attachments/... sandbox path. Select it in Dossier 05 (Remote Control & iOS Logs) to list every app accessing Health, Location, Bluetooth, or Contacts.',
  },
  {
    fileName: 'sub-saharan_42414d15.html',
    classification: 'Non-Victim Public / Web Artifact',
    platform: 'American Heart Association (ahajournals.org)',
    summary:
      'Saved 404 error page for Circulation journal DOI 10.1161/CIR.0000000000001303. Separated cleanly so investigators know it is a public journal webpage, not personal health telemetry.',
  },
  {
    fileName: '213460_5046d11d.pdf & 213460-1_5046d11d.pdf',
    classification: 'Non-Victim Public / Web Artifact',
    platform: 'DOJ Antitrust (U.S. v. Microsoft Corp., 1998)',
    summary:
      'Public DOJ exhibit containing written testimony of Prof. Edward W. Felten (Civil Action 98-1232/1233). Separated from your Microsoft Azure ASN (9.129.55.52 & 13.83.237.187) breach evidence.',
  },
];
