# ANDAAZ SE — Every Recipe Has a Story. Preserve It for Generations.

**AI-powered traditional Indian recipe preservation.**

Andaaz Se helps families preserve traditional recipes by transforming spoken cooking instructions into structured, beginner-friendly recipes without losing the original words, cultural expressions, and cooking wisdom of elders.

The platform aims to turn a grandmother's voice recording into a recipe that anyone can follow, while preserving important details such as *"thoda sa"*, *"doodh andaaz se daalna"* and visual cooking cues.

## 🚀 Project Overview

Many traditional Indian recipes are passed down orally from one generation to another.

However, family recipes are often lost because:
- Measurements are not written down.
- Cooking instructions depend on experience.
- Important visual and sensory cues are difficult to explain.
- Traditional expressions may lose their meaning when converted into standard recipes.
- Younger generations may not know how to recreate family dishes.

**Andaaz Se** aims to bridge this gap using AI-powered recipe preservation.

## 📌 Problem

Traditional recipes contain more than ingredients and measurements. They carry family memories, cultural identity, personal techniques, and generations of cooking experience.

A simple written recipe may not capture:
- How much is meant by "a little".
- When the ingredients are ready for the next step.
- How the food should look, smell, or feel.
- The traditional cooking techniques followed by elders.
- The personal tips that make a family recipe special.

Andaaz Se aims to preserve these details in a structured and accessible format.

## 💡 Solution

Andaaz Se transforms recorded cooking instructions into organized recipes.

The intended workflow:

1. Record a family member explaining a traditional recipe.
2. Upload the audio recording.
3. Transcribe the spoken instructions.
4. Use AI to organize the information into a structured recipe.
5. Extract ingredients, cooking steps, traditional tips, and sensory cues.
6. Save the recipe for future generations.

A key design principle is to distinguish original statements from AI-generated estimates.

The system should never present an AI-estimated quantity as an exact measurement originally spoken by the family member.

## 🚀 Features

- **Voice-Based Recipe Preservation:** Record or upload traditional cooking instructions.
- **Recipe Transcription:** Convert spoken cooking instructions into text.
- **AI Recipe Structuring:** Organize unstructured instructions into readable recipes.
- **Original Words Preservation:** Retain traditional expressions and family-specific cooking language.
- **Ingredient Extraction:** Identify ingredients and quantities mentioned in the recording.
- **Cooking Instructions:** Generate beginner-friendly, step-by-step instructions.
- **Sensory Cooking Cues:** Preserve visual, texture, aroma, and doneness descriptions when available.
- **Traditional Tips:** Keep useful family cooking techniques and suggestions.
- **Recipe Vault:** Store and revisit preserved family recipes.
- **Demo Mode:** Explore the application using local mock functionality without requiring AWS credentials.

## 🏗️ Architecture

Andaaz Se follows a frontend-backend architecture with AI processing and AWS integration planned for persistent storage and transcription.

```text
                 ┌──────────────────────┐
                 │        USER          │
                 │  Family Recipe Audio│
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    React + Vite      │
                 │     Web Interface   │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    FastAPI Backend   │
                 │   Request Handling   │
                 └──────────┬───────────┘
                            │
                ┌───────────┴────────────┐
                │                        │
                ▼                        ▼
       ┌────────────────┐      ┌────────────────┐
       │  Audio Storage │      │ AWS Transcribe │
       │   AWS S3       │      │  Transcription │
       └────────────────┘      └───────┬────────┘
                                       │
                                       ▼
                            ┌────────────────────┐
                            │   AI Recipe Agent  │
                            │ Recipe Structuring │
                            └──────────┬─────────┘
                                       │
                                       ▼
                            ┌────────────────────┐
                            │ Structured Recipe  │
                            │ Ingredients & Steps│
                            │ Tips & Visual Cues │
                            └──────────┬─────────┘
                                       │
                                       ▼
                            ┌────────────────────┐
                            │   DynamoDB         │
                            │   Recipe Vault     │
                            └────────────────────┘
```

*Note: This illustrates the intended AWS-enabled architecture. AWS service integrations are not yet represented as completed live services.*

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend interface |
| Tailwind CSS | UI styling |
| JavaScript | Frontend functionality |
| Python | Backend development |
| FastAPI | REST API |
| Pydantic | Data validation |
| Strands Agents | Planned AI agent integration |
| AWS Transcribe | Planned speech-to-text integration |
| Amazon S3 | Planned audio storage |
| Amazon DynamoDB | Planned recipe persistence |
| AWS Lambda | Planned backend deployment |
| Amazon API Gateway | Planned API access |

## 📁 Project Structure

```text
AndaazSe/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── models/
│   │   ├── utils/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── aws/
│   ├── template.yaml
│   ├── iam-policy.json
│   └── architecture.md
│
├── docs/
├── sample_data/
├── .gitignore
└── README.md
```

## ⚙️ Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AndaazSe.git
cd AndaazSe
```

### 2. Setup the backend

Open a terminal:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` and configure the required environment variables.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Backend API:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Setup the frontend

Open another terminal:

```powershell
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL displayed in your terminal, usually:

http://localhost:5173

## ☁️ AWS Integration

Andaaz Se is designed around the following AWS services:

| AWS Service | Intended Purpose |
|---|---|
| Amazon S3 | Store original family audio recordings |
| AWS Transcribe | Convert speech into text |
| Strands Agents | Organize and analyze recipe instructions |
| Amazon DynamoDB | Store structured recipes and history |
| AWS Lambda | Run backend processing |
| Amazon API Gateway | Expose backend APIs |

These integrations are planned for the AWS-enabled version. Local mock functionality is available for development and demonstration.

## 🔐 Security

- Environment variables are used for configuration.
- AWS credentials must never be hardcoded.
- `.env` files must be excluded from GitHub.
- AWS credentials must not be exposed in frontend code.
- AWS resources should use appropriate IAM permissions.
- Uploaded recordings should be handled securely.

## 🔮 Future Enhancements

- Multilingual Indian language transcription.
- Video-based cooking instruction analysis.
- Ingredient quantity estimation using visual recognition.
- Automatic identification of cooking stages.
- Family recipe sharing.
- Recipe export as PDF.
- Family recipe collections and personalized archives.
- AI-powered cooking assistance.
- Generational family recipe timelines.

## 🌐 Project Links

**Live Demo:** Add your deployed URL here.

**GitHub Repository:** Add your public GitHub repository URL here.

**Demo Video:** Add your project demonstration video here.

**API Documentation:** `http://127.0.0.1:8000/docs` (local development).

## 👩‍💻 Author

**K. Sai Jahnavi**

B.Tech – Artificial Intelligence and Machine Learning Student

GitHub: https://github.com/jahnavikore15-code

## ⚠️ Disclaimer

Andaaz Se is designed to preserve and organize traditional cooking knowledge.

AI-generated recipe instructions and estimated quantities are intended as assistance, not as verified original measurements. Original statements and AI-generated suggestions should remain clearly distinguishable.

---

**ANDAAZ SE — Preserving the Taste of Tradition, One Story at a Time.**
