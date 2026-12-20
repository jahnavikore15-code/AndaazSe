import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Eye,
  Flame,
  Lightbulb,
  MapPin,
  Printer,
  Quote,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { getRecipeImage } from '../utils/foodImages';

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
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
        if (active) setError(err.message || 'Could not load recipe.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Remove this recipe from the vault?')) return;
    setDeleting(true);
    try {
      await api.deleteRecipe(id);
      navigate('/vault');
    } catch (err) {
      setError(err.message || 'Failed to delete recipe.');
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center text-tamarind-700">
        Loading family recipe…
      </main>
    );
  }

  if (error || !recipe) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error || 'Recipe not found.'}
        </p>
        <Link
          to="/vault"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Recipe Vault
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="no-print mb-6 flex items-center justify-between gap-4">
        <Link
          to="/vault"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-tamarind-700 hover:text-terracotta-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Vault
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3.5 py-1.5 text-xs font-semibold text-tamarind-900 hover:bg-cream-200"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> {deleting ? 'Removing…' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <section className="overflow-hidden rounded-3xl border border-cream-300 bg-cream-50 shadow-sm">
        <div className="grid lg:grid-cols-12">
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-terracotta-500/10 px-3 py-1 text-xs font-semibold text-terracotta-700">
                {recipe.category || 'Heirloom Dish'}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  recipe.mode === 'LIVE'
                    ? 'bg-heritage-500 text-white'
                    : 'bg-saffron-400/25 text-saffron-600'
                }`}
              >
                {recipe.mode === 'LIVE' ? 'LIVE AWS + STRANDS' : 'DEMO GENERATED'}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold text-tamarind-900 sm:text-4xl">
              {recipe.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-tamarind-700">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-terracotta-500" />
                {recipe.cook_name} ({recipe.relationship || 'Family Cook'})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-heritage-500" />
                {recipe.region}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-saffron-600" />
                Prep {recipe.prep_time} · Cook {recipe.cook_time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-tamarind-500" />
                {recipe.servings}
              </span>
            </div>

            {recipe.cultural_story && (
              <p className="mt-5 rounded-2xl border border-cream-200 bg-cream-100/70 p-4 text-sm italic leading-relaxed text-tamarind-700">
                “{recipe.cultural_story}”
              </p>
            )}
          </div>

          <div className="h-60 lg:col-span-5 lg:h-auto">
            <img
              src={getRecipeImage(recipe.category, recipe.title)}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Quantity Integrity Policy Banner */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-heritage-500/25 bg-heritage-500/10 p-4 text-xs text-tamarind-900 sm:text-sm">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-heritage-600" />
        <div>
          <strong className="font-semibold text-heritage-700">
            Original Words vs. AI Estimates:
          </strong>{' '}
          {recipe.quantity_policy}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Ingredients Column */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-tamarind-900">Ingredients</h2>
            <p className="mt-1 text-xs text-tamarind-500">
              Spoken expressions preserved verbatim; AI suggestions marked separately.
            </p>

            <ul className="mt-5 space-y-4">
              {recipe.ingredients?.map((ing, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-cream-200 bg-cream-100/60 p-3.5"
                >
                  <div className="font-semibold text-tamarind-900">{ing.name}</div>

                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 rounded bg-terracotta-500/15 px-1.5 py-0.5 font-semibold text-terracotta-700">
                        Cook’s Words
                      </span>
                      <span className="text-tamarind-900">
                        {ing.original_expression || 'Not specified in recording'}
                      </span>
                    </div>

                    {ing.ai_suggested_quantity && (
                      <div className="flex items-start gap-2">
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-semibold ${
                            ing.quantity_source === 'original_cook'
                              ? 'bg-heritage-500/15 text-heritage-700'
                              : 'bg-saffron-400/25 text-saffron-600'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {ing.quantity_source === 'original_cook' ? 'Measured' : 'AI Estimate'}
                        </span>
                        <span className="font-medium text-tamarind-800">
                          {ing.ai_suggested_quantity}
                        </span>
                      </div>
                    )}
                  </div>

                  {ing.notes && (
                    <p className="mt-2 text-[11px] text-tamarind-500">{ing.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Steps Column */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-tamarind-900">
              Cooking Method &amp; Visual Cues
            </h2>

            <ol className="mt-5 space-y-5">
              {recipe.steps?.map((step, idx) => {
                const isStructured = typeof step === 'object' && step !== null;
                const stepNum = isStructured ? step.step_number || idx + 1 : idx + 1;
                const instruction = isStructured ? step.instruction : String(step);

                return (
                  <li
                    key={idx}
                    className="rounded-2xl border border-cream-200 bg-cream-100/50 p-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-terracotta-500 text-xs font-bold text-cream-50">
                        {stepNum}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-relaxed text-tamarind-900">
                          {instruction}
                        </p>

                        {isStructured && step.original_quote && (
                          <p className="mt-2 flex items-start gap-1.5 text-xs italic text-tamarind-700">
                            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta-500" />
                            {step.original_quote}
                          </p>
                        )}

                        {isStructured && step.visual_cue && (
                          <div className="mt-3 flex items-start gap-2 rounded-xl border border-heritage-500/20 bg-heritage-500/10 px-3 py-2 text-xs text-heritage-700">
                            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-heritage-600" />
                            <div>
                              <span className="font-semibold">Visual Cue: </span>
                              {step.visual_cue}
                            </div>
                          </div>
                        )}

                        {isStructured && (step.timing_hint || step.heat_level) && (
                          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] font-medium text-tamarind-500">
                            {step.timing_hint && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {step.timing_hint}
                              </span>
                            )}
                            {step.heat_level && (
                              <span className="inline-flex items-center gap-1">
                                <Flame className="h-3 w-3 text-saffron-600" /> Heat: {step.heat_level}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Traditional Tips & Transcript */}
          {recipe.traditional_tips?.length > 0 && (
            <div className="rounded-2xl border border-saffron-500/30 bg-saffron-400/10 p-6">
              <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-tamarind-900">
                <Lightbulb className="h-5 w-5 text-saffron-600" />
                Traditional Kitchen Wisdom
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-tamarind-800">
                {recipe.traditional_tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {recipe.uncertain_details?.length > 0 && (
            <div className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-tamarind-900">
                <AlertTriangle className="h-4 w-4 text-saffron-600" />
                Details to Confirm with {recipe.cook_name}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-tamarind-700">
                {recipe.uncertain_details.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {recipe.transcript && (
            <details className="rounded-2xl border border-cream-300 bg-cream-50 p-5">
              <summary className="cursor-pointer text-sm font-semibold text-tamarind-900">
                View Spoken Transcript ({recipe.transcript_language || 'en-IN'})
              </summary>
              <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-tamarind-700">
                {recipe.transcript}
              </p>
            </details>
          )}
        </section>
      </div>
    </main>
  );
}
