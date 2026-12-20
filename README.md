# Andaaz Se – AI-Powered Traditional Recipe Preservation

Preserve traditional Indian family recipes by transforming grandmother's spoken cooking instructions into structured, beginner-friendly recipes while retaining original expressions, visual cues, and cultural context.

## Architecture & Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide React (`frontend/`)
- **Backend:** Python, FastAPI, Mangum (`backend/`)
- **AI Agent:** Strands Agents (`strands-agents`) with configurable LLM provider (`bedrock`, `openai`, `anthropic`, `ollama`)
- **AWS Scaffolding:** S3 (audio recordings), Amazon Transcribe (speech-to-text), DynamoDB (recipes), Lambda + API Gateway via AWS SAM (`aws/template.yaml`, `aws/iam-policy.json`)

## Demo Mode vs. Live AWS Mode
- **DEMO MODE (Default):** Runs locally out of the box with no AWS credentials or paid API calls. Uses local JSON storage (`backend/data/recipes.json`) and a clearly labelled mock transcription/structuring pipeline.
- **LIVE MODE:** Activated only when `APP_MODE=live`, `S3_BUCKET_NAME`, `DYNAMODB_TABLE_NAME`, AWS IAM credentials, and an LLM provider are configured in `backend/.env`.

## Integrity Policy
Andaaz Se **never** invents exact measurements and attributes them to the original cook. Every ingredient separates:
- **Cook's Words (`original_expression`)**: e.g., `"ek mutthi"`, `"thoda sa"`, `"andaaz se"`
- **AI Estimate (`ai_suggested_quantity`)**: e.g., `"~2 tbsp (AI-suggested estimate)"`

## Local Setup & Run Commands (Windows PowerShell)

### 1. Backend
```powershell
cd AndaazSe\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --reload
```
Backend runs at `http://127.0.0.1:8000` (API docs at `http://127.0.0.1:8000/docs`).

Run backend tests:
```powershell
cd AndaazSe\backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (second terminal)
```powershell
cd AndaazSe\frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Frontend runs at `http://localhost:5173`.

## AWS Deployment Scaffold
Review `aws/template.yaml` and `aws/iam-policy.json` before deploying with AWS SAM (`sam build && sam deploy --guided`). Never hardcode credentials or commit `.env` files.
