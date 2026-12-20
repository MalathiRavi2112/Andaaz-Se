import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  BookOpen,
  Clock,
  ArrowRight,
  Feather,
  Sparkles,
  Heart,
} from 'lucide-react';
import {
  ContinuousKolamDivider,
  EntranceSikkuKolam,
  KolamCornerMotif,
  KuthuvilakkuLamp,
} from '../components/TamilArtwork';
import TamilVesselsShowcase from '../components/TamilVesselsShowcase';
import SampleRecipeDialog from '../components/SampleRecipeDialog';

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Record',
    tamil: 'பதிவு செய்',
    detail: 'Record Paati explaining her favourite recipe naturally in her own voice or video.',
  },
  {
    num: '02',
    title: 'Understand',
    tamil: 'புரிந்துகொள்',
    detail:
      'Convert spoken instructions into text and recognize ingredients, vessels, and traditional expressions.',
  },
  {
    num: '03',
    title: 'Create',
    tamil: 'உருவாக்கு',
    detail:
      'Transform her cooking knowledge into a structured, beginner-friendly recipe without inventing measures.',
  },
  {
    num: '04',
    title: 'Preserve',
    tamil: 'பாதுகாத்திடு',
    detail: 'Save her recipe, sensory cues, and voice recording in your family diary for generations.',
  },
];

