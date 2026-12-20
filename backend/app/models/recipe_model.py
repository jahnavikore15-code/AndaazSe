from typing import List, Literal, Optional
from pydantic import BaseModel, Field

QuantitySource = Literal["original_cook", "ai_suggested", "unverified"]


class Ingredient(BaseModel):
    name: str
    original_expression: str = Field(
        default="",
        description="Exact phrase or approximate gesture spoken by the cook (e.g. 'ek mutthi', 'andaaz se').",
    )
    ai_suggested_quantity: str = Field(
        default="",
        description="Beginner-friendly AI-estimated measurement, clearly separated from original words.",
    )
    quantity_source: QuantitySource = "ai_suggested"
    notes: str = ""


class CookingStep(BaseModel):
    step_number: int
    instruction: str
    original_quote: str = ""
    visual_cue: str = ""
    timing_hint: str = ""
    heat_level: str = ""


class Recipe(BaseModel):
    id: str
    title: str
    cook_name: str = "A loved one"
    relationship: str = "Family Cook"
    region: str = "Indian Home Kitchen"
    category: str = "Heirloom Dish"
    prep_time: str = "15 mins"
    cook_time: str = "30 mins"
    servings: str = "4 servings"
    cultural_story: str = ""
    source_filename: str = ""
    audio_s3_key: Optional[str] = None
    created_at: str
    mode: Literal["DEMO", "LIVE"] = "DEMO"
    transcript: str = ""
    transcript_language: str = "en-IN"
    ingredients: List[Ingredient] = Field(default_factory=list)
    steps: List[CookingStep] = Field(default_factory=list)
    traditional_tips: List[str] = Field(default_factory=list)
    visual_cues_summary: List[str] = Field(default_factory=list)
    uncertain_details: List[str] = Field(default_factory=list)
    quantity_policy: str = (
        "Original spoken expressions are preserved verbatim; AI-suggested quantities are "
        "clearly labelled as estimates and never attributed to the original cook."
    )


class TranscriptGenerateRequest(BaseModel):
    transcript: str = Field(..., min_length=10, description="Spoken recipe transcript text")
    title: str = ""
    cook_name: str = ""
    relationship: str = ""
    region: str = ""
    category: str = ""
    language: str = "en-IN"
    cultural_story: str = ""


class ProcessingStatus(BaseModel):
    job_id: str
    status: Literal["queued", "uploading", "transcribing", "structuring", "completed", "failed"]
    step_label: str
    progress_percent: int
    mode: Literal["DEMO", "LIVE"]
    recipe_id: Optional[str] = None
    error: Optional[str] = None
