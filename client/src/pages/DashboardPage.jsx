import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Mic, BookOpen, Heart, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, recipesApi } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import ConfirmDialog from '../components/ConfirmDialog';
import { ContinuousKolamDivider, EntranceSikkuKolam } from '../components/TamilArtwork';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRecipes: 0,
    savedRecipes: 0,
    favoriteRecipes: 0,
    recentRecipes: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await recipesApi.getStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load your kitchen diary.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleFavorite = async (recipe) => {
    try {
      await recipesApi.update(recipe._id, { isFavorite: !recipe.isFavorite });
      await loadDashboard();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update favourite status.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await recipesApi.remove(deleteTarget._id);
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete recipe.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      {/* Ancestral Kitchen Welcome Spread */}
      <section className="paper-sheet overflow-hidden">
        <div className="saree-border w-full" />
        <div className="grid lg:grid-cols-12 items-center">
          <div className="p-6 sm:p-9 space-y-4 lg:col-span-7">
            <p className="font-tamil text-base font-bold text-maroon">
              வணக்கம் · Paati’s Kitchen Workspace
            </p>
            <h1 className="font-display text-3xl font-bold text-brown sm:text-4xl">
              Vanakkam, {user?.name || 'Chef'}
            </h1>
            <p className="max-w-xl text-base text-brown-muted">
              Record Paati’s voice or upload a family cooking video to add a new handwritten entry to
              your Recipe Diary.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-md bg-maroon px-5 py-3 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[48px]"
              >
                <Mic className="h-4 w-4 text-turmeric" aria-hidden="true" />
                Record Paati's Recipe
              </Link>
              <Link
                to="/history"
                className="inline-flex items-center gap-2 rounded-md border border-beige-deep bg-sandalwood px-5 py-3 text-sm font-semibold text-brown hover:bg-beige transition-colors min-h-[48px]"
              >
                <BookOpen className="h-4 w-4 text-maroon" aria-hidden="true" />
                Open Recipe Diary
              </Link>
            </div>
          </div>

          <div className="red-oxide-floor p-6 sm:p-8 lg:col-span-5 text-ivory flex items-center justify-between gap-4 h-full">
            <div className="space-y-3">
              <div>
                <span className="text-xs text-sandalwood/80 block">Recipes Preserved</span>
                <strong className="font-display text-3xl text-turmeric">
                  {loading ? '—' : stats.totalRecipes}
                </strong>
              </div>
              <div>
                <span className="text-xs text-sandalwood/80 block">Favourite Entries</span>
                <strong className="font-display text-2xl text-ivory inline-flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-turmeric fill-current" />
                  {loading ? '—' : stats.favoriteRecipes || 0}
                </strong>
              </div>
            </div>
            <EntranceSikkuKolam className="h-28 w-28 shrink-0" strokeColor="#FBF7F0" />
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-300 bg-red-100/80 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#B85C38" />

      {/* Recent Diary Entries */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-tamil text-xs font-semibold text-maroon">சமீபத்திய குறிப்புகள்</p>
            <h2 className="font-display text-2xl font-bold text-brown">Recent Diary Entries</h2>
          </div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1 text-sm font-semibold text-maroon hover:text-terracotta"
          >
            View full diary <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="h-48 animate-pulse rounded-md border border-beige-deep bg-beige/70" />
            ))}
          </div>
        ) : stats.recentRecipes.length === 0 ? (
          <div className="notebook-ruled p-8 pl-14 grid items-center gap-6 md:grid-cols-12">
            <img
              src="/images/doc-paati-hero.jpg"
              alt="Paati in ancestral Tamil kitchen"
              className="h-48 w-full object-cover border border-beige-deep md:col-span-4"
            />
            <div className="space-y-3 md:col-span-8">
              <h3 className="font-display text-2xl font-bold text-brown">
                No recipes recorded yet
              </h3>
              <p className="text-sm text-brown-muted">
                Sit with Paati and record her explaining a favourite family dish, or upload a
                cooking video to save it in your family diary.
              </p>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-md bg-maroon px-5 py-3 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[48px]"
              >
                <Mic className="h-4 w-4 text-turmeric" aria-hidden="true" />
                Record Paati's First Recipe
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {stats.recentRecipes.map((recipe) => (
              <RecipeCard
                key={recipe._id}
                recipe={recipe}
                onToggleFavorite={handleToggleFavorite}
                onDelete={(r) => setDeleteTarget(r)}
              />
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete recipe?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
