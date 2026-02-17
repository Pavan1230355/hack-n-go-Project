# Semantic Search Engine for MongoDB

Production-style monorepo with a React frontend, Express backend, and Python AI service for semantic search over MongoDB documents.

## Features
- Document ingestion and storage in MongoDB
- Embedding generation with SentenceTransformers
- Vector similarity search with FAISS
- REST API for documents, embedding, and search
- React UI for data entry and search

## Project Structure
- frontend: React UI
- backend: Node/Express API
- ai-service: FastAPI semantic search service

## Local Setup

### 1) Backend
- Copy backend/.env.example to backend/.env and update values if needed.
- Install dependencies and run.

### 2) AI Service
- Install Python dependencies from ai-service/requirements.txt
- Run the service on port 8000

### 3) Frontend
- Copy frontend/.env.example to frontend/.env
- Install dependencies and run

## Docker Compose
Use docker-compose.yml to start MongoDB, backend, and AI service together.

## API Endpoints
- POST /api/documents
- POST /api/generate-embeddings
- POST /api/search

## Notes
- Run /api/generate-embeddings after adding documents to build the index.
- The AI service keeps the vector index in memory and rebuilds it when embeddings are generated.