const HERITAGE_RECIPES = [
  {
    id: 'paal-payasam',
    tamil: 'பால் பாயசம்',
    english: 'Paal Payasam',
    image: '/images/tamil-brass-uruli.jpg',
    prepTime: '15 mins',
    cookTime: '45 mins',
    difficulty: 'Traditional',
    description:
      'Slow-reduced milk and raw rice simmered in a heavy Vengala Paathiram until pale rose-ivory and velvety.',
    ingredients: [
      'Raw sona masoori or jeeraga samba rice — கையளவு (a handful)',
      'Full-cream cow milk — 1 litre',
      'Sugar — தேவையான அளவு (as required)',
      'Ghee & cashews — கொஞ்சம் (a little)',
      'Crushed green cardamom — ஒரு சிட்டிகை (a pinch)',
    ],
    tip: 'Stir gently along the bottom of the bronze vessel on மிதமான தீ (medium flame) so the milk thickens naturally into pink-cream.',
    steps: [
      'Wash the rice well and roast lightly in a drop of ghee.',
      'Simmer milk in a heavy Vengala Paathiram until reduced by a quarter.',
      'Add rice and cook slowly on medium flame until grains turn pillowy soft.',
      'Fold in sugar, cardamom, and ghee-roasted cashews.',
    ],
  },
  {
    id: 'sakkarai-pongal',
    tamil: 'சர்க்கரை பொங்கல்',
    english: 'Sakkarai Pongal',
    image: '/images/tamil-paati-kitchen.jpg',
    prepTime: '10 mins',
    cookTime: '35 mins',
    difficulty: 'Festive',
    description:
      'Harvest-day sweet rice and moong dal melted into fragrant dark jaggery, ghee, and edible camphor.',
    ingredients: [
      'Raw rice & split yellow moong dal',
      'Vellam (jaggery) — melted and strained',
      'Pure cow ghee — generous drizzle',
      'Cashews, raisins & Pachai Karpooram (a tiny speck)',
    ],
    tip: 'Dry-roast the moong dal on low heat until warm aroma rises before washing—it keeps the pongal nutty and never pasty.',
    steps: [
      'Dry-roast moong dal lightly until aromatic, then wash with rice.',
      'Cook rice and dal together in a clay manpanai until soft and mashable.',
      'Pour warm strained jaggery syrup and simmer until glossy.',
      'Finish with ghee-fried cashews, cardamom, and nutmeg.',
    ],
  },
  {
    id: 'sambar',
    tamil: 'சாம்பார்',
    english: 'Sambar',
    image: '/images/doc-sambar-rasam.jpg',
    prepTime: '20 mins',
    cookTime: '30 mins',
    difficulty: 'Everyday',
    description:
      'Tamarind, drumstick, and toor dal simmered in a clay manpanai with freshly roasted coriander-chilli spice.',
    ingredients: [
      'Toor dal — boiled soft with turmeric (ஒரு சிட்டிகை)',
      'Tamarind extract — lemon-sized ball soaked',
      'Drumstick, shallots & country tomatoes',
      'Mustard, fenugreek, asafoetida & fresh curry leaves',
    ],
    tip: 'Let the tamarind water boil well with vegetables until its raw smell disappears before adding mashed dal.',
    steps: [
      'Boil toor dal with a pinch of turmeric and sesame oil until creamy.',
      'Simmer vegetables in tamarind extract with salt and sambar podi.',
      'Stir in mashed dal and bring to a single frothy boil.',
      'Temper mustard, fenugreek, dried red chillies, and curry leaves in ghee.',
    ],
  },
  {
    id: 'rasam',
    tamil: 'ரசம்',
    english: 'Rasam',
    image: '/images/tamil-ammi-prep.jpg',
    prepTime: '10 mins',
    cookTime: '15 mins',
    difficulty: 'Everyday',
    description:
      'Soothing pepper-cumin tamarind broth pounded on the Ammi Kallu and finished with fresh coriander.',
    ingredients: [
      'Black pepper & cumin — crushed coarsely on Ammi Kallu',
      'Ripe country tomato & small tamarind extract',
      'Garlic cloves — crushed with skin',
      'Turmeric, asafoetida & curry leaves',
    ],
    tip: 'Never let rasam come to a rolling boil—switch off the stove the moment gentle foam rises around the edges (நுரை கட்டுதல்).',
    steps: [
      'Crush pepper, cumin, and garlic coarsely on the Ammi Kallu.',
      'Simmer tamarind water, crushed tomato, turmeric, and salt gently.',
      'Add pounded spices and watch for light froth around the rim.',
      'Temper mustard and curry leaves in a teaspoon of ghee and cover immediately.',
    ],
  },
  {
    id: 'murukku',
    tamil: 'முறுக்கு',
    english: 'Murukku',
    image: '/images/tamil-vessels-collection.jpg',
    prepTime: '25 mins',
    cookTime: '30 mins',
    difficulty: 'Festive',
    description:
      'Crisp rice and urad flour spirals pressed by hand and drained onto a woven bamboo muram.',
    ingredients: [
      'Raw rice flour & roasted urad dal flour',
      'Butter or hot oil — கொஞ்சம் (a little)',
      'Sesame seeds, cumin & asafoetida',
      'Oil for deep frying',
    ],
    tip: 'Listen to the oil—when the sizzle quiets down and bubbles subside, lift the murukku out golden and crisp.',
    steps: [
      'Mix flours with butter, sesame, cumin, salt, and water into a pliable dough.',
      'Press spirals onto oiled ladles using a brass murukku press.',
      'Slide gently into medium-hot oil and fry until golden and crisp.',
      'Drain onto a paper-lined woven muram.',
    ],
  },
  {
    id: 'carrot-halwa',
    tamil: 'காரட் அல்வா',
    english: 'Carrot Halwa',
    image: '/images/step-simmering.jpg',
    prepTime: '15 mins',
    cookTime: '40 mins',
    difficulty: 'Home-style',
    description:
      'Winter red carrots sautéed in pure ghee and reduced slowly in milk until glossy crimson.',
    ingredients: [
      'Fresh red carrots — grated evenly',
      'Full-cream milk & pure desi ghee',
      'Sugar — தேவையான அளவு (to taste)',
      'Cardamom, saffron & roasted nuts',
    ],
    tip: 'Wait until all milk moisture evaporates before folding in sugar; then stir continuously on medium-high heat until ghee shines at the edges.',
    steps: [
      'Sauté grated carrots in ghee until raw moisture dries.',
      'Pour milk and simmer slowly while stirring.',
      'Fold in sugar and cook down released moisture.',
      'Finish with cardamom, saffron, and roasted cashews and pistachios.',
    ],
  },
  {
    id: 'kozhukattai',
    tamil: 'கொழுக்கட்டை',
    english: 'Kozhukattai',
    image: '/images/heritage-cookbook.jpg',
    prepTime: '25 mins',
    cookTime: '15 mins',
    difficulty: 'Traditional',
    description:
      'Soft rice-flour parcels filled with jaggery, freshly grated coconut, and cardamom, steamed over banana leaf.',
    ingredients: [
      'Fine idiyappam / rice flour',
      'Fresh grated coconut & jaggery (poornam)',
      'Cardamom powder — ஒரு சிட்டிகை (a pinch)',
      'Sesame oil & pinch of salt',
    ],
    tip: 'Keep a damp cotton cloth over the rice dough while shaping cups so the edges never crack.',
    steps: [
      'Melt jaggery with coconut and cardamom until dry enough to roll (poornam).',
      'Scald rice flour with boiling salted water and knead smoothly while warm.',
      'Shape thin cups, fill with sweet coconut poornam, and seal pleats.',
      'Steam on a banana-leaf-lined steamer for 10–12 minutes until glossy.',
    ],
  },
  {
    id: 'puliyodharai',
    tamil: 'புளியோதரை',
    english: 'Puliyodharai',
    image: '/images/spices-ingredients.jpg',
    prepTime: '20 mins',
    cookTime: '25 mins',
    difficulty: 'Traditional',
    description:
      'Tangy spiced tamarind rice tossed with sesame oil, roasted peanuts, and freshly ground fenugreek-coriander.',
    ingredients: [
      'Cooked fluffy raw rice — cooled on a wide plate',
      'Thick tamarind pulp & gingelly (sesame) oil',
      'Chana dal, peanuts, dried red chillies & curry leaves',
      'Roasted fenugreek, coriander & sesame powder',
    ],
    tip: 'Drizzle gingelly oil over spread rice before mixing the pulikachal paste so every grain stays separate and fragrant.',
    steps: [
      'Roast and grind fenugreek, coriander, pepper, and sesame seeds.',
      'Temper mustard, chana dal, peanuts, chillies, and curry leaves in gingelly oil.',
      'Simmer thick tamarind extract with turmeric and salt until oil separates.',
      'Mix pulikachal with cooled rice and ground spice powder gently.',
    ],
  },
];

