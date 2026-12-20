export function generateDemoRecipeAnalysis({ dishHint = '', sourceVideoName = '', frames = [] }) {
  const lower = `${dishHint} ${sourceVideoName}`.toLowerCase();
  const isCustomDish = dishHint.trim() && !lower.includes('gajar') && !lower.includes('halwa') && !lower.includes('carrot');
  const title = isCustomDish
    ? `${dishHint.trim()} (Paati's Traditional Style)`
    : "Paati's Carrot Halwa (Gajar Ka Halwa)";
  const tamilTitle = isCustomDish ? 'பாட்டியின் கைமணம்' : 'காரட் அல்வா · பாட்டியின் கைமணம்';

  const frameTimestamps = frames.map((f) => f.timestamp);
  const ts = (idx, fallback) => frameTimestamps[idx] || fallback;

  const transcript = isCustomDish
    ? [
        '[00:02] Kanna, first wash the vegetables well and prep them carefully.',
        '[00:12] Heat a heavy clay pot or vengala paathiram and add a little nei (ghee) — just konjam.',
        '[00:24] Keep it on mithamana thee (medium flame) until the aroma rises.',
        '[00:36] Stir patiently until it turns ponniramaaga (golden) and leaves the sides.',
      ].join('\n')
    : [
        '[00:02] Kanna, take fresh sweet red winter carrots, wash well, peel, and grate them evenly.',
        '[00:16] Warm a heavy Vengala Uruli or Kalchatti and add nei (ghee) — just kai alavu (by andaaz).',
        '[00:28] Sauté the grated carrots on mithamana thee (medium flame) until raw moisture dries out.',
        '[00:40] Pour in boiled full-cream milk and stir patiently until it thickens into soft creamy solids.',
        '[00:54] Add sugar to taste, crush green cardamom on the Ammi Kallu, and fold in roasted cashews and pistachios.',
      ].join('\n');

  const detectedActions =
    frames.length > 0
      ? [
          {
            timestamp: ts(0, '00:04'),
            action: 'Washing & peeling carrots',
            detail: 'Fresh red carrots are washed cleanly and peeled before grating.',
          },
          {
            timestamp: ts(1, '00:14'),
            action: 'Grating & warming ghee in vessel',
            detail: 'Grated carrots are sautéed in golden desi ghee inside a heavy traditional vessel.',
          },
          {
            timestamp: ts(2, '00:28'),
            action: 'Pouring milk & slow stirring',
            detail: 'Milk is poured in and stirred steadily over medium flame until reduced.',
          },
          {
            timestamp: ts(3, '00:44'),
            action: 'Adding sugar, cardamom & nuts',
            detail: 'Sugar, freshly crushed cardamom, and chopped nuts are folded in near the finish.',
          },
        ]
      : [];

  const recipe = {
    title,
    tamilTitle,
    subtitle:
      'Slow-simmered heirloom carrot halwa preserved from Paati’s spoken memory and kitchen craft.',
    prepTime: 'Not specified',
    cookTime: 'Not specified',
    difficulty: 'Traditional',
    ingredients: [
      {
        name: 'Red winter carrots (காரட்)',
        quantity: 'Not specified (கையளவு / by andaaz)',
        notes: 'Washed, peeled, and grated on the medium blade',
        isUnclear: true,
      },
      {
        name: 'Desi ghee (நெய்)',
        quantity: 'கொஞ்சம் (a little — not measured)',
        notes: 'Used both for initial sautéing and finishing sheen',
        isUnclear: true,
      },
      {
        name: 'Full-cream milk (பால்)',
        quantity: 'தேவையான அளவு (enough to submerge carrots)',
        notes: 'Boiled and cooled or warm before pouring',
        isUnclear: true,
      },
      {
        name: 'Sugar (சர்க்கரை)',
        quantity: 'தேவையான அளவு (to taste)',
        notes: 'Added only after the milk reduces completely',
        isUnclear: true,
      },
      {
        name: 'Green cardamom (ஏலக்காய்)',
        quantity: 'ஒரு சிட்டிகை (a pinch)',
        notes: 'Freshly crushed on the Ammi Kallu for aroma',
        isUnclear: true,
      },
      {
        name: 'Cashews & pistachios (முந்திரி, பிஸ்தா)',
        quantity: 'கையளவு (a handful)',
        notes: 'Roughly chopped and folded in before turning off the flame',
        isUnclear: true,
      },
    ],
    prepSteps: [
      'Wash the fresh red carrots thoroughly under water and trim both ends.',
      'Peel the outer skin cleanly and grate on the medium holes of a grater.',
      'Crush green cardamom pods freshly on an Ammi Kallu (or mortar) and chop the nuts.',
    ],
    instructions: [
      {
        stepNumber: 1,
        title: 'Sauté carrots in ghee',
        instruction:
          'Warm desi ghee in a heavy Vengala Uruli or Kadhai on medium flame (மிதமான தீ). Add the grated carrots and turn patiently until raw moisture evaporates.',
        visualCue: 'Carrots turn glossy deep orange-red and release a sweet roasted aroma.',
        duration: 'Not specified',
      },
      {
        stepNumber: 2,
        title: 'Simmer slowly in milk',
        instruction:
          'Pour in the milk and stir occasionally so milk solids do not catch at the base. Cook gently until the milk evaporates and thickens.',
        visualCue: 'Soft creamy khoya-like flecks coat the tender carrot strands.',
        duration: 'Not specified',
      },
      {
        stepNumber: 3,
        title: 'Fold in sugar & spices',
        instruction:
          'Once milk is reduced, add sugar. The halwa will loosen briefly as sugar melts; keep stirring until excess moisture dries and ghee glistens at the sides.',
        visualCue: 'Deep crimson sheen and halwa pulls away cleanly from the vessel.',
        duration: 'Not specified',
      },
      {
        stepNumber: 4,
        title: 'Finish with cardamom and nuts',
        instruction:
          'Sprinkle crushed cardamom and chopped cashews and pistachios, give a gentle mix, and switch off the flame.',
        visualCue: 'Warm nutty fragrance and clean sheen on the brass karandi.',
        duration: 'Not specified',
      },
    ],
    visualCues: [
      'Carrots shift from bright matte orange to a deep glossy crimson after sautéing in ghee.',
      'Sugar momentarily loosens the mixture before thickening into a rich, shiny halwa.',
      'Finished halwa leaves the sides of the heavy pot cleanly.',
    ],
    textureAndConsistency: [
      'பதம் (Texture): Soft, distinct grated carrot strands rather than a smooth paste.',
      'Aroma: Sweet caramelized carrot and fresh cardamom scent rising from the pot.',
      'Consistency: Moist and rich with subtle glistening ghee—never watery.',
    ],
    cookingTips: [
      'Use a heavy-bottomed Vengala Uruli, Kalchatti, or thick kadhai so simmering milk never scorches.',
      'Add sugar only after the milk has evaporated; adding it too early toughens the carrots.',
      'Choose naturally sweet, tender red carrots for deeper colour and flavour.',
    ],
    traditionalExpressions: [
      { tamil: 'ஒரு சிட்டிகை', meaning: 'A pinch', context: 'Crushed cardamom powder' },
      { tamil: 'கையளவு', meaning: 'A handful', context: 'Grated carrots & chopped nuts' },
      { tamil: 'கொஞ்சம்', meaning: 'A little', context: 'Initial desi ghee for sautéing' },
      { tamil: 'மிதமான தீ', meaning: 'Medium flame', context: 'Slow-simmering milk without scorching' },
    ],
    missingInfo: [
      'Exact weight of carrots was not stated — confirm your batch size (e.g., 500 g or 1 kg).',
      'Exact cup/ml measurement of milk was not stated — confirm how much you prefer.',
      'Sugar quantity was described as "தேவையான அளவு" (to taste) — confirm sweetness preference.',
      'Total simmering duration on your stove was not specified.',
    ],
  };

  return {
    transcript,
    detectedActions,
    recipe,
  };
}
