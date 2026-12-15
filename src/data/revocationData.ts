export type RevocationEcosystem =
  | 'OpenAI'
  | 'Apple'
  | 'Google'
  | 'Meta'
  | 'Microsoft'
  | 'Carrier / Hardware';

export type RevocationPriority = 'Critical' | 'High' | 'Medium';
export type RevocationStatus = 'pending' | 'in_progress' | 'revoked';

export interface RevocationSeedItem {
  id: string;
  ecosystem: RevocationEcosystem;
  title: string;
  identifier: string;
  priority: RevocationPriority;
  actionSteps: string;
  portalUrl: string;
}

export interface RevocationChecklistItem extends RevocationSeedItem {
  status: RevocationStatus;
  ownerNotes: string;
  ownerUid: string;
}

export interface ArchivedEvidenceImage {
  id: string;
  title: string;
  assetPath: string;
  defaultFocus: string;
  contextNote: string;
}

export const SEED_CHECKLIST_ITEMS: RevocationSeedItem[] = [
  {
    id: 'rev-openai-org-keys',
    ecosystem: 'OpenAI',
    title: 'Rotate & Restrict OpenAI Org API Keys (Remove ALLOW_ALL)',
    identifier: 'org-KNTjNJHvi15EIjfUemz57iqC · user-Xs2gL6pOpcKH16L8KkQYP0Du',
    priority: 'Critical',
    actionSteps:
      'Open OpenAI Platform -> API Keys & Organization Permissions. Revoke every active project/user API key, disable unrestricted ALLOW_ALL key permissions, and audit billing limits.',
    portalUrl: 'https://platform.openai.com/api-keys',
  },
  {
    id: 'rev-openai-connectors',
    ecosystem: 'OpenAI',
    title: 'Revoke OpenAI Third-Party OAuth & Gmail/PayPal Connectors',
    identifier: 'gmail.modify · PayPal · Cloudflare connector callbacks (skiplarson11@gmail.com)',
    priority: 'Critical',
    actionSteps:
      'Open ChatGPT -> Settings -> Connected Apps / Security. Disconnect Gmail (gmail.modify), PayPal, and any custom GPT/MCP or Cloudflare callback integrations; click Sign out all devices.',
    portalUrl: 'https://chatgpt.com/#settings/Security',
  },
  {
    id: 'rev-openai-mfa-biz',
    ecosystem: 'OpenAI',
    title: 'Re-Enable Authenticator MFA & Audit Excluded ChatGPT Business Seat',
    identifier: 'Mac OS Safari MFA purge (Nov 19–Dec 11) · ChatGPT Business Workspace',
    priority: 'Critical',
    actionSteps:
      'Re-enroll hardware/TOTP MFA on skiplarson11@gmail.com, check workspace member roster for an excluded Business/Enterprise tenant, and downgrade or remove unauthorized seats.',
    portalUrl: 'https://chatgpt.com/admin',
  },
  {
    id: 'rev-apple-enterprise',
    ecosystem: 'Apple',
    title: 'Purge +enterprise 2FA-Free Admin Alias & App Store Connect Role',
    identifier: 'mackenzypaul+enterprise@icloud.com · INVALIDITCUSER · App Store Connect',
    priority: 'Critical',
    actionSteps:
      'Log into Apple Account & App Store Connect Users and Access as sole Account Holder. Remove +enterprise aliases, revoke unauthorized Developer/Xcode 26 certificates, and force 2FA on all trusted devices.',
    portalUrl: 'https://appstoreconnect.apple.com/access/users',
  },
  {
    id: 'rev-apple-family-home',
    ecosystem: 'Apple',
    title: 'Lock Apple Family Sharing, iTunes Billing & HomeKit Accessory Roster',
    identifier: 'mackenzypaul@icloud.com · paul.j24@icloud.com · skiplarosn11@gmail.com',
    priority: 'Critical',
    actionSteps:
      'Open Settings -> Family Sharing & Apple Home app -> Home Settings. Remove unauthorized resident/guest accounts, disable Purchase Sharing temporarily, and change Apple Account Password.',
    portalUrl: 'https://account.apple.com/',
  },
  {
    id: 'rev-google-oauth-gmail',
    ecosystem: 'Google',
    title: 'Purge Google Cloud Projects, Apps Script Triggers & gmail.modify Grants',
    identifier: 'k46510749@gmail.com · skiplarson11@gmail.com · pmackmanog55@gmail.com',
    priority: 'Critical',
    actionSteps:
      'Visit Google Account Security -> Third-party apps & services -> Revoke all unknown OAuth grants (especially gmail.modify, Drive appdata, and OpenAI/Cloudflare links). Remove unrecognized Windows PC & Mac Safari sessions.',
    portalUrl: 'https://myaccount.google.com/permissions',
  },
  {
    id: 'rev-google-family-link',
    ecosystem: 'Google',
    title: 'Verify Sole Parent Supervisor on Minor Family Link & Nest Rosters',
    identifier: 'jaidenpaul709@gmail.com · jordanpaul2@gmail.com · Google Home / Legacy Nest',
    priority: 'Critical',
    actionSteps:
      'Open Google Family Group & Google Home settings. Confirm only your verified parent email holds Parent/Manager status and remove any secondary home members or Nest invitations.',
    portalUrl: 'https://families.google.com/families',
  },
  {
    id: 'rev-meta-business',
    ecosystem: 'Meta',
    title: 'Remove Unauthorized Meta Business Portfolio & Ad Account Admins',
    identifier: 'Meta Business Manager · Linked WhatsApp / Instagram / Ad Billing',
    priority: 'High',
    actionSteps:
      'Open Meta Business Settings -> People & Partners. Remove unknown Full Control admins, revoke developer app tokens, freeze unauthorized ad payment methods, and check Where You Are Logged In.',
    portalUrl: 'https://business.facebook.com/settings/people',
  },
  {
    id: 'rev-meta-ig-whatsapp',
    ecosystem: 'Meta',
    title: 'Purge WhatsApp Linked Devices, Lock Call IPs & Disconnect Instagram Contacts Sync',
    identifier: 'WhatsApp Companion Mode · Protect IP in Calls · Instagram Accounts Center',
    priority: 'Critical',
    actionSteps:
      'In WhatsApp: Settings -> Linked Devices (log out all unknown browsers/PCs), Privacy -> Advanced -> ON for Protect IP address in calls & Disable link previews, Chats -> Chat Backup -> enable End-to-End Encrypted Backup. In Instagram: Settings -> Accounts Center -> separate logins, turn off Contacts Syncing & audit Off-Meta Activity.',
    portalUrl: 'https://accountscenter.instagram.com/',
  },
  {
    id: 'rev-ios-vpn-mdm',
    ecosystem: 'Apple',
    title: 'Break Self-Reinstalling iPhone VPN, MDM & ADE Serial Persistence Loop',
    identifier: 'VPN & Device Management · NEVPNManager Apps · Apple Business/School ADE · Keychain',
    priority: 'Critical',
    actionSteps:
      'First screenshot VPN & Device Management + any Supervised banner. Next turn OFF VPN Connect On Demand, delete any host NEVPNManager/VPN/school-filter app BEFORE deleting the VPN profile, turn OFF iCloud Passwords & Keychain, purge legacy iPhone XR / +enterprise seats, and Reset Network Settings. If Remote Management/VPN still returns, verify ADE serial enrollment with Apple and perform a clean DFU restore choosing "Don’t Transfer Apps & Data" on a brand-new Apple ID.',
    portalUrl: 'https://support.apple.com/guide/deployment/payload-list-for-iphone-and-ipad-depdca795ebd/web',
  },
  {
    id: 'rev-ms-entra-asn',
    ecosystem: 'Microsoft',
    title: 'Revoke Microsoft Entra / Azure Sessions & Block Non-Owner App Consent',
    identifier: 'Microsoft Azure ASNs 9.129.55.52 & 13.83.237.187 · Windows PC Sessions',
    priority: 'Critical',
    actionSteps:
      'Open Microsoft Account Security & Entra Portal -> Sign out everywhere, revoke enterprise app consent, remove unknown Windows devices, and replace recovery email/phone with hardware-backed MFA.',
    portalUrl: 'https://account.live.com/Activity',
  },
  {
    id: 'rev-carrier-sim',
    ecosystem: 'Carrier / Hardware',
    title: 'Enforce AT&T Number Transfer PIN / Port Freeze & Close Boost Mobile Fraud',
    identifier: 'iPhone 17e (AT&T) · iPhone 16e (Boost Mobile SOS Lockout) · 3x iPhone XR',
    priority: 'Critical',
    actionSteps:
      'Enable Carrier Wireless Account Lock / Number Lock with AT&T Fraud Dept, obtain written port-out/SIM-swap audit logs, and confirm Boost Mobile account is permanently closed with zero balance/IMEI blacklist.',
    portalUrl: 'https://www.att.com/acctmgmt/profile/security',
  },
  {
    id: 'rev-cam-alfred-ubox',
    ecosystem: 'Carrier / Hardware',
    title: 'Reset UBox & AlfredCamera Credentials and Re-Pair Local Hardware',
    identifier: 'UBox Surveillance Camera · AlfredCamera · Apple Home / Nest',
    priority: 'High',
    actionSteps:
      'Change passwords on UBox and AlfredCamera, revoke all shared viewer links, factory reset local camera units, and re-bind exclusively on an isolated SSID.',
    portalUrl: 'https://alfred.camera/webapp/',
  },
];

