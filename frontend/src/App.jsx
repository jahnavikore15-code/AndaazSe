import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ModeBanner from './components/ModeBanner';
import HomePage from './pages/HomePage';
import RecordPage from './pages/RecordPage';
import VaultPage from './pages/VaultPage';
import RecipeResultPage from './pages/RecipeResultPage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import AboutPage from './pages/AboutPage';
import { api } from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api
      .health()
      .then(setHealth)
      .catch(() => setHealth({ mode: 'DEMO', offline: true }));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream-100 text-tamarind-900">
      <Navbar health={health} />
      <ModeBanner health={health} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/record" element={<RecordPage health={health} />} />
          <Route path="/result/:id" element={<RecipeResultPage />} />
          <Route path="/vault" element={<VaultPage />} />
          <Route path="/recipe/:id" element={<RecipeDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
