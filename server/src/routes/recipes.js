import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';
import { AUDIO_DIR, FRAMES_DIR, UPLOADS_ROOT, videoUpload } from '../middleware/upload.js';
import { Recipe } from '../models/Recipe.js';
import { extractAudio, extractKeyFrames, probeVideo } from '../services/mediaService.js';
import { transcribeAudio } from '../services/whisperService.js';
import { analyzeCookingFrames } from '../services/visionService.js';
import { generateStructuredRecipe } from '../services/llmService.js';
import { generateDemoRecipeAnalysis } from '../services/demoService.js';
import { isLiveAiConfigured, resolveAiProvider } from '../services/aiProvider.js';
import { checkGeminiQuota } from '../services/geminiQuota.js';

const router = express.Router();
const processingJobs = new Map();

function safeUnlink(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlink(filePath, () => {});
  }
}

async function runProcessingPipeline({ jobId, userId, file, dishHint, mode }) {
  const job = processingJobs.get(jobId);
  if (!job) return;

  const updateJob = (patch) => {
    const current = processingJobs.get(jobId);
    if (current) {
      processingJobs.set(jobId, { ...current, ...patch, updatedAt: Date.now() });
    }
  };

  let extractedAudioPath = null;
  let frames = [];

  try {
    updateJob({
      step: 'extracting_media',
      progress: 18,
      message: 'Inspecting recording and preparing audio & frames...',
    });

    const probe = await probeVideo(file.path);
    if (!probe.hasVideo && !probe.hasAudio) {
      throw new Error('The uploaded file does not contain a valid audio or video stream.');
    }

    let audioPublicUrl = '';
    let videoPublicUrl = '';

    if (probe.hasVideo) {
      videoPublicUrl = `/uploads/videos/${file.filename}`;
      if (probe.hasAudio) {
        extractedAudioPath = await extractAudio(file.path, jobId);
        audioPublicUrl = `/uploads/audio/${jobId}.mp3`;
      }
      frames = await extractKeyFrames(file.path, jobId, probe.durationSeconds, 6);
    } else {
      // Audio-only recording or uploaded audio file
      const inAudioDir = path.dirname(file.path) === AUDIO_DIR;
      if (inAudioDir) {
        audioPublicUrl = `/uploads/audio/${file.filename}`;
      } else {
        const destAudio = path.join(AUDIO_DIR, file.filename);
        fs.renameSync(file.path, destAudio);
        file.path = destAudio;
        audioPublicUrl = `/uploads/audio/${file.filename}`;
      }
      extractedAudioPath = await extractAudio(file.path, jobId);
    }

    const thumbnailUrl = frames[Math.floor(frames.length / 2)]?.publicUrl || frames[0]?.publicUrl || '';

    updateJob({
      frames: frames.map((f) => ({ url: f.publicUrl, timestamp: f.timestamp })),
      progress: 35,
    });

    let transcript = '';
    let detectedActions = [];
    let generated = null;

    if (mode === 'demo') {
      updateJob({
        step: 'transcribing_speech',
        progress: 52,
        message: 'Transcribing Paati’s voice recording (Demo Mode)...',
      });
      await new Promise((r) => setTimeout(r, 600));

      const demo = generateDemoRecipeAnalysis({
        dishHint,
        sourceVideoName: file.originalname,
        frames,
      });
      transcript = demo.transcript;

      updateJob({
        transcript,
        step: 'analyzing_frames',
        progress: 74,
        message: frames.length
          ? 'Identifying traditional cooking actions and sensory cues...'
          : 'Analyzing spoken ingredients and Tamil cooking expressions...',
      });
      await new Promise((r) => setTimeout(r, 550));

      detectedActions = demo.detectedActions;
      updateJob({
        detectedActions,
        step: 'generating_recipe',
        progress: 90,
        message: 'Composing Paati’s Samayal Kurippu without guessing quantities...',
      });
      await new Promise((r) => setTimeout(r, 450));

      generated = demo.recipe;
    } else {
      updateJob({
        step: 'transcribing_speech',
        progress: 48,
        message: probe.hasAudio
          ? 'Listening to Paati’s voice and transcribing instructions...'
          : 'No audio track found; analyzing cooking frames...',
      });

      const whisperResult = await transcribeAudio(extractedAudioPath);
      transcript = whisperResult.text || '';

      let visionResult = { actions: [], visualObservations: [], dishGuess: dishHint || '' };
      if (frames.length > 0) {
        updateJob({
          transcript,
          step: 'analyzing_frames',
          progress: 70,
          message: `Inspecting ${frames.length} video frame(s) for vessels and cooking actions...`,
        });
        visionResult = await analyzeCookingFrames(frames, dishHint);
        detectedActions = visionResult.actions || [];
      } else {
        updateJob({
          transcript,
          step: 'analyzing_frames',
          progress: 70,
          message: 'Extracting ingredients, expressions, and sensory cues from voice...',
        });
      }

      updateJob({
        detectedActions,
        step: 'generating_recipe',
        progress: 88,
        message: 'Writing beginner-friendly recipe into Paati’s Diary...',
      });

      generated = await generateStructuredRecipe({
        transcript,
        visionResult,
        dishHint,
        sourceVideoName: file.originalname,
      });
    }

    const recipe = await Recipe.create({
      user: userId,
      title: generated.title,
      tamilTitle: generated.tamilTitle || '',
      subtitle: generated.subtitle,
      prepTime: generated.prepTime || 'Not specified',
      cookTime: generated.cookTime || 'Not specified',
      difficulty: generated.difficulty || 'Traditional',
      sourceVideoName: file.originalname,
      videoUrl: videoPublicUrl,
      audioUrl: audioPublicUrl,
      thumbnailUrl,
      recipeImageUrl: thumbnailUrl || '/images/doc-paal-payasam.jpg',
      transcript,
      detectedActions,
      ingredients: generated.ingredients,
      prepSteps: generated.prepSteps,
      instructions: generated.instructions,
      visualCues: generated.visualCues,
      textureAndConsistency: generated.textureAndConsistency || [],
      cookingTips: generated.cookingTips,
      traditionalExpressions: generated.traditionalExpressions || [],
      missingInfo: generated.missingInfo,
      processingMode: mode,
      isSaved: true,
    });

    updateJob({
      status: 'completed',
      step: 'completed',
      progress: 100,
      message: 'Recipe preserved in Paati’s Diary!',
      recipeId: recipe._id.toString(),
    });
  } catch (err) {
    console.error(`Processing job ${jobId} failed:`, err);
    updateJob({
      status: 'failed',
      step: 'failed',
      progress: 100,
      error: err?.message || 'Processing failed. Please try again.',
      message: err?.message || 'Processing failed.',
      ...(err.code === 'GEMINI_RATE_LIMIT' && { code: err.code, retryAt: err.retryAt }),
    });
    safeUnlink(file.path);
    safeUnlink(extractedAudioPath);
    await fs.promises.rm(path.join(FRAMES_DIR, jobId), { force: true, recursive: true })
      .catch((error) => console.error('Could not clean up failed recipe frames:', error));
  } finally {
    // If original uploaded audio file was separate from extracted mp3, clean only temporary extracted mp3 when audio-only used original
    if (!probeSafe(file.path) && extractedAudioPath) {
      safeUnlink(extractedAudioPath);
    }
  }
}

