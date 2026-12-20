import fs from 'node:fs';
import path from 'node:path';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { AUDIO_DIR, FRAMES_DIR } from '../middleware/upload.js';

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}
if (ffprobeStatic?.path) {
  ffmpeg.setFfprobePath(ffprobeStatic.path);
}

export function formatTimestamp(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function probeVideo(videoPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        return reject(new Error(`Unable to inspect uploaded video: ${err.message}`));
      }
      const streams = metadata?.streams || [];
      const hasAudio = streams.some((s) => s.codec_type === 'audio');
      const hasVideo = streams.some((s) => s.codec_type === 'video');
      const durationSeconds = Number(metadata?.format?.duration || 0);
      return resolve({ durationSeconds, hasAudio, hasVideo });
    });
  });
}

export function extractAudio(videoPath, jobId) {
  const outputPath = path.join(AUDIO_DIR, `${jobId}.mp3`);
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioChannels(1)
      .audioFrequency(16000)
      .audioBitrate('64k')
      .format('mp3')
      .on('end', () => resolve(outputPath))
      .on('error', (err) => reject(new Error(`Audio extraction failed: ${err.message}`)))
      .save(outputPath);
  });
}

export async function extractKeyFrames(videoPath, jobId, durationSeconds, maxFrames = 6) {
  const jobFramesDir = path.join(FRAMES_DIR, jobId);
  fs.mkdirSync(jobFramesDir, { recursive: true });

  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 12;
  const count = Math.max(1, Math.min(maxFrames, Math.ceil(safeDuration / 2) || 4));
  const timestamps = [];

  for (let i = 0; i < count; i += 1) {
    const ratio = count === 1 ? 0.5 : (i + 0.5) / count;
    const sec = Math.max(0.1, Number((safeDuration * ratio).toFixed(2)));
    timestamps.push(sec);
  }

  await new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .screenshots({
        timestamps,
        folder: jobFramesDir,
        filename: 'frame-%i.jpg',
        size: '960x?',
      })
      .on('end', resolve)
      .on('error', (err) => reject(new Error(`Frame extraction failed: ${err.message}`)));
  });

  const files = fs
    .readdirSync(jobFramesDir)
    .filter((name) => name.endsWith('.jpg') || name.endsWith('.png'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((fileName, idx) => ({
    fileName,
    filePath: path.join(jobFramesDir, fileName),
    publicUrl: `/uploads/frames/${jobId}/${fileName}`,
    timestamp: formatTimestamp(timestamps[idx] ?? idx * 5),
  }));
}
