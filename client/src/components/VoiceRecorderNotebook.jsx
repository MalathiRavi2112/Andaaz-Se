import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Square, Upload, Trash2, AlertCircle } from 'lucide-react';

function formatTimer(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function VoiceRecorderNotebook({
  selectedFile,
  disabled = false,
  onFileReady,
  onClearFile,
  onValidationError,
}) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);

  const [recordState, setRecordState] = useState('idle'); // idle | recording | paused | stopped
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState('');

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechRec));
    return () => {
      cleanupAudioGraph();
    };
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setAudioPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setAudioPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const cleanupAudioGraph = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      if (!analyserRef.current) return;
      rafRef.current = requestAnimationFrame(render);
      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = '#FBF7F0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Center notebook rule line
      ctx.strokeStyle = 'rgba(212, 185, 145, 0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#702B35';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i += 1) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };
    render();
  };

  const startLiveSpeechPreview = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-IN';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += `${event.results[i][0].transcript} `;
        }
        setLiveTranscript(combined.trim());
      };
      rec.onerror = () => {};
      rec.start();
      recognitionRef.current = rec;
    } catch {}
  };

  const handleStart = async () => {
    onValidationError?.('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onValidationError?.(
        'Direct microphone recording is not supported in this browser. Please upload an audio or video file instead.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextCls = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContextCls();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const type = recorder.mimeType || 'audio/webm';
        const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(chunksRef.current, { type });
        const recordedFile = new File([blob], `paati-voice-${Date.now()}.${ext}`, { type });
        onFileReady(recordedFile);
        cleanupAudioGraph();
        setRecordState('stopped');
      };

      recorder.start(300);
      mediaRecorderRef.current = recorder;
      setElapsedSeconds(0);
      setLiveTranscript('');
      setRecordState('recording');

      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);

      drawWaveform();
      startLiveSpeechPreview();
    } catch {
      onValidationError?.(
        'Microphone permission was denied or unavailable. Please allow microphone access or upload an audio/video file.'
      );
    }
  };

  const handlePauseResume = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    if (recorder.state === 'recording') {
      recorder.pause();
      if (timerRef.current) clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setRecordState('paused');
    } else if (recorder.state === 'paused') {
      recorder.resume();
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
      drawWaveform();
      startLiveSpeechPreview();
      setRecordState('recording');
    }
  };

  const handleStop = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const handleUploadPick = (e) => {
    const chosen = e.target.files?.[0];
    if (!chosen) return;
    onValidationError?.('');
    setRecordState('stopped');
    onFileReady(chosen);
  };

  const handleReset = () => {
    cleanupAudioGraph();
    setRecordState('idle');
    setElapsedSeconds(0);
    setLiveTranscript('');
    onClearFile();
  };

  const isVideoFile = selectedFile?.type?.startsWith('video/');

  return (
    <div className="teak-wood p-3 sm:p-5 rounded-md shadow-md">
      {/* Open Two-Page Vintage Recipe Notebook */}
      <div className="notebook-ruled rounded-sm p-5 pl-14 sm:p-7 sm:pl-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige-deep pb-4">
          <div>
            <p className="font-tamil text-base font-bold text-maroon">
              பாட்டியின் குரல் · Paati’s Voice Notebook
            </p>
            <p className="text-sm text-brown-muted">
              Let Paati speak naturally. Capture her cooking instructions, memories and secret tips
              in her own words.
            </p>
          </div>
          <div className="rounded-sm border border-beige-deep bg-sandalwood px-3.5 py-2 text-right">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-brown-muted">
              Duration
            </span>
            <span className="font-display text-xl font-bold text-maroon">
              {formatTimer(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Audio Waveform Canvas */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-brown-muted">
            <span>
              {recordState === 'recording'
                ? 'Listening to Paati’s voice…'
                : recordState === 'paused'
                  ? 'Recording paused'
                  : selectedFile
                    ? `Ready: ${selectedFile.name}`
                    : 'Press Start Recording or upload an audio / video file'}
            </span>
            {recordState === 'recording' && (
              <span className="inline-flex items-center gap-1.5 text-maroon">
                <span className="h-2.5 w-2.5 rounded-full bg-maroon animate-pulse" />
                Recording
              </span>
            )}
          </div>
          <canvas
            ref={canvasRef}
            width={640}
            height={88}
            className="w-full h-20 rounded-sm border border-beige-deep bg-ivory"
            aria-label="Live voice recording waveform"
          />
        </div>

        {/* Prominent Elderly-Friendly Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {recordState === 'idle' || recordState === 'stopped' ? (
            <button
              type="button"
              disabled={disabled}
              onClick={handleStart}
              className="inline-flex items-center gap-2 rounded-md bg-maroon px-5 py-3 text-base font-semibold text-ivory hover:bg-terracotta disabled:opacity-50 transition-colors min-h-[52px] cursor-pointer"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              Start Recording
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={disabled}
                onClick={handlePauseResume}
                className="inline-flex items-center gap-2 rounded-md border border-maroon bg-sandalwood px-5 py-3 text-base font-semibold text-maroon hover:bg-beige transition-colors min-h-[52px] cursor-pointer"
              >
                {recordState === 'paused' ? (
                  <>
                    <Play className="h-5 w-5" aria-hidden="true" />
                    Resume Recording
                  </>
                ) : (
                  <>
                    <Pause className="h-5 w-5" aria-hidden="true" />
                    Pause Recording
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={handleStop}
                className="inline-flex items-center gap-2 rounded-md bg-terracotta px-5 py-3 text-base font-semibold text-ivory hover:bg-terracotta-dark transition-colors min-h-[52px] cursor-pointer"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop Recording
              </button>
            </>
          )}

          <input
            ref={fileInputRef}
            id="upload-audio-video-input"
            type="file"
            accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.webm,.mp4,.mov,.avi,.mkv"
            disabled={disabled || recordState === 'recording' || recordState === 'paused'}
            onChange={handleUploadPick}
            className="sr-only"
          />
          <label
            htmlFor="upload-audio-video-input"
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-beige-deep bg-sandalwood px-5 py-3 text-base font-semibold text-brown hover:bg-beige transition-colors min-h-[52px]"
          >
            <Upload className="h-5 w-5 text-terracotta" aria-hidden="true" />
            Upload Audio / Video
          </label>

          {selectedFile && !disabled && recordState !== 'recording' && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-beige-deep bg-ivory px-4 py-3 text-sm font-semibold text-brown-muted hover:text-maroon min-h-[52px] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {/* Live Browser Transcription Preview (when supported) */}
        {(liveTranscript || recordState === 'recording') && (
          <div className="rounded-sm border border-beige-deep bg-sandalwood/60 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-maroon">
              Live Transcription Preview
            </p>
            {speechSupported ? (
              <p className="font-hand text-xl text-brown leading-snug">
                {liveTranscript || 'Listening… speak naturally in Paati’s own words.'}
              </p>
            ) : (
              <p className="text-xs text-brown-muted flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 text-terracotta" />
                Live browser preview is unavailable here; full AI transcription will run when you
                generate the recipe.
              </p>
            )}
          </div>
        )}

        {/* Playback preview for recorded audio or uploaded media */}
        {selectedFile && audioPreviewUrl && (
          <div className="rounded-sm border border-beige-deep bg-sandalwood/65 p-4 space-y-2">
            <p className="text-xs font-semibold text-brown">
              Recorded / Selected Media Preview ({(selectedFile.size / (1024 * 1024)).toFixed(2)}{' '}
              MB)
            </p>
            {isVideoFile ? (
              <video
                src={audioPreviewUrl}
                controls
                preload="metadata"
                className="w-full max-h-[300px] rounded-sm bg-brown object-contain"
              />
            ) : (
              <audio src={audioPreviewUrl} controls className="w-full" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
