import mongoose from 'mongoose';

const minuteMs = 60_000;
const dayMs = 86_400_000;
const limits = { minute: 12, day: 450, tokens: 225_000 };
const quotaId = 'gemini-production';

export class GeminiRateLimitError extends Error {
  constructor(retryAt) {
    super('Live AI is temporarily at capacity.');
    this.code = 'GEMINI_RATE_LIMIT';
    this.retryAt = retryAt;
  }
}

export function upstreamRateLimit(response, data) {
  const header = response.headers.get('retry-after');
  const delay = data?.error?.details?.find(({ retryDelay }) => retryDelay)?.retryDelay;
  const now = Date.now();
  const retryAt = header
    ? (/^\d+$/.test(header) ? now + Number(header) * 1000 : Date.parse(header))
    : now + Number.parseFloat(delay) * 1000;
  return new GeminiRateLimitError(retryAt > now ? retryAt : now + minuteMs);
}

export function quotaRetryAt(entries, now, requests, tokens) {
  const daily = entries.filter(({ at }) => at > now - dayMs);
  const recent = daily.filter(({ at }) => at > now - minuteMs);
  const minuteOverflow = recent.length + requests - limits.minute;
  const dayOverflow = daily.length + requests - limits.day;
  let retryAt = Math.max(
    minuteOverflow > 0 ? recent[minuteOverflow - 1].at + minuteMs : 0,
    dayOverflow > 0 ? daily[dayOverflow - 1].at + dayMs : 0
  );
  let tokenOverflow = recent.reduce((sum, entry) => sum + entry.tokens, tokens) - limits.tokens;
  for (const entry of recent) {
    if (tokenOverflow <= 0) break;
    retryAt = Math.max(retryAt, entry.at + minuteMs);
    tokenOverflow -= entry.tokens;
  }
  return retryAt;
}

// Store actual request starts in MongoDB so concurrent jobs and redeploys share the same budget.
export async function checkGeminiQuota({ requests = 1, tokens = 0, consume = false } = {}) {
  if (tokens > limits.tokens) {
    throw new Error('This recording is too long for live AI processing. Try uploading a shorter clip.');
  }

  const collection = mongoose.connection.collection('ai_quota');
  while (true) {
    const state = await collection.findOne({ _id: quotaId });
    const now = Date.now();
    const entries = (state?.entries ?? []).filter(({ at }) => at > now - dayMs);
    const retryAt = quotaRetryAt(entries, now, requests, tokens);
    if (retryAt) throw new GeminiRateLimitError(retryAt);
    if (!consume) return;

    const write = await collection.updateOne(
      { _id: quotaId, version: state?.version ?? 0 },
      { $set: { entries: [...entries, { at: now, tokens }] }, $inc: { version: 1 } },
      { upsert: !state }
    ).catch((error) => {
      if (error.code !== 11000) throw error;
      return null; // Another request initialized the document first. Read its budget and retry.
    });
    if (write?.modifiedCount || write?.upsertedCount) return;
  }
}
