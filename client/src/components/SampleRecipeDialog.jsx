import { useEffect, useRef } from 'react';
import { X, Clock, Sparkles, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SampleRecipeDialog({ recipe, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (recipe && !dialog.open) {
      dialog.showModal();
    } else if (!recipe && dialog.open) {
      dialog.close();
    }
  }, [recipe]);

  if (!recipe) return null;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(94vw,760px)] max-h-[88vh] rounded-md border border-beige-deep bg-ivory p-0 text-brown shadow-xl backdrop:bg-brown/65"
      aria-labelledby="sample-recipe-title"
    >
      <div className="flex max-h-[88vh] flex-col">
        <div className="saree-border w-full" />
        <div className="flex items-start justify-between border-b border-beige-deep bg-sandalwood px-6 py-4">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-maroon">
              Heritage Cookbook Sample (Illustrative Entry)
            </span>
            <h2 id="sample-recipe-title" className="font-display text-2xl font-bold text-brown">
              {recipe.english}{' '}
              <span className="font-tamil text-terracotta text-xl">· {recipe.tamil}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe"
            className="rounded-md p-2 text-brown-muted hover:bg-beige hover:text-brown cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-12 items-center">
            <img
              src={recipe.image}
              alt={recipe.english}
              className="sm:col-span-5 h-48 w-full rounded-sm object-cover border border-beige-deep"
            />
            <div className="sm:col-span-7 space-y-3">
              <p className="text-sm leading-relaxed text-brown-muted">{recipe.description}</p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-brown">
                <span className="inline-flex items-center gap-1 rounded-sm bg-sandalwood px-2.5 py-1 border border-beige-deep">
                  <Clock className="h-3.5 w-3.5 text-terracotta" />
                  Prep: {recipe.prepTime}
                </span>
                <span className="inline-flex items-center gap-1 rounded-sm bg-sandalwood px-2.5 py-1 border border-beige-deep">
                  <Clock className="h-3.5 w-3.5 text-maroon" />
                  Cook: {recipe.cookTime}
                </span>
                <span className="inline-flex items-center gap-1 rounded-sm bg-leaf/15 px-2.5 py-1 text-leaf border border-leaf/25">
                  {recipe.difficulty}
                </span>
              </div>
              <div className="rounded-sm border-l-4 border-turmeric bg-sandalwood/70 p-3 text-xs text-brown">
                <strong className="text-maroon">Paati’s Special Tip:</strong> {recipe.tip}
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="paper-sheet p-4 rounded-sm space-y-2">
              <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-maroon">
                <Utensils className="h-4 w-4" /> தேவையான பொருட்கள் · Ingredients
              </h3>
              <ul className="space-y-1.5 text-sm text-brown">
                {recipe.ingredients.map((ing) => (
                  <li key={ing} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="notebook-ruled p-4 pl-12 rounded-sm space-y-2">
              <h3 className="font-display text-base font-bold text-maroon">
                செய்முறை · Traditional Method
              </h3>
              <ol className="space-y-2 text-sm text-brown">
                {recipe.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-bold text-terracotta">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige-deep bg-sandalwood px-6 py-3.5">
          <span className="text-xs text-brown-muted inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-terracotta" />
            Have your own family version? Record Paati's voice to save yours.
          </span>
          <Link
            to="/upload"
            onClick={onClose}
            className="rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-ivory hover:bg-terracotta transition-colors"
          >
            Record Paati's Version
          </Link>
        </div>
      </div>
    </dialog>
  );
}
