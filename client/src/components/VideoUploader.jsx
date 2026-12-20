import { useRef, useState } from 'react';
import { UploadCloud, Film, X, AlertCircle } from 'lucide-react';

const ACCEPTED_EXTENSIONS = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.m4v'];

export default function VideoUploader({
  file,
  previewUrl,
  maxUploadMb = 150,
  disabled = false,
  onFileSelect,
  onClear,
  onValidationError,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndEmit = (selected) => {
    if (!selected) return;
    const ext = selected.name ? `.${selected.name.split('.').pop().toLowerCase()}` : '';
    const isVideoMime = selected.type?.startsWith('video/');
    if (!ACCEPTED_EXTENSIONS.includes(ext) && !isVideoMime) {
      onValidationError?.(
        'Unsupported video format. Please choose an MP4, MOV, WebM, AVI, MKV, or M4V file.'
      );
      return;
    }

    const maxBytes = maxUploadMb * 1024 * 1024;
    if (selected.size > maxBytes) {
      onValidationError?.(`This video is too large. Maximum allowed size is ${maxUploadMb} MB.`);
      return;
    }

    onValidationError?.('');
    onFileSelect(selected);
  };

  return (
    <div className="space-y-4">
      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!disabled && e.dataTransfer.files?.[0]) {
              validateAndEmit(e.dataTransfer.files[0]);
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? 'border-terracotta bg-terracotta/10'
              : 'border-beige-deep bg-beige/55 hover:border-terracotta/70'
          }`}
        >
          <input
            ref={inputRef}
            id="cooking-video-input"
            name="video"
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,video/x-matroska,.mp4,.mov,.webm,.avi,.mkv,.m4v"
            disabled={disabled}
            onChange={(e) => validateAndEmit(e.target.files?.[0])}
            className="sr-only"
          />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta/15 text-terracotta">
            <UploadCloud className="h-7 w-7" aria-hidden="true" />
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-brown">
            Drop a family cooking video here
          </h3>
          <p className="mt-1 text-sm text-brown-muted">
            Supports MP4, MOV, WebM, AVI, MKV up to {maxUploadMb} MB
          </p>

          <div className="mt-5">
            <label
              htmlFor="cooking-video-input"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-cream-soft shadow-sm hover:bg-terracotta-dark transition-colors min-h-[48px]"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              Choose Video File
            </label>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-beige-deep bg-beige/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta/15 text-terracotta">
                <Film className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-brown">{file.name}</p>
                <p className="text-xs text-brown-muted">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            {!disabled && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Remove selected video"
                className="inline-flex items-center gap-1 rounded-full border border-beige-deep bg-cream-soft px-3.5 py-1.5 text-xs font-semibold text-brown-muted hover:text-brown hover:bg-beige transition-colors min-h-[40px] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Change
              </button>
            )}
          </div>

          {previewUrl ? (
            <video
              src={previewUrl}
              controls
              preload="metadata"
              className="w-full max-h-[360px] rounded-xl bg-brown object-contain"
            />
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-beige/80 p-4 text-sm text-brown-muted">
              <AlertCircle className="h-4 w-4 text-terracotta" />
              Video selected. Preview unavailable for this codec in your browser, but processing works normally.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
