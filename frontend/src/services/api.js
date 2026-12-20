const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const MOCK_STORAGE_KEY = 'andaaz_se_mock_recipes_v1';

const SEED_MOCK_RECIPES = [
  {
    id: 'mock-gajar-halwa',
    title: "Dadi's Winter Gajar ka Halwa",
    cook_name: 'Kamla Dadi',
    relationship: 'Paternal Grandmother',
    region: 'Punjab & North India',
    category: 'Festive Sweet',
    prep_time: '20 mins',
    cook_time: '45 mins',
    servings: '4–6 servings',
    cultural_story:
      'Made every December when sweet red Delhi carrots arrive in the market—slow-simmered in a heavy iron kadhai.',
    source_filename: 'dadi_winter_halwa.m4a',
    created_at: new Date().toISOString(),
    mode: 'DEMO',
    transcript:
      '[MOCK MODE] "Beta, winter wale lal gajar lena, ek kilo ke kareeb. Kaddukas karke kadhai mein thoda sa desi ghee daal ke bhun lo jab tak kacchi smell na chali jaye. Phir doodh andaaz se daalna—bas gajar doob jaye."',
    transcript_language: 'hi-IN',
    ingredients: [
      {
        name: 'Red winter carrots (Lal Gajar), grated',
        original_expression: '"ek kilo ke kareeb" (about one kilo)',
        ai_suggested_quantity: '~1 kg (8–10 medium carrots)',
        quantity_source: 'original_cook',
        notes: 'Red winter carrots are naturally sweeter than orange carrots.',
      },
      {
        name: 'Desi Ghee',
        original_expression: '"thoda sa desi ghee"',
        ai_suggested_quantity: '~3 tbsp (AI-suggested estimate)',
        quantity_source: 'ai_suggested',
        notes: 'Add an extra spoon at the end for gloss.',
      },
      {
        name: 'Full-cream Milk',
        original_expression: '"andaaz se—bas gajar doob jaye"',
        ai_suggested_quantity: '~750 ml / 3 cups (AI-suggested estimate)',
        quantity_source: 'ai_suggested',
        notes: 'Full-fat milk reduces into rich khoya naturally.',
      },
      {
        name: 'Sugar & Dry Fruits',
        original_expression: '"cheeni swaad anusaar, mutthi bhar kaju-badam"',
        ai_suggested_quantity: '~1/2 cup sugar + 1/4 cup nuts (AI-suggested estimate)',
        quantity_source: 'ai_suggested',
        notes: 'Add sugar only after milk reduces.',
      },
    ],
    steps: [
      {
        step_number: 1,
        instruction: 'Warm ghee in a heavy kadhai and sauté grated carrots gently.',
        original_quote: '"Thoda sa desi ghee daal ke bhun lo jab tak kacchi smell na chali jaye."',
        visual_cue: 'Carrots soften, shrink by a third, and turn a deeper glossy orange-red.',
        timing_hint: '8–10 mins',
        heat_level: 'Medium-low',
      },
      {
        step_number: 2,
        instruction: 'Pour in milk until carrots are just submerged and simmer uncovered.',
        original_quote: '"Doodh andaaz se daalna—bas gajar doob jaye."',
        visual_cue: 'Milk reduces into soft creamy granules clinging to the carrots.',
        timing_hint: '25–30 mins',
        heat_level: 'Low',
      },
      {
        step_number: 3,
        instruction: 'Stir in sugar, cardamom, and roasted nuts until glossy.',
        original_quote: '"Cheeni swaad anusaar aur mutthi bhar kaju-badam."',
        visual_cue: 'Halwa leaves the sides of the kadhai and ghee glistens at the edges.',
        timing_hint: '8–10 mins',
        heat_level: 'Medium-low',
      },
    ],
    traditional_tips: [
      'Never add sugar before the milk reduces, or the carrots stop softening.',
      'Grate carrots on the medium-thick side of the grater for better texture.',
    ],
    uncertain_details: ['Exact sweetness preference depends on carrot variety.'],
    quantity_policy:
      'Original spoken expressions are preserved verbatim; AI-suggested quantities are clearly labelled as estimates and never attributed to the original cook.',
  },
  {
    id: 'mock-tadka-dal',
    title: "Nani's Hing-Jeera Tadka Dal",
    cook_name: 'Savitri Nani',
    relationship: 'Maternal Grandmother',
    region: 'Uttar Pradesh & Central India',
    category: 'Everyday Comfort',
    prep_time: '30 mins',
    cook_time: '20 mins',
    servings: '4 servings',
    cultural_story:
      'The unmistakable sizzle of chhaunk hitting hot dal right before dinner is served with steamed rice.',
    source_filename: 'nani_tadka_dal.wav',
    created_at: new Date().toISOString(),
    mode: 'DEMO',
    transcript:
      '[MOCK MODE] "Toor dal ko aadha ghanta bhigo dena. Phir haldi aur chutki bhar hing daal ke teen seeti laga lo. Tadke ke liye ghee garam karo, jeera chatakne do, aur lehsun sunehra hone pe dal mein chhaunk lagao."',
    transcript_language: 'hi-IN',
    ingredients: [
      {
        name: 'Toor Dal',
        original_expression: '"ek katori dal"',
        ai_suggested_quantity: '~1 cup / 200 g (AI-suggested estimate)',
        quantity_source: 'ai_suggested',
        notes: 'Soak 30 minutes for creamy cooking.',
      },
      {
        name: 'Turmeric & Asafoetida (Hing)',
        original_expression: '"haldi aur chutki bhar hing"',
        ai_suggested_quantity: '~1/2 tsp turmeric + 1/8 tsp hing (AI-suggested estimate)',
        quantity_source: 'ai_suggested',
        notes: 'Hing gives classic aroma and aids digestion.',
      },
    ],
    steps: [
      {
        step_number: 1,
        instruction: 'Pressure cook soaked dal with water, turmeric, salt, and hing.',
        original_quote: '"Haldi aur chutki bhar hing daal ke teen seeti laga lo."',
        visual_cue: 'Dal mashes effortlessly between thumb and finger.',
        timing_hint: '12–15 mins',
        heat_level: 'Medium',
      },
      {
        step_number: 2,
        instruction: 'Temper cumin, dried red chillies, and garlic in hot ghee and pour over dal.',
        original_quote: '"Jeera chatakne do, lehsun sunehra hone pe chhaunk lagao."',
        visual_cue: 'Cumin crackles and garlic edges turn warm golden-brown.',
        timing_hint: '2 mins',
        heat_level: 'Medium-low',
      },
    ],
    traditional_tips: ['Cover the pot for 60 seconds after pouring tadka to trap the smoky aroma.'],
    uncertain_details: ['Confirm family katori bowl volume (150 ml vs 200 ml).'],
    quantity_policy:
      'Original spoken expressions are preserved verbatim; AI-suggested quantities are clearly labelled as estimates and never attributed to the original cook.',
  },
];

