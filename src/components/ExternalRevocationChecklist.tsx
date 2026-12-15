import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  doc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ExternalLink, KeyRound, LogOut, ShieldCheck, Save } from 'lucide-react';
import { db, handleFirestoreError, OperationType, OWNER_EMAIL } from '../lib/firebase';
import { useOwnerAuth } from '../context/OwnerAuthContext';
import {
  RevocationChecklistItem,
  RevocationEcosystem,
  RevocationStatus,
  SEED_CHECKLIST_ITEMS,
} from '../data/revocationData';
import {
  computeChecklistCounts,
  filterChecklistItems,
  findMissingChecklistSeeds,
} from '../utils/forensicUtils';

const ECOSYSTEM_FILTERS: Array<'All' | RevocationEcosystem> = [
  'All',
  'OpenAI',
  'Apple',
  'Google',
  'Meta',
  'Microsoft',
  'Carrier / Hardware',
];

const STATUS_LABELS: Record<RevocationStatus, string> = {
  pending: 'Pending Action',
  in_progress: 'In Progress',
  revoked: 'Revoked & Secured',
};

export default function ExternalRevocationChecklist() {
  const {
    authReady,
    user,
    isSoleOwner,
    accessDeniedEmail,
    authError,
    signingIn,
    signInAsOwner,
    signOutOwner,
  } = useOwnerAuth();
  const [items, setItems] = useState<RevocationChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ecosystemFilter, setEcosystemFilter] = useState<'All' | RevocationEcosystem>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | RevocationStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  async function loadChecklist(uid: string): Promise<void> {
    setLoading(true);
    setErrorMsg(null);
    try {
      const q = query(
        collection(db, 'checklistItems'),
        where('ownerUid', '==', uid),
        limit(50),
      );
      const snap = await getDocs(q);
      const loaded: RevocationChecklistItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          ecosystem: data.ecosystem as RevocationEcosystem,
          title: String(data.title ?? ''),
          identifier: String(data.identifier ?? ''),
          priority: (data.priority ?? 'High') as RevocationChecklistItem['priority'],
          status: (data.status ?? 'pending') as RevocationStatus,
          actionSteps: String(data.actionSteps ?? ''),
          portalUrl: String(data.portalUrl ?? ''),
          ownerNotes: String(data.ownerNotes ?? ''),
          ownerUid: String(data.ownerUid ?? uid),
        };
      });

      const orderMap = new Map(SEED_CHECKLIST_ITEMS.map((seed, idx) => [seed.id, idx]));
      loaded.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));

      setItems(loaded);
      const initialDrafts: Record<string, string> = {};
      for (const item of loaded) {
        initialDrafts[item.id] = item.ownerNotes;
      }
      setNoteDrafts(initialDrafts);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'checklistItems');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isSoleOwner || !user?.uid) {
      setItems([]);
      setLoading(false);
      return;
    }
    void loadChecklist(user.uid);
  }, [isSoleOwner, user?.uid]);

  async function handleInitializeSeed(seedList = SEED_CHECKLIST_ITEMS): Promise<void> {
    if (!isSoleOwner || !user?.uid || seedList.length === 0) return;
    setInitializing(true);
    setErrorMsg(null);
    try {
      const batch = writeBatch(db);
      for (const seed of seedList) {
        const ref = doc(db, 'checklistItems', seed.id);
        batch.set(ref, {
          id: seed.id,
          ecosystem: seed.ecosystem,
          title: seed.title.slice(0, 200),
          identifier: seed.identifier.slice(0, 240),
          priority: seed.priority,
          status: 'pending',
          actionSteps: seed.actionSteps.slice(0, 2000),
          portalUrl: seed.portalUrl.slice(0, 300),
          ownerNotes: '',
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadChecklist(user.uid);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'Unable to initialize revocation checklist.',
      );
      handleFirestoreError(error, OperationType.WRITE, 'checklistItems');
    } finally {
      setInitializing(false);
    }
  }

  async function handleStatusChange(item: RevocationChecklistItem, nextStatus: RevocationStatus): Promise<void> {
    if (!isSoleOwner || !user?.uid || item.status === nextStatus) return;
    setSavingId(item.id);
    setErrorMsg(null);
    try {
      const ref = doc(db, 'checklistItems', item.id);
      await updateDoc(ref, {
        status: nextStatus,
        ownerNotes: (noteDrafts[item.id] ?? item.ownerNotes).slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row)),
      );
    } catch (error) {
      setErrorMsg('Failed to update checklist status.');
      handleFirestoreError(error, OperationType.UPDATE, `checklistItems/${item.id}`);
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveNotes(item: RevocationChecklistItem): Promise<void> {
    if (!isSoleOwner || !user?.uid) return;
    const nextNotes = (noteDrafts[item.id] ?? '').trim().slice(0, 2000);
    if (nextNotes === item.ownerNotes) return;
    setSavingId(item.id);
    setErrorMsg(null);
    try {
      const ref = doc(db, 'checklistItems', item.id);
      await updateDoc(ref, {
        status: item.status,
        ownerNotes: nextNotes,
        updatedAt: serverTimestamp(),
      });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, ownerNotes: nextNotes } : row)),
      );
    } catch (error) {
      setErrorMsg('Failed to save remediation notes.');
      handleFirestoreError(error, OperationType.UPDATE, `checklistItems/${item.id}`);
    } finally {
      setSavingId(null);
    }
  }

  const displayItems: RevocationChecklistItem[] = useMemo(() => {
    if (isSoleOwner) return items;
    return SEED_CHECKLIST_ITEMS.map((seed) => ({
      ...seed,
      status: 'pending' as RevocationStatus,
      ownerNotes: '',
      ownerUid: 'preview',
    }));
  }, [isSoleOwner, items]);

  const missingSeeds = useMemo(
    () => (isSoleOwner ? findMissingChecklistSeeds(SEED_CHECKLIST_ITEMS, items) : []),
    [isSoleOwner, items],
  );

  const filteredItems = useMemo(
    () => filterChecklistItems(displayItems, ecosystemFilter, statusFilter),
    [displayItems, ecosystemFilter, statusFilter],
  );

  const counts = useMemo(() => computeChecklistCounts(displayItems), [displayItems]);

  return (
    <section className="bg-white py-10">
      <div className="mx-auto max-w-[1200px] px-6 space-y-8">
        {/* Sole-Owner Identity & Project API Ownership */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className={`h-4 w-4 shrink-0 ${isSoleOwner ? 'text-emerald-700' : 'text-slate-700'}`} />
                <h2 className="text-base font-semibold text-slate-900">
                  Sole-Owner Access &amp; Admin Session Control
                </h2>
              </div>
              {isSoleOwner ? (
                <button
                  type="button"
                  onClick={() => void signOutOwner()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!authReady || signingIn}
                  onClick={() => void signInAsOwner()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {signingIn ? 'Verifying Google Session...' : 'Sign in as Sole Owner (Google)'}
                </button>
              )}
            </div>

            {accessDeniedEmail && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                Access Denied: <span className="font-mono font-semibold">{accessDeniedEmail}</span> is not authorized. Sign in specifically with{' '}
                <span className="font-mono font-semibold">{OWNER_EMAIL}</span>.
              </div>
            )}

            {authError && (
              <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                {authError}
              </div>
            )}

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200/70 pb-2">
                <dt className="text-slate-500">Verified Sole Owner Email</dt>
                <dd className="font-mono font-semibold text-slate-900">{user?.email ?? OWNER_EMAIL}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200/70 pb-2">
                <dt className="text-slate-500">Session State</dt>
                <dd className={`font-mono font-semibold ${isSoleOwner ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {isSoleOwner ? `Authenticated (${user?.uid})` : 'Read-Only Preview · Sign in to save changes'}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200/70 pb-2">
                <dt className="text-slate-500">Firestore Security Rules</dt>
                <dd className="font-mono text-emerald-800">
                  Locked to verified {OWNER_EMAIL} only
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-500">Backend Media AI Routes</dt>
                <dd className="font-mono text-emerald-800">
                  Server-verified ID Token + Email Gate
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 lg:col-span-5">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <KeyRound className="h-4 w-4 text-slate-900 shrink-0" />
              <h2 className="text-base font-semibold text-slate-900">
                Project Gemini API Key Ownership
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-700">
              All Gemini multimodal video and photograph analysis runs through your server backend
              using your project&apos;s attached secret key. To switch or rotate the Gemini API key
              to a key billed solely to your own Google Cloud account, update{' '}
              <span className="font-mono font-semibold text-slate-900">GEMINI_API_KEY</span> in
              the workspace <span className="font-semibold text-slate-900">Settings &gt; Secrets</span>{' '}
              panel.
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              No API key credentials are stored in browser state or exposed to client scripts.
            </p>
          </div>
        </div>

        {/* External Platform Key & Admin Revocation Checklist */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                08A. External Platform Key &amp; Admin Takeover Revocation Ledger
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                Cross-Platform Credential Rotation &amp; Sole-Admin Recovery Checklist
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Track revocation of exposed API keys, OAuth connectors, enterprise aliases, and carrier
                locks across all six ecosystems documented in the dossier. All status changes and
                remediation notes persist privately to your sole-owner Firestore database.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums shrink-0">
              <div>
                <span className="text-slate-500">Revoked: </span>
                <span className="font-mono font-semibold text-emerald-700">
                  {counts.revoked}/{counts.total}
                </span>
              </div>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <div>
                <span className="text-slate-500">In Progress: </span>
                <span className="font-mono font-semibold text-amber-700">{counts.inProgress}</span>
              </div>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <div>
                <span className="text-slate-500">Pending: </span>
                <span className="font-mono font-semibold text-red-700">{counts.pending}</span>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((row) => (
                <div key={row} className="h-24 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : isSoleOwner && items.length === 0 ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Revocation Checklist Not Yet Initialized
              </p>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600">
                Load all {SEED_CHECKLIST_ITEMS.length} verified revocation tasks (OpenAI org keys &amp;
                connectors, Apple +enterprise &amp; iOS VPN/MDM, Google Cloud/Family Link, Meta
                Business &amp; IG/WhatsApp, Microsoft Entra ASNs, and AT&amp;T/Boost SIM locks) into
                your owner-locked Firestore database.
              </p>
              <button
                type="button"
                disabled={initializing}
                onClick={() => void handleInitializeSeed(SEED_CHECKLIST_ITEMS)}
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {initializing
                  ? 'Initializing Checklist...'
                  : `Initialize ${SEED_CHECKLIST_ITEMS.length}-Point Revocation Checklist`}
              </button>
            </div>
          ) : (
            <>
              {isSoleOwner && missingSeeds.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <span>
                    {missingSeeds.length} new revocation task{missingSeeds.length === 1 ? '' : 's'} available
                    for your ledger (preserving existing statuses and notes).
                  </span>
                  <button
                    type="button"
                    disabled={initializing}
                    onClick={() => void handleInitializeSeed(missingSeeds)}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {initializing
                      ? 'Syncing...'
                      : `Sync ${missingSeeds.length} New Task${missingSeeds.length === 1 ? '' : 's'}`}
                  </button>
                </div>
              )}
              {!isSoleOwner && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
                  <span>
                    Previewing all {SEED_CHECKLIST_ITEMS.length} revocation actions. Sign in with{' '}
                    <span className="font-mono font-semibold text-slate-900">{OWNER_EMAIL}</span> above
                    to unlock status updates and private Firestore notes.
                  </span>
                </div>
              )}
              <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {ECOSYSTEM_FILTERS.map((eco) => (
                    <button
                      key={eco}
                      type="button"
                      onClick={() => setEcosystemFilter(eco)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        ecosystemFilter === eco
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {eco}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
                  {(['all', 'pending', 'in_progress', 'revoked'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        statusFilter === st
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st === 'all' ? 'All Statuses' : STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200">
                {filteredItems.map((item) => {
                  const noteDraft = noteDrafts[item.id] ?? item.ownerNotes;
                  const noteDirty = noteDraft.trim() !== item.ownerNotes;
                  return (
                    <div key={item.id} className="p-5 hover:bg-slate-50/50">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-slate-900">{item.ecosystem}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                item.priority === 'Critical'
                                  ? 'font-mono font-semibold text-red-700'
                                  : 'font-mono font-semibold text-amber-700'
                              }
                            >
                              {item.priority} Priority
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                item.status === 'revoked'
                                  ? 'font-medium text-emerald-700'
                                  : item.status === 'in_progress'
                                  ? 'font-medium text-amber-700'
                                  : 'font-medium text-red-700'
                              }
                            >
                              {STATUS_LABELS[item.status]}
                            </span>
                          </div>

                          <h4 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h4>
                          <div className="mt-0.5 font-mono text-xs text-slate-600 break-all">
                            {item.identifier}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-700">
                            {item.actionSteps}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${item.title}`}
                            value={item.status}
                            disabled={!isSoleOwner || savingId === item.id}
                            onChange={(e) =>
                              void handleStatusChange(item, e.target.value as RevocationStatus)
                            }
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none disabled:opacity-60"
                          >
                            <option value="pending">Pending Action</option>
                            <option value="in_progress">In Progress</option>
                            <option value="revoked">Revoked &amp; Secured</option>
                          </select>

                          {item.portalUrl.startsWith('https://') && (
                            <a
                              href={item.portalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
                            >
                              Security Console
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {isSoleOwner && (
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            onBlur={() => void handleSaveNotes(item)}
                            placeholder="Add verification timestamp, ticket #, or key rotation confirmation..."
                            className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                          />
                          {noteDirty && (
                            <button
                              type="button"
                              disabled={savingId === item.id}
                              onClick={() => void handleSaveNotes(item)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                            >
                              <Save className="h-3.5 w-3.5" />
                              Save Note
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {filteredItems.length === 0 && (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No revocation tasks match the selected ecosystem and status filters.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
