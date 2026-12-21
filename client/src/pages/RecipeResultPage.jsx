import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Heart,
  HelpCircle,
  Mic,
  Printer,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { extractErrorMessage, recipesApi, resolveMediaUrl } from '../services/api';
import { splitTranscriptPoints } from '../utils/formatTranscript';
import RecipeEditorModal from '../components/RecipeEditorModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { ContinuousKolamDivider, KolamCornerMotif } from '../components/TamilArtwork';

const DEFAULT_TAMIL_EXPRESSIONS = [
  { tamil: 'ஒரு சிட்டிகை', meaning: 'A pinch', context: 'Spices like cardamom, turmeric, or salt' },
  { tamil: 'கொஞ்சம்', meaning: 'A little', context: 'Ghee, oil, or seasoning by intuition' },
  { tamil: 'கையளவு', meaning: 'A handful', context: 'Nuts, curry leaves, or chopped vegetables' },
  { tamil: 'தேவையான அளவு', meaning: 'As required', context: 'Water, milk, or sweetness to taste' },
  { tamil: 'மிதமான தீ', meaning: 'Medium flame', context: 'Slow simmering without scorching' },
  { tamil: 'பொன்னிறமாக', meaning: 'Until golden brown', context: 'Roasting cashews or tempering spices' },
];

function buildRecipeMarkdown(recipe) {
  const lines = [
    `# ${recipe.title}${recipe.tamilTitle ? ` (${recipe.tamilTitle})` : ''}`,
    recipe.subtitle ? `_${recipe.subtitle}_` : '',
    '',
    `- Prep Time: ${recipe.prepTime || 'Not specified'}`,
    `- Cook Time: ${recipe.cookTime || 'Not specified'}`,
    `- Difficulty: ${recipe.difficulty || 'Traditional'}`,
    '',
    '## தேவையான பொருட்கள் – Ingredients',
    ...(recipe.ingredients || []).map(
      (i) =>
        `- **${i.name}**: ${i.quantity || 'Not specified'}${i.notes ? ` (${i.notes})` : ''}${
          i.isUnclear ? ' [Confirm measure]' : ''
        }`
    ),
    '',
    '## செய்முறை – Cooking Instructions',
    ...(recipe.instructions || []).map(
      (s) =>
        `${s.stepNumber}. **${s.title || `Step ${s.stepNumber}`}**: ${s.instruction}${
          s.visualCue ? `\n   - Sensory Cue: ${s.visualCue}` : ''
        }${s.duration ? `\n   - Duration: ${s.duration}` : ''}`
    ),
    '',
    '## பாட்டியின் ரகசியம் – Paati’s Secret Tips',
    ...(recipe.cookingTips || []).map((t) => `- ${t}`),
    '',
    '## பதம் – Texture and Consistency',
    ...(recipe.textureAndConsistency?.length ? recipe.textureAndConsistency : recipe.visualCues || []).map(
      (c) => `- ${c}`
    ),
    '',
  ];

  if (recipe.missingInfo?.length) {
    lines.push('## Needs Your Confirmation', ...recipe.missingInfo.map((m) => `- ${m}`), '');
  }

  if (recipe.transcript) {
    const points = splitTranscriptPoints(recipe.transcript);
    lines.push('## பாட்டியின் குரல் – Transcript', ...points.map((p) => `- ${p}`), '');
  }

  return lines.filter((l) => l !== undefined).join('\n');
}

