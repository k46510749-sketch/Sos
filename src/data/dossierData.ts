export type VectorCategory =
  | 'Accounts & Family'
  | 'Carrier & Hardware'
  | 'Developer & Cloud'
  | 'Surveillance IoT'
  | 'Financial & Fraud';

export type SeverityLevel = 'Critical' | 'High' | 'Elevated';

export interface CompromisedEntity {
  id: string;
  identifier: string;
  platform: string;
  category: VectorCategory;
  role: string;
  observedVector: string;
  sharedPattern: string;
  subpoenaTarget: string;
  severity: SeverityLevel;
}

export interface TimelineEvent {
  id: string;
  dateLabel: string;
  sortDate: string;
  category: 'Device Migration' | 'Carrier / SIM' | 'Unauthorized Access' | 'Support & Exports' | 'Financial & IoT';
  deviceOrAccount: string;
  title: string;
  detail: string;
  sourceExhibit: string;
  severity: SeverityLevel;
}

export interface PersistenceMechanism {
  step: number;
  title: string;
  plainSummary: string;
  technicalMechanism: string;
  whyFreshDeviceFailed: string;
}

export interface SubpoenaPreserveItem {
  provider: string;
  targetIdentifiers: string;
  recordsRequested: string;
  legalRationale: string;
}

export interface ExhibitItem {
  id: string;
  code: string;
  title: string;
  dateObserved: string;
  sourceFile: string;
  imagePath?: string;
  summary: string;
  forensicSignificance: string;
  extractedFacts: string[];
}

export interface FraudPatternVector {
  id: string;
  domain: string;
  platforms: string[];
  mechanism: string;
  billingOrMoneyTrail: string;
  evidenceSummary: string;
}

export type PlatformId = 'apple' | 'google' | 'chatgpt' | 'meta' | 'microsoft';

export interface PlatformEcosystemProfile {
  id: PlatformId;
  platformName: string;
  accountsAndIdentifiers: string[];
  developerAndOrgSurface: string;
  oauthAndApiControlPlane: string;
  billingAndFinancialRail: string;
  developerSimilarityPattern: string;
  verifiedEvidenceBasis: string;
  subpoenaTarget: string;
  severity: SeverityLevel;
}

export interface OpenAiChatGptFinding {
  id: string;
  timestampUtc: string;
  title: string;
  category:
    | 'MFA & Password Takeover'
    | 'Cloudflare Proxy & Dev Connectors'
    | 'Health, Finances & Microsoft ASN'
    | 'Org Policy, OAuth & Workspace Blind Spot';
  networkAttribution: string;
  summary: string;
  forensicArtifacts: string[];
  sourceFiles: string;
  severity: SeverityLevel;
}

export type EmailAccountGroup = 'Apple ID' | 'Google Account' | 'Minor Family Link';

export interface SeparatedEmailProfile {
  id: string;
  email: string;
  group: EmailAccountGroup;
  ownerRole: string;
  devicesLinked: string;
  developerAndOrgAbuse: string;
  financialAndCameraLinks: string;
  evidenceTrail: string;
  subpoenaAction: string;
  severity: SeverityLevel;
}

export const PERSISTENCE_CHAIN: PersistenceMechanism[] = [
  {
    step: 1,
    title: 'Carrier & SIM Identity Interception',
    plainSummary:
      'Attacker targets the cellular carrier plane across Boost Mobile and AT&T, including fraudulent "Lost or Stolen" SIM blacklisting and number porting/intercept loops.',
    technicalMechanism:
      'Fraudulent lost/stolen SIM report places the victim’s new iPhone 16e into SOS Mode (June 29–July 7, 2026) while SMS/voice OTP verification and carrier-linked recovery flows are disrupted or redirected.',
    whyFreshDeviceFailed:
      'Even after switching from Boost Mobile to AT&T with a brand-new iPhone 17e and a brand-new phone number, the attacker followed the migration within one week via linked billing, recovery metadata, or carrier account-level social engineering.',
  },
  {
    step: 2,
    title: 'Family Link & Family Sharing Supervision Loop',
    plainSummary:
      'Identical "Family Link" and Apple Family Sharing patterns are applied across adult and minor accounts so one compromised hub maintains silent oversight and recovery authority.',
    technicalMechanism:
      'Parent/Child supervision structures (Google Family Link on jaidenpaul709@gmail.com / jordanpaul2@gmail.com and Apple Family Sharing linking mackenzypaul@icloud.com & paul.j24@icloud.com) create shared calendars, storage pools, Play/iTunes Library billing links, and age/consent traps.',
    whyFreshDeviceFailed:
      'Signing any existing or child family member into a new device or linking payment/recovery paths re-exposes the new Apple ID or Google Account to the shared family group and billing manager.',
  },
  {
    step: 3,
    title: 'Cross-Platform Developer & OAuth Control Planes',
    plainSummary:
      'Victim emails are enrolled into developer, enterprise, and school/business portals across Apple, Google Cloud, Meta, and Microsoft to establish persistent API/OAuth tokens.',
    technicalMechanism:
      'Unauthorized enrollment in Apple Developer / Xcode 26 ecosystems, Google Cloud / Workspace Marketplace add-ons, Apps Script triggers, hidden drive.appdata vaults, and Windows PC / Mac OS Safari OAuth tokens bypass simple password resets.',
    whyFreshDeviceFailed:
      'Google and Apple track sessions via persistent OAuth tokens and device trust keys—not hardware IMEI. Revoking one password leaves authorized third-party apps, Mail/IMAP tokens, and developer certs active.',
  },
  {
    step: 4,
    title: 'IoT Surveillance & Smart Home Cross-Linking',
    plainSummary:
      'Surveillance cameras and smart home hubs are bound to the same compromised email and family rosters, giving persistent physical/environmental visibility.',
    technicalMechanism:
      'Separate member rosters in Google Home vs. legacy Nest, Apple Home, UBox, and Alfred Camera allow secondary "Full Access" or family-guest invitations to survive primary password changes.',
    whyFreshDeviceFailed:
      'Camera feeds and HomeKit/Nest invitations remain authorized on external devices (e.g., unrecognized Windows PC and Mac OS Safari sessions) until each IoT app roster is purged individually.',
  },
  {
    step: 5,
    title: 'Multi-Bank, Robinhood & iTunes Money Laundering Loop',
    plainSummary:
      'Carrier lockouts (SOS Mode) and hijacked Apple/Google/Meta/Microsoft developer & billing rails mask unauthorized transfers, subscription charges, and gift/iTunes fraud.',
    technicalMechanism:
      'Victim lockout during SOS Mode prevents real-time bank fraud alerts and 2FA approvals while compromised Apple/iTunes, Google Play, Meta ad/commerce, Microsoft, and Robinhood/multi-bank rails cycle funds and digital credits.',
    whyFreshDeviceFailed:
      'Cross-linked payment instruments, Apple/Google subscription mapping, and developer payout/billing accounts persist across hardware swaps until banks, carriers, and platform fraud desks freeze the underlying merchant/account tokens.',
  },
];

