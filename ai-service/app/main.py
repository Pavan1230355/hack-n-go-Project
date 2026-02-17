from typing import List

import faiss
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

app = FastAPI(title="AI Semantic Search Service")

model = SentenceTransformer("all-MiniLM-L6-v2")

index = None
id_map: List[str] = []


class DocumentIn(BaseModel):
    id: str
    text: str


class IndexRequest(BaseModel):
    documents: List[DocumentIn]


class SearchRequest(BaseModel):
    query: str
    top_k: int = 5


@app.get("/health")
async def health():
    return {"status": "ok"}


def _normalize(vectors: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return vectors / norms


@app.post("/index")
async def index_documents(payload: IndexRequest):
    global index, id_map

    if not payload.documents:
        raise HTTPException(status_code=400, detail="documents is required")

    texts = [doc.text for doc in payload.documents]
    ids = [doc.id for doc in payload.documents]

    embeddings = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    embeddings = embeddings.astype("float32")

    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    id_map = ids

    return {
        "count": len(ids),
        "dimension": dim,
        "embeddings": [
            {"id": doc_id, "vector": embeddings[idx].tolist()}
            for idx, doc_id in enumerate(ids)
        ]
    }


@app.post("/search")
async def search(payload: SearchRequest):
    if index is None:
        raise HTTPException(status_code=400, detail="Index is empty. Run /index first.")

    query_embedding = model.encode([payload.query], convert_to_numpy=True, normalize_embeddings=True)
    query_embedding = query_embedding.astype("float32")

    scores, indices = index.search(query_embedding, payload.top_k)
    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx < 0 or idx >= len(id_map):
            continue
        results.append({"id": id_map[idx], "score": float(score)})

    return {"results": results}
