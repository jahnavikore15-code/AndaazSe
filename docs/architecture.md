# Application architecture

```text
React + Vite browser
        |
        v
FastAPI backend (local demo now / Lambda + API Gateway later)
        |
        +--> S3: original audio (planned)
        +--> Amazon Transcribe: transcript (planned)
        +--> Strands Agent: structured recipe (planned)
        +--> DynamoDB: saved recipes (planned)

Local demo currently uses mock recipe data and a local JSON file.
```