export const COMPROMISED_ENTITIES: CompromisedEntity[] = [
  {
    id: 'acc-apple-primary',
    identifier: 'mackenzypaul@icloud.com',
    platform: 'Apple ID / iCloud / iTunes',
    category: 'Accounts & Family',
    role: 'Primary Victim Apple Account',
    observedVector: 'Persistent follow-on across 3x iPhone XR, iPhone 17e, and iPhone 16e; unauthorized iTunes/subscription & Apple Home links.',
    sharedPattern: 'Paired with paul.j24@icloud.com & skiplarosn11@gmail.com in Apple Family / iTunes billing & Developer enrollment.',
    subpoenaTarget: 'Apple Inc. (Legal Process / Law Enforcement Compliance — Apple ID Sign-In IPs, iTunes billing, Apple Developer IDs)',
    severity: 'Critical',
  },
  {
    id: 'acc-apple-son',
    identifier: 'paul.j24@icloud.com',
    platform: 'Apple ID / iCloud',
    category: 'Accounts & Family',
    role: 'Son’s Apple Account',
    observedVector: 'Cross-linked within Apple Family / device trust chain alongside mackenzypaul@icloud.com.',
    sharedPattern: 'Same family-linked recovery & shared subscription/HomeKit infrastructure.',
    subpoenaTarget: 'Apple Inc. (Family Sharing roster, trusted devices, iCloud authentication logs)',
    severity: 'High',
  },
  {
    id: 'acc-apple-gmail',
    identifier: 'skiplarosn11@gmail.com',
    platform: 'Apple Account & Gmail Alias',
    category: 'Accounts & Family',
    role: 'Apple ID Secondary Email (note spelling: skiplarosn11)',
    observedVector: 'Used for Apple Account registration & cross-platform developer/subscription routing alongside skiplarson11@gmail.com.',
    sharedPattern: 'Typographic variant pair (skiplarosn11 vs skiplarson11) bridging Apple and Google ecosystems.',
    subpoenaTarget: 'Apple Inc. & Google LLC (Account linking & recovery phone/email change audit)',
    severity: 'High',
  },
  {
    id: 'acc-google-skip',
    identifier: 'skiplarson11@gmail.com',
    platform: 'Google Account / Cloud / Workspace',
    category: 'Accounts & Family',
    role: 'Primary Google Account',
    observedVector: 'Targeted for developer enrollment, Google Cloud / Workspace linking, and recovery chaining.',
    sharedPattern: 'Shared pattern across Google, Meta, Microsoft, and Apple developer & subscription profiles.',
    subpoenaTarget: 'Google LLC (LERS — Subscriber info, OAuth tokens, Cloud Console projects, Family Link ties)',
    severity: 'Critical',
  },
  {
    id: 'acc-google-k465',
    identifier: 'k46510749@gmail.com',
    platform: 'Google Account / Maps / Takeout',
    category: 'Accounts & Family',
    role: 'Audited Victim Google Account (Profile "K")',
    observedVector: 'Unrecognized Windows PC password changes (June 29–July 7), Mac OS Safari login (July 23–24, Exhibit A), Takeout archive (July 7), Google Maps Case 6-8383000041002.',
    sharedPattern: '70-record Location History JSON (June 28–Aug 8) vs empty secondary JSON; OAuth & desktop browser hijacking.',
    subpoenaTarget: 'Google LLC (IP logs for Mac OS Safari July 23–24 & Windows PC June 29–July 7; Takeout download IP)',
    severity: 'Critical',
  },
  {
    id: 'acc-google-pmack',
    identifier: 'pmackmanog55@gmail.com',
    platform: 'Google Account',
    category: 'Accounts & Family',
    role: 'Secondary Victim Google Account',
    observedVector: 'Enrolled into cross-platform developer/subscription and recovery vectors.',
    sharedPattern: 'Shares same family-link, school/business, and OAuth compromise signature.',
    subpoenaTarget: 'Google LLC (Login IP history, linked apps, forwarding/delegation filters)',
    severity: 'High',
  },
  {
    id: 'acc-minor-jaiden',
    identifier: 'jaidenpaul709@gmail.com',
    platform: 'Google Family Link (Minor Account)',
    category: 'Accounts & Family',
    role: 'Minor Child Account (Jaiden)',
    observedVector: 'Targeted via Google Family Link supervision & account data controls; device/phone lookup anomaly documented in logs.',
    sharedPattern: 'Family Link supervision / school-business Workspace boundary abuse to retain control over child profile & location.',
    subpoenaTarget: 'Google LLC (Family Link manager/member audit, supervisor change logs, Chromebook/Android device IDs)',
    severity: 'Critical',
  },
  {
    id: 'acc-minor-jordan',
    identifier: 'jordanpaul2@gmail.com',
    platform: 'Google Family Link (Minor Account)',
    category: 'Accounts & Family',
    role: 'Minor Child Account (Jordan)',
    observedVector: 'Attacked alongside jaidenpaul709@gmail.com using identical Family Link & cross-platform enrollment patterns.',
    sharedPattern: 'Minor account exploited within 6-seat Family Group / Family Link architecture.',
    subpoenaTarget: 'Google LLC (Family Group audit, supervision history, third-party app consent logs)',
    severity: 'Critical',
  },
  {
    id: 'carrier-boost',
    identifier: 'Boost Mobile (3x iPhone XR -> iPhone 16e)',
    platform: 'Cellular Carrier Infrastructure',
    category: 'Carrier & Hardware',
    role: 'Original Carrier & Blacklisted SIM Target',
    observedVector: 'Fraudulent "Lost or Stolen" SIM report placed iPhone 16e in SOS Mode (June 29–July 7), prompting Executive Relations dispute.',
    sharedPattern: 'Carrier account takeover / fraudulent blacklisting synchronized with Windows PC Google password changes.',
    subpoenaTarget: 'Boost Mobile / Dish Wireless (Fraud/Executive Relations logs, store/IVR agent ID who filed lost/stolen report, IMEI/ICCID history)',
    severity: 'Critical',
  },
  {
    id: 'carrier-att',
    identifier: 'AT&T + iPhone 17e (New Number)',
    platform: 'Cellular Carrier Infrastructure',
    category: 'Carrier & Hardware',
    role: 'Clean Migration Hardware & Carrier',
    observedVector: 'Attacker followed victim onto brand-new AT&T line, brand-new iPhone 17e, and new Apple/Gmail accounts after 1 week.',
    sharedPattern: 'Demonstrates persistence beyond single-SIM compromise via cross-account recovery, billing, or carrier port/eSIM provisioning.',
    subpoenaTarget: 'AT&T Global Legal Demand Center (eSIM/SIM activation logs, customer service access audit, port/account notes)',
    severity: 'Critical',
  },
  {
    id: 'hw-devices',
    identifier: '3x iPhone XR · iPhone 17e · iPhone 16e (June 21)',
    platform: 'Apple iOS Hardware & Telegram',
    category: 'Carrier & Hardware',
    role: 'Victim Mobile Fleet',
    observedVector: 'Telegram Devices screenshot (Exhibit B) proves iPhone XR (iOS app 12.3.2, 01/24/26) stayed active alongside new iPhone 16e (iOS app 12.9.1).',
    sharedPattern: 'Retired hardware & active sessions remain logged in across messaging and cloud OAuth tokens.',
    subpoenaTarget: 'Telegram Messenger / Apple Inc. (Session IP addresses & push token device identifiers)',
    severity: 'High',
  },
  {
    id: 'dev-apple-isolated',
    identifier: 'Apple Developer (Xcode 26) · mackenzypaul+enterprise@icloud.com',
    platform: 'Apple Developer / App Store Connect / Enterprise',
    category: 'Developer & Cloud',
    role: 'Apple Developer & 2FA-Disabled Admin Seat',
    observedVector:
      'Xcode 26 & Apple Developer documentation trail plus Nov 9, 2026 Admin seat created under mackenzypaul+enterprise@icloud.com with 2FA explicitly set to "No".',
    sharedPattern:
      'Mirrors Google Workspace & ChatGPT Business tenant separation by hiding enterprise/developer privileges behind plus-addressed aliases.',
    subpoenaTarget: 'Apple Inc. (Developer Program org IDs, +enterprise seat audit, App Store Connect payouts & certs)',
    severity: 'Critical',
  },
  {
    id: 'dev-google-isolated',
    identifier: 'Google Cloud · Workspace · Apps Script · gmail.modify',
    platform: 'Google Cloud / Workspace / Gmail OAuth',
    category: 'Developer & Cloud',
    role: 'Google Cloud & OAuth Control Plane',
    observedVector:
      '6 extension/script registries & 8 sharing surfaces audited; ChatGPT Gmail connector granted https://www.googleapis.com/auth/gmail.modify (full read/write/delete) on Dec 5, 2026.',
    sharedPattern:
      'Uses Google OAuth2 federation (google-oauth2|117124991061347187491) and Workspace/School tenant overlaps to persist beyond password changes.',
    subpoenaTarget: 'Google LLC (LERS — Google Cloud billing/projects, OAuth Client IDs, gmail.modify token history)',
    severity: 'Critical',
  },
  {
    id: 'dev-chatgpt-openai',
    identifier: 'ChatGPT / OpenAI (user-Xs2gL6pOpcKH16L8KkQYP0Du · org-KNTjNJHvi15EIjfUemz57iqC)',
    platform: 'OpenAI Platform / ChatGPT Web & Business',
    category: 'Developer & Cloud',
    role: 'AI Developer Org (ALLOW_ALL API Keys) & Excluded Business Workspace',
    observedVector:
      'Nov 19 Mac OS Safari password reset wiped 3 iOS push-auth MFA devices; Dec 5 Cloudflare proxy logins installed 1Password Developer Tools, PayPal business/payments & Gmail (gmail.modify); report.html excludes ChatGPT Business workspaces.',
    sharedPattern:
      'Identical developer-first blueprint: api_key_creation_policy set to ALLOW_ALL, business tenant excluded from user export, and OAuth/payment connectors armed via proxy IP.',
    subpoenaTarget: 'OpenAI LLC (ChatGPT Business workspace records, org API keys, connector/auth IP logs) & Cloudflare, Inc.',
    severity: 'Critical',
  },
  {
    id: 'dev-meta-isolated',
    identifier: 'Meta Business Manager · Meta for Developers (FB / IG)',
    platform: 'Meta Platforms Developer & Business Control Plane',
    category: 'Developer & Cloud',
    role: 'Separated Meta Developer & Ad-Account Surface',
    observedVector:
      'Victim emails enrolled across Meta Business Manager & Developer portals using the same school/business and family-linked organizational structure.',
    sharedPattern:
      'Mirrors Apple/Google/OpenAI business-workspace persistence: Business Manager portfolio roles & app IDs remain active across carrier and device resets.',
    subpoenaTarget: 'Meta Platforms, Inc. (Meta Developer App IDs, Business Manager admin logs, ad billing & payout methods)',
    severity: 'Critical',
  },
  {
    id: 'dev-microsoft-isolated',
    identifier: 'Microsoft / Azure ASNs (9.129.55.52 & 13.83.237.187) · Entra ID',
    platform: 'Microsoft Cloud / Azure Runtime & Live Account',
    category: 'Developer & Cloud',
    role: 'Separated Microsoft Developer & Automated Cloud Session Plane',
    observedVector:
      'Microsoft Corp ASN logged twice in OpenAI auth telemetry: Python/3.13 aiohttp/3.14.4 client at 9.129.55.52 (Des Moines, Nov 28) and San Jose IP 13.83.237.187 issuing OAuth token 1s after AT&T login (Dec 11).',
    sharedPattern:
      'Automated cloud/Entra runtime + Microsoft developer portal pattern operating alongside victim mobile logins and passkey events.',
    subpoenaTarget: 'Microsoft Corp (Azure tenant/VM attribution for 9.129.55.52 & 13.83.237.187, Live/Entra developer registrations)',
    severity: 'Critical',
  },
  {
    id: 'iot-cameras',
    identifier: 'Google Nest · Apple Home · UBox · Alfred Camera',
    platform: 'Smart Home & Physical Surveillance',
    category: 'Surveillance IoT',
    role: 'Residential & Mobile Camera Infrastructure',
    observedVector: 'Shared home/family member permissions and secondary device logins expose live video/audio feeds across 4 separate camera ecosystems.',
    sharedPattern: 'Google Home vs legacy Nest dual-roster vulnerability + Apple Homekit + cloud P2P camera apps (UBox / Alfred).',
    subpoenaTarget: 'Google Nest, Apple Home, UBox, Alfred Systems (Viewer session IPs, invited member emails, camera MAC/UID logs)',
    severity: 'Critical',
  },
  {
    id: 'fin-fraud',
    identifier: 'Robinhood Stock Trading (Mackenzy & Yolandenestor@yah00.com) · PayPal · Stripe (cus_Tiq8OBkSmInTTG) · Multi-Bank · iTunes',
    platform: 'Brokerage, Payment APIs & Digital Storefronts',
    category: 'Financial & Fraud',
    role: 'Securities Layering, Tax-Shifting (1099-B/K) & Money Laundering Vector',
    observedVector: 'Victim reports $0 personal cash lost while attackers "made plenty" via unauthorized Robinhood stock investments under victim account and mother’s email Yolandenestor@yah00.com (check both @yah00.com zero-zero lookalike & @yahoo.com), paired with PayPal connector (Dec 5), Stripe cus_Tiq8OBkSmInTTG, and SOS SIM lockouts.',
    sharedPattern: 'Profits & pass-through funds generated/layered via brokerage stock trading, Stripe/PayPal developer APIs, and cross-platform billing while shifting IRS Form 1099-B / 1099-K liability onto victim/mother.',
    subpoenaTarget: 'Robinhood Markets (SEC/FINRA), PayPal, Stripe, Issuing Banks, Apple iTunes Fraud, IRS-CI (Form 1099-B/K, trade blotters, ACH bank links, IPs for victim & Yolandenestor@yah00.com/@yahoo.com)',
    severity: 'Critical',
  },
];

export const PLATFORM_ECOSYSTEM_PROFILES: PlatformEcosystemProfile[] = [
  {
    id: 'apple',
    platformName: 'Apple (iCloud · Xcode 26 · Enterprise · iTunes)',
    accountsAndIdentifiers: [
      'mackenzypaul@icloud.com (Primary Apple ID)',
      'paul.j24@icloud.com (Son Apple ID)',
      'skiplarosn11@gmail.com (Apple ID recovery/alias)',
      'mackenzypaul+enterprise@icloud.com (Admin · 2FA: No)',
    ],
    developerAndOrgSurface:
      'Apple Developer / Xcode 26 ecosystem, App Store Connect portal interaction (INVALIDITCUSER error saved Aug 8), iPhone/iPad MDM payload reference (depdca795ebd), Aug 8 signed Apple Field sysdiagnose archive (FR/9080/8831/1000/63843527/com.apple.DiagnosticExtensions.sysdiagnose.tar.gz), plus an unauthorized "+enterprise" Admin seat created Nov 9, 2026 at 22:33 with 2FA disabled (god_2026-11-09.csv), and iPhone18,5 BackgroundShortcutRunner activity.',
    oauthAndApiControlPlane:
      'Family Sharing roster, Apple HomeKit guest/member access, iCloud trusted devices (3x iPhone XR, iPhone 17e, iPhone 16e), and 3 Apple/iOS push-auth MFA UUIDs purged from OpenAI on Nov 19.',
    billingAndFinancialRail:
      'iTunes / App Store subscription mapping, Family Sharing purchase pooling, and unauthorized App Store / digital-credit billing loops.',
    developerSimilarityPattern:
      'Uses plus-addressing (+enterprise) and Family Sharing to separate hidden admin/developer control from the victim’s everyday phone UI—surviving device replacements and carrier switches.',
    verifiedEvidenceBasis:
      'god_2026-11-09_a5f80993.csv · northamerica-1.object-storage.apple.com sysdiagnose (Aug 8) · appstoreconnect INVALIDITCUSER (Aug 8) · MDM payload docs · Xcode_26_Release_Notes · IMG_1982 · Paste_Dec_13 iPhone18,5 stackshot.',
    subpoenaTarget:
      'Apple Inc. Legal Compliance — Apple ID sign-in IPs, +enterprise admin audit, FR case 63843527 sysdiagnose metadata, Family Sharing roster, Apple Developer org IDs, iTunes transaction logs.',
    severity: 'Critical',
  },
  {
    id: 'google',
    platformName: 'Google (Gmail · Cloud · Workspace · Family Link)',
    accountsAndIdentifiers: [
      'skiplarson11@gmail.com (Primary · OIDC 117124991061347187491)',
      'k46510749@gmail.com (Profile "K" · Case 6-8383000041002)',
      'pmackmanog55@gmail.com (Secondary Adult)',
      'jaidenpaul709@gmail.com & jordanpaul2@gmail.com (Minor Family Link)',
    ],
    developerAndOrgSurface:
      'Google Cloud Console projects, Workspace Marketplace add-ons, Apps Script triggers, hidden drive.appdata vaults, and School vs. Business Workspace boundary overlaps documented in the Google Cloud Data Audit.',
    oauthAndApiControlPlane:
      'Unrecognized Windows PC password resets (Jun 29–Jul 4), Jul 7 Takeout archive, Jul 23–24 Mac OS Safari login (Exhibit A), Google OAuth2 federation into OpenAI Discourse, and ChatGPT Gmail connector granted https://www.googleapis.com/auth/gmail.modify (Dec 5, 21:51 UTC).',
    billingAndFinancialRail:
      'Google One shared storage billing, Google Play Family Library, Google Cloud API billing, and Chrome Passwords Sync linking PayPal & NodePing.',
    developerSimilarityPattern:
      'Mirrors Apple and OpenAI by combining OAuth client grants (gmail.modify), Family Link minor supervision, and Cloud/Workspace delegation that bypass standard Gmail password resets.',
    verifiedEvidenceBasis:
      'Exhibit A (IMG_2106) · Exhibit C (Case 6-8383000041002) · Exhibit N (IMG_1973 iPhone17,5) · Exhibit O (IMG_1978 HubClientLogs) · Google Cloud Data Audit · 70-record Location JSON · OpenAI snapshot.json (gmail.modify) & User.json (OIDC).',
    subpoenaTarget:
      'Google LLC (LERS) — Auth/IP logs for Jun 29–Jul 7 Windows PC & Jul 23–24 Mac OS Safari, gmail.modify OAuth token issuance, Family Link audit, Cloud billing.',
    severity: 'Critical',
  },
  {
    id: 'chatgpt',
    platformName: 'ChatGPT / OpenAI (Platform · Org · Connectors)',
    accountsAndIdentifiers: [
      'skiplarson11@gmail.com · user-Xs2gL6pOpcKH16L8KkQYP0Du',
      'Account 3dca0bf4-cae1-46de-845d-6a14b4099985',
      'Org org-KNTjNJHvi15EIjfUemz57iqC (ALLOW_ALL API keys)',
      'Discourse Skip_Larson · Stripe cus_Tiq8OBkSmInTTG',
    ],
    developerAndOrgSurface:
      'Personal org hardcoded to "api_key_creation_policy": "ALLOW_ALL" ("disable_user_api_keys": false); Dec 5 installation of 1Password Developer Tools ("Manage Developer Environments") and PayPal ("develop your payments integration"); plus explicit export exclusion of "ChatGPT Business workspaces" in report.html.',
    oauthAndApiControlPlane:
      'Nov 19 (16:16–16:20 UTC) Mac OS Safari (2600:4041:7afb:9b00:a825:69a5:976c:284d, Verizon Business) initiated password reset, deleted 3 iOS push-auth MFA devices, forced logout_user_everywhere, and redirected to /connector_platform_oauth_redirect. Dec 5 & Dec 7 Cloudflare WARP/proxy logins armed connectors.',
    billingAndFinancialRail:
      'Stripe Customer cus_Tiq8OBkSmInTTG (9302 Kings Highway, Brooklyn, NY 11212, promo plus-1-month-free), active write-capable Finances (Ledger) connector (Nov 28), and PayPal business/payments connector (Dec 5).',
    developerSimilarityPattern:
      'Exact cross-platform twin of Apple & Google abuse: ChatGPT Business workspace data is excluded from standard privacy exports just like +enterprise/Workspace tenants, while ALLOW_ALL API keys, Developer Tools, PayPal, and Gmail OAuth connectors were linked within minutes of Cloudflare-masked logins.',
    verifiedEvidenceBasis:
      'personal_info_0ea6e742.json · history_aeeb61d5.json · snapshot_341fc276.json · user_authentications-1_a39a00d3.csv · Payments_Customer_Profile_7e71f9fb.json · User_b0e1aa72.json · report_837e77a7.html.',
    subpoenaTarget:
      'OpenAI LLC & Cloudflare, Inc. — Unredacted ChatGPT Business workspace membership, API keys under org-KNTjNJHvi15EIjfUemz57iqC, connector activity logs, Stripe payment instruments, Cloudflare WARP origin logs.',
    severity: 'Critical',
  },
  {
    id: 'meta',
    platformName: 'Meta (Facebook · Instagram · Business & Developer)',
    accountsAndIdentifiers: [
      'skiplarson11@gmail.com / k46510749@gmail.com / pmackmanog55@gmail.com',
      'skiplarosn11@gmail.com (cross-linked email mesh)',
      'Meta Business Manager / Accounts Center portfolios',
    ],
    developerAndOrgSurface:
      'Meta for Developers app registrations and Meta Business Manager portfolios created or linked using the same victim emails and school/business organizational structure seen on Apple and Google.',
    oauthAndApiControlPlane:
      'Accounts Center cross-app SSO linkage and persistent Business Portfolio / Developer App admin roles that remain assigned independently of mobile phone number or SIM card.',
    billingAndFinancialRail:
      'Meta ad-account payment instruments, storefront commerce payouts, and cross-mapped subscription charges layered alongside iTunes and bank transfers.',
    developerSimilarityPattern:
      'Follows the identical tenant-isolation trick used in Apple (+enterprise), Google Workspace, and ChatGPT Business: placing persistent control inside a Business/Developer asset portfolio rather than just the consumer login.',
    verifiedEvidenceBasis:
      'Victim Cross-Platform Account Matrix · Cross-Platform Developer & Billing Pattern Audit (Meta Business / Developer correspondence).',
    subpoenaTarget:
      'Meta Platforms, Inc. — Accounts Center graph, Meta Business Manager portfolio admins, Meta Developer App IDs, linked ad-account payment methods & payout IPs.',
    severity: 'Critical',
  },
  {
    id: 'microsoft',
    platformName: 'Microsoft (Live · Entra ID · Azure Cloud ASNs)',
    accountsAndIdentifiers: [
      'Victim email identities mapped to Microsoft / Live / Entra portals',
      'ASN AS8075 IP 9.129.55.52 (Des Moines, US · Nov 28, 2026 14:21:48 UTC)',
      'ASN AS8075 IP 13.83.237.187 (San Jose, US · Dec 11, 2026 01:03:42 UTC)',
    ],
    developerAndOrgSurface:
      'Automated Microsoft Azure / Microsoft Corporation ASN network endpoints directly caught inside OpenAI auth logs—including a headless Python/3.13 aiohttp/3.14.4 client (9.129.55.52) and an Azure San Jose OAuth token endpoint (13.83.237.187).',
    oauthAndApiControlPlane:
      'On Nov 28 at 14:21:48 UTC (3 minutes after two passkey_creation_started events and Ledger/Health connector installs), 9.129.55.52 (Python aiohttp) executed logout_user_session. On Dec 11 at 01:03:42 UTC (1 second after victim’s AT&T privacy login), 13.83.237.187 triggered token_issued for client app_VobLQkaUJ26fhfjugJVuGSEt.',
    billingAndFinancialRail:
      'Microsoft Store / Azure subscription & Entra developer portal billing rails operating in parallel with Windows PC session hijacks (Jun 29–Jul 7).',
    developerSimilarityPattern:
      'Proves programmatic cloud/developer automation (Python/3.13 aiohttp running from Microsoft Corporation ASNs) firing token/session actions within seconds of victim passkey and mobile logins.',
    verifiedEvidenceBasis:
      'personal_info_0ea6e742.json (events 14:21:48 UTC Nov 28 & 01:03:42 UTC Dec 11) · user_authentications-1_a39a00d3.csv · Recent_security_activity (Windows PC Jun 29–Jul 7).',
    subpoenaTarget:
      'Microsoft Corporation — Azure VM/App Service tenant attribution for 9.129.55.52 (2026-11-28 14:21:48 UTC) & 13.83.237.187 (2026-12-11 01:03:42 UTC), plus Microsoft/Entra account logs.',
    severity: 'Critical',
  },
];

