import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChecklistCounts,
  filterChecklistItems,
  filterTimelineEventsForDate,
  findMissingChecklistSeeds,
  inferMediaMimeType,
  MAX_CLIENT_MEDIA_BYTES,
  validateClientMediaFile,
} from './forensicUtils';
import { SEED_CHECKLIST_ITEMS, type RevocationChecklistItem } from '../data/revocationData';

test('findMissingChecklistSeeds detects newly added tasks without duplicating existing ones', () => {
  const newlyAdded = new Set(['rev-meta-ig-whatsapp', 'rev-ios-vpn-mdm']);
  const existing = SEED_CHECKLIST_ITEMS.filter((item) => !newlyAdded.has(item.id)).map((item) => ({
    id: item.id,
  }));
  const missing = findMissingChecklistSeeds(SEED_CHECKLIST_ITEMS, existing);
  assert.equal(SEED_CHECKLIST_ITEMS.length, 13);
  assert.equal(existing.length, 11);
  assert.equal(missing.length, 2);
  assert.deepEqual(
    missing.map((m) => m.id),
    ['rev-meta-ig-whatsapp', 'rev-ios-vpn-mdm'],
  );
});

test('filterChecklistItems and computeChecklistCounts aggregate status and ecosystem accurately', () => {
  const items: RevocationChecklistItem[] = SEED_CHECKLIST_ITEMS.map((seed, idx) => ({
    ...seed,
    status: idx === 0 ? 'revoked' : idx === 1 ? 'in_progress' : 'pending',
    ownerNotes: '',
    ownerUid: 'owner-1',
  }));

  const counts = computeChecklistCounts(items);
  assert.deepEqual(counts, { total: 13, revoked: 1, inProgress: 1, pending: 11 });

  const applePending = filterChecklistItems(items, 'Apple', 'pending');
  assert.equal(applePending.length, 3);
  assert.ok(applePending.every((item) => item.ecosystem === 'Apple' && item.status === 'pending'));
});

test('inferMediaMimeType handles empty browser MIME types via file extension', () => {
  assert.equal(inferMediaMimeType('helicopter_pass.MOV', ''), 'video/quicktime');
  assert.equal(inferMediaMimeType('exhibit.jpg', 'image/jpg'), 'image/jpeg');
  assert.equal(inferMediaMimeType('notes.pdf', 'application/pdf'), null);
});

test('validateClientMediaFile enforces format and 50 MB size ceiling', () => {
  assert.deepEqual(
    validateClientMediaFile({ name: 'clip.mp4', type: 'video/mp4', size: 1024 }),
    { ok: true, mimeType: 'video/mp4' },
  );

  const oversized = validateClientMediaFile({
    name: 'huge.mp4',
    type: 'video/mp4',
    size: MAX_CLIENT_MEDIA_BYTES + 1,
  });
  assert.equal(oversized.ok, false);

  const empty = validateClientMediaFile({ name: 'empty.png', type: 'image/png', size: 0 });
  assert.equal(empty.ok, false);

  const badExt = validateClientMediaFile({ name: 'script.sh', type: '', size: 120 });
  assert.equal(badExt.ok, false);
});

test('filterTimelineEventsForDate resolves single-day events and multi-day intrusion spans', () => {
  const sample = [
    { id: 'tl-05', sortDate: '2026-06-29' },
    { id: 'tl-06', sortDate: '2026-06-30' },
    { id: 'tl-08', sortDate: '2026-07-23' },
    { id: 'tl-14', sortDate: '2026-12-05' },
    { id: 'tl-23', sortDate: '2026-10-23' },
  ];

  assert.deepEqual(
    filterTimelineEventsForDate(sample, '2026-07-04').map((e) => e.id),
    ['tl-05', 'tl-06'],
  );
  assert.deepEqual(
    filterTimelineEventsForDate(sample, '2026-07-24').map((e) => e.id),
    ['tl-08'],
  );
  assert.deepEqual(
    filterTimelineEventsForDate(sample, '2026-12-05').map((e) => e.id),
    ['tl-14'],
  );
  assert.deepEqual(
    filterTimelineEventsForDate(sample, '2026-07-09').map((e) => e.id),
    ['tl-23'],
  );
});