const SAMPLE_WISDOM_NOTES = [
  {
    tamil: 'கண்ணால் பார்த்து, மணத்தால் உணர்ந்து சமைக்க வேண்டும்',
    quote: "Don't just follow the clock. Watch the colour, feel the texture and trust the aroma.",
    detail: 'Sensory cues like oil separating or froth rising tell you more than any timer.',
  },
  {
    tamil: 'பொன்னிறமாக வதக்கினால் தான் மணம் வரும்',
    quote: 'Roast spices on low flame (மிதமான தீ) until golden brown—never rush anjarai petti spices.',
    detail: 'Curry leaves, mustard, and dried chillies bloom best in warm ghee or gingelly oil.',
  },
  {
    tamil: 'கையளவு அன்பும், ஒரு சிட்டிகை பொறுமையும்',
    quote: 'Fresh turmeric, freshly ground Ammi spices, and patience turn simple lentils into a feast.',
    detail: 'Traditional measures like ஒரு சிட்டிகை (a pinch) and கையளவு (a handful) adapt to your ingredients.',
  },
];

export default function HomePage() {
  const [activeSample, setActiveSample] = useState(null);

  return (
    <div className="page-enter space-y-20 pb-20">
      {/* 5. HERO SECTION — Traditional Tamil Ancestral Home */}
      <section className="border-b border-beige-deep bg-sandalwood">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            {/* Left Editorial Story */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 border-b border-terracotta/45 pb-1 text-xs font-semibold uppercase tracking-widest text-maroon">
                <Mic className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span>Ancestral Kitchen · பாரம்பரிய சமையல்</span>
              </div>

              <div className="space-y-2">
                <p className="font-tamil text-2xl font-bold text-maroon sm:text-3xl">
                  பாட்டியின் கைமணம்
                </p>
                <h1 className="font-display text-3xl font-bold tracking-tight text-brown sm:text-4xl lg:text-[2.65rem] lg:leading-[1.18]">
                  Paati's Voice. Generations of Flavour.
                </h1>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-brown-muted sm:text-[17px]">
                Every grandmother has a recipe that lives in her memory, not in a cookbook. Capture
                her voice, preserve her wisdom and turn her traditional cooking into recipes that
                future generations can cherish.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/upload"
                  className="inline-flex items-center gap-2.5 rounded-md bg-maroon px-6 py-3.5 text-base font-semibold text-ivory shadow-sm hover:bg-terracotta transition-colors min-h-[52px]"
                >
                  <Mic className="h-4 w-4 text-turmeric" aria-hidden="true" />
                  Record Paati's Recipe
                </Link>
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 rounded-md border border-maroon/40 bg-ivory px-6 py-3.5 text-base font-semibold text-maroon hover:bg-beige transition-colors min-h-[52px]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Explore Recipes
                </a>
              </div>

              <p className="font-tamil text-sm text-brown-muted">
                பாட்டியின் குரல், தலைமுறைகளின் சுவை · Spoken wisdom preserved truthfully without
                inventing quantities.
              </p>
            </div>

            {/* Right Documentary Photograph + Red Oxide Entrance Kolam & Kuthuvilakku */}
            <div className="lg:col-span-6 space-y-0">
              <div className="paper-sheet p-2.5 sm:p-3">
                <div className="overflow-hidden">
                  <img
                    src="/images/doc-paati-hero.jpg"
                    alt="Smiling Tamil grandmother in a cotton saree in a sunlit ancestral kitchen with wooden doorway, clay pots, brass vessels, and entrance kolam"
                    className="h-[300px] w-full object-cover sm:h-[360px]"
                  />
                </div>
              </div>

              {/* Red Oxide Entrance Strip with White Rice-Flour Kolam & Brass Kuthuvilakku */}
              <div className="red-oxide-floor flex flex-wrap items-center justify-between gap-4 border-x border-b border-brown/30 px-5 py-4 text-ivory">
                <div className="flex items-center gap-4">
                  <EntranceSikkuKolam className="h-20 w-20 shrink-0" strokeColor="#FBF7F0" />
                  <div className="space-y-0.5">
                    <p className="font-tamil text-sm font-semibold text-turmeric">
                      வாசல் கோலம் & குத்துவிளக்கு
                    </p>
                    <p className="text-xs text-sandalwood/90 max-w-xs">
                      Fresh morning pulli & sikku kolam on red oxide flooring, welcoming you into
                      Paati’s ancestral kitchen.
                    </p>
                  </div>
                </div>
                <KuthuvilakkuLamp className="h-20 w-12 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. HOW IT WORKS — Storytelling Workflow */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-tamil text-sm font-semibold text-maroon">
              எப்படி செயல்படுகிறது · A Warm Journey
            </p>
            <h2 className="font-display text-3xl font-bold text-brown">
              From Paati’s Memory to Your Family Cookbook
            </h2>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon hover:text-terracotta"
          >
            Open Paati’s Voice Notebook <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {WORKFLOW_STEPS.map((step, idx) => (
            <article key={step.num} className="paper-sheet relative p-6 space-y-3">
              <KolamCornerMotif className="absolute right-2 top-2 h-6 w-6 opacity-45" />
              <span className="inline-block font-display text-xs font-bold tracking-widest text-terracotta">
                STEP {step.num}
              </span>
              <h3 className="font-display text-xl font-bold text-brown">
                {step.title}{' '}
                <span className="block font-tamil text-sm font-semibold text-maroon mt-0.5">
                  {step.tamil}
                </span>
              </h3>
              <p className="text-sm leading-relaxed text-brown-muted">{step.detail}</p>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 text-terracotta font-display text-lg"
                >
                  ❧
                </span>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 2. TRADITIONAL TAMIL KITCHEN VESSELS */}
      <TamilVesselsShowcase />

      {/* 7. RECIPE COLLECTION SECTION — Paati's Handwritten Recipe Diary */}
      <section id="collection" className="border-y border-beige-deep bg-beige/45 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="grid gap-6 lg:grid-cols-12 items-end">
            <div className="space-y-2 lg:col-span-7">
              <p className="font-tamil text-sm font-semibold text-maroon">
                பாட்டியின் சமையல் குறிப்புகள் · Handwritten Recipe Diary
              </p>
              <h2 className="font-display text-3xl font-bold text-brown sm:text-4xl">
                Paati’s Treasured Recipe Collection
              </h2>
            </div>
            <p className="text-sm text-brown-muted lg:col-span-5">
              Illustrative heirloom classics from Tamil kitchens—open any entry to inspect its
              ingredients, sensory cues, and Paati’s special tip, or record your own family version.
            </p>
          </div>

          <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#B85C38" />

          {/* Asymmetrical Editorial Feature: Lead 2 Featured Spreads */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Large Left Feature Entry */}
            <article className="paper-sheet lg:col-span-7 flex flex-col justify-between overflow-hidden">
              <div className="grid sm:grid-cols-12">
                <div className="sm:col-span-6 overflow-hidden">
                  <img
                    src={HERITAGE_RECIPES[0].image}
                    alt={HERITAGE_RECIPES[0].english}
                    className="editorial-photo h-64 sm:h-full w-full object-cover"
                  />
                </div>
                <div className="sm:col-span-6 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-leaf">
                      <span>{HERITAGE_RECIPES[0].difficulty}</span>
                      <span className="inline-flex items-center gap-1 text-brown-muted">
                        <Clock className="h-3.5 w-3.5 text-terracotta" />
                        {HERITAGE_RECIPES[0].prepTime} + {HERITAGE_RECIPES[0].cookTime}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-brown">
                      {HERITAGE_RECIPES[0].english}
                    </h3>
                    <p className="font-tamil text-base font-semibold text-maroon">
                      {HERITAGE_RECIPES[0].tamil}
                    </p>
                    <p className="text-sm text-brown-muted leading-relaxed">
                      {HERITAGE_RECIPES[0].description}
                    </p>
                    <p className="border-l-2 border-turmeric pl-3 text-xs italic text-brown">
                      “{HERITAGE_RECIPES[0].tip}”
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSample(HERITAGE_RECIPES[0])}
                    className="inline-flex w-fit items-center gap-1.5 rounded-md bg-maroon px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors cursor-pointer"
                  >
                    View Recipe <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Right Asymmetric Feature Entry */}
            <article className="notebook-ruled lg:col-span-5 p-6 pl-14 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="overflow-hidden border border-beige-deep">
                  <img
                    src={HERITAGE_RECIPES[2].image}
                    alt={HERITAGE_RECIPES[2].english}
                    className="editorial-photo h-44 w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-brown-muted">
                  <span className="font-semibold text-leaf">{HERITAGE_RECIPES[2].difficulty}</span>
                  <span>
                    Prep {HERITAGE_RECIPES[2].prepTime} · Cook {HERITAGE_RECIPES[2].cookTime}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-brown">
                  {HERITAGE_RECIPES[2].english}{' '}
                  <span className="font-tamil text-lg text-maroon">
                    · {HERITAGE_RECIPES[2].tamil}
                  </span>
                </h3>
                <p className="text-sm text-brown-muted">{HERITAGE_RECIPES[2].description}</p>
                <p className="text-xs text-brown">
                  <strong className="text-maroon">Paati’s Tip:</strong> {HERITAGE_RECIPES[2].tip}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSample(HERITAGE_RECIPES[2])}
                className="inline-flex w-fit items-center gap-1.5 text-sm font-bold text-maroon hover:text-terracotta cursor-pointer"
              >
                View Recipe <ArrowRight className="h-4 w-4" />
              </button>
            </article>
          </div>

          {/* Remaining 6 Diary Entries in Varied Two-Column Editorial Spreads */}
          <div className="grid gap-6 md:grid-cols-2">
            {HERITAGE_RECIPES.filter((_, i) => i !== 0 && i !== 2).map((item, idx) => (
              <article
                key={item.id}
                className="paper-sheet p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-stretch"
              >
                <div
                  className={`sm:w-44 shrink-0 overflow-hidden border border-beige-deep ${
                    idx % 2 === 1 ? 'sm:order-2' : ''
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.english}
                    className="editorial-photo h-44 sm:h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brown-muted">
                      <span className="font-semibold text-leaf">{item.difficulty}</span>
                      <span>
                        {item.prepTime} + {item.cookTime}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-brown">
                      {item.english}{' '}
                      <span className="font-tamil text-base text-maroon">· {item.tamil}</span>
                    </h3>
                    <p className="text-xs leading-relaxed text-brown-muted">
                      <strong className="text-brown">Key Ingredients:</strong>{' '}
                      {item.ingredients.slice(0, 3).join(', ')}
                    </p>
                    <p className="text-xs text-brown border-l-2 border-turmeric pl-2.5">
                      {item.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSample(item)}
                    className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-maroon hover:text-terracotta cursor-pointer"
                  >
                    View Recipe <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. PAATI'S SECRET TIPS — பாட்டி சொன்ன ரகசியம் */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="font-tamil text-xl font-bold text-maroon">பாட்டி சொன்ன ரகசியம்</p>
            <h2 className="font-display text-3xl font-bold text-brown">
              Paati’s Secret Kitchen Wisdom
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-beige-deep bg-ivory px-3 py-1.5 text-xs font-semibold text-brown-muted">
            <Feather className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
            Illustrative Heritage Sample Notes (Your recorded tips appear inside your saved recipes)
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SAMPLE_WISDOM_NOTES.map((note, idx) => (
            <article
              key={idx}
              className="notebook-ruled p-6 pl-14 space-y-3 relative"
            >
              <KolamCornerMotif className="absolute right-2 bottom-2 h-6 w-6 opacity-40" />
              <p className="font-tamil text-xs font-semibold text-maroon">{note.tamil}</p>
              <p className="font-hand text-2xl leading-snug text-brown">“{note.quote}”</p>
              <p className="text-xs leading-relaxed text-brown-muted pt-1 border-t border-beige-deep/70">
                {note.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ABOUT US SECTION */}
      <section id="about" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="paper-sheet p-7 sm:p-10 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 overflow-hidden border border-beige-deep">
            <img
              src="/images/heritage-cookbook.jpg"
              alt="Aged handwritten family recipe book beside brass cup of tea and cardamom"
              className="editorial-photo h-72 w-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="font-tamil text-sm font-semibold text-maroon">
              எங்களைப் பற்றி · About Andaaz Se
            </p>
            <h2 className="font-display text-3xl font-bold text-brown">
              Keeping Paati’s Voice Alive at the Family Table
            </h2>
            <p className="text-base leading-relaxed text-brown-muted">
              Most traditional Indian recipes were never written down—they lived in the rhythm of
              a grandmother’s hands, her voice calling from the stove, and expressions like{' '}
              <span className="font-tamil text-maroon font-medium">ஒரு சிட்டிகை</span> (a pinch)
              or <span className="font-tamil text-maroon font-medium">மிதமான தீ</span> (medium
              flame).
            </p>
            <p className="text-base leading-relaxed text-brown-muted">
              Andaaz Se quietly uses speech transcription and visual recognition behind the scenes
              so families can record Paati naturally and preserve her authentic recipes without
              inventing false measurements.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-md bg-maroon px-5 py-3 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[48px]"
              >
                <Sparkles className="h-4 w-4 text-turmeric" />
                Record Paati's Recipe
              </Link>
              <Link
                to="/history"
                className="inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline"
              >
                <Heart className="h-4 w-4 text-terracotta" />
                Open Your Recipe Diary →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SampleRecipeDialog recipe={activeSample} onClose={() => setActiveSample(null)} />
    </div>
  );
}