export const SEPARATED_EMAIL_PROFILES: SeparatedEmailProfile[] = [
  {
    id: 'email-mackenzypaul-icloud',
    email: 'mackenzypaul@icloud.com',
    group: 'Apple ID',
    ownerRole: 'Primary Victim Apple ID & HomeKit / iTunes Anchor',
    devicesLinked: '3× iPhone XR · iPhone 17e (AT&T) · iPhone 16e (Boost Jun 21) · iPhone18,5',
    developerAndOrgAbuse:
      'Target of Xcode 26 / Apple Developer enrollment, App Store Connect sign-in probe (INVALIDITCUSER, Aug 8), Apple Field sysdiagnose FR/63843527 (Aug 8), and source address for the unauthorized +enterprise alias.',
    financialAndCameraLinks:
      'iTunes / App Store billing, Family Sharing purchase pool, Apple Home (Level Lock+), and OnPatient EHR.',
    evidenceTrail:
      'god_2026-11-09_a5f80993.csv · Chrome_Passwords_b4c046bb.csv · App Store Connect INVALIDITCUSER · Apple S3 sysdiagnose (Aug 8).',
    subpoenaAction:
      'Apple Inc.: Sign-in IPs, trusted device pushes, iTunes gift/subscription history, App Store Connect user audit, and FR Case 63843527 metadata.',
    severity: 'Critical',
  },
  {
    id: 'email-paulj24-icloud',
    email: 'paul.j24@icloud.com',
    group: 'Apple ID',
    ownerRole: 'Son’s Apple ID (Apple Family Sharing Member)',
    devicesLinked: 'Family-linked iOS hardware sharing Apple Family & iCloud boundaries',
    developerAndOrgAbuse:
      'Cross-linked through Apple Family Sharing & HomeKit member permissions alongside mackenzypaul@icloud.com.',
    financialAndCameraLinks:
      'Shared Family Sharing payment pool, App Store Ask-to-Buy / purchase routing, and Apple HomeKit device access.',
    evidenceTrail: 'Victim Apple Family account inventory · Apple Home & iTunes cross-linkage.',
    subpoenaAction:
      'Apple Inc.: Apple Family Sharing group membership history, organizer changes, and iCloud sign-in IP audit.',
    severity: 'High',
  },
  {
    id: 'email-mackenzypaul-enterprise',
    email: 'mackenzypaul+enterprise@icloud.com',
    group: 'Apple ID',
    ownerRole: 'Unauthorized Plus-Addressed Admin Seat (2FA Disabled)',
    devicesLinked: 'Cloud / Enterprise Admin Tenant (External / Non-Victim Session Risk)',
    developerAndOrgAbuse:
      'Explicitly logged in god_2026-11-09_a5f80993.csv as Role: "Admin" joined Nov 9, 2026 at 22:33 with Two-Factor Authentication set to "No".',
    financialAndCameraLinks:
      'Provides unchallenged 2FA-free Admin privilege using iCloud plus-addressing so alerts route quietly or bypass mobile MFA.',
    evidenceTrail: 'Exhibit G (god_2026-11-09_a5f80993.csv row: Mackenzy · Admin · 11/9/26 22:33 · 2FA: No).',
    subpoenaAction:
      'Target Service & Apple Inc.: Subpoena registration IP, creator session, and mail-alias delivery logs for +enterprise.',
    severity: 'Critical',
  },
  {
    id: 'email-skiplarosn11-gmail',
    email: 'skiplarosn11@gmail.com',
    group: 'Apple ID',
    ownerRole: 'Apple ID Recovery Email & Typographic Variant Bridge ("larosn")',
    devicesLinked: 'Cross-ecosystem Apple Account + Google Recovery Chain',
    developerAndOrgAbuse:
      'Used as secondary/recovery email for Apple Accounts alongside paul.j24@icloud.com while mirroring primary skiplarson11@gmail.com to cross-register developer/subscription portals.',
    financialAndCameraLinks:
      'Bridges Apple iTunes / App Store recovery with Google/Meta/Microsoft portals via near-identical spelling.',
    evidenceTrail: 'Victim Account Matrix · Apple ID & Google cross-ecosystem recovery mapping.',
    subpoenaAction:
      'Apple Inc. & Google LLC: Audit all Apple IDs, Developer accounts, and forwarding rules bound to skiplarosn11@gmail.com.',
    severity: 'High',
  },
  {
    id: 'email-skiplarson11-gmail',
    email: 'skiplarson11@gmail.com',
    group: 'Google Account',
    ownerRole: 'Primary Adult Google Account & OpenAI / Stripe Identity',
    devicesLinked: 'iPhone 16e / 17e · Unauthorized Mac OS Safari 27.3 (Verizon) · Cloudflare WARP · Microsoft ASNs',
    developerAndOrgAbuse:
      'OpenAI user-Xs2gL6pOpcKH16L8KkQYP0Du & org-KNTjNJHvi15EIjfUemz57iqC (ALLOW_ALL API keys); Google OIDC 117124991061347187491; Nov 19 MFA wipe; Dec 5 1Password Dev Tools, PayPal & Gmail (gmail.modify); excluded ChatGPT Business workspace.',
    financialAndCameraLinks:
      'Stripe cus_Tiq8OBkSmInTTG, PayPal connector, Finances (Ledger) + Health/Apple Health connectors, Google Cloud billing, Meta/Microsoft portals.',
    evidenceTrail:
      'Exhibit I (11 OpenAI Export files: personal_info, history, snapshot, user_authentications-1, Payments_Customer_Profile, User.json, report.html).',
    subpoenaAction:
      'OpenAI LLC, Cloudflare, Inc., Google LLC (LERS), Microsoft Corp (9.129.55.52 & 13.83.237.187), and PayPal/Stripe.',
    severity: 'Critical',
  },
  {
    id: 'email-k46510749-gmail',
    email: 'k46510749@gmail.com',
    group: 'Google Account',
    ownerRole: 'Audited Profile "K" ("Ken") — Maps, Chrome Sync, Keep & Removals Anchor',
    devicesLinked: 'Unrecognized Windows PC (Jun 29–Jul 7) · Mac OS Safari (Jul 23–24) · iPhone 16e (iPhone17,5 · iOS 26.5.2)',
    developerAndOrgAbuse:
      'Maps Case 6-8383000041002 & Removals Case 2-1124000041043; Google Cloud Data Audit (6 script registries); Chrome Sync credential reuse on app.nodeping.com; Keep archive storing Aug 8 Apple S3 sysdiagnose & App Store Connect INVALIDITCUSER; Gmail HubClientLogs GSL mutation failure & APNS nil skip (Jul 17).',
    financialAndCameraLinks:
      'Chrome Vault links PayPal, NodePing, OnPatient, NYPD, NY Courts, Live; Google Nest / Google Home Premium Extended Video History (Jul 27); 70-record vs empty Location JSON.',
    evidenceTrail:
      'Exhibit A (IMG_2106) · Exhibit C (IMG_1969) · Exhibit G (Chrome_Passwords) · Exhibit J (IC3) · Exhibit K (Nest) · Exhibit M (Keep/Sysdiagnose) · Exhibit N (IMG_1973) · Exhibit O (IMG_1978).',
    subpoenaAction:
      'Google LLC (LERS): Login IPs for Windows PC (Jun 29–Jul 7) & Mac OS Safari (Jul 23–24), Jul 7 Takeout IP, Maps Place ID edit logs, Nest Family/Guests roster.',
    severity: 'Critical',
  },
  {
    id: 'email-pmackmanog55-gmail',
    email: 'pmackmanog55@gmail.com',
    group: 'Google Account',
    ownerRole: 'Secondary Adult Google Account (Cross-Platform Dev & Recovery Mesh)',
    devicesLinked: 'Shared desktop/mobile OAuth session pool & Google Workspace/Meta/Microsoft portals',
    developerAndOrgAbuse:
      'Enrolled into parallel developer, school/business, and OAuth client structures mirroring skiplarson11@gmail.com and k46510749@gmail.com.',
    financialAndCameraLinks:
      'Cross-mapped Meta/Microsoft/Google subscription billing, ad/merchant rails, and shared recovery routing.',
    evidenceTrail: 'Victim Account Matrix · Cross-platform developer/subscription correlation.',
    subpoenaAction:
      'Google LLC, Meta Platforms & Microsoft Corp: Full OAuth token history, recovery phone/email changes, and delegated forwarding filters.',
    severity: 'High',
  },
  {
    id: 'email-jaidenpaul709-gmail',
    email: 'jaidenpaul709@gmail.com',
    group: 'Minor Family Link',
    ownerRole: 'Minor Child Account (Jaiden) — Google Family Link Supervision Target',
    devicesLinked: 'Child mobile/school device documented in "Jaiden phone information" log',
    developerAndOrgAbuse:
      'Exploited via Google Family Link parent/child supervision and school-vs-business Workspace boundary confusion to retain control after adult resets.',
    financialAndCameraLinks:
      'Google Play Family Library billing, shared Family Group location/camera visibility, and third-party app consent scope.',
    evidenceTrail: 'Jaiden_phone_information_8414030f · Give_me_all_the_data_on_My_family_link_b1e4a78d · Dossier 04 (Kids Safety).',
    subpoenaAction:
      'Google LLC (LERS): Family Link supervisor/manager change history, Chromebook/Android device IDs, and 3P app permission grants.',
    severity: 'Critical',
  },
  {
    id: 'email-jordanpaul2-gmail',
    email: 'jordanpaul2@gmail.com',
    group: 'Minor Family Link',
    ownerRole: 'Minor Child Account (Jordan) — Google Family Link Supervision Target',
    devicesLinked: 'Minor family-managed profile inside 6-seat Google Family Group',
    developerAndOrgAbuse:
      'Attacked in lockstep with jaidenpaul709@gmail.com using identical Family Link supervision, consent loops, and school/business portal linkages.',
    financialAndCameraLinks:
      'Google Play Family Library, shared Family Group calendar/storage/camera permissions.',
    evidenceTrail: 'Give_me_all_the_data_on_My_family_link_b1e4a78d · Dossier 04 (Kids Safety & Privacy).',
    subpoenaAction:
      'Google LLC (LERS): Family Group roster audit, supervisor authorization logs, and child location/app activity history.',
    severity: 'Critical',
  },
];

