"""Strands Agents recipe structuring service with configurable LLM provider.

In DEMO mode, provides transparent mock transcription and sample structured recipes
without calling external paid APIs. In LIVE mode, invokes a Strands Agent configured
via environment variables (Bedrock, OpenAI, Anthropic, or Ollama).
"""
from __future__ import annotations

import json
import os
from typing import Any, Dict, List

from app.config import settings

RECIPE_SYSTEM_PROMPT = """
You are Andaaz Se, an AI culinary archivist preserving traditional Indian family recipes
from spoken instructions of elders (Dadi, Nani, Amma, Ajji, etc.).

CRITICAL ACCURACY POLICY:
1. NEVER invent exact measurements and attribute them to the original cook.
2. Separate every ingredient into:
   - "original_expression": The cook's exact spoken words (e.g. "ek mutthi", "thoda sa", "andaaz se", "2 katori") or "Not specified in recording" if omitted.
   - "ai_suggested_quantity": A beginner-friendly metric/standard estimate (e.g. "~2 tbsp (AI-suggested estimate)") if helpful, or "Confirm with cook".
   - "quantity_source": "original_cook" ONLY if the cook explicitly stated an exact unit/measure; otherwise "ai_suggested" or "unverified".
3. Extract sensory & visual cues ("visual_cue") for every step (e.g., aroma, colour shift, ghee separating, crackling of mustard seeds).
4. Preserve cultural context, regional idioms, and traditional tips ("traditional_tips").
5. Return ONLY valid JSON matching the schema:
{
  "title": string,
  "region": string,
  "category": string,
  "prep_time": string,
  "cook_time": string,
  "servings": string,
  "cultural_story": string,
  "ingredients": [
    {
      "name": string,
      "original_expression": string,
      "ai_suggested_quantity": string,
      "quantity_source": "original_cook" | "ai_suggested" | "unverified",
      "notes": string
    }
  ],
  "steps": [
    {
      "step_number": integer,
      "instruction": string,
      "original_quote": string,
      "visual_cue": string,
      "timing_hint": string,
      "heat_level": string
    }
  ],
  "traditional_tips": [string],
  "visual_cues_summary": [string],
  "uncertain_details": [string]
}
""".strip()


def _build_strands_model():
    """Construct the Strands model provider from environment configuration."""
    provider = settings.llm_provider
    model_id = settings.llm_model_id

    if provider == "bedrock":
        from strands.models import BedrockModel

        return BedrockModel(model_id=model_id, region_name=settings.aws_region)

    if provider == "openai":
        from strands.models.openai import OpenAIModel

        return OpenAIModel(
            client_args={"api_key": os.getenv("OPENAI_API_KEY", "")},
            model_id=model_id or "gpt-4o-mini",
        )

    if provider == "anthropic":
        from strands.models.anthropic import AnthropicModel

        return AnthropicModel(
            client_args={"api_key": os.getenv("ANTHROPIC_API_KEY", "")},
            model_id=model_id or "claude-3-5-sonnet-20241022",
            max_tokens=2048,
        )

    if provider == "ollama":
        from strands.models.ollama import OllamaModel

        return OllamaModel(
            host=os.getenv("OLLAMA_HOST", "http://localhost:11434"),
            model_id=model_id or "llama3.1",
        )

    raise ValueError(f"Unsupported LLM_PROVIDER: {provider}")


def structure_recipe_with_strands(
    transcript: str,
    title: str,
    cook_name: str,
    relationship: str,
    region: str,
    category: str,
    cultural_story: str,
) -> Dict[str, Any]:
    """Run Strands Agent to transform a transcript into a structured recipe JSON."""
    if not settings.is_llm_configured:
        raise RuntimeError(
            f"LLM provider '{settings.llm_provider}' is not configured. Check your environment variables."
        )

    from strands import Agent

    model = _build_strands_model()
    agent = Agent(model=model, system_prompt=RECIPE_SYSTEM_PROMPT)

    prompt = (
        f"Dish Title (user hint): {title or 'Infer from transcript'}\n"
        f"Original Cook: {cook_name or 'Family Elder'} ({relationship or 'Family Cook'})\n"
        f"Region / Cuisine: {region or 'Indian Home Kitchen'}\n"
        f"Category: {category or 'Heirloom Dish'}\n"
        f"Family Note: {cultural_story or 'None provided'}\n\n"
        f"Transcript:\n{transcript}\n\n"
        "Return ONLY raw JSON without markdown fences."
    )

    response = agent(prompt)
    raw_text = str(response).strip()
    if raw_text.startswith("```"):
        raw_text = raw_text.strip("`")
        if raw_text.startswith("json"):
            raw_text = raw_text[4:].strip()
    return json.loads(raw_text)


