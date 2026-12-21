import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import multer from 'multer';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

if (getApps().length === 0) {
  initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

const adminAuth = getAuth();

const DEFAULT_ADMIN_EMAILS = [
  'ifeanyihenryokeke71@gmail.com',
  'eliteteamah@gmail.com',
];
const ALLOWED_ADMIN_EMAILS = new Set(
  [
    ...DEFAULT_ADMIN_EMAILS,
    ...(process.env.FOUNDER_ADMIN_EMAILS || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  ],
);

interface AuthenticatedRequest extends Request {
  adminUser?: {
    uid: string;
    email: string;
  };
}

async function requireFounderAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified || !email || !ALLOWED_ADMIN_EMAILS.has(email)) {
      res.status(403).json({ error: 'Authorized founder access is required.' });
      return;
    }

    req.adminUser = { uid: decoded.uid, email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|mp4)$/;

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'video/mp4') {
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VIDEO_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!Object.prototype.hasOwnProperty.call(MIME_TO_EXT, file.mimetype)) {
      cb(new Error('Unsupported file format. Upload JPG, PNG, WebP, or MP4.'));
      return;
    }
    cb(null, true);
  },
});

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/uploads/:fileName', (req, res) => {
  const fileName = req.params.fileName;
  if (!SAFE_FILENAME_PATTERN.test(fileName)) {
    res.status(400).json({ error: 'Invalid file name.' });
    return;
  }

  const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }

  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'Media file not found.' });
    return;
  }

  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolvedPath);
});

app.post(
  '/api/media/upload',
  requireFounderAdmin,
  (req: AuthenticatedRequest, res: Response) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        const message =
          err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
            ? 'File exceeds maximum allowed size (10 MB for images, 50 MB for MP4 video).'
            : err instanceof Error
              ? err.message
              : 'Upload failed.';
        res.status(400).json({ error: message });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No media file provided.' });
        return;
      }

      const mimeType = file.mimetype;
      const isVideo = mimeType === 'video/mp4';
      const maxAllowed = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;

      if (file.size > maxAllowed) {
        res.status(400).json({
          error: isVideo
            ? 'Video exceeds the 50 MB upload limit.'
            : 'Image exceeds the 10 MB upload limit.',
        });
        return;
      }

      if (!verifyMagicBytes(file.buffer, mimeType)) {
        res.status(400).json({
          error: 'File content does not match the declared media type.',
        });
        return;
      }

      const ext = MIME_TO_EXT[mimeType];
      const safeFileName = `${crypto.randomUUID()}${ext}`;
      const destination = path.resolve(UPLOADS_DIR, safeFileName);
      if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      fs.writeFile(destination, file.buffer, (writeErr) => {
        if (writeErr) {
          res.status(500).json({ error: 'Failed to store uploaded file.' });
          return;
        }

        res.status(201).json({
          fileName: safeFileName,
          url: `/api/uploads/${safeFileName}`,
          mimeType,
          mediaType: isVideo ? 'video' : 'image',
          sizeBytes: file.size,
        });
      });
    });
  },
);

app.delete(
  '/api/media/:fileName',
  requireFounderAdmin,
  (req: AuthenticatedRequest, res: Response) => {
    const fileName = req.params.fileName;
    if (!SAFE_FILENAME_PATTERN.test(fileName)) {
      res.status(400).json({ error: 'Invalid file name.' });
      return;
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }

    if (fs.existsSync(resolvedPath)) {
      try {
        fs.unlinkSync(resolvedPath);
      } catch {
        res.status(500).json({ error: 'Failed to delete media file.' });
        return;
      }
    }

    res.json({ deleted: true, fileName });
  },
);

async function startServer(): Promise<void> {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Elite Team server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