export const OPENAI_CHATGPT_FORENSIC_FINDINGS: OpenAiChatGptFinding[] = [
  {
    id: 'oai-nov19-mfa',
    timestampUtc: '2026-11-19 · 16:16:52 – 16:20:26 UTC',
    title: 'Mac OS Safari Password Reset Purged All 3 iOS Push-Auth MFA Devices',
    category: 'MFA & Password Takeover',
    networkAttribution: '2600:4041:7afb:9b00:a825:69a5:976c:284d · Verizon Business (Brooklyn, NY) · Mac OS X Safari 27.3',
    summary:
      'An unrecognized Mac OS Safari session (matching the Mac OS Safari intrusion signature in Exhibit A) initiated a password reset, wiped 3 trusted Apple/iOS push-auth MFA device UUIDs within 2 minutes, forced a global logout across all user sessions, completed a login sentinel challenge, and redirected into the ChatGPT OAuth connector flow.',
    forensicArtifacts: [
      'Device ID: b61ad4a4-fe6f-4247-8cfd-b7600c7d7c97 (Mozilla/5.0 Macintosh; Intel Mac OS X 10_15_7 Safari/605.1.15 Version/27.3)',
      '16:16:52 UTC: password_reset_initiated · 16:18:50 UTC: password_reset_success + logout_user_everywhere',
      '16:18:49 UTC: 3x mfa_trusted_device_deleted (push_auth) — UUIDs 58FA7BA0-FB57-4FB2-9791-003C9978DB8D, 252D16B7-49B2-4F3E-9BCF-9E8978DD5E76, 96282402-E9F0-498D-998E-A8EA27046A5E',
      '16:19:59 UTC: login_success -> https://chatgpt.com/connector_platform_oauth_redirect (app_rmSuJLrfU3WCejppbEvk4qYG)',
    ],
    sourceFiles: 'personal_info_0ea6e742.json · user_authentications-1_a39a00d3.csv',
    severity: 'Critical',
  },
  {
    id: 'oai-dec5-cloudflare',
    timestampUtc: '2026-12-05 · 05:08–05:19 UTC & 21:41–21:51 UTC',
    title: 'Cloudflare Proxy / WARP Logins Followed 9–10 Min Later by 1Password Dev Tools, PayPal & Gmail (gmail.modify)',
    category: 'Cloudflare Proxy & Dev Connectors',
    networkAttribution: '2a09:bac3:8999:f23::182:101 (Charleston, SC) & 2a09:bac2:84a7:6e::b:2ea (Campbellsville, KY) · ASN: Cloudflare, Inc.',
    summary:
      'Two separate ChatGPT Web logins masked behind Cloudflare proxy/WARP IPv6 nodes were followed within 9 to 10 minutes by the installation and activation of high-privilege developer, payment, and full-inbox Gmail connectors.',
    forensicArtifacts: [
      '05:08:45–05:08:46 UTC: login_success & token_issued from Cloudflare Charleston (2a09:bac3:8999:f23::182:101)',
      '05:18:07 UTC (+9m): Installed 1Password Developer Tools ("Manage Developer Environments", plugins_6a8f9d0180648191a781fc7d2351bf34, enabled: true, is_implicitly_installed: false)',
      '05:19:04–05:19:06 UTC (+10m): Installed PayPal Primary & plugin_asdk_app_6a9b5923744081919700d462374ad1b6 ("Manage your business and develop your payments integration", is_read_only: false, auth_status: ACTIVE)',
      '21:41:00 UTC: login_success from Cloudflare Campbellsville -> 21:51:51–21:51:56 UTC: Installed Gmail connector (plugin_connector_1p_95d39881713c8191931482a62d6edff9, scope gmail.modify) AND updated PayPal Primary (updated_at: 2026-12-05T21:51:56.232Z) in the exact same 5-second window',
    ],
    sourceFiles: 'personal_info_0ea6e742.json · history_aeeb61d5.json · snapshot_341fc276.json',
    severity: 'Critical',
  },
  {
    id: 'oai-dec7-cloudflare',
    timestampUtc: '2026-12-07 · 01:52–17:39 UTC',
    title: 'Repeated Cloudflare Proxy Logins & Forced iPhone Session Logouts (Georgetown & Isle of Palms Nodes)',
    category: 'Cloudflare Proxy & Dev Connectors',
    networkAttribution: '2a09:bac2:83f7:400::66:33 (Georgetown, US) & 2a09:bac3:b57c:400::66:53 (Isle of Palms, US) · ASN: Cloudflare, Inc.',
    summary:
      'Four additional logins routed through Cloudflare ASN IPv6 endpoints occurred on Dec 7, culminating at 17:39:08–17:39:11 UTC in forced logout_user_session kicks targeting iPhone Safari (iPhone OS 18_7 / Version/27.0.1).',
    forensicArtifacts: [
      '01:52:20, 01:52:27, 01:53:18 UTC: 3x logins from 2a09:bac2:83f7:400::66:33 (Cloudflare, Inc.)',
      '17:38:13 UTC: Login from 2a09:bac3:b57c:400::66:53 (Cloudflare, Inc.)',
      '17:39:08–17:39:11 UTC: Forced logout_user_session events against iPhone OS 18_7 Safari/27.0.1',
    ],
    sourceFiles: 'personal_info_0ea6e742.json · user_authentications-1_a39a00d3.csv',
    severity: 'High',
  },
  {
    id: 'oai-nov28-msft',
    timestampUtc: '2026-11-28 · 12:30 – 14:21 UTC',
    title: 'Finances (Ledger) & Health Connectors + Dual Passkey Starts Followed by Microsoft ASN Python Client',
    category: 'Health, Finances & Microsoft ASN',
    networkAttribution: '2600:4808:5855:4500:ecf7:df00:81b:da07 (Cablevision Brooklyn) -> 9.129.55.52 (Microsoft Corp · Python/3.13 aiohttp/3.14.4)',
    summary:
      'Write-capable Finances (Ledger), Health (Olympic), and Apple Health connectors (all is_read_only: false, auth_status: ACTIVE) were added alongside two passkey_creation_started events; 3 minutes later an automated Python aiohttp client on a Microsoft Corporation IP logged the session out.',
    forensicArtifacts: [
      '12:30:34 UTC: Finances (Ledger) connector added · 13:38:05–13:38:19 UTC: Health (Olympic), Apple Health & Health (plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac) added',
      '14:18:52 & 14:18:59 UTC: Dual passkey_creation_started events (6b0ae2cca338... & 6b0ae2d3531c...)',
      '14:21:48 UTC (+3m): 9.129.55.52 (Des Moines, US · ASN: Microsoft Corporation · User-Agent Python/3.13 aiohttp/3.14.4) ran logout_user_session',
    ],
    sourceFiles: 'history_aeeb61d5.json · snapshot_341fc276.json · personal_info_0ea6e742.json',
    severity: 'Critical',
  },
  {
    id: 'oai-dec11-msft',
    timestampUtc: '2026-12-11 · 01:03:41 – 01:03:42 UTC',
    title: 'Microsoft Azure IP Issued OAuth Token Exactly 1 Second After AT&T Mobile Login',
    category: 'Health, Finances & Microsoft ASN',
    networkAttribution: '2600:383:1380:784d:6ccb:bd4c:47a1:1931 (AT&T Enterprises) -> 13.83.237.187 (San Jose, US · ASN: Microsoft Corporation)',
    summary:
      'One second after the victim authenticated on AT&T mobile to https://privacy.openai.com/oauth-callback, a Microsoft Corporation IP in San Jose was issued an OAuth token for the same session window.',
    forensicArtifacts: [
      '01:03:41 UTC: login_success on https://privacy.openai.com/oauth-callback from AT&T IPv6 (device 64e592b9...)',
      '01:03:42 UTC (+1s): token_issued from 13.83.237.187 (Microsoft Corp, San Jose) · client_id: app_VobLQkaUJ26fhfjugJVuGSEt · request_device_id: 00091480-54c0-4f10-8ab4-4622745a19ea',
    ],
    sourceFiles: 'personal_info_0ea6e742.json · user_authentications-1_a39a00d3.csv',
    severity: 'Critical',
  },
  {
    id: 'oai-org-blindspot',
    timestampUtc: '2025-08-06 / 2026-02-15 / Export Audit',
    title: 'Org ALLOW_ALL API Keys, Google OAuth2 Bridge, Stripe Billing & ChatGPT Business Export Exclusion',
    category: 'Org Policy, OAuth & Workspace Blind Spot',
    networkAttribution: '2600:4041:7af5:4600:3d9e:3712:16fd:1383 (Verizon Discourse Sign-Up) · Stripe Billing Brooklyn NY',
    summary:
      'Cross-file analysis proves the personal OpenAI org allows unrestricted API key creation, links directly to Google via OIDC ID, binds Stripe billing to 9302 Kings Highway, and explicitly hides any ChatGPT Business workspace activity from this privacy export.',
    forensicArtifacts: [
      'personal_info_0ea6e742.json: org-KNTjNJHvi15EIjfUemz57iqC (created 2025-08-06T06:32:29Z) has "disable_user_api_keys": false and "api_key_creation_policy": "ALLOW_ALL"',
      'User_b0e1aa72.json: OpenAI Community Skip_Larson (2026-02-15T05:07:13Z) linked via "oidc": "google-oauth2|117124991061347187491"',
      'Payments_Customer_Profile_7e71f9fb.json: Stripe cus_Tiq8OBkSmInTTG · Mackenzy Paul · 9302 Kings Highway, Brooklyn, NY 11212 · promo plus-1-month-free',
      'report_837e77a7.html: Explicit 4-day availability window ("will remain available to you for 4 days") + Business exclusion — "This export excludes data in ChatGPT Business workspaces" (Documents_*.csv & support_history.csv headers-only; ad_history: [])',
    ],
    sourceFiles: 'personal_info_0ea6e742.json · User_b0e1aa72.json · Payments_Customer_Profile_7e71f9fb.json · report_837e77a7.html · Documents_*.csv · support_history.csv',
    severity: 'High',
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'tl-01',
    dateLabel: 'Jan 24, 2026',
    sortDate: '2026-01-24',
    category: 'Device Migration',
    deviceOrAccount: 'iPhone XR (3 devices)',
    title: 'Active iPhone XR Session Baseline (Telegram iOS 12.3.2)',
    detail:
      'One of three iPhone XR units remained authenticated in Brooklyn, NY (stamped 01/24/26 in Exhibit B) even after subsequent hardware replacements.',
    sourceExhibit: 'Exhibit B (IMG_1982_6a4f849d.png) & Narrative',
    severity: 'Elevated',
  },
  {
    id: 'tl-02',
    dateLabel: 'Mid-June 2026 (Thursday prior)',
    sortDate: '2026-06-18',
    category: 'Carrier / SIM',
    deviceOrAccount: 'Boost Mobile -> AT&T · iPhone 17e',
    title: 'Clean Carrier Switch, Brand-New iPhone 17e & New Number Compromised Within 1 Week',
    detail:
      'Victim migrated from Boost Mobile to AT&T on a brand-new iPhone 17e with a brand-new phone number, new Apple account, and new Gmail account. Attacker persistence re-established within 7 days.',
    sourceExhibit: 'Victim Narrative & Carrier Migration Log',
    severity: 'Critical',
  },
  {
    id: 'tl-03',
    dateLabel: 'June 21, 2026',
    sortDate: '2026-06-21',
    category: 'Device Migration',
    deviceOrAccount: 'iPhone 16e',
    title: 'Purchase & Activation of New iPhone 16e',
    detail:
      'Victim purchased a new iPhone 16e on June 21, 2026 in an effort to isolate from prior compromises.',
    sourceExhibit: 'Victim Narrative & Timeline Log',
    severity: 'Elevated',
  },
  {
    id: 'tl-04',
    dateLabel: 'June 28, 2026',
    sortDate: '2026-06-28',
    category: 'Unauthorized Access',
    deviceOrAccount: 'iPhone · com.apple.application · Location History',
    title: 'Google My Activity & Subway Transit Start in Brooklyn',
    detail:
      'My Activity logs record com.apple.application launched at 11:00 AM, last used at 4:00 PM, and Google query at 6:00 PM. Location History begins at 22:30 EDT via subway to Winthrop St / Nostrand corridor (40.6632, -73.9508).',
    sourceExhibit: 'Google_-_My_Activity_dddefec1 & location-history_032f0f18.json',
    severity: 'High',
  },
  {
    id: 'tl-05',
    dateLabel: 'June 29 – July 7, 2026',
    sortDate: '2026-06-29',
    category: 'Unauthorized Access',
    deviceOrAccount: 'Unrecognized Windows PC · Google Account',
    title: 'Wave of Unauthorized Password Changes & Recovery Attempts',
    detail:
      'Security alerts record unauthorized password modifications on June 29 and July 4 from an unrecognized Windows PC session, paired with unauthorized recovery attempts.',
    sourceExhibit: 'Recent_security_activity_2a7e0e27 & Untitled_09c23d0f',
    severity: 'Critical',
  },
  {
    id: 'tl-06',
    dateLabel: 'June 29 – July 7, 2026',
    sortDate: '2026-06-30',
    category: 'Carrier / SIM',
    deviceOrAccount: 'iPhone 16e · Boost Mobile SIM',
    title: 'Fraudulent "Lost or Stolen" SIM Report Forces iPhone 16e into SOS Mode',
    detail:
      'An unauthorized lost/stolen report filed with the carrier disabled the physical SIM on the iPhone 16e (SOS Mode), cutting off victim cellular verification while Windows PC account changes occurred. Victim escalated to Boost Mobile Executive Relations.',
    sourceExhibit: 'Recent_security_activity_2a7e0e27 & Untitled_09c23d0f',
    severity: 'Critical',
  },
  {
    id: 'tl-07',
    dateLabel: 'July 7, 2026',
    sortDate: '2026-07-07',
    category: 'Support & Exports',
    deviceOrAccount: 'Google Servers · Takeout Archive',
    title: 'Google Data Archive Request Processed During Compromise Window',
    detail:
      'A full Google Takeout / data archive request was processed on July 7, coinciding with the end of the June 29–July 7 password-change cluster.',
    sourceExhibit: 'Untitled_09c23d0f',
    severity: 'High',
  },
  {
    id: 'tl-08',
    dateLabel: 'July 23 – July 24, 2026',
    sortDate: '2026-07-23',
    category: 'Unauthorized Access',
    deviceOrAccount: 'Mac OS (Safari) · k46510749@gmail.com',
    title: 'Unrecognized Mac OS Safari Sign-In & Google Maps Support Case 6-8383000041002',
    detail:
      'Google Account Device Activity flags a "New" Mac OS (Safari) session in New York, USA (First sign-in: Jul 23; active Jul 24 at 3:07 PM). Simultaneously, Google Maps Support Case ID 6-8383000041002 is recorded In Progress on Jul 23 at 2:23 PM.',
    sourceExhibit: 'Exhibit A (IMG_2106_a15a71dd.jpeg) & Exhibit C (IMG_1969_ac0a5bb2.png)',
    severity: 'Critical',
  },
  {
    id: 'tl-09',
    dateLabel: 'June 28 – Aug 8, 2026',
    sortDate: '2026-08-08',
    category: 'Support & Exports',
    deviceOrAccount: 'Google Maps Timeline JSON Exports',
    title: '70-Record Geospatial Export vs. Blank Secondary Location Archive',
    detail:
      'location-history_032f0f18.json captures 70 visits, transit paths, and dwell anchors across Brooklyn & Manhattan (ending Aug 8, 14:12 EDT), while location-history_ace810d7.json is completely empty ([]), proving split or wiped timeline telemetry.',
    sourceExhibit: 'location-history_032f0f18.json & location-history_ace810d7.json',
    severity: 'High',
  },
  {
    id: 'tl-10',
    dateLabel: 'Nov 9, 2026 · 22:33',
    sortDate: '2026-11-09',
    category: 'Unauthorized Access',
    deviceOrAccount: 'mackenzypaul+enterprise@icloud.com (Admin · 2FA: No)',
    title: 'Enterprise Admin Seat Created via iCloud Plus-Addressing Without 2FA',
    detail:
      'god_2026-11-09_a5f80993.csv records an "Admin" seat joined Nov 9, 2026 at 22:33 under mackenzypaul+enterprise@icloud.com with Two-Factor Authentication explicitly set to "No".',
    sourceExhibit: 'Exhibit G (god_2026-11-09_a5f80993.csv)',
    severity: 'Critical',
  },
  {
    id: 'tl-11',
    dateLabel: 'Dec 3, 2026 · 12:03–12:08',
    sortDate: '2026-12-03',
    category: 'Device Migration',
    deviceOrAccount: 'iPhone18,5 · iPhone OS 27.0.1 (24A446)',
    title: 'Post-Migration iPhone18,5 Stackshot: 1.07 GB mobileassetd Write & BackgroundShortcutRunner Activity',
    detail:
      'Microstackshot Incident C3657AF6-C47D-47F8-9BFE-6C6279CB75A2 logs 1,073.75 MB written by mobileassetd (3,337.50 KB/s vs 12.43 KB/s baseline) alongside STExtractionService (197 samples), BackgroundShortcutRunner (57 samples via UNKNOWN [88, 142] executing WorkflowKit/ToolKit SQLite), StreamingUnzipService (54 samples), and lsd/installd (36 samples). Separately, App_Privacy_Report_v4_2026-12-04T12_36_26.ndjson & Apple_Intelligence_Report.json were referenced via local file:// SMS paths.',
    sourceExhibit: 'Exhibit H (Paste_December_13__2026_-_10_01PM_0fe5bf78)',
    severity: 'High',
  },
  {
    id: 'tl-12',
    dateLabel: 'Nov 19, 2026 · 16:16–16:20 UTC',
    sortDate: '2026-11-19',
    category: 'Unauthorized Access',
    deviceOrAccount: 'Mac OS Safari · OpenAI / ChatGPT (Verizon Business)',
    title: 'Mac OS Safari Password Reset Purged 3 iOS Push-Auth MFA Devices & Opened OAuth Redirect',
    detail:
      'From IP 2600:4041:7afb:9b00:a825:69a5:976c:284d (Verizon Business, Mac OS X Safari 27.3), actor initiated password reset (16:16:52), ran mfa_trusted_device_deleted deleting 3 Apple/iOS push_auth UUIDs (16:18:49), triggered logout_user_everywhere, and authenticated to /connector_platform_oauth_redirect (app_rmSuJLrfU3WCejppbEvk4qYG).',
    sourceExhibit: 'Exhibit I (personal_info_0ea6e742.json & user_authentications-1_a39a00d3.csv)',
    severity: 'Critical',
  },
  {
    id: 'tl-13',
    dateLabel: 'Nov 28, 2026 · 12:30–14:21 UTC',
    sortDate: '2026-11-28',
    category: 'Financial & IoT',
    deviceOrAccount: 'OpenAI Connectors & Microsoft ASN 9.129.55.52',
    title: 'Finances (Ledger) & Apple Health Connectors Added + Dual Passkey Starts + Python aiohttp Logout',
    detail:
      'Write-capable Finances (Ledger), Health (Olympic), and Apple Health connectors (is_read_only: false) were enabled between 12:30 and 13:38 UTC, followed by two passkey_creation_started events (14:18:52/59 UTC) and a logout_user_session 3 minutes later from 9.129.55.52 (Microsoft Corp ASN, Python/3.13 aiohttp/3.14.4).',
    sourceExhibit: 'Exhibit I (history_aeeb61d5.json, snapshot_341fc276.json & personal_info_0ea6e742.json)',
    severity: 'Critical',
  },
  {
    id: 'tl-14',
    dateLabel: 'Dec 5, 2026 · 05:08–21:51 UTC',
    sortDate: '2026-12-05',
    category: 'Unauthorized Access',
    deviceOrAccount: 'Cloudflare Proxy IPs · 1Password Dev, PayPal & Gmail',
    title: 'Cloudflare Proxy Logins Armed 1Password Developer Tools, PayPal & Gmail (gmail.modify) Connectors',
    detail:
      'Within 9–10 minutes of ChatGPT Web logins via Cloudflare proxy IPv6 nodes in Charleston, SC (05:08 UTC) and Campbellsville, KY (21:41 UTC), 1Password Developer Tools ("Manage Developer Environments"), PayPal ("develop your payments integration"), and Gmail (https://www.googleapis.com/auth/gmail.modify) connectors were installed.',
    sourceExhibit: 'Exhibit I (personal_info_0ea6e742.json, history_aeeb61d5.json & snapshot_341fc276.json)',
    severity: 'Critical',
  },
  {
    id: 'tl-15',
    dateLabel: 'Dec 7, 2026 · 01:52–17:39 UTC',
    sortDate: '2026-12-07',
    category: 'Unauthorized Access',
    deviceOrAccount: 'Cloudflare Proxy IPs · iPhone OS 18_7 Safari',
    title: 'Four Additional Cloudflare Proxy Logins & Forced iPhone Safari Session Logouts',
    detail:
      'Three logins from 2a09:bac2:83f7:400::66:33 (Georgetown, US) and one from 2a09:bac3:b57c:400::66:53 (Isle of Palms, US) on Cloudflare ASN preceded forced logout_user_session events against iPhone OS 18_7 Safari/27.0.1 at 17:39 UTC.',
    sourceExhibit: 'Exhibit I (personal_info_0ea6e742.json & user_authentications-1_a39a00d3.csv)',
    severity: 'High',
  },
  {
    id: 'tl-16',
    dateLabel: 'Dec 11, 2026 · 01:03:41–01:03:42 UTC',
    sortDate: '2026-12-11',
    category: 'Unauthorized Access',
    deviceOrAccount: 'AT&T Privacy OAuth & Microsoft ASN 13.83.237.187',
    title: 'Microsoft Azure IP Issued OAuth Token 1 Second After AT&T Privacy Callback Login',
    detail:
      'At 01:03:41 UTC, login_success occurred on https://privacy.openai.com/oauth-callback from AT&T IPv6 (2600:383:1380:784d:6ccb:bd4c:47a1:1931); exactly 1 second later (01:03:42 UTC), 13.83.237.187 (San Jose · Microsoft Corporation ASN) triggered token_issued for client app_VobLQkaUJ26fhfjugJVuGSEt.',
    sourceExhibit: 'Exhibit I (personal_info_0ea6e742.json & user_authentications-1_a39a00d3.csv)',
    severity: 'Critical',
  },
  {
    id: 'tl-17',
    dateLabel: 'June 30, 2026 · 02:41–08:50 EDT',
    sortDate: '2026-06-30',
    category: 'Support & Exports',
    deviceOrAccount: 'k46510749@gmail.com ("Ken") · Google Removals & Drive',
    title: 'Google Removals Case 2-1124000041043, Docs Bounce & 5 Blank Contacts Templates',
    detail:
      'Logged during SOS Mode lockout: Drive Apple Support reference doc created (02:41), Google Removals receipt Case 2-1124000041043 (05:35, followed up Jul 2 re: Kings County Supreme Court), double mail bounce sharing "[Updated May \'26] Support Us_new" with superadmins@creativecommons.org (07:07), 5 blank Google Contacts Import Templates (08:50), and Swappa iPhone 11 Pro Max / 4S alerts.',
    sourceExhibit: 'Exhibit J (IC3 Complaint 528a1648bfc047bd983a96be3be9224c)',
    severity: 'High',
  },
  {
    id: 'tl-18',
    dateLabel: 'July 16, 2026 · 7:12:31 PM EST',
    sortDate: '2026-07-16',
    category: 'Support & Exports',
    deviceOrAccount: 'FBI IC3 · Boost/DISH EID & Dual IMEIs',
    title: 'FBI IC3 Federal Complaint Filed (ID 528a1648bfc047bd983a96be3be9224c)',
    detail:
      'Formal federal Internet Crime Complaint Center submission filed by Mackenzy Paul (9302 Kings Highway E9, 347-362-8258) naming subject Steven Padgones / Oneill Padgones Inc. Investigator (355 Main St, Beacon, NY 12508), documenting Boost Mobile/DISH EID 8904305201000888972502921432019, IMEI 352515986647577, IMEI2 352515986892025, and noting Precinct 67 & 73rd referral issues.',
    sourceExhibit: 'Exhibit J (Complaint_Submitted_-_IC3__33f8a7b5.pdf)',
    severity: 'Critical',
  },
  {
    id: 'tl-19',
    dateLabel: 'July 27, 2026 · 5:14 PM',
    sortDate: '2026-07-27',
    category: 'Financial & IoT',
    deviceOrAccount: 'Google Nest / Google Home Premium',
    title: 'Google Home Premium Extended Video History Setup Captured',
    detail:
      'iPhone screenshot captured in Nest app ("Here\'s what you set up with Google Home Premium — Extended video history / Select cameras for recording") while Gmail notification banner was active.',
    sourceExhibit: 'Exhibit K (Screenshot_2026-07-27_at_5.14.55_PM_6e20017f.png)',
    severity: 'High',
  },
  {
    id: 'tl-20',
    dateLabel: 'Aug 15, 2026 · 01:47 AM & 10:55 AM',
    sortDate: '2026-08-15',
    category: 'Financial & IoT',
    deviceOrAccount: 'Apple Find My (Paerdegat Basin Park) & iCloudWebSearch CSV',
    title: 'Find My Capture Near NYPD NY22 Corridor & Empty iCloud Search Archive',
    detail:
      'At 01:47 AM, Apple Find My captured Paerdegat Basin Park (Bergen Ave & Paerdegat Ave, 40.6247,-73.9054) along the Floyd Bennett Field (NY22) approach corridor. Separately, iCloudWebSearch_2026-08-15_10-55-39_5fba9182.csv exported with headers only (0 data rows).',
    sourceExhibit: 'Exhibit L (Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png)',
    severity: 'Elevated',
  },
  {
    id: 'tl-21',
    dateLabel: 'Aug 4, 2026 · 06:48 AM EDT',
    sortDate: '2026-08-04',
    category: 'Device Migration',
    deviceOrAccount: 'iPhone Audio / Bluetooth / Voice Memos · Keep Note',
    title: 'iPhone Audio & Bluetooth/AirPlay Routing Troubleshooting Note (Linked to Gemini)',
    detail:
      'Google Keep note "Audio Troubleshooting" (linked to Gemini thread b676cb88c33c4a0f) documents active checks for audio routing away from iPhone to unexpected Bluetooth/AirPlay devices, Voice Memos/Notes sync, and iCloud storage.',
    sourceExhibit: 'Exhibit M (Audio_Troubleshooting_5d3d7342.json/.html)',
    severity: 'Elevated',
  },
  {
    id: 'tl-22',
    dateLabel: 'Aug 8, 2026 · 11:26 UTC / 23:55 EDT',
    sortDate: '2026-08-08',
    category: 'Support & Exports',
    deviceOrAccount: 'Apple S3 Sysdiagnose · App Store Connect · Boost Mobile · MDM',
    title: 'Apple Field Sysdiagnose Archive (FR/63843527), App Store Connect INVALIDITCUSER & Boost Activation Batch',
    detail:
      'Pre-signed Apple S3 URL generated at 11:26:43 UTC (X-Amz-Credential MKIA0879Y5FEZQ0RYD6Z/20260808/northamerica-1/s3/aws4_request) points to com.apple.DiagnosticExtensions.sysdiagnose.tar.gz under Field/Feedback path /v01/FR/9080/8831/1000/63843527/. Saved in Google Keep at 23:55 EDT alongside App Store Connect error (INVALIDITCUSER / ITC.signin.error.invalidUser.asc), Boost Mobile activation_v2/start/nr, Apple iPhone/iPad MDM payload documentation, and Xcode 26 Release Notes.',
    sourceExhibit: 'Exhibit M (northamerica-1.object-storage.apple.com & appstoreconnect Keep batch)',
    severity: 'Critical',
  },
  {
    id: 'tl-23',
    dateLabel: 'Oct 23, 2026 · 18:31 EDT (Created Jul 9)',
    sortDate: '2026-10-23',
    category: 'Carrier / SIM',
    deviceOrAccount: 'Boost Mobile (833-502-6678) · BBB · FCC',
    title: 'Account Recovery & Carrier Escalation Checklist Completed (Boost, BBB & FCC)',
    detail:
      'Google Keep checklist "Contacts for Account Recovery" (created July 9 during carrier lockout, updated Oct 23, linked to Gemini thread e55f2b3f33a97064) checks off completed escalations across Boost Mobile Customer Support (833-502-6678), In-Store Rep, Supervisor, Better Business Bureau (BBB), and FCC identity-theft/porting complaint.',
    sourceExhibit: 'Exhibit M (Contacts_for_Account_Recovery_055354f8.json/.html)',
    severity: 'High',
  },
  {
    id: 'tl-24',
    dateLabel: 'Dec 14, 2026 · 02:05–20:20 UTC (Baseline & Access Audit)',
    sortDate: '2026-12-14',
    category: 'Support & Exports',
    deviceOrAccount: 'Prior Dossier JSONs · Applet Access History · OpenAI · Whistl PDF',
    title: 'Prior Dossier Baselines & Spanner Workspace History Reconciled; Whistl PDF Excluded',
    detail:
      'Reconciled earlier Master Dossier JSON (02:17:06Z: 5 exhibits, 9 timeline events, 14 entities) and Camera Dossier JSON (03:39:11Z: 4 platforms, 0 logged events) plus applet_access_history_108cf38f.json (original dossier c06c660a accessed 02:05:16Z–18:39:03Z, Untitled a7c59ef0 05:41:59Z–06:27:47Z, Remix f15a1870 18:46:23Z–20:20:20Z) against Exhibits F–O, verified 9 active OpenAI connectors, and formally excluded Whistl UK HR.216 V9 as a non-victim compliance statement.',
    sourceExhibit: 'Exhibit F & Exhibit I (Dec 14 Custody Reconciliation)',
    severity: 'Elevated',
  },
  {
    id: 'tl-25',
    dateLabel: 'July 17, 2026 · 19:38:41–45 (2:59 PM Capture)',
    sortDate: '2026-07-17',
    category: 'Device Migration',
    deviceOrAccount: 'com.google.Gmail / HubClientLogs · ConferenceKit',
    title: 'Gmail HubClientLogs: GSL Permanent Mutation Failure, Nil APNS Token & EPC Skip',
    detail:
      'iPhone Gmail Hub feedback log (HubClientLogs_Client-com.google.Gmail) recorded ConferenceKit ChimeGuestService notificationSettingsPayload/devicePayload APNS registration (19:38:41.529), AgeComplianceAccountSwitcher "EPC is not available for account ID: %@, skipping capability refresh" (19:38:41.858), GBTNetworkManagerServiceImpl "Permanent mutation failure received from GSL event" (19:38:42.040), and ChimeCallRegistrationService "APNS token is nil, skipping APNS registration" while PushKit remained unchanged (19:38:42.330–42.340) before entering background (19:38:45.223).',
    sourceExhibit: 'Exhibit O (IMG_1978_de33c0c7.png)',
    severity: 'High',
  },
  {
    id: 'tl-26',
    dateLabel: 'July 24, 2026 · 2:58:24 PM EDT',
    sortDate: '2026-07-24',
    category: 'Device Migration',
    deviceOrAccount: 'iPhone17,5 (iPhone 16e) · iOS 26.5.2 · k46510749@gmail.com',
    title: 'Gmail Hub Feedback System Info Captured 9 Min Before Mac Safari Last Activity',
    detail:
      'Gmail PROD_USER_INITIATED_FEEDBACK_REPORT_HUB System Information (App 6.0.260706.1806620, Feedback 399015517, Battery 30.00% Unplugged, en-US) confirms victim was actively operating iPhone17,5 (iPhone 16e) on iOS 26.5.2 under k46510749@gmail.com at 2:58:24 PM EDT—just 9 minutes prior to Exhibit A’s unrecognized Mac OS Safari last activity (July 24, 3:07 PM) on the same Google account.',
    sourceExhibit: 'Exhibit N (IMG_1973_daf1d075.png) & Exhibit A (IMG_2106)',
    severity: 'Critical',
  },
];