function probeSafe(p) {
  return Boolean(p && fs.existsSync(p));
}

router.get('/ai-status', requireAuth, (_req, res) => {
  const { provider } = resolveAiProvider();
  return res.json({
    liveAiConfigured: isLiveAiConfigured(),
    provider,
    whisperModel:
      provider === 'gemini'
        ? process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
        : process.env.WHISPER_MODEL || 'whisper-1',
    visionModel:
      provider === 'gemini'
        ? process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
        : process.env.VISION_MODEL || 'gpt-4o-mini',
    llmModel:
      provider === 'gemini'
        ? process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
        : process.env.LLM_MODEL || 'gpt-4o',
    maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 150),
  });
});

router.get('/stats', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const [totalRecipes, savedRecipes, favoriteRecipes, recentRecipes] = await Promise.all([
      Recipe.countDocuments({ user: userId }),
      Recipe.countDocuments({ user: userId, isSaved: true }),
      Recipe.countDocuments({ user: userId, isFavorite: true }),
      Recipe.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(4)
        .select(
          'title tamilTitle subtitle prepTime cookTime difficulty recipeImageUrl thumbnailUrl audioUrl createdAt processingMode isSaved isFavorite ingredients instructions cookingTips'
        ),
    ]);

    return res.json({
      totalRecipes,
      savedRecipes,
      favoriteRecipes,
      recentRecipes,
    });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard statistics.' });
  }
});

const uploadMediaFields = videoUpload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
  { name: 'media', maxCount: 1 },
]);

