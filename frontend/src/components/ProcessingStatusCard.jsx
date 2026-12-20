import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

const STEPS = [
  { key: 'uploading', label: 'Uploading audio recording' },
  { key: 'transcribing', label: 'Transcribing spoken instructions' },
  { key: 'structuring', label: 'Extracting andaaz, visual cues & ingredients (Strands AI)' },
  { key: 'saving', label: 'Saving to Family Recipe Vault' },
];

export default function ProcessingStatusCard({ activeStepIndex, mode, error, onRetry }) {
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div className="flex-1">
            <h4 className="font-semibold">Unable to process recording</h4>
            <p className="mt-1 text-sm text-red-800">{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeStepIndex < 0) return null;

  return (
    <div
      aria-live="polite"
      className="rounded-2xl border border-saffron-500/30 bg-cream-50 p-6 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-terracotta-600">
          <Sparkles className="h-5 w-5 animate-pulse" />
          <h4 className="font-serif text-lg font-semibold text-tamarind-900">
            Preserving your family recipe…
          </h4>
        </div>
        <span className="rounded-full bg-saffron-400/20 px-2.5 py-0.5 text-xs font-semibold text-saffron-600">
          {mode || 'DEMO'} PIPELINE
        </span>
      </div>

      <ol className="space-y-3">
        {STEPS.map((step, idx) => {
          const done = idx < activeStepIndex;
          const current = idx === activeStepIndex;
          return (
            <li key={step.key} className="flex items-center gap-3 text-sm">
              {done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-heritage-500" />
              ) : current ? (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-terracotta-500" />
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cream-300 text-[11px] text-tamarind-500">
                  {idx + 1}
                </span>
              )}
              <span
                className={
                  done
                    ? 'font-medium text-heritage-600'
                    : current
                    ? 'font-semibold text-tamarind-900'
                    : 'text-tamarind-500'
                }
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