export const EXHIBITS: ExhibitItem[] = [
  {
    id: 'ex-a',
    code: 'EXHIBIT A',
    title: 'Unrecognized Mac OS (Safari) Login — Google Account "K"',
    dateObserved: 'July 23–24, 2026',
    sourceFile: 'IMG_2106_a15a71dd.jpeg',
    imagePath: '/assets/aistudio/IMG_2106_a15a71dd.jpeg',
    summary:
      'Screenshot from Google Account device security dashboard (account icon "K" — k46510749@gmail.com) showing an active Mac OS laptop session using Safari in New York, USA.',
    forensicSignificance:
      'Confirms an unauthorized desktop/laptop endpoint ("New · First sign-in: Jul 23", last seen "July 24, 3:07 PM") operating alongside the victim’s mobile devices.',
    extractedFacts: [
      'Device Class: Mac OS (Apple laptop/desktop)',
      'Browser / Client: Safari',
      'First Sign-In: July 23, 2026 · Last Activity: July 24, 3:07 PM',
      'Status Indicator: New session with "Sign out" / "Don’t recognize something?" prompt',
    ],
  },
  {
    id: 'ex-b',
    code: 'EXHIBIT B',
    title: 'Concurrent Device Sessions — iPhone 16e & Legacy iPhone XR',
    dateObserved: 'Active Session Audit (Ref: 01/24/26)',
    sourceFile: 'IMG_1982_6a4f849d.png',
    imagePath: '/assets/aistudio/IMG_1982_6a4f849d.png',
    summary:
      'Telegram Devices screen on the victim’s iPhone 16e showing a lingering active session on an older iPhone XR in Brooklyn, United States.',
    forensicSignificance:
      'Illustrates the core persistence pattern: replacing phones (iPhone XR -> iPhone 17e -> iPhone 16e) does not automatically terminate OAuth/app sessions on older or cloned hardware.',
    extractedFacts: [
      'Current Device: iPhone 16e · Telegram iOS 12.9.1 · Brooklyn, US (online)',
      'Concurrent Session: iPhone XR · Telegram iOS 12.3.2 · Brooklyn, US · 01/24/26',
      'Action Available: "Terminate all other sessions"',
    ],
  },
  {
    id: 'ex-c',
    code: 'EXHIBIT C',
    title: 'Google Maps Support Escalation — Case ID 6-8383000041002',
    dateObserved: 'July 23, 2026 · 02:23 PM',
    sourceFile: 'IMG_1969_ac0a5bb2.png',
    imagePath: '/assets/aistudio/IMG_1969_ac0a5bb2.png',
    summary:
      'Google Support Portal showing an active investigation ticket under Google Maps ("In Progress") opened July 23, 2026 at 02:23 PM — 44 minutes before or concurrent with the July 23 Mac OS first sign-in.',
    forensicSignificance:
      'Provides a formal Google internal Case ID (6-8383000041002) that federal investigators can reference in preservation requests to Google LLC.',
    extractedFacts: [
      'Google Case ID: 6-8383000041002',
      'Product Queue: Google Maps (Location / Timeline / Account Integrity)',
      'Status: In Progress · Timestamp: July 23, 2026 at 02:23 PM',
    ],
  },
  {
    id: 'ex-d',
    code: 'EXHIBIT D',
    title: 'Windows PC Security Alerts, Fraudulent SIM Blacklist & Takeout',
    dateObserved: 'June 29 – July 7, 2026',
    sourceFile: 'Recent_security_activity_2a7e0e27 / Untitled_09c23d0f',
    summary:
      'Consolidated audit logs documenting unauthorized Windows PC password changes (June 29 & July 4), unauthorized recovery attempts, July 7 Takeout data archive, and Boost Mobile fraudulent lost/stolen SIM blacklisting.',
    forensicSignificance:
      'Establishes simultaneous attack across cellular carrier infrastructure (SOS Mode lockout) and cloud account credentials (Windows PC OAuth/password resets).',
    extractedFacts: [
      'Unrecognized Windows PC triggered password change alerts (June 29 & July 4)',
      'Fraudulent "lost or stolen" carrier report placed iPhone 16e into SOS Mode',
      'Boost Mobile Executive Relations dispute initiated to overturn blacklisting',
      'Google Data Archive (Takeout) processed July 7, 2026',
    ],
  },
  {
    id: 'ex-e',
    code: 'EXHIBIT E',
    title: 'Developer Control-Plane & Family Link / School-Business Overlap',
    dateObserved: 'Cross-Platform Audit (2026)',
    sourceFile: 'Xcode_26_Release_Notes___Apple_Developer_Documentation_f18249ae / Google_Cloud_Data_Audit_b7320161 / Give_me_all_the_data_on_My_family_link_b1e4a78d',
    summary:
      'Evidence of victim and minor emails enrolled in Apple Developer (Xcode 26), Google Cloud / Workspace, Meta, Microsoft, and Family Link / Family Sharing loops.',
    forensicSignificance:
      'Explains how school/business Workspace boundaries, hidden drive.appdata vaults, Apps Script triggers, and Family Link supervision rules were leveraged to persist across account resets.',
    extractedFacts: [
      'Apple Developer / Xcode 26 documentation & Apple Support app (id1130498044) trail',
      'Google Cloud Data Audit documenting 6 extension/script registries & 8 sharing surfaces',
      'Minor accounts (jaidenpaul709@gmail.com, jordanpaul2@gmail.com) targeted via Family Link',
      'Health & sensor exports (Apple Health & Google Takeout HTML) reviewed for background app access',
    ],
  },
  {
    id: 'ex-f',
    code: 'EXHIBIT F',
    title: 'Baseline Dossier Snapshots, Access History & Non-Victim Chain-of-Custody Triage',
    dateObserved: 'Dec 13–14, 2026 Reconciliation Batch',
    sourceFile:
      'federal-cyber-forensic-master-dossier_65f8b028.json / camera-surveillance-dossier_1156e14c.json / applet_access_history_108cf38f.json / Anti_Slavery_Human_Trafficking_Statement_June_25_7d815357.pdf / com.apple.Accessibility.Assets_678ea08d.plist / sub-saharan_42414d15.html',
    summary:
      'Chain-of-custody verification reconciling prior exported JSON baselines and Spanner workspace access history of this dossier while filtering public corporate/web/system files from victim breach metrics.',
    forensicSignificance:
      'Documents exactly what expanded since the Dec 14 02:17Z/03:39Z exports (from 5 exhibits & 9 timeline events to Exhibits A–O & 26 timeline events, plus Apple HomeKit, gmail.modify, iPhone17,5 Feedback & HubClientLogs) while excluding non-victim files such as Whistl UK HR.216 V9, Spanner workspace timestamps, AHA Journals 404 HTML, and iOS accessibility assets.',
    extractedFacts: [
      'federal-cyber-forensic-master-dossier_65f8b028.json (2026-12-14T02:17:06.317Z): Earlier baseline holding 5 exhibits (A–E), 9 timeline events, 14 entities & 5 subpoena targets — superseded by Exhibits F–O, OpenAI, Robinhood/Stripe/PayPal & iOS audits',
      'camera-surveillance-dossier_1156e14c.json (2026-12-14T03:39:11.763Z): Earlier camera export holding 4 platforms (Nest, Apple Home, UBox, Alfred) with loggedEvents: [] — now reconciled in Dossier 06 with HomeKit screenshots & gmail.modify vectors',
      'applet_access_history_108cf38f.json (Dec 14 UTC): Workspace provenance — c06c660a (02:05:16Z–18:39:03Z), Untitled a7c59ef0 (05:41:59Z–06:27:47Z), Remix f15a1870 (18:46:23Z–20:20:20Z)',
      'Anti_Slavery_Human_Trafficking_Statement_June_25_7d815357.pdf: Whistl UK Group (HR.216 V9, FY 2024, Marlow UK, 8 UK subsidiaries, signed 30 June 2025 by HR Director Lynn Dillon) — public Modern Slavery Act compliance PDF; zero victim telemetry',
      'com.apple.Accessibility.Assets_678ea08d.plist & sub-saharan_42414d15.html: Apple MobileAsset accessibility voice catalog & saved AHA Journals 404 page (DOI 10.1161/CIR.0000000000001303)',
    ],
  },
  {
    id: 'ex-g',
    code: 'EXHIBIT G',
    title: 'Enterprise Admin CSV, Redacted Chrome Vault & Apple Developer Files Audit',
    dateObserved: 'Nov 9 – Dec 13, 2026',
    sourceFile:
      'god_2026-11-09_a5f80993.csv / Chrome_Passwords_b4c046bb.csv / AppController_61067233.m / Appeals_of_App_Removals_4220579d.csv / UniqueStatementsByYear_2d6debe3.csv',
    summary:
      'Documents an Admin account created under mackenzypaul+enterprise@icloud.com with 2FA disabled ("No") on Nov 9, 2026 at 22:33, alongside Chrome Sync exposure of NodePing, PayPal, NYPD/NY Courts, OnPatient, and LinkedIn.cn, plus classification of three Apple reference/transparency files.',
    forensicSignificance:
      'Provides direct tabular proof of 2FA-disabled Admin escalation (+enterprise alias) and third-party server monitoring (NodePing sharing k46510749 Google credentials), while separating stock Xcode sample code and public Apple transparency CSVs from victim telemetry.',
    extractedFacts: [
      'god_2026-11-09_a5f80993.csv: Mackenzy · mackenzypaul+enterprise@icloud.com · Role: Admin · Joined 11/9/26 22:33 · 2FA: No',
      'Chrome_Passwords_b4c046bb.csv (redacted): app.nodeping.com shares k46510749 Google password; Chrome "only one device" note; PayPal, NY Courts, NYPD, OnPatient, linkedin.cn',
      'AppController_61067233.m: Stock Apple SyncServices "People" sample code (2005–2009)',
      'Appeals_of_App_Removals & UniqueStatementsByYear CSVs: Public Apple App Store transparency datasets',
    ],
  },
  {
    id: 'ex-h',
    code: 'EXHIBIT H',
    title: 'Post-Migration iPhone18,5 Diagnostic (Dec 3) & Cross-Platform Maps Audit',
    dateObserved: 'Dec 3–4, 2026',
    sourceFile: 'Paste_December_13__2026_-_10_01PM_0fe5bf78 / location-history_032f0f18.json / Google_Cloud_Data_Audit_b7320161',
    summary:
      'Captures post-carrier/number-change microstackshot telemetry on iPhone18,5 (iPhone OS 27.0.1, Build 24A446) alongside cross-platform Maps Place ID discrepancies and Location Sharing findings.',
    forensicSignificance:
      'Separates benign 1.07 GB Apple Foundation Models / MobileAsset extraction from actionable targets (57 BackgroundShortcutRunner SQLite samples + installd/lsd app updates), and shows how Google Maps Place IDs ("Work" vs "Searched Address" at 9302 Kings Hwy), Location Sharing, and Apple Find My / Shortcuts bypass SIM/carrier swaps. Note: App_Privacy_Report_v4_2026-12-04T12_36_26.ndjson and Apple_Intelligence_Report.json require manual selection in Dossier 05 because only local file:///var/mobile/... paths were pasted.',
    extractedFacts: [
      'Incident C3657AF6-C47D-47F8-9BFE-6C6279CB75A2 (bug_type 145): 1,073.75 MB written over 321.72s on iPhone18,5',
      'Top Processes: STExtractionService (197), mobileassetd (95), BackgroundShortcutRunner (57 via UNKNOWN [88,142]), StreamingUnzipService (54), lsd/installd (36)',
      '9302 Kings Hwy GPS (40.657101,-73.920616) split across Place IDs ChIJ7_o5EspdwokRpdTxHfYN0QA ("Work") & ChIJiYlv15FcwokREKjHh6X3tNc ("Searched Address")',
      'Local file:///var/mobile/Library/SMS/Attachments/... NDJSON/JSON paths await browser upload in Dossier 05 Analyzer',
    ],
  },
  {
    id: 'ex-i',
    code: 'EXHIBIT I',
    title: 'OpenAI / ChatGPT Privacy Export, Connector History & Auth Telemetry (11 Files)',
    dateObserved: 'Nov 19 – Dec 11, 2026 (Org Since Aug 6, 2025)',
    sourceFile:
      'personal_info_0ea6e742.json / history_aeeb61d5.json / snapshot_341fc276.json / user_authentications-1_a39a00d3.csv / Payments_Customer_Profile_7e71f9fb.json / User_b0e1aa72.json / report_837e77a7.html',
    summary:
      'Complete audit of all OpenAI / ChatGPT Privacy Export files for skiplarson11@gmail.com (user-Xs2gL6pOpcKH16L8KkQYP0Du · org-KNTjNJHvi15EIjfUemz57iqC · snapshot as_of 2026-12-11T01:06:22Z), proving Mac OS Safari MFA deletion, Cloudflare-masked installation of 1Password Developer Tools, PayPal (refreshed concurrently with Gmail at 21:51:56Z), and Gmail (gmail.modify), Microsoft ASN token hits, Google OAuth2 federation, 4-day report expiry, and Business workspace exclusion.',
    forensicSignificance:
      'Supplies raw timestamps, IPv6/IPv4 addresses, ASN attributions (Verizon Business, Cloudflare, Microsoft Corp, AT&T, Cablevision), all 9 explicitly installed ACTIVE connectors (is_implicitly_installed: false, is_read_only: false), Stripe customer ID (cus_Tiq8OBkSmInTTG), and the explicit report_837e77a7.html notice (4-day download availability + ChatGPT Business workspace exclusion).',
    extractedFacts: [
      'Nov 19 (16:16–16:20 UTC): Mac OS Safari password reset deleted 3 iOS push_auth MFA UUIDs & redirected to /connector_platform_oauth_redirect',
      'Nov 28 (12:30–14:21 UTC): Added Finances (Ledger), Health (Olympic, 13:38:05Z), Apple Health (13:38:13Z) & plugin_connector_1p_e569f8b8dfd08191903c9bd2cd7da9ac (13:38:19Z) + 2 passkey_creation_started -> Microsoft ASN 9.129.55.52 (Python aiohttp) logout',
      'Dec 5 (05:18–21:51 UTC) & Dec 7: Cloudflare proxy logins -> plugins_6a8f9d0180648191a781fc7d2351bf34 (1Password Dev), PayPal plugin_asdk_app_6a9b5923744081919700d462374ad1b6 (Primary updated_at 21:51:56Z), Gmail plugin_connector_1p_95d39881713c8191931482a62d6edff9 (gmail.modify at 21:51:51–55Z)',
      'Dec 11 (01:03:41–42 UTC): AT&T privacy login -> 1s later Microsoft ASN 13.83.237.187 issued token (app_VobLQkaUJ26fhfjugJVuGSEt) · snapshot_341fc276.json as_of 01:06:22Z',
      'Org org-KNTjNJHvi15EIjfUemz57iqC ALLOW_ALL API keys · OIDC google-oauth2|117124991061347187491 · Stripe cus_Tiq8OBkSmInTTG · report_837e77a7.html 4-day expiry & ChatGPT Business exclusion',
    ],
  },
  {
    id: 'ex-j',
    code: 'EXHIBIT J',
    title: 'FBI IC3 Complaint (528a1648bfc047bd983a96be3be9224c) & Hardware Identifiers',
    dateObserved: 'Filed July 16, 2026 · 7:12:31 PM EST',
    sourceFile: 'Complaint_Submitted_-_Internet_Crime_Complaint_Center__IC3__33f8a7b5.pdf',
    summary:
      'Official 7-page FBI IC3 filing by Mackenzy Paul documenting Boost Mobile (DISH Wireless) hardware identifiers, Google Removals Case 2-1124000041043, named subject Steven Padgones / Oneill Padgones Inc. Investigator, and exact June 29–30 EDT system events.',
    forensicSignificance:
      'Anchors federal jurisdiction (18 U.S.C. §§ 1028, 1028A, 1029, 1030, 1343) with immutable EID/IMEI identifiers and an existing FBI submission hash.',
    extractedFacts: [
      'IC3 Submission ID: 528a1648bfc047bd983a96be3be9224c · Filed 7/16/2026 7:12:31 PM EST',
      'Boost Mobile (DISH Wireless L.L.C.): 347-362-8258 · EID 8904305201000888972502921432019 · IMEI 352515986647577 · IMEI2 352515986892025 (Account PIN redacted)',
      'Named Subject: Steven padgones · Oneill padgones inc investigator · 355 main st beacon, NY 12508 · spagones@pago.us.com',
      'Google Removals Case 2-1124000041043 (Jun 30 05:35 / Jul 2 follow-up) · Precinct 67 & 73rd referral note',
    ],
  },
  {
    id: 'ex-k',
    code: 'EXHIBIT K',
    title: 'Google Nest — Google Home Premium Extended Video History Screen',
    dateObserved: 'July 27, 2026 · 5:14 PM',
    sourceFile: 'Screenshot_2026-07-27_at_5.14.55_PM_6e20017f.png',
    imagePath: '/assets/aistudio/Screenshot_2026-07-27_at_5.14.55_PM_6e20017f.png',
    summary:
      'Screenshot inside the Nest app confirming active enrollment in "Google Home Premium — Extended video history (Select cameras for recording)" concurrently with live Gmail notifications.',
    forensicSignificance:
      'Corroborates the dual Nest / Google Home camera recording ecosystem and shows where historical camera event clips must be preserved via Google LERS.',
    extractedFacts: [
      'App Context: Nest (< Nest back header) · Jul 27, 2026 at 5:14 PM',
      'Plan Banner: Google Home Premium — Extended video history (Select cameras for recording)',
      'Relevant Action: Audit BOTH Google Home members & legacy Nest Family/Guests rosters',
    ],
  },
  {
    id: 'ex-l',
    code: 'EXHIBIT L',
    title: 'Find My (Paerdegat Basin Park / NY22), Apple Home & Batch-10 File Audit',
    dateObserved: 'Aug 15, 2026 (01:47 AM) & Batch Audit',
    sourceFile:
      'Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png / TV___Home_-_Apple*.png / Home_app_-_Accessories_-_Apple_9592397f.png / location-history_1eed7b98.json',
    imagePath: '/assets/aistudio/Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png',
    summary:
      'Apple Find My screenshot capturing Paerdegat Basin Park (Bergen Ave & Paerdegat Ave) at 1:47 AM directly along the NYPD Floyd Bennett Field (NY22) approach corridor, paired with Apple Home / Level Lock+ screenshots and chain-of-custody audit of 6 auxiliary files.',
    forensicSignificance:
      'Connects late-night Find My location activity directly south of 9302 Kings Hwy toward NY22, while cleanly filtering non-victim DOJ antitrust PDFs (U.S. v. Microsoft 213460*.pdf), Whistl Modern Slavery PDF, blank Safari PDF, blank PNG, and empty iCloudWebSearch CSV.',
    extractedFacts: [
      'Find My (Aug 15, 01:47 AM): Paerdegat Basin Park (40.6247, -73.9054) — ~2.4 mi NW of NYPD NY22',
      'Apple Home PNGs: Level Lock+ with Home Key Support & HomeKit router accessory compatibility pages',
      'location-history_1eed7b98.json: Verified 5-record subset (Jun 28–30, 2026) matching location-history_032f0f18.json',
      'Filtered Non-Victim / Blank Artifacts: 213460*.pdf (U.S. v. Microsoft Felten), Anti_Slavery_Human_Trafficking_Statement_June_25_7d815357.pdf (Whistl UK HR.216 V9, signed June 30, 2025 by HR Director Lynn Dillon), Safari Oct 6 PDF (blank), Untitled.png (blank), iCloudWebSearch_2026-08-15.csv (0 rows)',
    ],
  },
  {
    id: 'ex-m',
    code: 'EXHIBIT M',
    title: 'Google Keep Batch (25 Files) — Apple S3 Sysdiagnose, App Store Connect & Boost Escalation',
    dateObserved: 'Jul 9 – Oct 29, 2026 (25-File Audit)',
    sourceFile:
      'https_northamerica-1.object-storage.apple.com_v01__85c4fd47.json / https_appstoreconnect.apple.com_m_INVALIDITCUSER_e_617ff508.json / Contacts_for_Account_Recovery_055354f8.json / Audio_Troubleshooting_5d3d7342.json / Device_management_payload_list_d63fa936.json',
    summary:
      'Forensic triage of all 25 newly uploaded Google Keep HTML/JSON notes and Gemini exports, separating high-value Apple/carrier telemetry URLs from blank timestamp stubs and empty scheduled-actions HTML.',
    forensicSignificance:
      'Proves an official Apple Field/Feedback sysdiagnose bundle (com.apple.DiagnosticExtensions.sysdiagnose.tar.gz) was generated/uploaded to Apple S3 on Aug 8, 2026 (11:26:43 UTC), alongside direct App Store Connect portal probing (INVALIDITCUSER), MDM payload reference capture, Boost Mobile activation_v2 URL, and checked-off FCC/BBB carrier escalations.',
    extractedFacts: [
      'Apple S3 Sysdiagnose (Aug 8, 11:26:43 UTC): northamerica-1.object-storage.apple.com/v01/FR/9080/8831/1000/63843527/com.apple.DiagnosticExtensions.sysdiagnose.tar.gz (Credential MKIA0879Y5FEZQ0RYD6Z)',
      'App Store Connect (Aug 8, 23:55 EDT): appstoreconnect.apple.com/m/INVALIDITCUSER?errorKey=ITC.signin.error.invalidUser.asc',
      'Boost Mobile & Escalation: boostmobile.com/shop/activation_v2/start/nr (Aug 8) + Contacts for Account Recovery checklist (Jul 9–Oct 23: Boost 833-502-6678, Store Rep, Supervisor, BBB, FCC)',
      'Apple MDM & Audio Diagnostics: Apple MDM Payload List (depdca795ebd), Xcode 26 Release Notes, Aug 4 Audio Troubleshooting (Bluetooth/AirPlay & iCloud Voice Memos)',
      'Verified Blank / Empty Stubs Filtered: gemini_scheduled_actions_data_93636fa0.html (empty <div>), OpenAI Status, Google Gemini stub, and 3 blank timestamped Keep exports (Aug 8 / Oct 29)',
    ],
  },
  {
    id: 'ex-n',
    code: 'EXHIBIT N',
    title: 'Gmail Hub Feedback System Info — iPhone17,5 (iOS 26.5.2) on k46510749@gmail.com',
    dateObserved: 'July 24, 2026 · 2:58:24 PM EDT',
    sourceFile: 'IMG_1973_daf1d075.png',
    imagePath: '/assets/aistudio/IMG_1973_daf1d075.png',
    summary:
      'iPhone Gmail Hub user-initiated feedback metadata screen captured at 2:58 PM on 5G showing Device model iPhone17,5 (iPhone 16e), OS version 26.5.2, Application version 6.0.260706.1806620, Battery 30.00% Unplugged, Feedback version 399015517, and account k46510749@gmail.com.',
    forensicSignificance:
      'Establishes immutable hardware-to-account provenance (iPhone17,5 on iOS 26.5.2 prior to post-migration iPhone18,5 iOS 27.0.1 in Exhibit H) just 9 minutes before Exhibit A’s unrecognized Mac OS Safari last activity (July 24, 3:07 PM) on the same k46510749@gmail.com account.',
    extractedFacts: [
      'Device Model: iPhone17,5 (iPhone 16e) · OS version: 26.5.2 · Language: en-US',
      'Account & Tag: k46510749@gmail.com · com.google.Gmail.PROD_USER_INITIATED_FEEDBACK_REPORT_HUB',
      'App & Feedback Build: 6.0.260706.1806620 · Feedback version 399015517 · Battery 30.00% Unplugged',
      'Timestamp: 7/24/26, 2:58:24 PM EDT (9 minutes prior to Exhibit A Mac OS Safari 3:07 PM)',
    ],
  },
  {
    id: 'ex-o',
    code: 'EXHIBIT O',
    title: 'Gmail HubClientLogs — GSL Mutation Failure, Nil APNS Token & EPC Skip (July 17)',
    dateObserved: 'July 17, 2026 · 19:38:41–45',
    sourceFile: 'IMG_1978_de33c0c7.png',
    imagePath: '/assets/aistudio/IMG_1978_de33c0c7.png',
    summary:
      'iPhone Gmail HubClientLogs capture (HubClientLogs_Client-com.google.Gmail...) documenting ConferenceKit ChimeGuestService / ChimeCallRegistrationService push-registration calls, AgeComplianceAccountSwitcher EPC check, and a GBTNetworkManagerServiceImpl GSL mutation error.',
    forensicSignificance:
      'Correlates July 17, 2026 iOS Gmail Hub runtime logs with DayLookup’s July 17 Herzl/Sutter location window—exposing nil APNS token registration skips (ChimeCallRegistrationService), permanent GSL mutation failures, and AgeComplianceAccountSwitcher EPC refresh skips.',
    extractedFacts: [
      '19:38:41.529: [ConferenceKit] ChimeGuestService enabled PremeetingHostNotification & APNS registration payload',
      '19:38:41.858: [AgeComplianceAccountSwitcher] refreshAgeCapabilities(for:) EPC not available, skipping',
      '19:38:42.040: [com.google.gmail] GBTNetworkManagerServiceImpl Permanent mutation failure received from GSL event',
      '19:38:42.330–42.340: PushKit unchanged (did not register in Chime) & "APNS token is nil, skipping APNS registration"',
    ],
  },
];