router.post('/process', requireAuth, (req, res, next) => {
  uploadMediaFields(req, res, async (uploadErr) => {
    if (uploadErr) {
      const message =
        uploadErr.code === 'LIMIT_FILE_SIZE'
          ? `File exceeds the ${process.env.MAX_UPLOAD_MB || 150}MB limit.`
          : uploadErr.message || 'Invalid media file.';
      return res.status(400).json({ error: message });
    }

    const uploadedFile =
      req.files?.video?.[0] || req.files?.audio?.[0] || req.files?.media?.[0] || req.file;

    if (!uploadedFile) {
      return res.status(400).json({ error: 'Please select a cooking video or voice recording.' });
    }

    const requestedMode = String(req.body?.mode || 'live').toLowerCase();
    const mode = requestedMode === 'demo' ? 'demo' : 'live';
    const dishHint = String(req.body?.dishHint || '').trim();

    if (mode === 'live' && !isLiveAiConfigured()) {
      safeUnlink(uploadedFile.path);
      return res.status(400).json({
        error:
          'No AI API key is configured in server/.env. Add GEMINI_API_KEY or OPENAI_API_KEY for live transcription and recipe synthesis, or switch to Demo Mode.',
        code: 'MISSING_API_KEY',
      });
    }

    if (mode === 'live' && resolveAiProvider().provider === 'gemini') {
      try {
        // A narrated video can require transcription, frame analysis and recipe generation.
        await checkGeminiQuota({ requests: 3 });
      } catch (error) {
        safeUnlink(uploadedFile.path);
        if (error.code !== 'GEMINI_RATE_LIMIT') return next(error);
        const retryAfter = Math.max(1, Math.ceil((error.retryAt - Date.now()) / 1000));
        return res.set('Retry-After', String(retryAfter)).status(429).json({
          error: error.message,
          code: error.code,
          retryAt: error.retryAt,
        });
      }
    }

    const jobId = uuidv4();
    processingJobs.set(jobId, {
      jobId,
      userId: req.user.id,
      status: 'processing',
      step: 'queued',
      progress: 8,
      message: 'Recording received. Preparing Paati’s recipe analysis...',
      transcript: '',
      detectedActions: [],
      frames: [],
      recipeId: null,
      error: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    runProcessingPipeline({
      jobId,
      userId: req.user.id,
      file: uploadedFile,
      dishHint,
      mode,
    });

    return res.status(202).json({
      jobId,
      mode,
      message: 'Recording received. Processing started.',
    });
  });
});

router.get('/jobs/:jobId', requireAuth, (req, res) => {
  const job = processingJobs.get(req.params.jobId);
  if (!job || job.userId !== req.user.id) {
    return res.status(404).json({ error: 'Processing job not found.' });
  }
  return res.json({ job });
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const query = { user: req.user.id };
    const search = String(req.query?.search || '').trim();
    if (req.query?.savedOnly === 'true') {
      query.isSaved = true;
    }
    if (req.query?.favorite === 'true') {
      query.isFavorite = true;
    }
    if (req.query?.difficulty && req.query.difficulty !== 'All') {
      query.difficulty = req.query.difficulty;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tamilTitle: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } },
        { 'ingredients.name': { $regex: search, $options: 'i' } },
      ];
    }

    const recipes = await Recipe.find(query).sort({ createdAt: -1 });
    return res.json({ recipes });
  } catch (err) {
    console.error('List recipes error:', err);
    return res.status(500).json({ error: 'Failed to load recipes.' });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid recipe ID.' });
    }
    const recipe = await Recipe.findOne({ _id: req.params.id, user: req.user.id });
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }
    return res.json({ recipe });
  } catch (err) {
    console.error('Get recipe error:', err);
    return res.status(500).json({ error: 'Failed to fetch recipe.' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid recipe ID.' });
    }

    const allowedFields = [
      'title',
      'tamilTitle',
      'subtitle',
      'prepTime',
      'cookTime',
      'difficulty',
      'recipeImageUrl',
      'ingredients',
      'prepSteps',
      'instructions',
      'visualCues',
      'textureAndConsistency',
      'cookingTips',
      'traditionalExpressions',
      'missingInfo',
      'isSaved',
      'isFavorite',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (typeof updates.title === 'string' && !updates.title.trim()) {
      return res.status(400).json({ error: 'Recipe title cannot be empty.' });
    }

    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    return res.json({ recipe });
  } catch (err) {
    console.error('Update recipe error:', err);
    return res.status(500).json({ error: 'Failed to update recipe.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid recipe ID.' });
    }

    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    if (recipe.videoUrl && recipe.videoUrl.startsWith('/uploads/')) {
      const relative = recipe.videoUrl.replace(/^\/uploads\//, '');
      safeUnlink(path.join(UPLOADS_ROOT, relative));
    }

    if (recipe.audioUrl && recipe.audioUrl.startsWith('/uploads/')) {
      const relative = recipe.audioUrl.replace(/^\/uploads\//, '');
      safeUnlink(path.join(UPLOADS_ROOT, relative));
    }

    if (recipe.thumbnailUrl && recipe.thumbnailUrl.startsWith('/uploads/frames/')) {
      const parts = recipe.thumbnailUrl.split('/');
      const jobFolder = parts[3];
      if (jobFolder) {
        const frameDir = path.join(FRAMES_DIR, jobFolder);
        fs.rm(frameDir, { recursive: true, force: true }, () => {});
      }
    }

    return res.json({ message: 'Recipe deleted successfully.' });
  } catch (err) {
    console.error('Delete recipe error:', err);
    return res.status(500).json({ error: 'Failed to delete recipe.' });
  }
});

export default router;
