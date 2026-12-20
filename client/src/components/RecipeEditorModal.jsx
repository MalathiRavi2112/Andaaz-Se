import { useEffect, useRef, useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';

export default function RecipeEditorModal({ open, recipe, saving, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (recipe && open) {
      setForm({
        title: recipe.title || '',
        tamilTitle: recipe.tamilTitle || '',
        subtitle: recipe.subtitle || '',
        prepTime: recipe.prepTime || 'Not specified',
        cookTime: recipe.cookTime || 'Not specified',
        difficulty: recipe.difficulty || 'Traditional',
        ingredients: (recipe.ingredients || []).map((ing) => ({ ...ing })),
        prepSteps: [...(recipe.prepSteps || [])],
        instructions: (recipe.instructions || []).map((step) => ({ ...step })),
        visualCues: [...(recipe.visualCues || [])],
        textureAndConsistency: [...(recipe.textureAndConsistency || [])],
        cookingTips: [...(recipe.cookingTips || [])],
        missingInfo: [...(recipe.missingInfo || [])],
      });
    }
  }, [recipe, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!form) return null;

  const updateIngredient = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.ingredients];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, ingredients: next };
    });
  };

  const updateInstruction = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.instructions];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, instructions: next };
    });
  };

  const updateStringArray = (field, idx, val) => {
    setForm((prev) => {
      const next = [...prev[field]];
      next[idx] = val;
      return { ...prev, [field]: next };
    });
  };

  const removeFromArray = (field, idx) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      title: form.title.trim() || 'Untitled Recipe',
      tamilTitle: form.tamilTitle.trim(),
      subtitle: form.subtitle.trim(),
      prepTime: form.prepTime.trim() || 'Not specified',
      cookTime: form.cookTime.trim() || 'Not specified',
      difficulty: form.difficulty.trim() || 'Traditional',
      ingredients: form.ingredients.filter((i) => i.name.trim()),
      prepSteps: form.prepSteps.map((s) => s.trim()).filter(Boolean),
      instructions: form.instructions
        .filter((s) => s.instruction.trim())
        .map((s, idx) => ({ ...s, stepNumber: idx + 1 })),
      visualCues: form.visualCues.map((s) => s.trim()).filter(Boolean),
      textureAndConsistency: form.textureAndConsistency.map((s) => s.trim()).filter(Boolean),
      cookingTips: form.cookingTips.map((s) => s.trim()).filter(Boolean),
      missingInfo: form.missingInfo.map((s) => s.trim()).filter(Boolean),
      isSaved: true,
    };
    onSave(cleaned);
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto w-[min(94vw,820px)] max-h-[90vh] rounded-3xl border border-beige-deep bg-cream p-0 text-brown shadow-2xl backdrop:bg-brown/60 backdrop:backdrop-blur-xs"
      aria-labelledby="edit-recipe-heading"
    >
      <form onSubmit={handleSubmit} className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between border-b border-beige-deep bg-parchment px-6 py-4">
          <h2 id="edit-recipe-heading" className="font-display text-xl font-bold text-brown">
            Edit & Confirm Recipe Details
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close editor"
            className="rounded-xl p-2 text-brown-muted hover:bg-beige hover:text-brown cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="edit-title" className="block text-sm font-semibold text-brown">
                Recipe Title
              </label>
              <input
                id="edit-title"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-md border border-beige-deep bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-tamil-title" className="block text-sm font-semibold text-brown">
                Tamil Title (தமிழ் பெயர்)
              </label>
              <input
                id="edit-tamil-title"
                value={form.tamilTitle}
                onChange={(e) => setForm((p) => ({ ...p, tamilTitle: e.target.value }))}
                className="w-full rounded-md border border-beige-deep bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="edit-subtitle" className="block text-sm font-semibold text-brown">
                Short Description
              </label>
              <input
                id="edit-subtitle"
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                className="w-full rounded-md border border-beige-deep bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-prep-time" className="block text-sm font-semibold text-brown">
                Prep Time
              </label>
              <input
                id="edit-prep-time"
                value={form.prepTime}
                onChange={(e) => setForm((p) => ({ ...p, prepTime: e.target.value }))}
                className="w-full rounded-md border border-beige-deep bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-cook-time" className="block text-sm font-semibold text-brown">
                Cook Time
              </label>
              <input
                id="edit-cook-time"
                value={form.cookTime}
                onChange={(e) => setForm((p) => ({ ...p, cookTime: e.target.value }))}
                className="w-full rounded-md border border-beige-deep bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-brown">Ingredients</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    ingredients: [
                      ...p.ingredients,
                      { name: '', quantity: '', notes: '', isUnclear: false },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-full border border-beige-deep bg-cream-soft px-3 py-1.5 text-xs font-semibold text-terracotta hover:bg-beige cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Ingredient
              </button>
            </div>

            <div className="space-y-2.5">
              {form.ingredients.map((ing, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded-2xl border border-beige-deep bg-cream-soft p-3 sm:grid-cols-12 items-center"
                >
                  <input
                    aria-label={`Ingredient ${idx + 1} name`}
                    placeholder="Ingredient"
                    value={ing.name}
                    onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                  />
                  <input
                    aria-label={`Ingredient ${idx + 1} quantity`}
                    placeholder="Quantity (e.g., 1 kg)"
                    value={ing.quantity}
                    onChange={(e) => updateIngredient(idx, 'quantity', e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                  />
                  <input
                    aria-label={`Ingredient ${idx + 1} notes`}
                    placeholder="Prep note"
                    value={ing.notes}
                    onChange={(e) => updateIngredient(idx, 'notes', e.target.value)}
                    className="sm:col-span-3 rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                  />
                  <div className="sm:col-span-1 flex items-center justify-end gap-2">
                    <label className="flex items-center gap-1 text-[11px] text-brown-muted" title="Needs confirmation">
                      <input
                        type="checkbox"
                        checked={Boolean(ing.isUnclear)}
                        onChange={(e) => updateIngredient(idx, 'isUnclear', e.target.checked)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeFromArray('ingredients', idx)}
                      aria-label="Remove ingredient"
                      className="rounded-lg p-1.5 text-brown-muted hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-brown">Cooking Steps</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    instructions: [
                      ...p.instructions,
                      {
                        stepNumber: p.instructions.length + 1,
                        title: '',
                        instruction: '',
                        visualCue: '',
                        duration: 'Not specified',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-full border border-beige-deep bg-cream-soft px-3 py-1.5 text-xs font-semibold text-terracotta hover:bg-beige cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Step
              </button>
            </div>

            <div className="space-y-3">
              {form.instructions.map((step, idx) => (
                <div key={idx} className="rounded-2xl border border-beige-deep bg-cream-soft p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                      Step {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromArray('instructions', idx)}
                      aria-label={`Remove step ${idx + 1}`}
                      className="rounded-lg p-1 text-brown-muted hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      aria-label={`Step ${idx + 1} title`}
                      placeholder="Step title"
                      value={step.title}
                      onChange={(e) => updateInstruction(idx, 'title', e.target.value)}
                      className="rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                    />
                    <input
                      aria-label={`Step ${idx + 1} duration`}
                      placeholder="Duration (or Not specified)"
                      value={step.duration}
                      onChange={(e) => updateInstruction(idx, 'duration', e.target.value)}
                      className="rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    aria-label={`Step ${idx + 1} instruction`}
                    placeholder="Cooking instruction"
                    value={step.instruction}
                    onChange={(e) => updateInstruction(idx, 'instruction', e.target.value)}
                    className="w-full rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                  />
                  <input
                    aria-label={`Step ${idx + 1} visual cue`}
                    placeholder="Visual cue to watch for"
                    value={step.visualCue}
                    onChange={(e) => updateInstruction(idx, 'visualCue', e.target.value)}
                    className="w-full rounded-lg border border-beige-deep bg-cream px-2.5 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {[
            { field: 'prepSteps', label: 'Preparation Steps (முன் தயாரிப்பு)' },
            { field: 'textureAndConsistency', label: 'Texture & Consistency (பதம்)' },
            { field: 'visualCues', label: 'Key Visual Cues (பார்வை குறிப்பு)' },
            { field: 'cookingTips', label: 'Paati’s Secret Tips (பாட்டியின் ரகசியம்)' },
            { field: 'missingInfo', label: 'Missing / Unclear Info to Confirm' },
          ].map(({ field, label }) => (
            <div key={field} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-brown">{label}</h3>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, [field]: [...p[field], ''] }))}
                  className="inline-flex items-center gap-1 rounded-full border border-beige-deep bg-cream-soft px-2.5 py-1 text-xs font-semibold text-terracotta hover:bg-beige cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {form[field].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={item}
                      onChange={(e) => updateStringArray(field, idx, e.target.value)}
                      className="flex-1 rounded-lg border border-beige-deep bg-cream-soft px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeFromArray(field, idx)}
                      aria-label={`Remove item ${idx + 1}`}
                      className="rounded-lg p-1.5 text-brown-muted hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-beige-deep bg-parchment px-6 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-full border border-beige-deep bg-cream px-5 py-2.5 text-sm font-semibold text-brown hover:bg-beige min-h-[44px] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-cream-soft hover:bg-terracotta-dark disabled:opacity-60 min-h-[44px] cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
