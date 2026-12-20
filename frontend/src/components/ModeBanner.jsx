import { Info } from 'lucide-react';

export default function ModeBanner({ health }) {
  if (!health || health.mode === 'LIVE') return null;

  const isOfflineMock = health.mode === 'MOCK' || health.backendConnected === false;

  return (
    <div className="no-print border-b border-saffron-500/25 bg-saffron-400/10 px-4 py-2 text-xs text-tamarind-900">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 text-center">
        <Info className="h-4 w-4 shrink-0 text-saffron-600" />
        <span>
          {isOfflineMock ? (
            <>
              <strong>Frontend Mock Mode:</strong> Backend API is not connected yet. Using local
              browser mock storage until the FastAPI backend is started.
            </>
          ) : (
            <>
              <strong>Demo Mode Active:</strong> Local mock transcription &amp; sample Strands
              recipe structuring are enabled. Configure AWS in{' '}
              <code className="rounded bg-cream-200 px-1 py-0.5 text-[11px]">backend/.env</code>{' '}
              for live processing.
            </>
          )}
        </span>
      </div>
    </div>
  );
}
