import { useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  FileVideo,
  Image as ImageIcon,
  Layers,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType, OWNER_EMAIL } from '../lib/firebase';
import { useOwnerAuth } from '../context/OwnerAuthContext';
import { ARCHIVED_EVIDENCE_IMAGES, ArchivedEvidenceImage } from '../data/revocationData';
import { validateClientMediaFile } from '../utils/forensicUtils';

const FOCUS_AREAS = [
  'General Forensic Inspection',
  'Helicopter Tail, Altitude & Acoustic Context',
  'Device Tampering, iOS & Developer UI',
  'Camera Surveillance & Motion Activity',
  'Financial, Carrier & Account Logs',
] as const;

export interface MediaAnalysisRecord {
  id: string;
  fileName: string;
  mediaKind: 'image' | 'video';
  mimeType: string;
  fileSizeBytes: number;
  sha256: string;
  focusArea: string;
  sourceOrigin: 'uploaded_file' | 'archived_exhibit';
  archivedAssetPath: string;
  executiveSummary: string;
  extractedIdentifiers: string[];
  anomaliesDetected: string[];
  correlationTags: string[];
  confidenceLevel: 'High' | 'Medium' | 'Low';
  ownerUid: string;
  createdAtMs: number;
}

interface ServerAnalysisPayload {
  fileName: string;
  mediaKind: 'image' | 'video';
  mimeType: string;
  fileSizeBytes: number;
  sha256: string;
  focusArea: string;
  sourceOrigin: 'uploaded_file' | 'archived_exhibit';
  archivedAssetPath: string;
  executiveSummary: string;
  extractedIdentifiers: string[];
  anomaliesDetected: string[];
  correlationTags: string[];
  confidenceLevel: 'High' | 'Medium' | 'Low';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaForensicAnalyzer() {
  const { user, isSoleOwner, signingIn, signInAsOwner, getOwnerToken } = useOwnerAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [focusArea, setFocusArea] = useState<string>(FOCUS_AREAS[0]);
  const [analyzingUpload, setAnalyzingUpload] = useState(false);
  const [analyzingArchivedId, setAnalyzingArchivedId] = useState<string | null>(null);
  const [batchRunning, setBatchRunning] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [reports, setReports] = useState<MediaAnalysisRecord[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [kindFilter, setKindFilter] = useState<'all' | 'video' | 'image'>('all');
  const [reportSearch, setReportSearch] = useState('');

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  async function loadReports(uid: string): Promise<void> {
    setLoadingReports(true);
    try {
      const q = query(
        collection(db, 'mediaAnalyses'),
        where('ownerUid', '==', uid),
        limit(50),
      );
      const snap = await getDocs(q);
      const rows: MediaAnalysisRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: String(data.id ?? d.id),
          fileName: String(data.fileName ?? ''),
          mediaKind: data.mediaKind === 'video' ? 'video' : 'image',
          mimeType: String(data.mimeType ?? ''),
          fileSizeBytes: Number(data.fileSizeBytes ?? 0),
          sha256: String(data.sha256 ?? ''),
          focusArea: String(data.focusArea ?? 'General Forensic Inspection'),
          sourceOrigin:
            data.sourceOrigin === 'archived_exhibit' ? 'archived_exhibit' : 'uploaded_file',
          archivedAssetPath: String(data.archivedAssetPath ?? ''),
          executiveSummary: String(data.executiveSummary ?? ''),
          extractedIdentifiers: Array.isArray(data.extractedIdentifiers)
            ? data.extractedIdentifiers.map(String)
            : [],
          anomaliesDetected: Array.isArray(data.anomaliesDetected)
            ? data.anomaliesDetected.map(String)
            : [],
          correlationTags: Array.isArray(data.correlationTags)
            ? data.correlationTags.map(String)
            : [],
          confidenceLevel:
            data.confidenceLevel === 'High' || data.confidenceLevel === 'Low'
              ? data.confidenceLevel
              : 'Medium',
          ownerUid: String(data.ownerUid ?? uid),
          createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now(),
        };
      });
      rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
      setReports(rows);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'mediaAnalyses');
    } finally {
      setLoadingReports(false);
    }
  }

  useEffect(() => {
    if (!isSoleOwner || !user?.uid) {
      setReports([]);
      setLoadingReports(false);
      return;
    }
    void loadReports(user.uid);
  }, [isSoleOwner, user?.uid]);

  async function persistAnalysisReport(payload: ServerAnalysisPayload): Promise<void> {
    if (!user?.uid) return;
    const id = `analysis-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const recordToSave = {
      id,
      fileName: payload.fileName.slice(0, 255),
      mediaKind: payload.mediaKind,
      mimeType: payload.mimeType.slice(0, 100),
      fileSizeBytes: Math.max(0, Math.min(payload.fileSizeBytes, 104857600)),
      sha256: payload.sha256,
      focusArea: payload.focusArea.slice(0, 80),
      sourceOrigin: payload.sourceOrigin,
      archivedAssetPath: payload.archivedAssetPath.slice(0, 300),
      executiveSummary: payload.executiveSummary.slice(0, 4000),
      extractedIdentifiers: payload.extractedIdentifiers.slice(0, 30).map((s) => s.slice(0, 300)),
      anomaliesDetected: payload.anomaliesDetected.slice(0, 30).map((s) => s.slice(0, 400)),
      correlationTags: payload.correlationTags.slice(0, 15).map((s) => s.slice(0, 80)),
      confidenceLevel: payload.confidenceLevel,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'mediaAnalyses', id), recordToSave);
      setReports((prev) => [
        {
          ...recordToSave,
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `mediaAnalyses/${id}`);
    }
  }

  function handleSelectFile(file: File | null): void {
    setUploadError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const validation = validateClientMediaFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.ok) {
      setUploadError(validation.error);
      return;
    }
    setSelectedFile(file);
  }

  async function handleAnalyzeUpload(): Promise<void> {
    if (!isSoleOwner) {
      setUploadError(`Sign in as the sole owner (${OWNER_EMAIL}) before running Gemini media analysis.`);
      return;
    }
    if (!selectedFile) {
      setUploadError('Choose a video clip or photograph before running analysis.');
      return;
    }
    setAnalyzingUpload(true);
    setUploadError(null);
    try {
      const token = await getOwnerToken();
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('focusArea', focusArea);

      const res = await fetch('/api/analyze-media', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const json = (await res.json()) as ServerAnalysisPayload & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || `Server returned status ${res.status}`);
      }

      await persistAnalysisReport(json);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Unable to analyze uploaded media.');
    } finally {
      setAnalyzingUpload(false);
    }
  }

  async function analyzeArchivedItem(item: ArchivedEvidenceImage): Promise<void> {
    if (!isSoleOwner) {
      setUploadError(`Sign in as the sole owner (${OWNER_EMAIL}) before running Gemini screenshot analysis.`);
      return;
    }
    setAnalyzingArchivedId(item.id);
    setUploadError(null);
    try {
      const token = await getOwnerToken();
      const res = await fetch('/api/analyze-archived', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assetPath: item.assetPath,
          focusArea: item.defaultFocus,
        }),
      });
      const json = (await res.json()) as ServerAnalysisPayload & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || `Server returned status ${res.status}`);
      }
      await persistAnalysisReport(json);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : `Failed to analyze ${item.title}.`,
      );
      throw error;
    } finally {
      setAnalyzingArchivedId(null);
    }
  }

  async function handleBatchAnalyzeArchived(): Promise<void> {
    const analyzedPaths = new Set(reports.map((r) => r.archivedAssetPath).filter(Boolean));
    const remaining = ARCHIVED_EVIDENCE_IMAGES.filter((img) => !analyzedPaths.has(img.assetPath));
    if (remaining.length === 0) return;

    setBatchRunning(true);
    setUploadError(null);
    try {
      for (const item of remaining) {
        await analyzeArchivedItem(item);
      }
    } catch {
      // Error surfaced in uploadError banner
    } finally {
      setBatchRunning(false);
    }
  }

  async function handleDeleteReport(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'mediaAnalyses', id));
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `mediaAnalyses/${id}`);
    }
  }

  const analyzedArchivedPaths = useMemo(
    () => new Set(reports.map((r) => r.archivedAssetPath).filter(Boolean)),
    [reports],
  );

  const remainingArchivedCount = useMemo(
    () => ARCHIVED_EVIDENCE_IMAGES.filter((img) => !analyzedArchivedPaths.has(img.assetPath)).length,
    [analyzedArchivedPaths],
  );

  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return reports.filter((rep) => {
      if (kindFilter !== 'all' && rep.mediaKind !== kindFilter) return false;
      if (!q) return true;
      return (
        rep.fileName.toLowerCase().includes(q) ||
        rep.executiveSummary.toLowerCase().includes(q) ||
        rep.extractedIdentifiers.some((id) => id.toLowerCase().includes(q)) ||
        rep.anomaliesDetected.some((an) => an.toLowerCase().includes(q)) ||
        rep.correlationTags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [reports, kindFilter, reportSearch]);

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-10">
      <div className="mx-auto max-w-[1200px] px-6 space-y-8">
        {/* Upload & Multimodal Analyzer */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              08B. Multimodal Video &amp; Photograph Forensic Analyzer
            </p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              Analyze Helicopter Videos, Surveillance Clips &amp; Device Screenshots
            </h3>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600">
              Upload new video recordings (MP4, MOV, WebM) or photos/screenshots (PNG, JPEG, WebP)
              up to 50 MB. Media bytes are analyzed directly by server-side Gemini AI and discarded
              after extraction; only the structured SHA-256 fingerprint, timestamps, identifiers,
              and forensic findings are stored in your private Firestore database.
            </p>
            {!isSoleOwner && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
                <span>
                  Running Gemini media extraction requires signing in as{' '}
                  <span className="font-mono font-semibold text-slate-900">{OWNER_EMAIL}</span>.
                </span>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void signInAsOwner()}
                  className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {signingIn ? 'Verifying...' : 'Sign in (Owner)'}
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0] ?? null;
                  handleSelectFile(file);
                }}
                className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center"
              >
                <Upload className="h-6 w-6 text-slate-500" />
                <p className="mt-2 text-sm font-medium text-slate-900">
                  Drop a video clip or photograph here, or browse local files
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  MP4, MOV, WebM, PNG, JPEG, WebP · Maximum 50 MB per clip
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm,video/x-m4v"
                  onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
                  className="sr-only"
                  id="forensic-media-upload"
                />
                <label
                  htmlFor="forensic-media-upload"
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Select Video or Image File
                </label>
              </div>

              {selectedFile && previewUrl && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900 truncate max-w-md">
                      {selectedFile.name}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {selectedFile.type} · {formatBytes(selectedFile.size)}
                    </span>
                  </div>
                  <div className="mt-3 flex justify-center rounded bg-slate-900/5 p-2">
                    {selectedFile.type.startsWith('video/') ? (
                      <video
                        src={previewUrl}
                        controls
                        className="max-h-64 w-auto rounded"
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt={selectedFile.name}
                        referrerPolicy="no-referrer"
                        className="max-h-64 w-auto rounded object-contain"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
              <div>
                <label
                  htmlFor="forensic-focus-select"
                  className="block text-xs font-semibold text-slate-900"
                >
                  Investigative Focus
                </label>
                <p className="mt-1 text-xs text-slate-600">
                  Guides extraction toward aviation markings, device UI indicators, camera activity,
                  or financial/account identifiers.
                </p>
                <select
                  id="forensic-focus-select"
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  className="mt-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {FOCUS_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>

                <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <div className="flex justify-between gap-4">
                    <dt>Analyzer Model</dt>
                    <dd className="font-mono text-slate-900">Gemini 4 Hydrogen</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Hash Verification</dt>
                    <dd className="font-mono text-slate-900">SHA-256 Digest</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Auth Requirement</dt>
                    <dd className="font-mono text-slate-900">Sole-Owner Bearer Token</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  disabled={!selectedFile || analyzingUpload}
                  onClick={() => void handleAnalyzeUpload()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {analyzingUpload
                    ? 'Analyzing Media with Gemini...'
                    : 'Run Gemini Forensic Analysis'}
                </button>
              </div>
            </div>
          </div>

          {uploadError && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {uploadError}
            </div>
          )}
        </div>

        {/* Existing Archived Exhibit Screenshots */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
                08C. Archived Exhibit Screenshots Ready for AI Inspection
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">
                {ARCHIVED_EVIDENCE_IMAGES.length} Existing Dossier Captures (Exhibits A, B, C, K, L, N, O, Home, TV &amp; iOS Certs)
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Run server-side Gemini extraction on any archived screenshot already attached to your
                dossier without re-uploading.
              </p>
            </div>
            <button
              type="button"
              disabled={batchRunning || analyzingArchivedId !== null || remainingArchivedCount === 0}
              onClick={() => void handleBatchAnalyzeArchived()}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5" />
              {batchRunning
                ? 'Analyzing Remaining...'
                : remainingArchivedCount === 0
                ? `All ${ARCHIVED_EVIDENCE_IMAGES.length} Screenshots Analyzed`
                : `Analyze Remaining (${remainingArchivedCount})`}
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ARCHIVED_EVIDENCE_IMAGES.map((item) => {
              const alreadyAnalyzed = analyzedArchivedPaths.has(item.assetPath);
              const isRunning = analyzingArchivedId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div>
                    <div className="flex h-36 items-center justify-center overflow-hidden rounded border border-slate-200 bg-white p-2">
                      <img
                        src={item.assetPath}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>{item.defaultFocus}</span>
                      {alreadyAnalyzed && (
                        <span className="font-mono font-semibold text-emerald-700">Analyzed</span>
                      )}
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.contextNote}</p>
                  </div>

                  <button
                    type="button"
                    disabled={isRunning || batchRunning}
                    onClick={() => void analyzeArchivedItem(item)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    {isRunning
                      ? 'Analyzing Screenshot...'
                      : alreadyAnalyzed
                      ? 'Re-Analyze Screenshot'
                      : 'Analyze Screenshot'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Saved Forensic Reports Archive */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Saved Media Forensic Findings ({reports.length})
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Structured multimodal extractions persisted exclusively under your verified sole-owner
                account.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(['all', 'video', 'image'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setKindFilter(kind)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      kindFilter === kind
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {kind === 'all' ? 'All Media' : kind === 'video' ? 'Videos' : 'Images'}
                  </button>
                ))}
              </div>

              <div className="relative w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Filter findings, tail #, IP..."
                  className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {loadingReports ? (
            <div className="mt-6 space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
              {!isSoleOwner
                ? `Sign in as ${OWNER_EMAIL} to view and record private Gemini video/photo forensic extractions.`
                : reports.length === 0
                ? 'No media forensic analyses recorded yet. Upload a video or photograph above, or click Analyze Screenshot on any archived exhibit.'
                : 'No saved media reports match your current filter.'}
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {filteredReports.map((rep) => (
                <article
                  key={rep.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-5"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                          {rep.mediaKind === 'video' ? (
                            <FileVideo className="h-3.5 w-3.5 text-slate-700" />
                          ) : (
                            <ImageIcon className="h-3.5 w-3.5 text-slate-700" />
                          )}
                          {rep.mediaKind === 'video' ? 'Video Clip' : 'Image / Screenshot'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatBytes(rep.fileSizeBytes)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rep.focusArea}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            rep.confidenceLevel === 'High'
                              ? 'font-semibold text-emerald-700'
                              : rep.confidenceLevel === 'Medium'
                              ? 'font-semibold text-amber-700'
                              : 'font-semibold text-slate-600'
                          }
                        >
                          {rep.confidenceLevel} Confidence
                        </span>
                      </div>

                      <h4 className="mt-1 font-mono text-sm font-semibold text-slate-900 break-all">
                        {rep.fileName}
                      </h4>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 break-all">
                        SHA-256: {rep.sha256}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleDeleteReport(rep.id)}
                      aria-label={`Delete analysis for ${rep.fileName}`}
                      className="inline-flex items-center gap-1 self-start rounded px-2.5 py-1.5 text-xs text-slate-500 hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-800">
                    {rep.executiveSummary}
                  </p>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-md border border-slate-200 bg-white p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Extracted Identifiers &amp; Markings
                      </div>
                      {rep.extractedIdentifiers.length > 0 ? (
                        <ul className="mt-2 space-y-1 font-mono text-xs text-slate-800">
                          {rep.extractedIdentifiers.map((id) => (
                            <li key={id} className="leading-snug break-words">
                              • {id}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs text-slate-500">
                          No legible alphanumeric identifiers extracted.
                        </p>
                      )}
                    </div>

                    <div className="rounded-md border border-slate-200 bg-white p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                        Forensic Anomalies &amp; Indicators
                      </div>
                      {rep.anomaliesDetected.length > 0 ? (
                        <ul className="mt-2 space-y-1 text-xs text-slate-800">
                          {rep.anomaliesDetected.map((anom) => (
                            <li key={anom} className="leading-snug">
                              • {anom}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs text-slate-500">
                          No overt tampering or anomaly noted in this capture.
                        </p>
                      )}
                    </div>
                  </div>

                  {rep.correlationTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-900">Correlations:</span>
                      <span>{rep.correlationTags.join(' · ')}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
