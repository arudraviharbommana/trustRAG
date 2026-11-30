from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="TrustRAG API",
    description="AI-powered RAG Answer Validation System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "TrustRAG API is running",
        "status": "success"
    }

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "project": "TrustRAG"
    }