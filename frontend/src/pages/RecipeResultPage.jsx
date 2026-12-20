import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  Mic,
  Quote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';

export default function RecipeResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const [recipe, setRecipe] = useState(location.state?.recipe || null);
  const [loading, setLoading] = useState(!location.state?.recipe);
  const [error, setError] = useState('');

  useEffect(() => {
    if (recipe && recipe.id === id) return;
    let active = true;
    setLoading(true);
    api
      .getRecipe(id)
      .then((data) => {
        if (active) {
          setRecipe(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load recipe result.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, recipe]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center text-tamarind-700">
        Preparing your structured recipe result…
      </main>
    );
  }

  if (error || !recipe) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error || 'Recipe result not found.'}
        </p>
        <Link
          to="/record"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-cream-50"
        >
          <Mic className="h-4 w-4" /> Record Another Recipe
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Success Header */}
      <div className="rounded-3xl border border-heritage-500/30 bg-heritage-500/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-heritage-700">
            <CheckCircle2 className="h-4 w-4" />
            Recipe Preserved Successfully
          </span>
          <span className="rounded-full bg-saffron-400/25 px-3 py-1 text-xs font-bold text-saffron-600">
            {recipe.mode === 'LIVE' ? 'LIVE AWS + STRANDS' : 'DEMO / MOCK OUTPUT'}
          </span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold text-tamarind-900 sm:text-4xl">
          {recipe.title}
        </h1>
        <p className="mt-1.5 text-sm text-tamarind-700">
          Shared by <strong>{recipe.cook_name}</strong> ({recipe.relationship || 'Family Cook'}) ·{' '}
          {recipe.region}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/recipe/${recipe.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-sm transition hover:bg-terracotta-600"
          >
            Open Full Recipe Details <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/vault"
            className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-5 py-2.5 text-sm font-semibold text-tamarind-900 hover:bg-cream-200"
          >
            <BookOpen className="h-4 w-4 text-heritage-600" /> View in Recipe Vault
          </Link>
          <Link
            to="/record"
            className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-5 py-2.5 text-sm font-semibold text-tamarind-900 hover:bg-cream-200"
          >
            <Mic className="h-4 w-4 text-terracotta-600" /> Record Another
          </Link>
        </div>
      </div>

      {/* Transcript Preview */}
      {recipe.transcript && (
        <section className="mt-6 rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-tamarind-900">
            <Quote className="h-5 w-5 text-terracotta-500" />
            Captured Transcript ({recipe.transcript_language || 'en-IN'})
          </h2>
          <p className="mt-3 rounded-xl border border-cream-200 bg-cream-100/70 p-4 text-sm italic leading-relaxed text-tamarind-800">
            {recipe.transcript}
          </p>
        </section>
      )}

      {/* Original Words vs AI Quantities */}
      <section className="mt-6 rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-sm">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-heritage-600" />
          <div>
            <h2 className="font-serif text-xl font-bold text-tamarind-900">
              Ingredients: Cook’s Words vs. AI Estimates
            </h2>
            <p className="mt-0.5 text-xs text-tamarind-500">
              Original spoken phrases are never overwritten with guessed measurements.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {recipe.ingredients?.map((ing, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-cream-200 bg-cream-100/60 p-3.5 text-xs"
            >
              <div className="text-sm font-semibold text-tamarind-900">{ing.name}</div>
              <div className="mt-2 flex items-start gap-1.5">
                <span className="shrink-0 rounded bg-terracotta-500/15 px-1.5 py-0.5 font-semibold text-terracotta-700">
                  Cook’s Words
                </span>
                <span className="text-tamarind-900">{ing.original_expression || 'Not specified'}</span>
              </div>
              {ing.ai_suggested_quantity && (
                <div className="mt-1.5 flex items-start gap-1.5">
                  <span className="inline-flex shrink-0 items-center gap-1 rounded bg-saffron-400/25 px-1.5 py-0.5 font-semibold text-saffron-600">
                    <Sparkles className="h-3 w-3" /> AI Estimate
                  </span>
                  <span className="text-tamarind-800">{ing.ai_suggested_quantity}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Visual Cues & Traditional Tips Summary */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-heritage-500/25 bg-heritage-500/5 p-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-tamarind-900">
            <Eye className="h-5 w-5 text-heritage-600" />
            Key Visual Cues
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-tamarind-800">
            {recipe.steps?.slice(0, 4).map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-bold text-heritage-600">•</span>
                <span>{s.visual_cue || s.instruction}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-saffron-500/30 bg-saffron-400/10 p-5">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-tamarind-900">
            <Lightbulb className="h-5 w-5 text-saffron-600" />
            Traditional Tips
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-tamarind-800">
            {recipe.traditional_tips?.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-bold text-saffron-600">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
