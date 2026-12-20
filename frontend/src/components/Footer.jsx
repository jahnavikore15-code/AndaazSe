import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-cream-300 bg-cream-50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-tamarind-700 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-serif text-base font-bold text-tamarind-900">
            andaaz <span className="italic text-terracotta-600">se.</span>
          </span>
          <span>— Preserving family flavours, one story at a time.</span>
        </div>
        <div className="flex items-center gap-5">
          <Link to="/vault" className="hover:text-terracotta-600">
            Recipe Vault
          </Link>
          <Link to="/about" className="hover:text-terracotta-600">
            Architecture &amp; Policy
          </Link>
          <span className="inline-flex items-center gap-1 text-terracotta-600">
            Made with <Heart className="h-3.5 w-3.5 fill-current" /> for home kitchens
          </span>
        </div>
      </div>
    </footer>
  );
}
