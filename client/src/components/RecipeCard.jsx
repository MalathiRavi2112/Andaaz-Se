import { Link } from 'react-router-dom';
import { Calendar, Utensils, ListChecks, Trash2, ArrowUpRight, Heart, Mic, Video } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

export default function RecipeCard({ recipe, onDelete, onToggleFavorite }) {
  // Narrated videos also have an extracted audio track.
  const MediaIcon = recipe.videoUrl ? Video : Mic;
  const imageSrc = resolveMediaUrl(
    recipe.recipeImageUrl || recipe.thumbnailUrl || '/images/tamil-brass-uruli.jpg'
  );
  const createdDate = recipe.createdAt
    ? new Date(recipe.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <article className="paper-sheet p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
      <div className="relative sm:w-44 shrink-0 overflow-hidden border border-beige-deep bg-brown">
        <img
          src={imageSrc}
          alt={recipe.title}
          onError={(e) => {
            e.currentTarget.src = '/images/tamil-brass-uruli.jpg';
          }}
          className="editorial-photo h-44 sm:h-full w-full object-cover"
        />
        {(recipe.videoUrl || recipe.audioUrl) && (
          <span className="absolute left-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-brown/85 px-2 py-0.5 text-[10px] font-semibold text-sandalwood">
            <MediaIcon className="h-3 w-3 text-turmeric" aria-hidden="true" />
            {recipe.videoUrl ? 'Video' : 'Voice'}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-brown-muted">
              <Calendar className="h-3 w-3 text-terracotta" aria-hidden="true" />
              {createdDate}
            </span>

            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(recipe)}
                aria-label={recipe.isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                className={`p-1.5 rounded-sm transition-colors cursor-pointer ${
                  recipe.isFavorite ? 'text-maroon' : 'text-brown-muted hover:text-maroon'
                }`}
              >
                <Heart className={`h-4 w-4 ${recipe.isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {recipe.tamilTitle && (
            <p className="font-tamil text-xs font-semibold text-maroon">{recipe.tamilTitle}</p>
          )}
          <h3 className="font-display text-xl font-bold text-brown leading-snug">
            <Link to={`/recipes/${recipe._id}`} className="hover:text-maroon transition-colors">
              {recipe.title}
            </Link>
          </h3>

          {recipe.subtitle && (
            <p className="mt-1 text-sm text-brown-muted line-clamp-2">{recipe.subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-brown-muted">
          <span className="inline-flex items-center gap-1">
            <Utensils className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
            {recipe.ingredients?.length || 0} ingredients
          </span>
          <span className="inline-flex items-center gap-1">
            <ListChecks className="h-3.5 w-3.5 text-leaf" aria-hidden="true" />
            {recipe.instructions?.length || 0} steps
          </span>
        </div>

        <footer className="flex items-center justify-between gap-2 pt-2 border-t border-beige-deep/70">
          <Link
            to={`/recipes/${recipe._id}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors min-h-[42px]"
          >
            Open Recipe
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(recipe)}
              aria-label={`Delete ${recipe.title}`}
              className="inline-flex items-center gap-1 rounded-md border border-beige-deep bg-sandalwood px-3 py-2 text-xs font-semibold text-brown-muted hover:border-red-400 hover:text-red-800 transition-colors min-h-[42px] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          )}
        </footer>
      </div>
    </article>
  );
}
