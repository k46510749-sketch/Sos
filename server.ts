import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { GoogleGenAI, ThinkingLevel, Type, createPartFromUri } from '@google/genai';

const OWNER_EMAIL = 'k46510749@gmail.com';
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB max
const INLINE_THRESHOLD_BYTES = 15 * 1024 * 1024; // 15 MB inline threshold

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/x-m4v',
  'video/mpeg',
]);

const EXT_TO_ALLOWED_MIME: Record<string, string> = {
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

function resolveAllowedMediaMime(rawMime: string, originalName: string): string | null {
  const mime = rawMime.trim().toLowerCase();
  const normalized = mime === 'image/jpg' ? 'image/jpeg' : mime;
  if (ALLOWED_IMAGE_MIMES.has(normalized) || ALLOWED_VIDEO_MIMES.has(normalized)) {
    return normalized;
  }
  if (!mime || mime === 'application/octet-stream') {
    const ext = path.extname(originalName || '').toLowerCase();
    return EXT_TO_ALLOWED_MIME[ext] ?? null;
  }
  return null;
}

const FOCUS_AREA_ALLOWLIST = new Set([
  'General Forensic Inspection',
  'Helicopter Tail, Altitude & Acoustic Context',
  'Device Tampering, iOS & Developer UI',
  'Camera Surveillance & Motion Activity',
  'Financial, Carrier & Account Logs',
]);

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

interface AuthenticatedRequest extends Request {
  ownerAuth?: DecodedIdToken;
}

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (
      !parsed.projectId ||
      parsed.projectId === 'remixed-project-id' ||
      parsed.firestoreDatabaseId === 'remixed-firestore-database-id'
    ) {
      return null;
    }
    return parsed.projectId;
  } catch {
    return null;
  }
}

const projectId = loadFirebaseProjectId();
const adminApp = projectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId })
  : null;
const adminAuth = adminApp ? getAuth(adminApp) : null;

