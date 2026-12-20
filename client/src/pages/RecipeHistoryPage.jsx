import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mic, BookOpen, AlertCircle, Heart } from 'lucide-react';
import { extractErrorMessage, recipesApi } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import ConfirmDialog from '../components/ConfirmDialog';
import { ContinuousKolamDivider, KolamCornerMotif } from '../components/TamilArtwork';

export default function RecipeHistoryPage() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRecipes = useCallback(async (query = '', favOnly = false) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (query) params.search = query;
      if (favOnly) params.favorite = 'true';
      const data = await recipesApi.list(params);
      setRecipes(data.recipes || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load your Recipe Diary.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecipes('', favoritesOnly);
  }, [loadRecipes, favoritesOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadRecipes(search.trim(), favoritesOnly);
  };

  const handleToggleFavorite = async (recipe) => {
    try {
      await recipesApi.update(recipe._id, { isFavorite: !recipe.isFavorite });
      await loadRecipes(search.trim(), favoritesOnly);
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
      await loadRecipes(search.trim(), favoritesOnly);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete recipe.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Vintage Family Cookbook Header */}
      <section className="paper-sheet relative p-6 sm:p-8">
        <KolamCornerMotif className="absolute right-3 top-3 h-7 w-7 opacity-40" />
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <p className="font-tamil text-base font-bold text-maroon">
              சமையல் குறிப்பேடு · Vintage Family Recipe Diary
            </p>
            <h1 className="font-display text-3xl font-bold text-brown sm:text-4xl">
              Paati’s Digital Recipe Diary
            </h1>
            <p className="max-w-xl text-sm text-brown-muted sm:text-base">
              Every saved voice recording, sensory note, and handwritten edit preserved together as
              a family heirloom.
            </p>
          </div>

          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-md bg-maroon px-6 py-3 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[48px] w-fit shrink-0"
          >
            <Mic className="h-4 w-4 text-turmeric" aria-hidden="true" />
            Record New Recipe
          </Link>
        </div>
      </section>

      <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#B85C38" />

      {/* Search & Favourite Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <search className="flex-1">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="recipe-search" className="sr-only">
                Search recipe diary
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brown-muted"
                aria-hidden="true"
              />
              <input
                id="recipe-search"
                name="q"
                type="search"
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  if (!val.trim()) loadRecipes('', favoritesOnly);
                }}
                placeholder="Search by dish, Tamil name, or ingredient..."
                className="w-full rounded-md border border-beige-deep bg-ivory py-2.5 pl-10 pr-4 text-base text-brown placeholder:text-brown-muted/60 min-h-[48px]"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-brown px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-maroon transition-colors min-h-[48px] cursor-pointer"
            >
              Search
            </button>
          </form>
        </search>

        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          aria-pressed={favoritesOnly}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors min-h-[48px] cursor-pointer ${
            favoritesOnly
              ? 'border-maroon bg-maroon text-ivory'
              : 'border-beige-deep bg-ivory text-brown hover:bg-beige'
          }`}
        >
          <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
          Favourites Only
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-300 bg-red-100/80 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-md border border-beige-deep bg-beige/70" />
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="notebook-ruled p-12 pl-16 text-center space-y-3">
          <BookOpen className="mx-auto h-10 w-10 text-maroon/75" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-brown">
            {search.trim() || favoritesOnly
              ? 'No matching diary entries found'
              : 'Your family Recipe Diary is waiting for its first story'}
          </h2>
          <p className="mx-auto max-w-md text-sm text-brown-muted">
            {search.trim() || favoritesOnly
              ? 'Try another search term or show all saved recipes.'
              : 'Record Paati speaking about her signature dish to create your first entry.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              onToggleFavorite={handleToggleFavorite}
              onDelete={(r) => setDeleteTarget(r)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete recipe?"
        message={`Are you sure you want to delete "${deleteTarget?.title}" from your Recipe Diary?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
