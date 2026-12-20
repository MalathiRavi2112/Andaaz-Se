import express from 'express';
import mongoose from 'mongoose';
import { isLiveAiConfigured, resolveAiProvider } from '../services/aiProvider.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const { provider } = resolveAiProvider();
  res.json({
    status: 'ok',
    service: 'andaaz-se-api',
    database: dbReady ? 'connected' : 'disconnected',
    liveAiConfigured: isLiveAiConfigured(),
    aiProvider: provider,
    timestamp: new Date().toISOString(),
  });
});

export default router;
