import fs from 'node:fs';
import { callGemini, createOpenAIClient, resolveAiProvider } from './aiProvider.js';

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '';
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export async function transcribeAudio(audioPath) {
  if (!audioPath || !fs.existsSync(audioPath)) {
    return {
      text: '',
      language: 'none',
      segments: [],
    };
  }

  const { provider, apiKey } = resolveAiProvider();
  if (provider === 'none') {
    throw new Error('No AI API key is configured in server/.env');
  }

  if (provider === 'gemini') {
    const audioBase64 = fs.readFileSync(audioPath).toString('base64');
    const raw = await callGemini({
      apiKey,
      jsonMode: true,
      temperature: 0.1,
      systemInstruction:
        'You are an accurate culinary speech-to-text transcription assistant. Transcribe spoken cooking audio verbatim in the original spoken language (or Hinglish/English if spoken). Be accurate with Indian culinary terms (e.g., cardamom powder, kadhai, ghee, gajar ka halwa, khoya, saffron). Break the speech into clean, concise spoken bullet points by cooking step or thought. Do not invent words not spoken. Output strict JSON only.',
      parts: [
        {
          text: 'Transcribe all speech from this cooking audio clip as pointed segments. Return JSON: {"points": [{"timestamp": "00:00", "text": "Concise spoken point"}], "language": "detected language code"}',
        },
        {
          inlineData: {
            mimeType: 'audio/mp3',
            data: audioBase64,
          },
        },
      ],
    });

    try {
      const parsed = JSON.parse(raw);
      const points = Array.isArray(parsed.points) ? parsed.points : [];
      if (points.length > 0) {
        const formattedLines = points
          .map((p) => {
            const lineText = String(p?.text || '').trim();
            if (!lineText) return '';
            const ts = String(p?.timestamp || '').trim();
            return ts ? `[${ts}] ${lineText}` : lineText;
          })
          .filter(Boolean);
        return {
          text: formattedLines.join('\n'),
          language: parsed.language || 'unknown',
          segments: points,
        };
      }
      return {
        text: (parsed.text || '').trim(),
        language: parsed.language || 'unknown',
        segments: [],
      };
    } catch {
      return {
        text: raw.trim(),
        language: 'unknown',
        segments: [],
      };
    }
  }

  const openai = createOpenAIClient(apiKey);
  const model = process.env.WHISPER_MODEL?.trim() || 'whisper-1';

  const response = await openai.audio.transcriptions.create({
    file: fs.createReadStream(audioPath),
    model,
    response_format: 'verbose_json',
  });

  const segments = Array.isArray(response?.segments)
    ? response.segments
        .map((seg) => ({
          start: seg.start,
          end: seg.end,
          text: seg.text?.trim() || '',
        }))
        .filter((s) => s.text)
    : [];

  const pointedText =
    segments.length > 0
      ? segments.map((seg) => `[${formatTime(seg.start)}] ${seg.text}`).join('\n')
      : (response?.text || '').trim();

  return {
    text: pointedText,
    language: response?.language || 'unknown',
    segments,
  };
}
