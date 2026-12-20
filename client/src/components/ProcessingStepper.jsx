import { CheckCircle2, Loader2, Circle, Mic, Eye, FileAudio, Sparkles } from 'lucide-react';
import { splitTranscriptPoints } from '../utils/formatTranscript';
import { resolveMediaUrl } from '../services/api';

const STAGES = [
  {
    key: 'extracting_media',
    label: 'Extract Audio & Key Frames',
    description: 'Separating spoken audio and capturing sequential cooking frames',
    icon: FileAudio,
  },
  {
    key: 'transcribing_speech',
    label: 'Speech Recognition',
    description: 'Converting spoken cooking narration into pointed notes',
    icon: Mic,
  },
  {
    key: 'analyzing_frames',
    label: 'Vision Cooking Action Recognition',
    description: 'Identifying actions like peeling, grating, sautéing, and stirring',
    icon: Eye,
  },
  {
    key: 'generating_recipe',
    label: 'AI Recipe Synthesis',
    description: 'Combining audio & visuals without inventing missing quantities',
    icon: Sparkles,
  },
];

const ORDER = ['queued', 'extracting_media', 'transcribing_speech', 'analyzing_frames', 'generating_recipe', 'completed'];

export default function ProcessingStepper({ job }) {
  if (!job) return null;

  const currentIdx = ORDER.indexOf(job.step);

  return (
    <section
      className="paper-sheet rounded-md p-6 space-y-6"
      aria-live="polite"
      role="status"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-semibold text-brown">
          <span>{job.message || 'Processing cooking video...'}</span>
          <span className="text-terracotta">{job.progress || 0}%</span>
        </div>
        <progress className="andaaz-progress" max="100" value={job.progress || 0}>
          {job.progress || 0}%
        </progress>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {STAGES.map((stage) => {
          const stageIdx = ORDER.indexOf(stage.key);
          const isDone = job.status === 'completed' || currentIdx > stageIdx;
          const isActive = job.status === 'processing' && currentIdx === stageIdx;
          const Icon = stage.icon;

          return (
            <li
              key={stage.key}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                isDone
                  ? 'border-sage/35 bg-sage/10'
                  : isActive
                    ? 'border-terracotta/55 bg-terracotta/10'
                    : 'border-beige-deep bg-cream/70'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-sage" aria-hidden="true" />
                ) : isActive ? (
                  <Loader2 className="h-5 w-5 animate-spin text-terracotta" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 text-beige-deep" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-brown">
                  <Icon className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                  {stage.label}
                </p>
                <p className="mt-0.5 text-xs text-brown-muted">{stage.description}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {job.frames?.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-brown-muted">
            Extracted Video Frames ({job.frames.length})
          </h4>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {job.frames.map((frame, idx) => (
              <div key={frame.url} className="overflow-hidden rounded-lg border border-beige-deep bg-beige">
                <img
                  src={resolveMediaUrl(frame.url)}
                  alt={`Cooking frame ${idx + 1} at ${frame.timestamp}`}
                  className="h-16 w-full object-cover"
                />
                <span className="block px-1.5 py-0.5 text-center text-[10px] font-medium text-brown-muted">
                  {frame.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {job.transcript && (
        <div className="rounded-2xl border border-beige-deep bg-cream p-4 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-brown-muted">
            Extracted Speech Transcript
          </h4>
          <ul className="space-y-1.5 text-sm text-brown leading-relaxed">
            {splitTranscriptPoints(job.transcript).map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {job.detectedActions?.length > 0 && (
        <div className="rounded-2xl border border-beige-deep bg-cream p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-brown-muted mb-2">
            Detected Cooking Actions
          </h4>
          <ul className="flex flex-wrap gap-2">
            {job.detectedActions.map((act, idx) => (
              <li
                key={`${act.action}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-beige-deep bg-cream-soft px-3 py-1 text-xs font-medium text-brown"
              >
                {act.timestamp && <span className="text-terracotta font-semibold">{act.timestamp}</span>}
                <span>{act.action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
