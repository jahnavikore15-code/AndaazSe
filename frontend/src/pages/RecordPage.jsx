import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import AudioRecorder from '../components/AudioRecorder';
import ProcessingStatusCard from '../components/ProcessingStatusCard';
import { api } from '../services/api';

const CATEGORIES = ['Heirloom Dish', 'Everyday Comfort', 'Festive Sweet', 'Beverage', 'Pickle & Chutney'];
const LANGUAGES = [
  { code: 'en-IN', label: 'Indian English (en-IN)' },
  { code: 'hi-IN', label: 'Hindi / Hinglish (hi-IN)' },
  { code: 'ta-IN', label: 'Tamil (ta-IN)' },
  { code: 'te-IN', label: 'Telugu (te-IN)' },
  { code: 'mr-IN', label: 'Marathi (mr-IN)' },
  { code: 'bn-IN', label: 'Bengali (bn-IN)' },
];

export default function RecordPage({ health }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [cookName, setCookName] = useState('');
  const [relationship, setRelationship] = useState('Grandmother');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState('Heirloom Dish');
  const [language, setLanguage] = useState('en-IN');
  const [culturalStory, setCulturalStory] = useState('');

  const [busy, setBusy] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError('Please record a voice clip or upload an audio file first.');
      return;
    }

    setBusy(true);
    setError('');
    setActiveStepIndex(0);

    const stepTimers = [
      setTimeout(() => setActiveStepIndex(1), 450),
      setTimeout(() => setActiveStepIndex(2), 950),
      setTimeout(() => setActiveStepIndex(3), 1500),
    ];

    try {
      const recipe = await api.processRecording(file, {
        title,
        cookName,
        relationship,
        region,
        category,
        language,
        culturalStory,
      });
      stepTimers.forEach(clearTimeout);
      setActiveStepIndex(4);
      navigate(`/result/${recipe.id}`, { state: { recipe } });
    } catch (err) {
      stepTimers.forEach(clearTimeout);
      setError(err.message || 'Could not process this recording.');
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
          Recording Studio
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-tamarind-900 sm:text-4xl">
          Capture a family recipe <span className="italic text-terracotta-600">in their voice.</span>
        </h1>
        <p className="mt-2 text-sm text-tamarind-700 sm:text-base">
          Record Grandma explaining the dish or upload an existing voice note. We will
          preserve her exact expressions alongside beginner-friendly AI estimates.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <AudioRecorder file={file} onFileChange={setFile} />

        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-tamarind-900">
            Recipe Context &amp; Attribution
          </h2>
          <p className="mt-1 text-xs text-tamarind-500">
            Optional hints help organize your family vault.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-tamarind-900">
              Dish Name
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Dadi's Winter Gajar ka Halwa"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 placeholder:text-tamarind-500/70 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-tamarind-900">
              Who Taught This Recipe?
              <input
                type="text"
                value={cookName}
                onChange={(e) => setCookName(e.target.value)}
                placeholder="e.g. Kamla Dadi, Amma, Nani"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 placeholder:text-tamarind-500/70 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-tamarind-900">
              Relationship
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="e.g. Maternal Grandmother"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-tamarind-900">
              Region / Culinary Tradition
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. Punjab, Udupi, Chettinad, Gujarat"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 placeholder:text-tamarind-500/70 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-tamarind-900">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-tamarind-900">
              Spoken Language
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 focus:border-terracotta-500 focus:bg-white focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block text-sm font-medium text-tamarind-900">
            Family Memory or Occasion (Optional)
            <textarea
              rows={2}
              value={culturalStory}
              onChange={(e) => setCulturalStory(e.target.value)}
              placeholder="e.g. Always cooked on winter Sundays in an iron kadhai..."
              className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-100/60 px-3.5 py-2.5 text-sm text-tamarind-900 placeholder:text-tamarind-500/70 focus:border-terracotta-500 focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {(busy || error) && (
          <ProcessingStatusCard
            activeStepIndex={activeStepIndex}
            mode={health?.mode}
            error={error}
            onRetry={() => {
              setError('');
              setActiveStepIndex(-1);
            }}
          />
        )}

        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-cream-300 bg-cream-50 p-5 sm:flex-row">
          <p className="text-xs text-tamarind-700">
            {health?.mode === 'LIVE'
              ? 'Live Mode: Audio uploads to S3, transcribes with AWS Transcribe & structures via Strands.'
              : 'Demo Mode: Generates a clearly labelled sample recipe locally without calling paid AWS APIs.'}
          </p>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-terracotta-500 px-7 py-3 text-sm font-semibold text-cream-50 shadow-md transition hover:bg-terracotta-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            {busy ? 'Preserving Recipe…' : 'Preserve & Structure Recipe'}
          </button>
        </div>
      </form>
    </main>
  );
}
