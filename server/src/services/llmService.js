import { callGemini, createOpenAIClient, resolveAiProvider } from './aiProvider.js';

export async function generateStructuredRecipe({
  transcript,
  visionResult,
  dishHint = '',
  sourceVideoName = '',
}) {
  const { provider, apiKey } = resolveAiProvider();
  if (provider === 'none') {
    throw new Error('No AI API key is configured in server/.env');
  }

  const systemPrompt = `You are "Andaaz Se | பாட்டியின் கைமணம்", a warm, respectful culinary archivist who transforms traditional South Indian & Indian grandmother cooking recordings (audio and/or video) into beginner-friendly, heirloom cookbook recipes.

STRICT ACCURACY RULES:
1. Combine BOTH the spoken transcript (audio) and any detected visual cooking actions (video frames, if present).
2. NEVER invent, guess, or fabricate exact ingredient quantities (cups, grams, tablespoons), preparation times, or cooking durations if they were NOT explicitly mentioned in the transcript or clearly shown in the frames.
3. Whenever a quantity is missing or described vaguely (e.g. "ஒரு சிட்டிகை", "கொஞ்சம்", "கையளவு", "thoda sa", "andaaz se"), quote/preserve the traditional expression, set "isUnclear": true, and add a clear prompt in "missingInfo" asking the user to confirm.
4. Whenever prepTime, cookTime, or a step duration is not stated, set it to "Not specified" and rely on sensory visual/texture cues instead, plus note it in "missingInfo".
5. Highlight traditional expressions when spoken or implied (e.g., ஒரு சிட்டிகை – A pinch, கொஞ்சம் – A little, கையளவு – A handful, தேவையான அளவு – As required, மிதமான தீ – Medium flame, பொன்னிறமாக – Until golden brown).

Return strict JSON matching this exact structure:
{
  "title": "English Recipe Name",
  "tamilTitle": "Tamil Recipe Name (or concise Tamil transliteration/script if known)",
  "subtitle": "Short warm 1-sentence description",
  "prepTime": "Exact stated prep time OR 'Not specified'",
  "cookTime": "Exact stated cook time OR 'Not specified'",
  "difficulty": "Easy | Traditional | Festive",
  "ingredients": [
    {
      "name": "Ingredient name",
      "quantity": "Exact stated quantity OR 'Not specified (கையளவு / by andaaz)'",
      "notes": "Preparation note if applicable",
      "isUnclear": true
    }
  ],
  "prepSteps": [
    "Beginner-friendly preparation step before cooking starts"
  ],
  "instructions": [
    {
      "stepNumber": 1,
      "title": "Short step title",
      "instruction": "Clear beginner-friendly cooking instruction",
      "visualCue": "What the cook should see/smell/feel (பதம்)",
      "duration": "Exact stated time OR 'Not specified'"
    }
  ],
  "visualCues": [
    "Key visual milestone"
  ],
  "textureAndConsistency": [
    "Sensory cue about colour, aroma, texture, or consistency (பதம்)"
  ],
  "cookingTips": [
    "Paati's traditional wisdom or beginner tip mentioned or observed"
  ],
  "traditionalExpressions": [
    {
      "tamil": "e.g., மிதமான தீ",
      "meaning": "Medium flame",
      "context": "How it applies in this recipe"
    }
  ],
  "missingInfo": [
    "Specific question for user confirmation when quantities or timings were not stated"
  ]
}`;

  const userPayload = {
    sourceMediaName: sourceVideoName,
    userDishHint: dishHint || 'None provided',
    spokenTranscript: transcript || '(No spoken audio detected)',
    detectedCookingActions: visionResult?.actions || [],
    visualObservations: visionResult?.visualObservations || [],
    visionDishGuess: visionResult?.dishGuess || '',
  };

  const userPrompt = `Generate a structured, beginner-friendly heirloom recipe from this cooking recording:\n\n${JSON.stringify(
    userPayload,
    null,
    2
  )}`;

  let raw = '{}';

  if (provider === 'gemini') {
    raw = await callGemini({
      apiKey,
      jsonMode: true,
      temperature: 0.2,
      systemInstruction: systemPrompt,
      parts: [{ text: userPrompt }],
    });
  } else {
    const openai = createOpenAIClient(apiKey);
    const model = process.env.LLM_MODEL?.trim() || 'gpt-4o';

    const completion = await openai.chat.completions.create({
      model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
    });

    raw = completion.choices?.[0]?.message?.content || '{}';
  }

  const parsed = JSON.parse(raw);

  return {
    title: parsed.title || dishHint || visionResult?.dishGuess || 'Traditional Home Recipe',
    tamilTitle: typeof parsed.tamilTitle === 'string' ? parsed.tamilTitle : '',
    subtitle: parsed.subtitle || 'Preserved from Paati’s kitchen with Andaaz Se.',
    prepTime: parsed.prepTime || 'Not specified',
    cookTime: parsed.cookTime || 'Not specified',
    difficulty: parsed.difficulty || 'Traditional',
    ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
    prepSteps: Array.isArray(parsed.prepSteps) ? parsed.prepSteps : [],
    instructions: Array.isArray(parsed.instructions) ? parsed.instructions : [],
    visualCues: Array.isArray(parsed.visualCues) ? parsed.visualCues : [],
    textureAndConsistency: Array.isArray(parsed.textureAndConsistency)
      ? parsed.textureAndConsistency
      : [],
    cookingTips: Array.isArray(parsed.cookingTips) ? parsed.cookingTips : [],
    traditionalExpressions: Array.isArray(parsed.traditionalExpressions)
      ? parsed.traditionalExpressions
      : [],
    missingInfo: Array.isArray(parsed.missingInfo) ? parsed.missingInfo : [],
  };
}
