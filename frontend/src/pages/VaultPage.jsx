import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, MapPin, Plus, Search, User } from 'lucide-react';
import { api } from '../services/api';
import { getRecipeImage } from '../utils/foodImages';

const CATEGORIES = ['All', 'Festive Sweet', 'Everyday Comfort', 'Beverage', 'Heirloom Dish'];

export default function VaultPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .listRecipes({ q: query, category, mode: modeFilter })
      .then((data) => {
        if (active) {
          setRecipes(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load recipes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, category, modeFilter]);

  const countLabel = useMemo(() => {
    if (loading) return 'Loading archive…';
    return `${recipes.length} ${recipes.length === 1 ? 'recipe' : 'recipes'} preserved`;
  }, [loading, recipes.length]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
            Family Collection
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-tamarind-900 sm:text-4xl">
            The Recipe <span className="italic text-terracotta-600">Vault.</span>
          </h1>
          <p className="mt-1 text-sm text-tamarind-700">{countLabel}</p>
        </div>
        <Link
          to="/record"
          className="inline-flex items-center gap-2 self-start rounded-full bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-sm transition hover:bg-terracotta-600"
        >
          <Plus className="h-4 w-4" />
          Preserve New Recipe
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="mt-7 flex flex-col gap-4 rounded-2xl border border-cream-300 bg-cream-50 p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tamarind-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by dish, cook name, ingredient, or region…"
              aria-label="Search recipes"
              className="w-full rounded-xl border border-cream-300 bg-cream-100/70 py-2.5 pl-10 pr-4 text-sm text-tamarind-900 placeholder:text-tamarind-500 focus:border-terracotta-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            aria-label="Filter by mode"
            className="rounded-xl border border-cream-300 bg-cream-100/70 px-3.5 py-2.5 text-sm font-medium text-tamarind-900 focus:border-terracotta-500 focus:outline-none"
          >
            <option value="All">All Modes</option>
            <option value="DEMO">Demo Recipes</option>
            <option value="LIVE">Live AWS Recipes</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-terracotta-500 text-cream-50'
                  : 'bg-cream-200/70 text-tamarind-700 hover:bg-cream-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {!loading && recipes.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-cream-300 bg-cream-50 p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-terracotta-500" />
          <h2 className="mt-4 font-serif text-2xl font-bold text-tamarind-900">
            No matching recipes found
          </h2>
          <p className="mt-2 text-sm text-tamarind-700">
            Try clearing your search filters or record a new family recipe to start your archive.
          </p>
          <Link
            to="/record"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-cream-50"
          >
            <Plus className="h-4 w-4" /> Add a Recipe
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <Link
              key={recipe.id}
              to={`/recipe/${recipe.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-cream-300 bg-cream-50 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-cream-200">
                <img
                  src={getRecipeImage(recipe.category, recipe.title)}
                  alt={recipe.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex gap-2">
                  <span className="rounded-full bg-cream-50/90 px-2.5 py-1 text-[11px] font-semibold text-tamarind-900 backdrop-blur-sm">
                    {recipe.category || 'Heirloom'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      recipe.mode === 'LIVE'
                        ? 'bg-heritage-500 text-white'
                        : 'bg-saffron-400 text-tamarind-900'
                    }`}
                  >
                    {recipe.mode || 'DEMO'}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-serif text-xl font-bold text-tamarind-900 group-hover:text-terracotta-600">
                  {recipe.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tamarind-700">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-terracotta-500" />
                    {recipe.cook_name}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-heritage-500" />
                    {recipe.region}
                  </span>
                  {recipe.cook_time && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-saffron-600" />
                      {recipe.cook_time}
                    </span>
                  )}
                </div>

                {recipe.cultural_story && (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-tamarind-500">
                    {recipe.cultural_story}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold text-terracotta-600">
                  <span>{recipe.ingredients?.length || 0} ingredients</span>
                  <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-1">
                    Open Recipe <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
