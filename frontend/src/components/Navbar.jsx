import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Mic, Plus, X } from 'lucide-react';

export default function Navbar({ health }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mode = health?.mode || 'DEMO';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-terracotta-600 underline decoration-saffron-500 decoration-2 underline-offset-8'
        : 'text-tamarind-700 hover:text-terracotta-600'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/80 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-3 group" aria-label="Andaaz Se Home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-terracotta-500 to-saffron-500 font-serif text-xl font-bold text-cream-50 shadow-sm transition-transform group-hover:scale-105">
            अ
          </span>
          <div>
            <span className="font-serif text-xl font-bold tracking-tight text-tamarind-900">
              andaaz <span className="italic text-terracotta-600">se.</span>
            </span>
            <p className="text-[11px] font-medium tracking-wide text-tamarind-500">
              HERITAGE RECIPE ARCHIVE
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/record" className={navLinkClass}>
            Preserve a Recipe
          </NavLink>
          <NavLink to="/vault" className={navLinkClass}>
            Recipe Vault
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            Our Story
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
              mode === 'LIVE'
                ? 'bg-heritage-500/15 text-heritage-600 border border-heritage-500/30'
                : 'bg-saffron-400/20 text-saffron-600 border border-saffron-500/30'
            }`}
            title={
              mode === 'LIVE'
                ? 'Connected to AWS & Strands Agent'
                : 'Running locally in transparent Demo Mode'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                mode === 'LIVE' ? 'bg-heritage-500' : 'bg-saffron-500'
              }`}
            />
            {mode} MODE
          </span>

          <Link
            to="/record"
            className="inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-4 py-2 text-sm font-semibold text-cream-50 shadow-sm transition hover:bg-terracotta-600 focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:ring-offset-2"
          >
            <Mic className="h-4 w-4" />
            New Recipe
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-tamarind-900 hover:bg-cream-200 md:hidden"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-cream-300 bg-cream-50 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className="py-1 font-medium">
              Home
            </NavLink>
            <NavLink to="/record" onClick={() => setMenuOpen(false)} className="py-1 font-medium">
              Preserve a Recipe
            </NavLink>
            <NavLink to="/vault" onClick={() => setMenuOpen(false)} className="py-1 font-medium">
              Recipe Vault
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)} className="py-1 font-medium">
              Our Story
            </NavLink>
            <Link
              to="/record"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-terracotta-500 px-4 py-2.5 text-sm font-semibold text-cream-50"
            >
              <Plus className="h-4 w-4" /> New Recipe
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