# ---------------------------------------------------------------------------
# Transparent DEMO MODE generator (used when APP_MODE=demo or unconfigured)
# ---------------------------------------------------------------------------

DEMO_TEMPLATES: List[Dict[str, Any]] = [
    {
        "keywords": ["halwa", "gajar", "carrot", "sweet", "dessert"],
        "transcript": (
            "\"Beta, winter wale lal gajar lena, ek kilo ke kareeb. Kaddukas karke kadhai mein "
            "thoda sa desi ghee daal ke bhun lo jab tak kacchi smell na chali jaye. Phir doodh "
            "andaaz se daalna—bas gajar doob jaye. Dheemi aanch pe pakne do jab tak khoya jaisa "
            "na dikhe. Cheeni swaad anusaar aur upar se mutthi bhar kaju-badam.\""
        ),
        "region": "Punjab & North India",
        "category": "Festive Sweet",
        "prep_time": "20 mins",
        "cook_time": "45 mins",
        "servings": "4–6 servings",
        "cultural_story": (
            "Made every December when sweet red Delhi carrots arrive in the market—slow-simmered "
            "in a heavy iron kadhai while the family gathers around."
        ),
        "ingredients": [
            {
                "name": "Red winter carrots (Lal Gajar), grated",
                "original_expression": "\"ek kilo ke kareeb\" (about one kilo)",
                "ai_suggested_quantity": "~1 kg (8–10 medium carrots)",
                "quantity_source": "original_cook",
                "notes": "Red winter carrots are naturally sweeter than orange carrots.",
            },
            {
                "name": "Desi Ghee",
                "original_expression": "\"thoda sa desi ghee\"",
                "ai_suggested_quantity": "~3 tbsp (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Add an extra spoon at the end for gloss.",
            },
            {
                "name": "Full-cream Milk",
                "original_expression": "\"andaaz se—bas gajar doob jaye\" (just enough to submerge)",
                "ai_suggested_quantity": "~750 ml / 3 cups (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Full-fat milk reduces into rich khoya naturally.",
            },
            {
                "name": "Sugar",
                "original_expression": "\"swaad anusaar\" (to taste)",
                "ai_suggested_quantity": "~1/2 to 3/4 cup (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Add only after milk has mostly reduced.",
            },
            {
                "name": "Cashews, Almonds & Green Cardamom",
                "original_expression": "\"mutthi bhar kaju-badam\" (a handful)",
                "ai_suggested_quantity": "~1/4 cup mixed nuts + 4 crushed pods (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Freshly pounded elaichi gives the best aroma.",
            },
        ],
        "steps": [
            {
                "step_number": 1,
                "instruction": "Warm ghee in a heavy-bottomed kadhai and sauté the grated carrots gently.",
                "original_quote": "\"Thoda sa desi ghee daal ke bhun lo jab tak kacchi smell na chali jaye.\"",
                "visual_cue": "Carrots soften, shrink by a third, and turn a deeper glossy orange-red.",
                "timing_hint": "8–10 mins",
                "heat_level": "Medium-low",
            },
            {
                "step_number": 2,
                "instruction": "Pour in full-cream milk until the carrots are just submerged and simmer uncovered.",
                "original_quote": "\"Doodh andaaz se daalna—bas gajar doob jaye.\"",
                "visual_cue": "Milk bubbles gently and reduces to thick creamy granules clinging to the carrots.",
                "timing_hint": "25–30 mins",
                "heat_level": "Low",
            },
            {
                "step_number": 3,
                "instruction": "Stir in sugar; the mixture will loosen briefly before thickening again.",
                "original_quote": "\"Cheeni swaad anusaar daal ke phir se bhuno.\"",
                "visual_cue": "Halwa leaves the sides of the kadhai and small droplets of ghee glisten at the edges.",
                "timing_hint": "8–10 mins",
                "heat_level": "Medium-low",
            },
            {
                "step_number": 4,
                "instruction": "Fold in crushed cardamom and ghee-roasted cashews and almonds before serving warm.",
                "original_quote": "\"Upar se mutthi bhar kaju-badam.\"",
                "visual_cue": "Nuts turn golden and fragrant.",
                "timing_hint": "2 mins",
                "heat_level": "Low",
            },
        ],
        "traditional_tips": [
            "Never add sugar before the milk reduces, or the carrots stop softening.",
            "Grate carrots on the medium-thick side of the grater so the halwa keeps a pleasant bite.",
        ],
        "visual_cues_summary": [
            "Raw carrot aroma disappears and strands turn glossy",
            "Milk reduces to soft khoya-like granules",
            "Ghee glistens along the edges of the kadhai",
        ],
        "uncertain_details": [
            "Exact sweetness preference depends on carrot variety—taste before adding full sugar.",
        ],
    },
    {
        "keywords": ["dal", "tadka", "chana", "toor", "moong", "lentil"],
        "transcript": (
            "\"Toor dal ko aadha ghanta bhigo dena. Phir haldi aur chutki bhar hing daal ke "
            "teen seeti laga lo. Tadke ke liye sarson ka tel ya ghee garam karo, jeera chatakne do, "
            "phir sukhi lal mirch aur lehsun jab sunehra ho jaye tab dal mein chhaunk lagao.\""
        ),
        "region": "Uttar Pradesh & Central India",
        "category": "Everyday Comfort",
        "prep_time": "30 mins (soaking)",
        "cook_time": "20 mins",
        "servings": "4 servings",
        "cultural_story": (
            "The unmistakable sizzle of 'chhaunk' hitting hot dal right before dinner is served "
            "with steamed rice and a wedge of nimbu."
        ),
        "ingredients": [
            {
                "name": "Toor (Split Pigeon Pea) Dal",
                "original_expression": "\"ek katori dal\" (one family bowl)",
                "ai_suggested_quantity": "~1 cup / 200 g (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Soak 30 minutes for creamy, even cooking.",
            },
            {
                "name": "Turmeric (Haldi) & Asafoetida (Hing)",
                "original_expression": "\"haldi aur chutki bhar hing\"",
                "ai_suggested_quantity": "~1/2 tsp turmeric + 1/8 tsp hing (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Hing aids digestion and gives classic temple-style aroma.",
            },
            {
                "name": "Ghee or Mustard Oil for Tadka",
                "original_expression": "\"tadka ke liye ghee\"",
                "ai_suggested_quantity": "~2 tbsp (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "If using mustard oil, heat until faintly smoking first.",
            },
            {
                "name": "Cumin Seeds, Dried Red Chillies & Garlic",
                "original_expression": "\"jeera, sukhi lal mirch aur lehsun\"",
                "ai_suggested_quantity": "~1 tsp cumin, 2 chillies, 5 crushed garlic cloves (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Keep garlic sliced or lightly crushed for sweet aroma.",
            },
        ],
        "steps": [
            {
                "step_number": 1,
                "instruction": "Rinse and soak toor dal, then pressure cook with water, turmeric, salt, and hing.",
                "original_quote": "\"Haldi aur chutki bhar hing daal ke teen seeti laga lo.\"",
                "visual_cue": "Dal mashes effortlessly between thumb and finger yet retains a velvety body.",
                "timing_hint": "12–15 mins (3 whistles)",
                "heat_level": "Medium",
            },
            {
                "step_number": 2,
                "instruction": "Heat ghee in a small tadka pan; add cumin seeds, dried red chillies, and garlic.",
                "original_quote": "\"Jeera chatakne do, phir lehsun jab sunehra ho jaye...\"",
                "visual_cue": "Cumin crackles briskly and garlic edges turn warm golden-brown (not dark).",
                "timing_hint": "2 mins",
                "heat_level": "Medium-low",
            },
            {
                "step_number": 3,
                "instruction": "Pour the sizzling tadka over hot dal and cover immediately for a minute to trap the aroma.",
                "original_quote": "\"Dal mein chhaunk lagao aur dhak do.\"",
                "visual_cue": "Loud sizzle and fragrant steam infused with roasted garlic.",
                "timing_hint": "1 min resting",
                "heat_level": "Off",
            },
        ],
        "traditional_tips": [
            "Covering the pot for 60 seconds right after pouring the tadka locks the smoky aroma inside.",
            "Always adjust dal consistency with hot water, never cold.",
        ],
        "visual_cues_summary": [
            "Cumin crackles without scorching",
            "Garlic turns warm golden at the edges",
            "Immediate lid cover traps chhaunk aroma",
        ],
        "uncertain_details": [
            "Family 'katori' bowl size varies—confirm whether 150 ml or 200 ml katori is used.",
        ],
    },
    {
        "keywords": ["chai", "tea", "masala", "adrak", "ginger"],
        "transcript": (
            "\"Ek cup paani mein adrak aur elaichi koot ke ubaal lo jab tak paani halka peela na ho jaye. "
            "Phir chai patti andaaz se aur doodh daal ke achhe se ubaalo jab tak rang gehra caramel na aaye.\""
        ),
        "region": "Pan-Indian Morning Ritual",
        "category": "Beverage",
        "prep_time": "3 mins",
        "cook_time": "8 mins",
        "servings": "2 cups",
        "cultural_story": (
            "Brewed every afternoon at 4 PM sharp—crushed ginger and cardamom pounded fresh in a brass mortar."
        ),
        "ingredients": [
            {
                "name": "Fresh Ginger & Green Cardamom",
                "original_expression": "\"adrak aur elaichi koot ke\"",
                "ai_suggested_quantity": "~1 inch ginger + 2 cardamom pods (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Crush rather than grate so the chai stays bright and non-fibrous.",
            },
            {
                "name": "Assam CTC Tea Leaves",
                "original_expression": "\"chai patti andaaz se\"",
                "ai_suggested_quantity": "~2 tsp (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Adjust stronger or lighter to taste.",
            },
            {
                "name": "Water & Full-Cream Milk",
                "original_expression": "\"ek cup paani aur aadha doodh\"",
                "ai_suggested_quantity": "~1 cup water + 1 cup milk (AI-suggested estimate)",
                "quantity_source": "ai_suggested",
                "notes": "Simmer milk and tea together for creamy body.",
            },
        ],
        "steps": [
            {
                "step_number": 1,
                "instruction": "Boil water with freshly pounded ginger and cardamom until fragrant.",
                "original_quote": "\"Jab tak paani halka peela na ho jaye.\"",
                "visual_cue": "Water turns pale golden-yellow and releases warm ginger steam.",
                "timing_hint": "2–3 mins",
                "heat_level": "Medium-high",
            },
            {
                "step_number": 2,
                "instruction": "Add tea leaves and simmer briefly before pouring in milk and sugar.",
                "original_quote": "\"Chai patti andaaz se aur doodh daal ke achhe se ubaalo.\"",
                "visual_cue": "Chai rises in the pan and deepens to a rich warm biscuit-caramel colour.",
                "timing_hint": "4–5 mins",
                "heat_level": "Medium",
            },
        ],
        "traditional_tips": [
            "Never add ginger directly to cold milk, or the milk may curdle—always infuse in boiling water first.",
        ],
        "visual_cues_summary": [
            "Water turns pale yellow from ginger",
            "Rich caramel-biscuit colour after milk simmers",
        ],
        "uncertain_details": [
            "Tea strength and sugar vary by household.",
        ],
    },
]