export const ARCHIVED_EVIDENCE_IMAGES: ArchivedEvidenceImage[] = [
  {
    id: 'arch-img-2106',
    title: 'Exhibit A — Mac OS Safari Intrusion Alert (July 23–24)',
    assetPath: '/assets/aistudio/IMG_2106_a15a71dd.jpeg',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Critical Security Alert for k46510749@gmail.com showing unrecognized Mac OS Safari sign-in.',
  },
  {
    id: 'arch-img-1982',
    title: 'Exhibit B — Google Maps Support Case 6-8383000041002',
    assetPath: '/assets/aistudio/IMG_1982_6a4f849d.png',
    defaultFocus: 'Financial, Carrier & Account Logs',
    contextNote: 'Google One / Maps case correspondence confirming case #6-8383000041002.',
  },
  {
    id: 'arch-img-1969',
    title: 'Exhibit C — Google Takeout & Content Removal Confirmation',
    assetPath: '/assets/aistudio/IMG_1969_ac0a5bb2.png',
    defaultFocus: 'Financial, Carrier & Account Logs',
    contextNote: 'Case #2-1124000041043 and July 7 archive timestamp during carrier lockout window.',
  },
  {
    id: 'arch-ss-jul27',
    title: 'Exhibit K — iCloud / Apple Support Capture (July 27, 5:14 PM)',
    assetPath: '/assets/aistudio/Screenshot_2026-07-27_at_5.14.55_PM_6e20017f.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Desktop capture from July 27 showing Apple account / home configuration state.',
  },
  {
    id: 'arch-ss-aug15',
    title: 'Exhibit L — Apple Device / Account Capture (Aug 15, 1:47 AM)',
    assetPath: '/assets/aistudio/Screenshot_2026-08-15_at_1.47.37_AM_a612d6a9.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Late-night Aug 15 capture documenting active hardware/session anomalies.',
  },
  {
    id: 'arch-home-acc',
    title: 'Home App Accessories Roster — Apple HomeKit Exposure',
    assetPath: '/assets/aistudio/Home_app_-_Accessories_-_Apple_9592397f.png',
    defaultFocus: 'Camera Surveillance & Motion Activity',
    contextNote: 'Apple Home accessories settings showing smart home / camera permissions.',
  },
  {
    id: 'arch-tv-home-1',
    title: 'TV & Home Settings — Apple Account Capture #1',
    assetPath: '/assets/aistudio/TV___Home_-_Apple_bc40e80c.png',
    defaultFocus: 'Camera Surveillance & Motion Activity',
    contextNote: 'Apple TV & Home hub configuration screenshot.',
  },
  {
    id: 'arch-tv-home-2',
    title: 'TV & Home Settings — Apple Account Capture #2',
    assetPath: '/assets/aistudio/TV___Home_-_Apple_2_bc40e80c.png',
    defaultFocus: 'Camera Surveillance & Motion Activity',
    contextNote: 'Secondary Apple TV & Home hub settings capture.',
  },
  {
    id: 'arch-untitled',
    title: 'Additional Archived Evidence Capture (Untitled.png)',
    assetPath: '/assets/aistudio/Untitled_3a051918.png',
    defaultFocus: 'General Forensic Inspection',
    contextNote: 'Archived forensic screenshot from Health & Surveillance upload batch.',
  },
  {
    id: 'arch-cert-4599',
    title: 'iOS AppleCare Profile Signing Certificate (IMG_4599)',
    assetPath: '/assets/aistudio/IMG_4599_61b1050f.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Leaf signing cert Serial 1235786471429321934 (Not Valid Before 11/10/25).',
  },
  {
    id: 'arch-cert-4606',
    title: 'iOS Apple Application Integration 2 CA (IMG_4606)',
    assetPath: '/assets/aistudio/IMG_4606_992b8164.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Intermediate CA chaining AppleCare signing cert to Apple Root CA.',
  },
  {
    id: 'arch-img-1973',
    title: 'Exhibit N — Gmail Hub System Info iPhone17,5 (July 24, 2:58 PM EDT)',
    assetPath: '/assets/aistudio/IMG_1973_daf1d075.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Confirms iPhone17,5 (iOS 26.5.2) on k46510749@gmail.com 9 minutes before Exhibit A Mac Safari (3:07 PM).',
  },
  {
    id: 'arch-img-1978',
    title: 'Exhibit O — Gmail HubClientLogs PushKit/APNS & GSL Error (July 17)',
    assetPath: '/assets/aistudio/IMG_1978_de33c0c7.png',
    defaultFocus: 'Device Tampering, iOS & Developer UI',
    contextNote: 'Logs ChimeCallRegistrationService nil APNS token, EPC skip, and GSL permanent mutation failure.',
  },
];
