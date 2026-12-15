import { useEffect, useState } from 'react';
import { EXHIBITS, ExhibitItem } from '../data/dossierData';
import { Maximize2, Plus, Trash2, X, FileText } from 'lucide-react';

export interface SupplementalRecord {
  id: string;
  category: 'Bank / Financial' | 'iTunes / Subscription' | 'Carrier (AT&T / Boost)' | 'Police / IC3 Report' | 'IoT Camera';
  institutionOrPlatform: string;
  referenceNumber: string;
  amountOrImpact: string;
  dateOccurred: string;
  notes: string;
}

const STORAGE_KEY = 'federal_dossier_supplemental_v1';

interface EvidenceExhibitsProps {
  onSupplementalChange?: (items: SupplementalRecord[]) => void;
}

export default function EvidenceExhibits({ onSupplementalChange }: EvidenceExhibitsProps) {
  const [zoomedExhibit, setZoomedExhibit] = useState<ExhibitItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [records, setRecords] = useState<SupplementalRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [category, setCategory] = useState<SupplementalRecord['category']>('Bank / Financial');
  const [institutionOrPlatform, setInstitutionOrPlatform] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [amountOrImpact, setAmountOrImpact] = useState('');
  const [dateOccurred, setDateOccurred] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
    onSupplementalChange?.(records);
  }, [records, onSupplementalChange]);

  function handleAddRecord(e: React.FormEvent) {
    e.preventDefault();
    if (!institutionOrPlatform.trim() || !referenceNumber.trim()) {
      setFormError('Enter both the Institution / Platform and Reference / Transaction ID.');
      return;
    }
    setFormError(null);
    const next: SupplementalRecord = {
      id: `supp-${Date.now()}`,
      category,
      institutionOrPlatform: institutionOrPlatform.trim(),
      referenceNumber: referenceNumber.trim(),
      amountOrImpact: amountOrImpact.trim() || 'Pending valuation',
      dateOccurred: dateOccurred.trim() || '2026',
      notes: notes.trim(),
    };
    setRecords((prev) => [next, ...prev]);
    setInstitutionOrPlatform('');
    setReferenceNumber('');
    setAmountOrImpact('');
    setDateOccurred('');
    setNotes('');
  }

  function handleDeleteRecord(id: string) {
    setRecords((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section id="exhibits" className="border-t border-slate-200 bg-slate-50 py-12">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            05. Primary Photographic &amp; Log Exhibits
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Verified Screenshot &amp; Export Exhibits (A–O)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Original device screenshots and extracted security logs preserved for federal review. Select any screenshot
            exhibit to inspect full-resolution timestamps, browser strings, and case identifiers.
          </p>
        </div>

        {/* Screenshot Exhibits */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {EXHIBITS.filter((ex) => ex.imagePath).map((ex) => (
            <article
              key={ex.id}
              className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <div className="relative flex h-72 items-center justify-center border-b border-slate-200 bg-slate-100 p-3">
                {!brokenImages[ex.id] && ex.imagePath ? (
                  <img
                    src={ex.imagePath}
                    alt={`${ex.code}: ${ex.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenImages((prev) => ({ ...prev, [ex.id]: true }))}
                    className="h-full w-auto max-w-full rounded object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 text-center text-slate-500">
                    <FileText className="h-8 w-8 text-slate-400" />
                    <span className="font-mono text-xs">{ex.sourceFile}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setZoomedExhibit(ex)}
                  aria-label={`Inspect ${ex.code} full size`}
                  className="no-print absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-xs hover:bg-slate-900 hover:text-white transition-colors"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Inspect
                </button>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900">{ex.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{ex.dateObserved}</span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900">{ex.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{ex.summary}</p>
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <p className="text-xs font-medium text-slate-900">Forensic Significance</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{ex.forensicSignificance}</p>
                </div>
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-700">
                  {ex.extractedFacts.map((fact) => (
                    <li key={fact} className="font-mono text-[11px] leading-snug text-slate-700">
                      • {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Text & Audit Log Exhibits D-E */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {EXHIBITS.filter((ex) => !ex.imagePath).map((ex) => (
            <article key={ex.id} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900">{ex.code}</span>
                <span aria-hidden="true">·</span>
                <span>{ex.dateObserved}</span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-slate-900">{ex.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{ex.summary}</p>
              <p className="mt-2 text-xs font-medium text-slate-800">{ex.forensicSignificance}</p>
              <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-700">
                {ex.extractedFacts.map((fact) => (
                  <li key={fact} className="font-mono text-[11px] leading-snug">
                    • {fact}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Supplemental Investigator Transaction & Case Reference Attachment Ledger */}
        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Supplemental Transaction, Carrier &amp; Police Case Ledger
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Attach exact bank wire/ACH IDs, Robinhood transfer IDs, iTunes receipt numbers, AT&amp;T/Boost account
                numbers, or local police/IC3 report numbers directly into your printable dossier and JSON export. Saved
                locally in your browser only.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              {records.length} attached {records.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          <form onSubmit={handleAddRecord} className="no-print mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="block text-[11px] font-medium text-slate-600">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupplementalRecord['category'])}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                <option value="Bank / Financial">Bank / Financial</option>
                <option value="iTunes / Subscription">iTunes / Subscription</option>
                <option value="Carrier (AT&T / Boost)">Carrier (AT&amp;T / Boost)</option>
                <option value="IoT Camera">IoT Camera</option>
                <option value="Police / IC3 Report">Police / IC3 Report</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600">Institution / Platform</label>
              <input
                type="text"
                value={institutionOrPlatform}
                onChange={(e) => setInstitutionOrPlatform(e.target.value)}
                placeholder="e.g. Robinhood / Chase / AT&T"
                className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600">Reference / Transaction ID</label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Order #, ACH ID, Case #"
                className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600">Amount / Impact</label>
              <input
                type="text"
                value={amountOrImpact}
                onChange={(e) => setAmountOrImpact(e.target.value)}
                placeholder="e.g. $1,450.00 / SIM Lock"
                className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600">Date</label>
              <input
                type="text"
                value={dateOccurred}
                onChange={(e) => setDateOccurred(e.target.value)}
                placeholder="e.g. 2026-07-04"
                className="mt-1 w-full rounded-md border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Attach Evidence
              </button>
            </div>

            <div className="sm:col-span-2 lg:col-span-6">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional forensic note (e.g., occurred while iPhone 16e was forced into SOS mode)..."
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </form>

          {formError && <p className="mt-2 text-xs text-red-700">{formError}</p>}

          {records.length > 0 ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Category</th>
                    <th className="py-2 pr-4 font-semibold">Institution</th>
                    <th className="py-2 pr-4 font-semibold">Reference ID</th>
                    <th className="py-2 pr-4 font-semibold">Date</th>
                    <th className="py-2 pr-4 font-semibold">Amount / Impact</th>
                    <th className="py-2 pr-4 font-semibold">Notes</th>
                    <th className="no-print py-2 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{rec.category}</td>
                      <td className="py-2.5 pr-4 text-slate-800">{rec.institutionOrPlatform}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-800">{rec.referenceNumber}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-600 tabular-nums">{rec.dateOccurred}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-900 tabular-nums">{rec.amountOrImpact}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{rec.notes || '—'}</td>
                      <td className="no-print py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.id)}
                          aria-label={`Remove ${rec.referenceNumber}`}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-slate-500 hover:bg-red-50 hover:text-red-700"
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
            <p className="mt-5 text-xs text-slate-500">
              No supplemental transaction IDs attached yet. Use the fields above to log specific bank statements,
              iTunes receipts, or police report numbers into your briefing packet.
            </p>
          )}
        </div>
      </div>

      {/* Fullscreen Exhibit Lightbox */}
      {zoomedExhibit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setZoomedExhibit(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomedExhibit.title}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-auto rounded-lg border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <div className="font-mono text-xs font-semibold text-slate-500">
                  {zoomedExhibit.code} · {zoomedExhibit.sourceFile}
                </div>
                <h4 className="mt-0.5 text-lg font-semibold text-slate-900">{zoomedExhibit.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setZoomedExhibit(null)}
                aria-label="Close exhibit viewer"
                className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {zoomedExhibit.imagePath && (
              <div className="mt-4 flex justify-center rounded-md bg-slate-100 p-4">
                <img
                  src={zoomedExhibit.imagePath}
                  alt={zoomedExhibit.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[60vh] w-auto rounded object-contain"
                />
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-slate-700">{zoomedExhibit.forensicSignificance}</p>
          </div>
        </div>
      )}
    </section>
  );
}