export const FRAUD_VECTORS: FraudPatternVector[] = [
  {
    id: 'fv-apple',
    domain: 'Apple Ecosystem & iTunes Fraud',
    platforms: ['Apple ID', 'iTunes / App Store', 'Apple Developer / Xcode 26', 'Apple Home'],
    mechanism:
      'Using mackenzypaul@icloud.com, paul.j24@icloud.com, and skiplarosn11@gmail.com to link Family Sharing billing, unauthorized iTunes/App Store purchases, subscription laundering, and Apple Developer accounts.',
    billingOrMoneyTrail:
      'Unauthorized iTunes / App Store charges, subscription mapping, gift credit/in-app routing, and developer payout or test-org enrollment.',
    evidenceSummary:
      'Persisted across 3x iPhone XR, iPhone 17e (AT&T), and iPhone 16e (June 21); Apple Support app (id1130498044) & Xcode 26 developer artifacts.',
  },
  {
    id: 'fv-google',
    domain: 'Google Cloud, Family Link & Nest',
    platforms: ['Gmail', 'Google Cloud', 'Google Workspace', 'Family Link', 'Google Nest'],
    mechanism:
      'Compromising skiplarson11@gmail.com, k46510749@gmail.com, pmackmanog55@gmail.com, and minors jaidenpaul709@gmail.com & jordanpaul2@gmail.com via Windows PC / Mac OS logins, OAuth app tokens, Family Link supervision, and school/business tenant overlaps.',
    billingOrMoneyTrail:
      'Google One shared storage/billing, Google Play Family Library, Google Cloud billing/API projects, and Takeout data exfiltration (July 7).',
    evidenceSummary:
      'Exhibit A (Mac OS Safari), Exhibit C (Case 6-8383000041002), Google Cloud Data Audit, and 70-record vs empty Location History JSONs.',
  },
  {
    id: 'fv-meta-ms',
    domain: 'Meta & Microsoft Developer / Billing Rails',
    platforms: ['Meta Business / Developer', 'Microsoft Account / Entra / 365'],
    mechanism:
      'Enrolling the same victim email identities into Meta and Microsoft developer/business portals using matching family/school/business organizational patterns.',
    billingOrMoneyTrail:
      'Cross-platform ad-account/merchant billing, subscription mapping, and potential money-laundering pass-through via linked payment methods.',
    evidenceSummary:
      'Same email & developer-account pattern observed across Apple, Google, Meta, and Microsoft ecosystems.',
  },
  {
    id: 'fv-banks-robinhood',
    domain: 'Worldwide AML Pass-Through, Robinhood Stock Trading (Yolandenestor@yah00.com), Stripe & PayPal',
    platforms: ['Robinhood Stock Trading', 'Stripe Live Billing', 'PayPal Payments API', 'Multiple Banks', 'Boost / AT&T'],
    mechanism:
      'Victim suffered $0 personal checking loss while perpetrators "made plenty" executing unauthorized stock investments in Robinhood under victim’s account and mother’s email Yolandenestor@yah00.com (verify both @yah00.com typo & @yahoo.com), paired with Stripe cus_Tiq8OBkSmInTTG, PayPal plugin_asdk_app_6a9b5923744081919700d462374ad1b6, Finances Ledger, +enterprise Admin (2FA: No), and gmail.modify/SOS SIM blindfolding.',
    billingOrMoneyTrail:
      'Brokerage stock trading gains (Form 1099-B), cross-border Stripe Connect / PayPal merchant APIs, ad-spend arbitrage (Meta/Google), global App Store payouts, and shadow ACH bank/fintech accounts verifiable via IRS Form 1099-B / 1099-K & ChexSystems.',
    evidenceSummary:
      'Victim Robinhood & Yolandenestor@yah00.com disclosure · Payments_Customer_Profile_7e71f9fb.json · history_aeeb61d5.json (PayPal/Ledger/gmail.modify) · Chrome_Passwords_b4c046bb.csv · IC3 528a1648bfc047bd983a96be3be9224c.',
  },
  {
    id: 'fv-surveillance',
    domain: 'IoT Surveillance Camera Network',
    platforms: ['Google Nest', 'Apple Home', 'UBox', 'Alfred Camera'],
    mechanism:
      'Attaching physical surveillance cameras to compromised family-shared or dual-roster accounts (Google Home vs Nest legacy Family & Guests, Apple HomeKit, UBox, Alfred Camera).',
    billingOrMoneyTrail:
      'Cloud camera storage subscriptions mapped to compromised Google/Apple billing accounts; persistent remote live-stream & motion alert visibility.',
    evidenceSummary:
      'Explicitly identified across all 4 surveillance ecosystems tied to the compromised email & family-sharing mesh.',
  },
];

