import { useEffect, useRef, useState } from 'react';
import { FileAudio, Mic, RotateCcw, Square, Upload } from 'lucide-react';

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = /\.(mp3|wav|m4a|ogg|webm|aac|flac|mp4)$/i;

export default function AudioRecorder({ file, onFileChange }) {
  const [tab, setTab] = useState('record');
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [micError, setMicError] = useState('');
  const [fileError, setFileError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);

  function validateAndSelectFile(candidate) {
    setFileError('');
    if (!candidate) {
      onFileChange(null);
      return;
    }
    const validMime =
      candidate.type?.startsWith('audio/') ||
      candidate.type === 'video/webm' ||
      ALLOWED_EXTENSIONS.test(candidate.name || '');
    if (!validMime) {
      setFileError('Unsupported file type. Please choose an MP3, WAV, M4A, OGG, or WebM audio file.');
      return;
    }
    if (candidate.size === 0) {
      setFileError('The selected audio file is empty.');
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      setFileError('Audio file exceeds the 25 MB limit. Please trim or compress the recording.');
      return;
    }
    onFileChange(candidate);
  }

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  async function startRecording() {
    setMicError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Microphone recording is not supported in this browser. Please upload an audio file instead.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blobType = recorder.mimeType || 'audio/webm';
        const ext = blobType.includes('mp4') ? 'm4a' : 'webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        const recordedFile = new File([blob], `grandma_recipe_${Date.now()}.${ext}`, {
          type: blobType,
        });
        onFileChange(recordedFile);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch (err) {
      setMicError(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access or upload an audio file.'
          : 'Could not access microphone. Please upload an audio file instead.'
      );
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) validateAndSelectFile(dropped);
  }

  return (
    <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg font-semibold text-tamarind-900">
            Voice Recording or Audio File
          </h3>
          <p className="text-xs text-tamarind-500">
            Record directly with your microphone or upload a voice note (MP3, WAV, M4A, WebM)
          </p>
        </div>
        <div
          className="inline-flex rounded-full bg-cream-200 p-1 text-xs font-semibold"
          role="tablist"
          aria-label="Audio input method"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'record'}
            onClick={() => setTab('record')}
            className={`rounded-full px-3.5 py-1.5 transition ${
              tab === 'record'
                ? 'bg-terracotta-500 text-cream-50 shadow-sm'
                : 'text-tamarind-700 hover:text-tamarind-900'
            }`}
          >
            Record Mic
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upload'}
            onClick={() => setTab('upload')}
            className={`rounded-full px-3.5 py-1.5 transition ${
              tab === 'upload'
                ? 'bg-terracotta-500 text-cream-50 shadow-sm'
                : 'text-tamarind-700 hover:text-tamarind-900'
            }`}
          >
            Upload File
          </button>
        </div>
      </div>

      {tab === 'record' ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-cream-300 bg-cream-100/60 px-6 py-8 text-center">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              className="group flex h-20 w-20 items-center justify-center rounded-full bg-terracotta-500 text-cream-50 shadow-md transition hover:scale-105 hover:bg-terracotta-600 focus:outline-none focus:ring-4 focus:ring-terracotta-500/30"
              aria-label="Start microphone recording"
            >
              <Mic className="h-8 w-8" />
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500/30"
              aria-label="Stop microphone recording"
            >
              <Square className="h-7 w-7 fill-current" />
            </button>
          )}

          <p className="mt-4 text-sm font-semibold text-tamarind-900">
            {recording
              ? `Listening to the recipe… ${formatDuration(elapsed)}`
              : 'Tap the microphone to record Grandma’s instructions'}
          </p>
          <p className="mt-1 text-xs text-tamarind-500">
            {recording
              ? 'Speak naturally in Hindi, English, or your regional language. Tap stop when finished.'
              : 'Works great for live kitchen demos and family WhatsApp voice notes.'}
          </p>

          {micError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {micError}
            </p>
          )}
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragActive
              ? 'border-terracotta-500 bg-terracotta-500/5'
              : 'border-cream-300 bg-cream-100/60 hover:border-terracotta-500/60'
          }`}
        >
          <input
            type="file"
            accept="audio/*,video/webm"
            className="sr-only"
            onChange={(e) => validateAndSelectFile(e.target.files?.[0] || null)}
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-saffron-400/20 text-terracotta-600">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-tamarind-900">
            Drag &amp; drop an audio file, or <span className="text-terracotta-600 underline">browse</span>
          </p>
          <p className="mt-1 text-xs text-tamarind-500">
            MP3, WAV, M4A, OGG, or WebM · Up to 25 MB
          </p>
        </label>
      )}

      {fileError && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {fileError}
        </p>
      )}

      {file && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-heritage-500/25 bg-heritage-500/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileAudio className="h-5 w-5 shrink-0 text-heritage-600" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-tamarind-900">{file.name}</p>
                <p className="text-xs text-tamarind-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB · Ready to preserve
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFileChange(null)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-tamarind-700 hover:bg-cream-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          {previewUrl && (
            <audio controls src={previewUrl} className="h-9 w-full" aria-label="Recorded audio preview" />
          )}
        </div>
      )}
    </div>
  );
}