function loadMockRecipes() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(SEED_MOCK_RECIPES));
      return [...SEED_MOCK_RECIPES];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED_MOCK_RECIPES];
  }
}

function saveMockRecipes(items) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota issues
  }
}

async function parseError(res, fallback) {
  try {
    const data = await res.json();
    return data.detail || data.message || fallback;
  } catch {
    return fallback;
  }
}

function isNetworkError(err) {
  return err instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(err?.message || '');
}

export const api = {
  async health() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) throw new Error('Backend health check failed');
      return await res.json();
    } catch {
      return {
        status: 'offline-mock',
        mode: 'MOCK',
        backendConnected: false,
      };
    }
  },

  async processRecording(file, metadata) {
    const form = new FormData();
    form.append('file', file);
    form.append('title', metadata.title || '');
    form.append('cook_name', metadata.cookName || '');
    form.append('relationship', metadata.relationship || '');
    form.append('region', metadata.region || '');
    form.append('category', metadata.category || '');
    form.append('language', metadata.language || 'en-IN');
    form.append('cultural_story', metadata.culturalStory || '');

    try {
      const res = await fetch(`${API_BASE}/api/recipes/process`, {
        method: 'POST',
        body: form,
      });
      if (!res.ok) {
        throw new Error(await parseError(res, 'Could not process this audio recording.'));
      }
      return await res.json();
    } catch (err) {
      if (!isNetworkError(err)) throw err;

      // Clearly labelled frontend mock fallback when backend is not running
      await new Promise((r) => setTimeout(r, 900));
      const base = SEED_MOCK_RECIPES[0];
      const newRecipe = {
        ...base,
        id: `mock-${Date.now()}`,
        title: metadata.title?.trim() || "Family Heirloom Recipe (Mock)",
        cook_name: metadata.cookName?.trim() || 'Dadi',
        relationship: metadata.relationship?.trim() || 'Grandmother',
        region: metadata.region?.trim() || base.region,
        category: metadata.category?.trim() || base.category,
        cultural_story: metadata.culturalStory?.trim() || base.cultural_story,
        source_filename: file.name,
        created_at: new Date().toISOString(),
        mode: 'DEMO',
        transcript: `[FRONTEND MOCK MODE — Backend not connected; "${file.name}" was processed locally] ${base.transcript.replace('[MOCK MODE] ', '')}`,
        transcript_language: metadata.language || 'en-IN',
      };
      const existing = loadMockRecipes();
      saveMockRecipes([newRecipe, ...existing]);
      return newRecipe;
    }
  },

  async listRecipes({ q = '', category = '', region = '', mode = '' } = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category && category !== 'All') params.set('category', category);
    if (region && region !== 'All') params.set('region', region);
    if (mode && mode !== 'All') params.set('mode', mode);

    const qs = params.toString();
    try {
      const res = await fetch(`${API_BASE}/api/recipes${qs ? `?${qs}` : ''}`);
      if (!res.ok) {
        throw new Error(await parseError(res, 'Failed to load recipes from vault.'));
      }
      return await res.json();
    } catch (err) {
      if (!isNetworkError(err)) throw err;

      const items = loadMockRecipes();
      const query = q.trim().toLowerCase();
      return items.filter((r) => {
        if (category && category !== 'All' && r.category?.toLowerCase() !== category.toLowerCase()) {
          return false;
        }
        if (mode && mode !== 'All' && r.mode?.toUpperCase() !== mode.toUpperCase()) {
          return false;
        }
        if (query) {
          const haystack = `${r.title} ${r.cook_name} ${r.region} ${r.category} ${r.cultural_story || ''}`.toLowerCase();
          return haystack.includes(query);
        }
        return true;
      });
    }
  },

  async getRecipe(id) {
    try {
      const res = await fetch(`${API_BASE}/api/recipes/${id}`);
      if (!res.ok) {
        throw new Error(await parseError(res, 'Recipe not found.'));
      }
      return await res.json();
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      const found = loadMockRecipes().find((r) => r.id === id);
      if (!found) throw new Error('Recipe not found in local mock vault.');
      return found;
    }
  },

  async deleteRecipe(id) {
    try {
      const res = await fetch(`${API_BASE}/api/recipes/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error(await parseError(res, 'Failed to delete recipe.'));
      }
      return await res.json();
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      const items = loadMockRecipes().filter((r) => r.id !== id);
      saveMockRecipes(items);
      return { deleted: true, id };
    }
  },
};
