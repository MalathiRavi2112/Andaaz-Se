import fs from 'node:fs';
import { callGemini, createOpenAIClient, resolveAiProvider } from './aiProvider.js';

export async function analyzeCookingFrames(frames, dishHint = '') {
  if (!Array.isArray(frames) || frames.length === 0) {
    return {
      actions: [],
      visualObservations: [],
      dishGuess: dishHint || '',
    };
  }

  const { provider, apiKey } = resolveAiProvider();
  if (provider === 'none') {
    throw new Error('No AI API key is configured in server/.env');
  }

  const selectedFrames = frames.slice(0, 6);
  const frameLabels = selectedFrames
    .map((f, idx) => `Frame ${idx + 1} (${f.timestamp})`)
    .join(', ');

  const promptText = `You are a culinary computer-vision assistant analyzing sequential frames from a home cooking video (${frameLabels}).${
    dishHint ? ` User's optional note: "${dishHint}".` : ''
  }

Examine ONLY what is actually visible in the frames. Identify cooking actions such as washing vegetables, peeling carrots, grating carrots, heating/adding ghee or oil, pouring milk, stirring ingredients, reducing liquid, adding sugar/spices/nuts, or plating.
Also note important visual cues (color changes, sizzling, bubbling, thickening, texture changes, pan/ladle type). Do NOT invent hidden ingredients or cooking durations.

Return strict JSON with this exact shape:
{
  "dishGuess": "Best guess of the dish based on frames, or empty string if unclear",
  "actions": [
    {
      "timestamp": "00:05",
      "action": "Short action label (e.g., Grating carrots)",
      "detail": "Concise description of what is visible in the frame"
    }
  ],
  "visualObservations": [
    "Important visual cue observed in the frames"
  ]
}`;

  let raw = '{}';

  if (provider === 'gemini') {
    const imageParts = selectedFrames.map((frame) => ({
      inlineData: {
        mimeType: 'image/jpeg',
        data: fs.readFileSync(frame.filePath).toString('base64'),
      },
    }));

    raw = await callGemini({
      apiKey,
      jsonMode: true,
      temperature: 0.2,
      systemInstruction: 'You analyze cooking video frames accurately and output valid JSON only.',
      parts: [{ text: promptText }, ...imageParts],
    });
  } else {
    const openai = createOpenAIClient(apiKey);
    const model = process.env.VISION_MODEL?.trim() || 'gpt-4o-mini';

    const imageContents = selectedFrames.map((frame) => {
      const base64 = fs.readFileSync(frame.filePath).toString('base64');
      return {
        type: 'image_url',
        image_url: {
          url: `data:image/jpeg;base64,${base64}`,
          detail: 'low',
        },
      };
    });

    const completion = await openai.chat.completions.create({
      model,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You analyze cooking video frames accurately and output valid JSON only.',
        },
        {
          role: 'user',
          content: [{ type: 'text', text: promptText }, ...imageContents],
        },
      ],
      temperature: 0.2,
    });

    raw = completion.choices?.[0]?.message?.content || '{}';
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      dishGuess: typeof parsed.dishGuess === 'string' ? parsed.dishGuess : '',
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      visualObservations: Array.isArray(parsed.visualObservations) ? parsed.visualObservations : [],
    };
  } catch {
    return {
      dishGuess: dishHint || '',
      actions: [],
      visualObservations: [],
    };
  }
}
