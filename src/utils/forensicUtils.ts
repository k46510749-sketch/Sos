import type {
  RevocationChecklistItem,
  RevocationEcosystem,
  RevocationSeedItem,
  RevocationStatus,
} from '../data/revocationData';

export const MAX_CLIENT_MEDIA_BYTES = 50 * 1024 * 1024;

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.m4v': 'video/x-m4v',
  '.mpeg': 'video/mpeg',
  '.mpg': 'video/mpeg',
};

const ALLOWED_MIMES = new Set(Object.values(EXT_TO_MIME));

export function inferMediaMimeType(fileName: string, reportedType: string): string | null {
  const normalized = reportedType.trim().toLowerCase();
  if (normalized === 'image/jpg') return 'image/jpeg';
  if (ALLOWED_MIMES.has(normalized)) return normalized;
  if (normalized.startsWith('image/') || normalized.startsWith('video/')) {
    return normalized;
  }

  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = fileName.slice(dotIdx).toLowerCase();
    if (EXT_TO_MIME[ext]) return EXT_TO_MIME[ext];
  }
  return null;
}

export function validateClientMediaFile(params: {
  name: string;
  type: string;
  size: number;
}): { ok: true; mimeType: string } | { ok: false; error: string } {
  const mimeType = inferMediaMimeType(params.name, params.type);
  if (!mimeType) {
    return {
      ok: false,
      error:
        'Unsupported file format. Select a photo (PNG, JPEG, WebP, GIF) or video clip (MP4, MOV, WebM).',
    };
  }
  if (params.size <= 0) {
    return {
      ok: false,
      error: 'Selected media file is empty (0 bytes).',
    };
  }
  if (params.size > MAX_CLIENT_MEDIA_BYTES) {
    return {
      ok: false,
      error: 'File exceeds the 50 MB upload limit. Trim video clips under 50 MB before uploading.',
    };
  }
  return { ok: true, mimeType };
}

export function findMissingChecklistSeeds(
  seeds: RevocationSeedItem[],
  existingItems: Pick<RevocationChecklistItem, 'id'>[],
): RevocationSeedItem[] {
  const existingIds = new Set(existingItems.map((item) => item.id));
  return seeds.filter((seed) => !existingIds.has(seed.id));
}

export function filterChecklistItems(
  items: RevocationChecklistItem[],
  ecosystemFilter: 'All' | RevocationEcosystem,
  statusFilter: 'all' | RevocationStatus,
): RevocationChecklistItem[] {
  return items.filter((item) => {
    if (ecosystemFilter !== 'All' && item.ecosystem !== ecosystemFilter) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    return true;
  });
}

export function computeChecklistCounts(items: Pick<RevocationChecklistItem, 'status'>[]): {
  total: number;
  revoked: number;
  inProgress: number;
  pending: number;
} {
  let revoked = 0;
  let inProgress = 0;
  let pending = 0;
  for (const item of items) {
    if (item.status === 'revoked') revoked += 1;
    else if (item.status === 'in_progress') inProgress += 1;
    else pending += 1;
  }
  return {
    total: items.length,
    revoked,
    inProgress,
    pending,
  };
}

export function filterTimelineEventsForDate<T extends { id: string; sortDate: string }>(
  events: T[],
  selectedDate: string,
): T[] {
  return events.filter((ev) => {
    if (ev.sortDate === selectedDate) return true;
    // Multi-day forensic compromise spans
    if (ev.id === 'tl-05' || ev.id === 'tl-06') {
      return selectedDate >= '2026-06-29' && selectedDate <= '2026-07-07';
    }
    if (ev.id === 'tl-08') {
      return selectedDate === '2026-07-23' || selectedDate === '2026-07-24';
    }
    if (ev.id === 'tl-23') {
      return selectedDate === '2026-07-09' || selectedDate === '2026-10-23';
    }
    return false;
  });
}
