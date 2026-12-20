import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

export const UPLOADS_ROOT = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(process.cwd(), 'uploads');
export const VIDEOS_DIR = path.join(UPLOADS_ROOT, 'videos');
export const FRAMES_DIR = path.join(UPLOADS_ROOT, 'frames');
export const AUDIO_DIR = path.join(UPLOADS_ROOT, 'audio');

for (const dir of [UPLOADS_ROOT, VIDEOS_DIR, FRAMES_DIR, AUDIO_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const ALLOWED_VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.webm', '.avi', '.mkv', '.m4v']);
const ALLOWED_AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.flac', '.opus', '.webm']);
const ALLOWED_EXTENSIONS = new Set([...ALLOWED_VIDEO_EXTENSIONS, ...ALLOWED_AUDIO_EXTENSIONS]);

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isAudio =
      (file.mimetype || '').toLowerCase().startsWith('audio/') ||
      (ALLOWED_AUDIO_EXTENSIONS.has(ext) && ext !== '.webm');
    cb(null, isAudio ? AUDIO_DIR : VIDEOS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.webm';
    cb(null, `${uuidv4()}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.has(ext);
  const hasValidMime =
    mime.startsWith('video/') || mime.startsWith('audio/') || mime === 'application/octet-stream';

  if (!hasValidExt || !hasValidMime) {
    return cb(
      new Error(
        'Unsupported file format. Please upload a cooking video (MP4, MOV, WebM, AVI, MKV) or voice recording (MP3, WAV, M4A, OGG, WebM).'
      )
    );
  }
  return cb(null, true);
}

const maxUploadMb = Number(process.env.MAX_UPLOAD_MB || 150);

export const videoUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxUploadMb * 1024 * 1024,
  },
});
