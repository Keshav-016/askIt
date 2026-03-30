# askIt

> Small LLM-driven Q&A web app with document upload + background ingestion

## Overview

`askIt` is a two-part application (backend + frontend) that lets users ask questions based on uploaded documents. Uploaded documents are chunked and indexed in a background task so the app can answer questions using the ingested data.

## Repo structure

- `backend/` — Express API, file upload, ingestion and vector store logic
- `frontend/` — Vite + React UI

## Requirements

- Node.js (16+ recommended)
- npm or yarn
- Any provider keys required by your model/embedding provider (set via environment variables in the backend)

## Quick start

1. Backend

```bash
cd backend
npm install
# Start the backend (check package.json scripts: use `npm run dev` or `npm start`)
npm run dev
```

2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the frontend dev server (Vite) URL shown after `npm run dev` (typically http://localhost:5173).

## API (examples)

- Ask a question (JSON):

```bash
curl -X POST http://localhost:3000/api/getResponse \
  -H "Content-Type: application/json" \
  -d '{"question":"What is the capital of France?"}'
```

- Upload documents (multipart/form-data):

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "documents=@/path/to/doc1.pdf" \
  -F "documents=@/path/to/doc2.txt"
```

Notes:

- The server starts ingestion of uploaded files as a background task (non-blocking) after the upload request returns.
- Background ingestion is launched using a task scheduling pattern; if the process shuts down soon after uploading, background ingestion may be interrupted.

## Environment

Create `.env` in `backend/` (or otherwise set env vars) for any required keys, for example:

- `PORT` — backend port (default often 3000)

Check `backend/src/model/*` for any other environment expectations.

## Development tips

- If ingestion is CPU- or I/O-heavy, consider running ingestion in a worker (Node worker threads) or using a job queue (BullMQ, Redis, etc.) so work survives restarts.
- Inspect `backend/src/controllers/controller.ts` to see the upload handler and background ingest trigger.

## Local LLM & ChromaDB

You can run a local LLM (e.g., Ollama) and a local vector database (ChromaDB in Docker) during development.

- Ollama (local LLM):
  - Install from https://ollama.com (macOS/Homebrew is supported).
  - Start the Ollama daemon and pull a model you want to use. The Ollama HTTP API is typically available on `http://localhost:11434`.
  - Example (install + pull):

    ```bash
    # Install (macOS/Homebrew)
    brew install ollama

    # Pull a model (example)
    ollama pull <model-name>

    # Start the Ollama daemon (if not started automatically)
    ollama daemon
    ```

  - Ensure your backend `OPENAI`/LLM client or adapter is configured to talk to the Ollama HTTP endpoint.

- ChromaDB (Docker):
  - Run ChromaDB in Docker for a local vector store. A simple `docker run` example:

    ```bash
    docker run -d --name chroma -p 8000:8000 chromadb/chromadb:latest
    ```

  - Alternatively use a `docker-compose.yml` if you prefer. Verify the Chroma server endpoint (default `http://localhost:8000`) and configure the backend to use it.

Notes:

- The exact image name or port can change between Chroma releases—check the ChromaDB docs if the image above fails.
- Running Ollama and Chroma locally is convenient for development but evaluate resource usage (models and Chroma) on your machine.

## Docker compose (recommended)

From repo root:

```bash
docker compose up --build
```

- Backend available at `http://localhost:3000`
- Ollama API in container at `http://localhost:11434`
- ChromaDB API in container at `http://localhost:8000`

Check health:

```bash
curl http://localhost:3000/health
```

Ask a question:

```bash
curl -X POST http://localhost:3000/api/getResponse \
  -H "Content-Type: application/json" \
  -d '{"question":"What is system design?"}'
```

Upload documents:

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "documents=@/path/to/doc1.pdf" \
  -F "documents=@/path/to/doc2.txt"
```

## Contributing

Feel free to open issues or PRs. Keep changes minimal and include tests where appropriate.

## License

MIT