def generate_demo_recipe(
    filename: str,
    title: str,
    cook_name: str,
    relationship: str,
    region: str,
    category: str,
    language: str,
    cultural_story: str,
) -> Dict[str, Any]:
    """Generate a transparent DEMO MODE recipe without calling paid APIs."""
    haystack = f"{title} {filename}".lower()
    selected = DEMO_TEMPLATES[0]
    for tpl in DEMO_TEMPLATES:
        if any(kw in haystack for kw in tpl["keywords"]):
            selected = tpl
            break

    return {
        "title": title.strip() or ("Dadi's Gajar ka Halwa" if selected is DEMO_TEMPLATES[0] else "Family Heirloom Recipe"),
        "cook_name": cook_name.strip() or "Dadi",
        "relationship": relationship.strip() or "Grandmother",
        "region": region.strip() or selected["region"],
        "category": category.strip() or selected["category"],
        "prep_time": selected["prep_time"],
        "cook_time": selected["cook_time"],
        "servings": selected["servings"],
        "cultural_story": cultural_story.strip() or selected["cultural_story"],
        "transcript": (
            f"[DEMO MODE — '{filename}' was received locally; live AWS Transcribe was not invoked] "
            f"{selected['transcript']}"
        ),
        "transcript_language": language or "en-IN",
        "ingredients": selected["ingredients"],
        "steps": selected["steps"],
        "traditional_tips": selected["traditional_tips"],
        "visual_cues_summary": selected["visual_cues_summary"],
        "uncertain_details": selected["uncertain_details"],
    }
