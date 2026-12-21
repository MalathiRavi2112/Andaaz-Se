import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Info, Loader2, Sparkles, BookOpenCheck } from 'lucide-react';
import { extractErrorMessage, recipesApi } from '../services/api';
import VoiceRecorderNotebook from '../components/VoiceRecorderNotebook';
import ProcessingStepper from '../components/ProcessingStepper';
import { ContinuousKolamDivider } from '../components/TamilArtwork';

export default function UploadRecipePage() {
  const navigate = useNavigate();
  const pollTimerRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dishHint, setDishHint] = useState('');
  const [aiStatus, setAiStatus] = useState({ liveAiConfigured: false, maxUploadMb: 150 });
  const [mode, setMode] = useState('live');
  const [uploadPercent, setUploadPercent] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [retryAt, setRetryAt] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const retryBlocked = mode === 'live' && remainingSeconds > 0;
  const retryTime = retryAt ? new Date(retryAt).toLocaleTimeString([], {
    hour: 'numeric', minute: '2-digit', second: '2-digit',
  }) : '';

  const showQuotaRetry = (deadline) => {
    setRetryAt(deadline);
    setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  };

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const timeout = setTimeout(() => {
      setRemainingSeconds(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)));
    }, 1000);
    return () => clearTimeout(timeout);
  }, [retryAt, remainingSeconds]);

  useEffect(() => {
    recipesApi
      .getAiStatus()
      .then((status) => {
        setAiStatus(status);
        if (!status.liveAiConfigured) {
          setMode('demo');
        }
      })
      .catch(() => {});

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  const startPolling = (jobId) => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);

    pollTimerRef.current = setInterval(async () => {
      try {
        const data = await recipesApi.getJobStatus(jobId);
        const currentJob = data.job;
        setJob(currentJob);

        if (currentJob.status === 'completed' && currentJob.recipeId) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          setTimeout(() => {
            navigate(`/recipes/${currentJob.recipeId}`);
          }, 700);
        } else if (currentJob.status === 'failed') {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
          if (currentJob.code === 'GEMINI_RATE_LIMIT' && currentJob.retryAt) {
            setJob(null);
            showQuotaRetry(currentJob.retryAt);
          } else {
            setError(currentJob.error || 'Processing failed. Please try again.');
          }
        }
      } catch (err) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
        setError(extractErrorMessage(err, 'Lost connection while checking processing status.'));
      }
    }, 850);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (retryBlocked) return;
    if (!file) {
      setError('Please record Paati’s voice or upload an audio / video file first.');
      return;
    }

    setError('');
    if (mode === 'live') setRetryAt(0);
    setIsUploading(true);
    setUploadPercent(0);
    setJob(null);

    try {
      const formData = new FormData();
      const fieldName = file.type?.startsWith('audio/') ? 'audio' : 'video';
      formData.append(fieldName, file);
      formData.append('dishHint', dishHint);
      formData.append('mode', mode);

      const res = await recipesApi.processVideo(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadPercent(pct);
        }
      });

      setIsUploading(false);
      setJob({
        jobId: res.jobId,
        status: 'processing',
        step: 'queued',
        progress: 10,
        message: 'Recording received. Preparing Paati’s recipe analysis...',
      });
      startPolling(res.jobId);
    } catch (err) {
      setIsUploading(false);
      const response = err.response?.data;
      if (response?.code === 'GEMINI_RATE_LIMIT' && response.retryAt) {
        showQuotaRetry(response.retryAt);
      } else {
        setError(extractErrorMessage(err, 'Failed to process recording.'));
      }
    }
  };

  const isBusy = isUploading || job?.status === 'processing';

  return (
    <div className="page-enter mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <p className="font-tamil text-lg font-bold text-maroon">பாட்டியின் குரல் · Record Recipe</p>
        <h1 className="font-display text-3xl font-bold text-brown sm:text-4xl">
          Capture Paati’s Voice & Kitchen Wisdom
        </h1>
        <p className="max-w-2xl text-base text-brown-muted">
          Record directly on the notebook below or upload an existing audio/video file. Traditional
          expressions and sensory cues are preserved faithfully—missing amounts are marked for your
          confirmation, never invented.
        </p>
      </div>

      <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#D9A21B" />

      {!aiStatus.liveAiConfigured && (
        <div className="flex items-start gap-3 rounded-md border border-turmeric bg-ivory p-4 text-sm text-brown">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
          <div>
            <p className="font-semibold">AI API key not detected in server/.env</p>
            <p className="mt-0.5 text-brown-muted">
              Demo Mode is selected so you can test voice recording, audio/video upload, and recipe
              creation immediately. Add <code className="bg-sandalwood px-1.5">GEMINI_API_KEY</code>{' '}
              or <code className="bg-sandalwood px-1.5">OPENAI_API_KEY</code> in{' '}
              <code className="bg-sandalwood px-1.5">server/.env</code> for live transcription.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2.5 rounded-md border border-red-300 bg-red-100/80 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleGenerate} className="space-y-6">
        <VoiceRecorderNotebook
          selectedFile={file}
          disabled={isBusy}
          onFileReady={(chosen) => setFile(chosen)}
          onClearFile={() => {
            setFile(null);
            setJob(null);
            setUploadPercent(0);
          }}
          onValidationError={(msg) => setError(msg)}
        />

        <div className="paper-sheet p-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="dish-hint" className="block text-sm font-semibold text-brown">
                Dish name or family note{' '}
                <span className="font-normal text-brown-muted">(optional)</span>
              </label>
              <input
                id="dish-hint"
                name="dishHint"
                type="text"
                disabled={isBusy}
                value={dishHint}
                onChange={(e) => setDishHint(e.target.value)}
                placeholder="e.g., Paati's Paal Payasam or Carrot Halwa"
                className="w-full rounded-md border border-beige-deep bg-sandalwood/45 px-3.5 py-2.5 text-base text-brown placeholder:text-brown-muted/60 min-h-[48px]"
              />
            </div>

            <fieldset className="space-y-1.5">
              <legend className="block text-sm font-semibold text-brown">Processing Mode</legend>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2.5 text-sm font-semibold min-h-[48px] ${
                    mode === 'live'
                      ? 'border-maroon bg-maroon/10 text-maroon'
                      : 'border-beige-deep bg-sandalwood/45 text-brown-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="mode"
                    value="live"
                    disabled={isBusy}
                    checked={mode === 'live'}
                    onChange={() => setMode('live')}
                  />
                  <span>Live AI</span>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2.5 text-sm font-semibold min-h-[48px] ${
                    mode === 'demo'
                      ? 'border-maroon bg-maroon/10 text-maroon'
                      : 'border-beige-deep bg-sandalwood/45 text-brown-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="mode"
                    value="demo"
                    disabled={isBusy}
                    checked={mode === 'demo'}
                    onChange={() => setMode('demo')}
                  />
                  <span>Demo Mode</span>
                </label>
              </div>
            </fieldset>
          </div>

          {isUploading && (
            <div className="space-y-2 rounded-md border border-beige-deep bg-sandalwood/60 p-4" role="status">
              <div className="flex items-center justify-between text-sm font-semibold text-brown">
                <span>Uploading Paati’s recording...</span>
                <span className="text-maroon">{uploadPercent}%</span>
              </div>
              <progress className="andaaz-progress" max="100" value={uploadPercent}>
                {uploadPercent}%
              </progress>
            </div>
          )}

          {mode === 'live' && retryAt > 0 && (
            <div className="rounded-md border border-turmeric bg-ivory p-4 text-sm text-brown">
              <p role="status">
                {retryBlocked
                  ? `Live AI is at capacity. Try again at ${retryTime}, or use Demo Mode now.`
                  : 'You can retry live AI now.'}
              </p>
              {retryBlocked && (
                <p role="timer">
                  Retry in {Math.floor(remainingSeconds / 60)}m {remainingSeconds % 60}s
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-beige-deep pt-4">
            <p className="text-xs text-brown-muted flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-terracotta" aria-hidden="true" />
              Unstated measurements (ஒரு சிட்டிகை / கையளவு) are flagged for confirmation—never
              guessed.
            </p>

            <button
              type="submit"
              disabled={!file || isBusy || retryBlocked}
              className="inline-flex items-center gap-2 rounded-md bg-maroon px-7 py-3 text-base font-semibold text-ivory hover:bg-terracotta disabled:opacity-50 transition-colors min-h-[52px] cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Creating Recipe...
                </>
              ) : (
                <>
                  <BookOpenCheck className="h-4 w-4 text-turmeric" aria-hidden="true" />
                  Generate Recipe
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {job && <ProcessingStepper job={job} />}
    </div>
  );
}
