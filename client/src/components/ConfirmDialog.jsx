import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      className="m-auto w-full max-w-md rounded-3xl border border-beige-deep bg-cream-soft p-6 text-brown shadow-2xl backdrop:bg-brown/55 backdrop:backdrop-blur-xs"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-800">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 id="confirm-dialog-title" className="font-display text-lg font-bold text-brown">
            {title}
          </h3>
          <p className="mt-1.5 text-sm text-brown-muted">{message}</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="rounded-full border border-beige-deep bg-cream px-5 py-2 text-sm font-semibold text-brown hover:bg-beige transition-colors min-h-[44px] cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className="rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-cream-soft hover:bg-red-800 disabled:opacity-60 transition-colors min-h-[44px] cursor-pointer"
        >
          {busy ? 'Deleting...' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
