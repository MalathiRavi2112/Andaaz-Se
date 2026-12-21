import OpenAI from 'openai';
import { checkGeminiQuota, upstreamRateLimit } from './geminiQuota.js';

export function resolveAiProvider() {
  const explicitGemini = process.env.GEMINI_API_KEY?.trim();
  const openAiVal = process.env.OPENAI_API_KEY?.trim();

  if (explicitGemini) {
    return { provider: 'gemini', apiKey: explicitGemini };
  }

  if (openAiVal) {
    if (openAiVal.startsWith('AQ.') || openAiVal.startsWith('AIza')) {
      return { provider: 'gemini', apiKey: openAiVal };
    }
    return { provider: 'openai', apiKey: openAiVal };
  }

  return { provider: 'none', apiKey: '' };
}

export function isLiveAiConfigured() {
  const { provider, apiKey } = resolveAiProvider();
  return provider !== 'none' && apiKey.length > 10;
}

export function createOpenAIClient(apiKey) {
  return new OpenAI({
    apiKey,
    baseURL: process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1',
  });
}

export async function callGemini({
  apiKey,
  model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
  systemInstruction = '',
  parts = [],
  jsonMode = false,
  temperature = 0.2,
}) {
  const cleanModel = model.replace(/^models\//, '');
  const candidateModels = [...new Set([cleanModel, 'gemini-flash-latest', 'gemini-3-flash-preview'])];

  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  let lastError = null;

  for (const targetModel of candidateModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}`;
    const headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
    await checkGeminiQuota();
    const tokenResponse = await fetch(`${url}:countTokens`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        generateContentRequest: {
          model: `models/${targetModel}`,
          contents: body.contents,
          systemInstruction: body.systemInstruction,
        },
      }),
    });
    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (tokenResponse.status === 429) throw upstreamRateLimit(tokenResponse, tokenData);
    if (!tokenResponse.ok || !Number.isSafeInteger(tokenData.totalTokens)) {
      lastError = new Error('Gemini could not count the recording tokens. Please try again.');
      if (tokenResponse.status >= 500) continue;
      throw lastError;
    }

    for (let attempt = 0; attempt < 2; attempt += 1) {
      await checkGeminiQuota({ tokens: tokenData.totalTokens, consume: true });
      const response = await fetch(`${url}:generateContent`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const data = await response.json().catch(() => ({}));
      if (response.status === 429) throw upstreamRateLimit(response, data);
      if (response.ok) {
        return (
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('')
            .trim() || ''
        );
      }

      const errMsg =
        data?.error?.message || `Gemini API request failed with status ${response.status}`;
      lastError = new Error(errMsg);

      const isTransient =
        response.status === 503 ||
        response.status === 500 ||
        /high demand|temporarily|try again/i.test(errMsg);

      if (!isTransient) {
        throw lastError;
      }

      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
  }

  throw lastError || new Error('Gemini API request failed.');
}