async function requireSoleOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!adminAuth) {
    res.status(503).json({
      error: 'Authentication verifier is not initialized. Check firebase-applet-config.json.',
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Bearer authorization token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authorization token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email ?? '').toLowerCase();
    if (email !== OWNER_EMAIL || decoded.email_verified !== true) {
      res.status(403).json({
        error: `Access denied. This dossier console is locked strictly to verified sole owner ${OWNER_EMAIL}.`,
      });
      return;
    }
    req.ownerAuth = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired Google session token. Sign in again.' });
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'No Gemini API key is configured on the server. Add or update GEMINI_API_KEY in Settings > Secrets.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeStringArray(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxLen));
}

function normalizeConfidence(val: unknown): 'High' | 'Medium' | 'Low' {
  if (val === 'High' || val === 'Medium' || val === 'Low') return val;
  return 'Medium';
}

async function runForensicMediaAnalysis(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  focusArea: string;
}): Promise<{
  executiveSummary: string;
  extractedIdentifiers: string[];
  anomaliesDetected: string[];
  correlationTags: string[];
  confidenceLevel: 'High' | 'Medium' | 'Low';
}> {
  const ai = getGeminiClient();
  const isVideo = ALLOWED_VIDEO_MIMES.has(params.mimeType);
  const safeFocus = FOCUS_AREA_ALLOWLIST.has(params.focusArea)
    ? params.focusArea
    : 'General Forensic Inspection';

  const systemInstruction = [
    'You are a senior digital, aviation, and cyber-forensic evidence analyst assisting a federal cyber & aerial harassment investigation.',
    'Analyze ONLY what is objectively visible or audible in the supplied image or video clip. Never fabricate unseen identifiers or timestamps.',
    'Case anchor context for cross-reference when matching visible artifacts:',
    '- Residence anchor: 9302 Kings Hwy (6th Floor), Brooklyn NY; intersections: Herzl & Sutter, Park & Utica, Montgomery & Troy, Paerdegat Basin, Floyd Bennett Field (NY22).',
    '- Tracked rotorcraft: N38BL (Hex A45915), N920PD, N917PD, N918PD.',
    '- Tracked ecosystems/indicators: Apple Home / TV & Home, Nest, UBox, AlfredCamera, iPhone 16e/17e/XR, Boost Mobile/AT&T SIM, App Store Connect, OpenAI/ChatGPT, Google Family Link.',
    'Produce concise, high-precision forensic prose suitable for an investigative exhibit log.',
  ].join(' ');

  const promptText = [
    `File: ${params.fileName} (${isVideo ? 'Video Clip' : 'Photograph / Screenshot'})`,
    `Primary Investigative Focus: ${safeFocus}`,
    'Extract:',
    '1. executiveSummary: Clear factual summary of what the media shows (including exact visible timestamps, on-screen text, aircraft/building/camera details, or audio/motion events if video). Keep under 2500 characters.',
    '2. extractedIdentifiers: Exact visible strings (aircraft tail numbers, timestamps, emails, device models, IPs, URLs, accessory names, case IDs, street signs). Empty list if none visible.',
    '3. anomaliesDetected: Concrete suspicious indicators, discrepancies, access violations, low-altitude visual/audio cues, or configuration defects observed.',
    '4. correlationTags: Short category tags linking to dossier sections (e.g. Aerial N38BL, Apple Home, Kids Safety, Carrier SIM, Remote Control, Financial).',
    '5. confidenceLevel: High, Medium, or Low based on media clarity and legible detail.',
  ].join('\n');

  let uploadedRemoteName: string | null = null;
  try {
    let mediaPart:
      | { inlineData: { mimeType: string; data: string } }
      | ReturnType<typeof createPartFromUri>;

    if (params.buffer.length <= INLINE_THRESHOLD_BYTES) {
      mediaPart = {
        inlineData: {
          mimeType: params.mimeType,
          data: params.buffer.toString('base64'),
        },
      };
    } else {
      const blob = new Blob([new Uint8Array(params.buffer)], { type: params.mimeType });
      let uploaded = await ai.files.upload({
        file: blob,
        config: {
          mimeType: params.mimeType,
          displayName: params.fileName.slice(0, 120),
        },
      });
      uploadedRemoteName = uploaded.name ?? null;

      let attempts = 0;
      while (uploaded.state === 'PROCESSING' && attempts < 25) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (!uploaded.name) break;
        uploaded = await ai.files.get({ name: uploaded.name });
        attempts += 1;
      }

      if (uploaded.state === 'FAILED' || !uploaded.uri) {
        throw new Error('Video preprocessing failed before model analysis. Try a shorter MP4/MOV clip.');
      }

      mediaPart = createPartFromUri(uploaded.uri, uploaded.mimeType ?? params.mimeType);
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [mediaPart, { text: promptText }],
      },
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            extractedIdentifiers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            anomaliesDetected: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correlationTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            confidenceLevel: { type: Type.STRING },
          },
          required: [
            'executiveSummary',
            'extractedIdentifiers',
            'anomaliesDetected',
            'correlationTags',
            'confidenceLevel',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const summary =
      typeof parsed.executiveSummary === 'string' && parsed.executiveSummary.trim()
        ? parsed.executiveSummary.trim().slice(0, 3900)
        : 'Media analyzed cleanly; no legible summary text returned.';

    return {
      executiveSummary: summary,
      extractedIdentifiers: normalizeStringArray(parsed.extractedIdentifiers, 30, 280),
      anomaliesDetected: normalizeStringArray(parsed.anomaliesDetected, 30, 380),
      correlationTags: normalizeStringArray(parsed.correlationTags, 15, 75),
      confidenceLevel: normalizeConfidence(parsed.confidenceLevel),
    };
  } finally {
    if (uploadedRemoteName) {
      try {
        await ai.files.delete({ name: uploadedRemoteName });
      } catch {
        // Ignore cleanup failures
      }
    }
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const resolved = resolveAllowedMediaMime(file.mimetype, file.originalname);
    if (resolved) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Unsupported file type (${file.mimetype}). Upload PNG, JPEG, WebP, GIF, MP4, MOV, or WebM media.`,
        ),
      );
    }
  },
});

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-media', requireSoleOwner, (req: AuthenticatedRequest, res: Response) => {
    upload.single('file')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const msg =
          uploadErr instanceof Error ? uploadErr.message : 'Media upload validation failed.';
        res.status(400).json({ error: msg });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'Select a video clip or photograph to analyze.' });
        return;
      }

      const mimeType = resolveAllowedMediaMime(req.file.mimetype, req.file.originalname);
      if (!mimeType) {
        res.status(400).json({ error: 'Unsupported media format.' });
        return;
      }
      const mediaKind: 'image' | 'video' = ALLOWED_VIDEO_MIMES.has(mimeType) ? 'video' : 'image';
      const safeName = path.basename(req.file.originalname || 'uploaded-media').slice(0, 250);
      const focusArea =
        typeof req.body?.focusArea === 'string' && req.body.focusArea.trim()
          ? req.body.focusArea.trim().slice(0, 80)
          : 'General Forensic Inspection';

      const sha256 = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

      try {
        const result = await runForensicMediaAnalysis({
          buffer: req.file.buffer,
          fileName: safeName,
          mimeType,
          focusArea,
        });

        res.json({
          fileName: safeName,
          mediaKind,
          mimeType,
          fileSizeBytes: req.file.size,
          sha256,
          focusArea: FOCUS_AREA_ALLOWLIST.has(focusArea)
            ? focusArea
            : 'General Forensic Inspection',
          sourceOrigin: 'uploaded_file',
          archivedAssetPath: '',
          ...result,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to analyze media with Gemini.';
        const status = message.includes('Settings > Secrets') ? 503 : 502;
        res.status(status).json({ error: message });
      }
    });
  });

  app.post(
    '/api/analyze-archived',
    requireSoleOwner,
    async (req: AuthenticatedRequest, res: Response) => {
      const assetPath = typeof req.body?.assetPath === 'string' ? req.body.assetPath.trim() : '';
      const focusArea =
        typeof req.body?.focusArea === 'string' && req.body.focusArea.trim()
          ? req.body.focusArea.trim().slice(0, 80)
          : 'Device Tampering, iOS & Developer UI';

      if (!assetPath.startsWith('/assets/aistudio/')) {
        res.status(400).json({ error: 'Invalid archived asset path.' });
        return;
      }

      const allowedBase = path.resolve(process.cwd(), 'public', 'assets', 'aistudio');
      const relativeFile = assetPath.slice('/assets/aistudio/'.length);
      const resolvedFile = path.resolve(allowedBase, relativeFile);

      if (!resolvedFile.startsWith(allowedBase + path.sep)) {
        res.status(403).json({ error: 'Access outside archived evidence folder is blocked.' });
        return;
      }

      if (!fs.existsSync(resolvedFile) || !fs.statSync(resolvedFile).isFile()) {
        res.status(404).json({ error: 'Archived evidence image not found on disk.' });
        return;
      }

      const ext = path.extname(resolvedFile).toLowerCase();
      const mimeMap: Record<string, string> = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
      };
      const mimeType = mimeMap[ext];
      if (!mimeType) {
        res.status(400).json({ error: 'Archived asset is not a supported image format.' });
        return;
      }

      try {
        const buffer = fs.readFileSync(resolvedFile);
        const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
        const fileName = path.basename(resolvedFile).slice(0, 250);

        const result = await runForensicMediaAnalysis({
          buffer,
          fileName,
          mimeType,
          focusArea,
        });

        res.json({
          fileName,
          mediaKind: 'image',
          mimeType,
          fileSizeBytes: buffer.length,
          sha256,
          focusArea: FOCUS_AREA_ALLOWLIST.has(focusArea)
            ? focusArea
            : 'Device Tampering, iOS & Developer UI',
          sourceOrigin: 'archived_exhibit',
          archivedAssetPath: assetPath.slice(0, 300),
          ...result,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to analyze archived exhibit.';
        const status = message.includes('Settings > Secrets') ? 503 : 502;
        res.status(status).json({ error: message });
      }
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      plugins: [
        {
          name: 'disable-hmr-websocket-client',
          transform(code, id) {
            if (id.endsWith('/vite/dist/client/client.mjs')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR WebSocket disabled */',
              );
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Federal Forensic Console listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
