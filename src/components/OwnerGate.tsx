import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useOwnerAuth } from '../context/OwnerAuthContext';
import { OWNER_EMAIL } from '../lib/firebase';

export default function OwnerGate() {
  const { authReady, accessDeniedEmail, authError, signingIn, signInAsOwner } = useOwnerAuth();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Federal Cyber Dossier
          </span>
          <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
            Sole-Owner Restricted Access
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Lock className="h-5 w-5 text-slate-900 shrink-0" />
            <h1 className="text-xl font-bold tracking-tight [text-wrap:balance]">
              Sole-Owner Authorization Required
            </h1>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            This forensic briefing, external platform revocation ledger, and Gemini media analyzer
            are locked exclusively to the verified sole administrator account (
            <span className="font-mono text-xs font-semibold text-slate-900">{OWNER_EMAIL}</span>).
            Unauthenticated sessions and all other Google accounts are blocked at both the client
            and backend verification layers.
          </p>

          {accessDeniedEmail && (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-800">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                Access Denied: Restricted to Sole Owner
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-red-700">
                Signed-in account{' '}
                <span className="font-mono font-semibold">{accessDeniedEmail}</span> is not
                authorized and was immediately signed out. Sign in specifically with{' '}
                <span className="font-mono font-semibold">{OWNER_EMAIL}</span>.
              </p>
            </div>
          )}

          {authError && (
            <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              {authError}
            </div>
          )}

          <div className="mt-6 border-t border-slate-200 pt-6">
            {!authReady ? (
              <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200" />
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInAsOwner()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                {signingIn ? 'Verifying Google Session...' : 'Sign in as Sole Owner (Google)'}
              </button>
            )}
          </div>

          <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex items-center justify-between gap-4">
              <dt>Authorized Admin</dt>
              <dd className="font-mono text-slate-800">{OWNER_EMAIL}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt>Database &amp; API Enforcement</dt>
              <dd className="font-mono text-slate-800">Email Verified + ID Token</dd>
            </div>
          </dl>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto max-w-[1200px] px-6 text-xs text-slate-500">
          Federal Cyber &amp; Aerial Harassment Master Dossier · Single-Owner Protected Workspace
        </div>
      </footer>
    </div>
  );
}