export const SUBPOENA_TARGETS: SubpoenaPreserveItem[] = [
  {
    provider: 'Google LLC (LERS)',
    targetIdentifiers:
      'k46510749@gmail.com, skiplarson11@gmail.com, pmackmanog55@gmail.com, jaidenpaul709@gmail.com, jordanpaul2@gmail.com · Maps Case 6-8383000041002 · Removals Case 2-1124000041043',
    recordsRequested:
      'Auth & IP logs (June 28–Aug 8, 2026), Windows PC (June 29–July 7) & Mac OS Safari (July 23–24) session tokens, July 7 Takeout download IP, OAuth Client IDs, gmail.modify filters/deletions, Family Link manager change history, Google Payments/Cloud billing.',
    legalRationale: '18 U.S.C. § 2703(f) Preservation & Subpoena for unauthorized access (CFAA) & minor account compromise.',
  },
  {
    provider: 'Apple Inc. (Privacy & Law Enforcement)',
    targetIdentifiers: 'mackenzypaul@icloud.com, paul.j24@icloud.com, skiplarosn11@gmail.com, +enterprise · iPhone XR / 17e / 16e',
    recordsRequested:
      'Apple ID sign-in IPs, trusted device list, Apple Family Sharing roster, App Store Connect / Developer banking/tax/TIN enrollments, iTunes/App Store transaction & gift card redemption logs, Apple Home member logs.',
    legalRationale: 'Trace iTunes fraud, unauthorized Developer payout enrollments, and cross-device persistence.',
  },
  {
    provider: 'Boost Mobile (Dish Wireless) & AT&T',
    targetIdentifiers:
      '347-362-8258 · EID 8904305201000888972502921432019 · IMEI 352515986647577 · IMEI2 352515986892025 · iPhone 16e / 17e / 3x XR',
    recordsRequested:
      'Call/account access audit logs showing which agent/portal submitted the June 29–July 7 "Lost or Stolen" SIM report, eSIM/ICCID swap history, port-out/port-in requests, and Executive Relations case notes.',
    legalRationale: 'Identify insider/social-engineering vector used for SOS Mode lockout and 1-week AT&T follow-on.',
  },
  {
    provider: 'Meta Platforms, Inc.',
    targetIdentifiers: 'skiplarson11@gmail.com, k46510749@gmail.com, pmackmanog55@gmail.com, skiplarosn11@gmail.com',
    recordsRequested:
      'Meta Business Manager portfolio admin logs, Meta for Developers App IDs & webhook endpoints, Accounts Center linked profiles, ad-account payment instruments, and payout IP/bank history.',
    legalRationale: 'Separate Meta developer/business tenant persistence and cross-border ad-billing laundering rails.',
  },
  {
    provider: 'Microsoft Corporation (Legal Compliance)',
    targetIdentifiers:
      '9.129.55.52 (2026-11-28 14:21:48 UTC) · 13.83.237.187 (2026-12-11 01:03:42 UTC) · Victim email aliases',
    recordsRequested:
      'Azure VM / App Service / container tenant & billing attribution for IPs 9.129.55.52 (Python/3.13 aiohttp/3.14.4) and 13.83.237.187, plus Microsoft Live / Entra ID developer app registrations and sign-in IPs.',
    legalRationale: 'Identify cloud tenant behind automated Microsoft-ASN OpenAI token & session calls.',
  },
  {
    provider: 'OpenAI, LLC & Cloudflare, Inc.',
    targetIdentifiers:
      'user-Xs2gL6pOpcKH16L8KkQYP0Du · org-KNTjNJHvi15EIjfUemz57iqC · Stripe cus_Tiq8OBkSmInTTG · Cloudflare 2a09:bac2/bac3:*',
    recordsRequested:
      'Unredacted ChatGPT Business workspace records (excluded from report.html), API key creation/usage logs under ALLOW_ALL org policy, connector token scopes, Stripe billing cards, and Cloudflare WARP origin IPs for Dec 5 & Dec 7 timestamps.',
    legalRationale: 'Preserve omitted ChatGPT Business workspace evidence and unmask Cloudflare proxy origin IPs.',
  },
  {
    provider: 'FinCEN / SEC / FINRA / IRS-CI, Robinhood, PayPal, Stripe, Banks & IoT Camera Providers',
    targetIdentifiers:
      'IC3 528a1648bfc047bd983a96be3be9224c · Robinhood (Victim & Yolandenestor@yah00.com / @yahoo.com) · PayPal plugin_asdk · Stripe cus_Tiq8OBkSmInTTG · Nest/UBox/Alfred',
    recordsRequested:
      'Robinhood complete stock trade blotters, ACH funding source/withdrawal bank routing numbers, and IRS Form 1099-B; BSA/SAR filings; IRS 1099-K; PayPal Business/API sub-merchants; Stripe Connect payouts; ChexSystems/EWS account openings; and camera viewer login IPs.',
    legalRationale:
      'Investigate unauthorized brokerage stock-profit layering, Form 1099-B/1099-K tax-burden shifting, worldwide third-party money-laundering pass-through, and physical surveillance.',
  },
];
