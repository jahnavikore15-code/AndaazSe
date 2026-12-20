import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Eye,
  Mic,
  ShieldCheck,
  Sparkles,
  Quote,
} from 'lucide-react';
import { HERO_FOOD_IMAGE, SPICE_CRAFT_IMAGE } from '../utils/foodImages';

export default function HomePage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron-500/30 bg-saffron-400/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-terracotta-700">
              <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
              AI-POWERED TRADITIONAL RECIPE PRESERVATION
            </span>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-tamarind-900 sm:text-5xl lg:text-6xl">
              Some recipes are{' '}
              <span className="italic text-terracotta-600">too precious</span> to
              leave to memory.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-tamarind-700 sm:text-lg">
              Grandmothers cook by <em className="font-serif text-tamarind-900">andaaz</em>—a
              pinch of hing, a katori of dal, and the exact moment the ghee smells nutty.
              Andaaz Se turns their spoken stories into structured, beginner-friendly recipes
              without erasing their original words.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/record"
                className="inline-flex items-center gap-2.5 rounded-full bg-terracotta-500 px-6 py-3.5 text-sm font-semibold text-cream-50 shadow-md transition hover:bg-terracotta-600 focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:ring-offset-2"
              >
                <Mic className="h-4 w-4" />
                Preserve a Family Recipe
              </Link>
              <Link
                to="/vault"
                className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-6 py-3.5 text-sm font-semibold text-tamarind-900 transition hover:border-terracotta-500/40 hover:bg-cream-200/60"
              >
                Explore Recipe Vault
                <ArrowRight className="h-4 w-4 text-terracotta-600" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-tamarind-700">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-heritage-500" />
                Original words vs AI estimates clearly separated
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-saffron-600" />
                Sensory &amp; visual doneness cues included
              </span>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-cream-300 bg-cream-50 p-2.5 shadow-xl">
              <img
                src={HERO_FOOD_IMAGE}
                alt="Traditional Indian thali and aromatic spices"
                className="h-80 w-full rounded-2xl object-cover sm:h-96"
              />
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-cream-200/80 bg-cream-50/95 p-4 shadow-lg backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <Quote className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-500" />
                  <div>
                    <p className="font-serif text-sm italic text-tamarind-900">
                      “Doodh andaaz se daalna—bas gajar doob jaye.”
                    </p>
                    <p className="mt-1 text-xs text-tamarind-500">
                      Original words preserved · AI estimate:{' '}
                      <span className="font-semibold text-heritage-600">~750 ml (3 cups)</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="border-y border-cream-300 bg-cream-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
              How It Works
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-tamarind-900">
              From kitchen storytelling to a timeless heirloom.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <article className="rounded-2xl border border-cream-300 bg-cream-100/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta-500/15 text-terracotta-600">
                  <Mic className="h-5 w-5" />
                </span>
                <span className="font-serif text-2xl font-bold text-cream-300">01</span>
              </div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-tamarind-900">
                Record or Upload Voice
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-tamarind-700">
                Capture your grandmother explaining the dish in Hindi, English, or regional
                languages right from your browser mic or an audio file.
              </p>
            </article>

            <article className="rounded-2xl border border-cream-300 bg-cream-100/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-saffron-400/20 text-saffron-600">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="font-serif text-2xl font-bold text-cream-300">02</span>
              </div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-tamarind-900">
                Transcribe &amp; Structure
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-tamarind-700">
                AWS Transcribe and Strands Agents extract ingredients, visual cues, and
                traditional tips while keeping AI-suggested quantities separate from her words.
              </p>
            </article>

            <article className="rounded-2xl border border-cream-300 bg-cream-100/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-heritage-500/15 text-heritage-600">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="font-serif text-2xl font-bold text-cream-300">03</span>
              </div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-tamarind-900">
                Save in the Recipe Vault
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-tamarind-700">
                Search by ingredient, region, or family cook, and pass down an authentic
                guide that beginners can actually cook from.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Integrity & Craftsmanship Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src={SPICE_CRAFT_IMAGE}
              alt="Indian spices in traditional bowls"
              className="h-64 w-full rounded-2xl object-cover sm:h-72"
            />
          </div>
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-heritage-600">
              Our Integrity Promise
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-tamarind-900">
              We never put words in Grandma’s mouth.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-tamarind-700 sm:text-base">
              When an elder says <em>“ek mutthi”</em> or <em>“thoda sa”</em>, inventing
              “32 grams” and pretending she said it erases her voice. Andaaz Se always
              displays her exact spoken expression alongside a clearly badged AI-suggested
              measurement for beginners.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full border border-terracotta-500/30 bg-terracotta-500/10 px-3.5 py-1.5 text-xs font-semibold text-terracotta-700">
                Grandma’s Words: “Chutki bhar hing”
              </span>
              <span className="rounded-full border border-heritage-500/30 bg-heritage-500/10 px-3.5 py-1.5 text-xs font-semibold text-heritage-600">
                AI Estimate: ~1/8 tsp asafoetida
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