export default function RecipeResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadRecipe = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await recipesApi.getById(id);
      setRecipe(data.recipe);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load this recipe.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecipe();
  }, [loadRecipe]);

  const handleSaveChanges = async (updates, msg = 'Recipe saved to your Recipe Diary.') => {
    setSaving(true);
    setError('');
    try {
      const data = await recipesApi.update(recipe._id, updates);
      setRecipe(data.recipe);
      setEditorOpen(false);
      setStatusMessage(msg);
      setTimeout(() => setStatusMessage(''), 3500);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save recipe changes.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFavorite = async () => {
    await handleSaveChanges(
      { isFavorite: !recipe.isFavorite },
      !recipe.isFavorite ? 'Added to Favourite Recipes.' : 'Removed from Favourite Recipes.'
    );
  };

  const handleDownload = () => {
    if (!recipe) return;
    const content = buildRecipeMarkdown(recipe);
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (recipe.title || 'paati-recipe')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${safeName || 'recipe'}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await recipesApi.remove(recipe._id);
      navigate('/history', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete recipe.'));
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6" role="status">
        <div className="h-72 animate-pulse rounded-md bg-beige border border-beige-deep" />
      </div>
    );
  }

  if (error && !recipe) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-4">
        <div className="flex items-start gap-2.5 rounded-md border border-red-300 bg-red-100/80 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
        <Link to="/history" className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon">
          <ArrowLeft className="h-4 w-4" /> Back to Recipe Diary
        </Link>
      </div>
    );
  }

  if (!recipe) return null;

  const heroImg = resolveMediaUrl(
    recipe.recipeImageUrl || recipe.thumbnailUrl || '/images/tamil-brass-uruli.jpg'
  );
  const textureNotes =
    recipe.textureAndConsistency?.length > 0
      ? recipe.textureAndConsistency
      : recipe.visualCues || [];
  const expressions =
    recipe.traditionalExpressions?.length > 0
      ? recipe.traditionalExpressions
      : DEFAULT_TAMIL_EXPRESSIONS;

  return (
    <div className="page-enter mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Recipe Diary
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleToggleFavorite}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
              recipe.isFavorite
                ? 'border-maroon bg-maroon text-ivory'
                : 'border-beige-deep bg-ivory text-brown hover:bg-beige'
            }`}
          >
            <Heart className={`h-4 w-4 ${recipe.isFavorite ? 'fill-current' : ''}`} />
            {recipe.isFavorite ? 'Favourited' : 'Favourite'}
          </button>

          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-beige-deep bg-ivory px-4 py-2 text-sm font-semibold text-brown hover:bg-beige transition-colors min-h-[44px] cursor-pointer"
          >
            <Edit3 className="h-4 w-4 text-terracotta" aria-hidden="true" />
            Edit Recipe
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSaveChanges({ isSaved: true })}
            className="inline-flex items-center gap-1.5 rounded-md border border-leaf/40 bg-leaf/12 px-4 py-2 text-sm font-semibold text-leaf hover:bg-leaf/20 transition-colors min-h-[44px] cursor-pointer"
          >
            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Recipe'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[44px] cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-beige-deep bg-ivory px-3.5 py-2 text-sm font-semibold text-brown hover:bg-beige transition-colors min-h-[44px] cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete recipe"
            className="inline-flex items-center rounded-md border border-beige-deep bg-ivory px-3 py-2 text-brown-muted hover:border-red-400 hover:bg-red-100/70 hover:text-red-800 min-h-[44px] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-md border border-leaf/35 bg-leaf/15 p-3.5 text-sm font-medium text-leaf"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {statusMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-red-300 bg-red-100/80 p-3.5 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Traditional Cookbook Header */}
      <article className="paper-sheet relative overflow-hidden">
        <div className="saree-border w-full" />
        <KolamCornerMotif className="absolute right-3 top-4 h-7 w-7 opacity-40" />
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 overflow-hidden border border-beige-deep">
            <img
              src={heroImg}
              alt={recipe.title}
              onError={(e) => {
                e.currentTarget.src = '/images/tamil-brass-uruli.jpg';
              }}
              className="h-64 w-full object-cover sm:h-72"
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-sm bg-maroon/10 px-2.5 py-1 text-maroon border border-maroon/20">
                {recipe.processingMode === 'demo' ? 'Sample Demo Recipe' : 'Preserved Family Recipe'}
              </span>
              <span className="rounded-sm bg-leaf/15 px-2.5 py-1 text-leaf border border-leaf/25">
                {recipe.difficulty || 'Traditional'}
              </span>
            </div>

            <div className="space-y-1">
              {recipe.tamilTitle && (
                <p className="font-tamil text-xl font-bold text-maroon">{recipe.tamilTitle}</p>
              )}
              <h1 className="font-display text-3xl font-bold text-brown sm:text-4xl">
                {recipe.title}
              </h1>
            </div>

            {recipe.subtitle && (
              <p className="text-base leading-relaxed text-brown-muted">{recipe.subtitle}</p>
            )}

            <div className="grid grid-cols-3 gap-3 border-t border-beige-deep pt-4 text-sm">
              <div>
                <span className="block text-xs text-brown-muted">Prep Time</span>
                <strong className="font-display text-brown">
                  {recipe.prepTime || 'Not specified'}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-brown-muted">Cook Time</span>
                <strong className="font-display text-brown">
                  {recipe.cookTime || 'Not specified'}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-brown-muted">Ingredients</span>
                <strong className="font-display text-brown">
                  {recipe.ingredients?.length || 0} items
                </strong>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Unclear Quantities Confirmation */}
      {recipe.missingInfo?.length > 0 && (
        <section className="rounded-md border border-turmeric bg-ivory p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-maroon">
              <HelpCircle className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Needs User Confirmation (Not Invented)
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="rounded-sm border border-beige-deep bg-sandalwood px-3 py-1 text-xs font-semibold text-maroon hover:bg-beige no-print cursor-pointer"
            >
              Confirm in Editor →
            </button>
          </div>
          <p className="text-xs text-brown-muted">
            To honour Paati’s actual recording, unstated measures or cooking durations were marked
            for your confirmation instead of being invented:
          </p>
          <ul className="space-y-1 text-sm text-brown">
            {recipe.missingInfo.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Main Cookbook Two-Page Spread */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: தேவையான பொருட்கள் – Ingredients + Traditional Expressions */}
        <div className="space-y-6 lg:col-span-5">
          <section className="notebook-ruled p-6 pl-14 space-y-4">
            <div className="border-b border-beige-deep pb-2.5">
              <p className="font-tamil text-base font-bold text-maroon">தேவையான பொருட்கள்</p>
              <h2 className="font-display text-2xl font-bold text-brown">Ingredients</h2>
            </div>

            <ul className="divide-y divide-beige-deep/70">
              {(recipe.ingredients || []).map((ing, idx) => (
                <li key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-brown">{ing.name}</span>
                    <span
                      className={`shrink-0 rounded-sm px-2 py-0.5 text-xs font-medium border ${
                        ing.isUnclear
                          ? 'border-turmeric bg-turmeric/15 text-brown'
                          : 'border-beige-deep bg-sandalwood text-brown-muted'
                      }`}
                    >
                      {ing.quantity || 'Not specified'}
                    </span>
                  </div>
                  {ing.notes && <p className="mt-1 text-xs text-brown-muted">{ing.notes}</p>}
                </li>
              ))}
            </ul>

            {recipe.prepSteps?.length > 0 && (
              <div className="pt-4 border-t border-beige-deep space-y-2.5">
                <h3 className="font-display text-base font-bold text-maroon">
                  Preparation · முன் தயாரிப்பு
                </h3>
                <ol className="space-y-2 text-sm text-brown">
                  {recipe.prepSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-terracotta">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          {/* Traditional Expressions Guide */}
          <section className="paper-sheet p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-maroon">
              Traditional Expressions · பாரம்பரிய அளவுகள்
            </h3>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              {expressions.map((exp, idx) => (
                <div key={idx} className="border-b border-beige-deep/60 pb-2">
                  <dt className="font-tamil font-bold text-brown">{exp.tamil}</dt>
                  <dd className="font-semibold text-terracotta">{exp.meaning}</dd>
                  {exp.context && <dd className="text-brown-muted mt-0.5">{exp.context}</dd>}
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Right: செய்முறை – Cooking Instructions */}
        <section className="paper-sheet p-6 sm:p-8 space-y-5 lg:col-span-7">
          <div className="border-b border-beige-deep pb-3">
            <p className="font-tamil text-base font-bold text-maroon">செய்முறை</p>
            <h2 className="font-display text-2xl font-bold text-brown">Cooking Instructions</h2>
          </div>

          <ol className="space-y-5">
            {(recipe.instructions || []).map((step, idx) => (
              <li
                key={idx}
                className="rounded-sm border border-beige-deep bg-sandalwood/35 p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-maroon text-xs font-bold text-ivory">
                      {step.stepNumber || idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-brown">
                      {step.title || `Step ${idx + 1}`}
                    </h3>
                  </div>

                  {step.duration && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-ivory px-2.5 py-1 text-xs font-medium text-brown-muted border border-beige-deep">
                      <Clock className="h-3 w-3 text-terracotta" aria-hidden="true" />
                      {step.duration}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-brown">{step.instruction}</p>

                {step.visualCue && (
                  <p className="border-l-3 border-leaf bg-ivory px-3 py-2 text-xs text-brown-muted">
                    <strong className="text-leaf">பதம் / Sensory Cue:</strong> {step.visualCue}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#D9A21B" />

      {/* பாட்டியின் ரகசியம் & பதம் */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="notebook-ruled p-6 pl-14 space-y-3">
          <div>
            <p className="font-tamil text-base font-bold text-maroon">பாட்டியின் ரகசியம்</p>
            <h2 className="font-display text-xl font-bold text-brown">Paati’s Secret Tips</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-brown">
            {(recipe.cookingTips || []).map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon" />
                <span className="font-hand text-xl leading-snug">{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="paper-sheet p-6 space-y-3">
          <div>
            <p className="font-tamil text-base font-bold text-maroon">பதம்</p>
            <h2 className="font-display text-xl font-bold text-brown">
              Texture and Consistency
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-brown">
            {textureNotes.map((cue, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
                <span>{cue}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Original media and transcript */}
      <section className="paper-sheet p-6 sm:p-8 space-y-5">
        <div className="border-b border-beige-deep pb-3">
          <p className="font-tamil text-base font-bold text-maroon">பாட்டியின் குரல்</p>
          <h2 className="font-display text-2xl font-bold text-brown">
            {recipe.videoUrl ? 'Original Video & Transcript' : 'Original Voice Recording & Transcript'}
          </h2>
        </div>

        {recipe.audioUrl && (
          <div className="rounded-sm border border-beige-deep bg-sandalwood/55 p-4 space-y-2 no-print">
            <p className="text-xs font-semibold uppercase tracking-wider text-maroon flex items-center gap-1.5">
              <Mic className="h-3.5 w-3.5" />
              {recipe.videoUrl ? 'Audio from the video' : 'Listen to Paati’s Original Voice'}
            </p>
            <audio src={resolveMediaUrl(recipe.audioUrl)} controls className="w-full" />
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-brown">Spoken Transcript Points</h3>
            {recipe.transcript ? (
              <ul className="space-y-2 text-sm leading-relaxed text-brown-muted">
                {splitTranscriptPoints(recipe.transcript).map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-brown-muted">
                No spoken narration was found in this recording.
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-brown">Observed Kitchen Actions</h3>
            {recipe.detectedActions?.length > 0 ? (
              <ul className="space-y-2 text-xs text-brown">
                {recipe.detectedActions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="rounded-sm bg-sandalwood px-2 py-0.5 font-semibold text-maroon border border-beige-deep shrink-0">
                      {act.timestamp || `Action ${idx + 1}`}
                    </span>
                    <span className="pt-0.5">
                      <strong>{act.action}</strong>
                      {act.detail ? ` — ${act.detail}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-brown-muted">
                {recipe.videoUrl
                  ? 'No cooking actions were detected in this video.'
                  : 'This audio recording has no video frames.'}
              </p>
            )}
          </div>
        </div>

        {recipe.videoUrl && (
          <div className="no-print pt-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brown-muted">
              Original Uploaded Cooking Video
            </p>
            <video
              src={resolveMediaUrl(recipe.videoUrl)}
              controls
              preload="metadata"
              className="w-full max-h-[340px] rounded-sm bg-brown object-contain"
            />
          </div>
        )}
      </section>

      <RecipeEditorModal
        open={editorOpen}
        recipe={recipe}
        saving={saving}
        onClose={() => setEditorOpen(false)}
        onSave={(updates) => handleSaveChanges(updates)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete recipe?"
        message={`Remove "${recipe.title}" permanently from your Recipe Diary?`}
        busy={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
