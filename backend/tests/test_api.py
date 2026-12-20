import io
import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app
from app.services import recipe_service

client = TestClient(app)


def test_health_reports_demo_mode():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["mode"] == "DEMO"
    assert data["aws_configured"] is False
    assert "llm_provider" in data


def test_live_mode_requires_aws_and_llm():
    from app.config import Settings

    s = Settings(app_mode="live", s3_bucket_name="", dynamodb_table_name="")
    assert s.is_aws_configured is False
    assert s.is_demo_mode is True


def test_list_recipes_and_search(tmp_path, monkeypatch):
    temp_file = tmp_path / "recipes.json"
    monkeypatch.setattr(recipe_service, "DATA_DIR", tmp_path)
    monkeypatch.setattr(recipe_service, "DATA_FILE", temp_file)

    response = client.get("/api/recipes")
    assert response.status_code == 200
    recipes = response.json()
    assert len(recipes) >= 2

    filtered = client.get("/api/recipes", params={"q": "halwa"})
    assert filtered.status_code == 200
    assert any("Halwa" in r["title"] for r in filtered.json())


def test_process_audio_demo_mode_and_delete(tmp_path, monkeypatch):
    temp_file = tmp_path / "recipes.json"
    monkeypatch.setattr(recipe_service, "DATA_DIR", tmp_path)
    monkeypatch.setattr(recipe_service, "DATA_FILE", temp_file)

    fake_audio = io.BytesIO(b"RIFF....WAVEfmt ")
    response = client.post(
        "/api/recipes/process",
        files={"file": ("dadi_chai.wav", fake_audio, "audio/wav")},
        data={
            "title": "Dadi's Adrak Chai",
            "cook_name": "Baa",
            "relationship": "Grandmother",
            "region": "Gujarat",
            "category": "Beverage",
            "language": "hi-IN",
        },
    )
    assert response.status_code == 200
    recipe = response.json()
    assert recipe["mode"] == "DEMO"
    assert recipe["title"] == "Dadi's Adrak Chai"
    assert recipe["cook_name"] == "Baa"
    assert len(recipe["ingredients"]) > 0
    # Ensure original expression and AI-suggested quantity are separated
    first_ing = recipe["ingredients"][0]
    assert "original_expression" in first_ing
    assert "ai_suggested_quantity" in first_ing
    assert "quantity_source" in first_ing
    # Ensure steps have visual cues
    assert len(recipe["steps"]) > 0
    assert "visual_cue" in recipe["steps"][0]

    # Verify retrieval
    get_resp = client.get(f"/api/recipes/{recipe['id']}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == recipe["id"]

    # Verify deletion
    del_resp = client.delete(f"/api/recipes/{recipe['id']}")
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] is True


def test_reject_non_audio_upload():
    bad_file = io.BytesIO(b"not an audio file")
    response = client.post(
        "/api/recipes/process",
        files={"file": ("notes.txt", bad_file, "text/plain")},
        data={"title": "Test"},
    )
    assert response.status_code == 400


def test_recipe_not_found():
    response = client.get("/api/recipes/does-not-exist-123")
    assert response.status_code == 404


def test_generate_from_transcript_and_validation(tmp_path, monkeypatch):
    temp_file = tmp_path / "recipes.json"
    monkeypatch.setattr(recipe_service, "DATA_DIR", tmp_path)
    monkeypatch.setattr(recipe_service, "DATA_FILE", temp_file)

    # Too short transcript should fail Pydantic validation (422)
    bad = client.post("/api/recipes/generate", json={"transcript": "short"})
    assert bad.status_code == 422

    # Valid transcript generates recipe in DEMO mode
    resp = client.post(
        "/api/recipes/generate",
        json={
            "transcript": "Ek katori toor dal bhigo kar haldi aur chutki bhar hing ke saath paka lo.",
            "title": "Nani's Dal",
            "cook_name": "Nani",
            "category": "Everyday Comfort",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["mode"] == "DEMO"
    assert data["title"] == "Nani's Dal"
    assert len(data["ingredients"]) > 0


def test_reject_empty_audio_file():
    empty = io.BytesIO(b"")
    response = client.post(
        "/api/recipes/process",
        files={"file": ("empty.wav", empty, "audio/wav")},
        data={"title": "Empty"},
    )
    assert response.status_code == 400


def test_cors_headers_present():
    response = client.get("/health", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
