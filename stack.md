Use this stack for **TrustRAG**:

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js + Tailwind CSS | Chat UI, sources, trust indicators |
| Backend | Python + FastAPI | APIs and RAG pipeline orchestration |
| LLM | Gemini API (or OpenAI API) | Query analysis, generation, claim extraction |
| Embeddings | Sentence Transformers | Semantic query/document embeddings |
| Vector DB | ChromaDB (start) / FAISS | Semantic retrieval |
| Keyword retrieval | BM25 (`rank_bm25`) | Lexical retrieval |
| Hybrid retrieval | Reciprocal Rank Fusion (RRF) | Combine dense + BM25 results |
| Reranking | Cross-Encoder (`sentence-transformers`) | Relevance reranking |
| NLI verification | `roberta-large-mnli` or DeBERTa-MNLI | Entailment / contradiction / neutral |
| NLP | spaCy + Transformers | Intent, entities, ambiguity, claims |
| Document ingestion | PyMuPDF, python-docx, Pandas | PDF/DOCX extraction and preprocessing |
| Database | SQLite (prototype) / PostgreSQL (later) | Documents, chunks, queries, trust logs |
| Experiment tracking | MLflow or CSV logs | Metrics and evaluation runs |

Your PPT already specifies React + Tailwind, FastAPI, Gemini/OpenAI, spaCy/Transformers, Sentence Transformers, FAISS/ChromaDB, BM25, Cross-Encoder/NLI, and PyMuPDF/python-docx/Pandas. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/72979063/03c7b1c5-172c-49db-bedf-63aa01341c59/TrustRAG_PPT.pptx?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=ASIA2F3EMEYEU4QMOPVM%2F20261119%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20261119T105701Z&X-Amz-Expires=1264&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEEsaCXVzLWVhc3QtMSJHMEUCIQCVyylOdm5AlXNO8wVpQ9YgKKVfK%2Fmbj0RZ5x6WGz2RIwIgE7q55GWDp1mNsHOK3gzhRgPkOFUZMbykMQ8Q1dgmPdgqgAUIExABGgw2OTk3NTMzMDk3MDUiDE0Sp3t%2FVUYPuq4MECrdBBnxFUhHNSRVBap5dO1Uf7k69XE1hznGrVpPBDnflyj2tLWPXO%2FQ5rgkwavCiUKC3JdkgzJKq0P05Rgt7NSmCRLoVoPrBvOjF5WG060TZSMd2G7kGKWHSCiD%2FQ%2BsRCCFQDEDHjQHxVRsXVmcD6molnU6hQj4JEFuc2rVHS1vrk4oqmCJsKiN%2BFNHjEQ71Ww46j0AFa1Z9iBr7JXREekTN9TMEupIFJTtH2ByxYYXDU9%2B8pPgnrG0nZpVBQk6K%2FROJXlPU9qQR%2Ba4lSLCRlBGWQRyhr59B7eib7RoYae%2BwHeZZdCDd%2BMK6RsjO9j3UoovTPOAKnYe5FUIfpAf2gBS06Va%2BwXxKjm4ppdqZTJCECO3WPv0RvXVNYBdEz%2BmvOfB3c%2BLy6EYi0DHgMuTv7F0SjKzwlnekELl8GANfYge0h9VDj2dsQ%2F3jZzvGYZWTl0eov4uM%2BbmbpN1QYHbexJUyF0517JxOjO3qF761bpCLUYQJ31kTcFmnQqu%2FSbH8sf25ymUQd7vqVg3lbI2bSdi%2B6NzQLrmpPf0q4BQvVGHCmLMHNQgCxq%2BUkN896iojuZMMYIylsdmANJR4ZIUZXCw1vc94ugolDRIxeazwiwXGGzECzInchdutPI0bpWphMnDJ4xnr9LoigrUa6D%2BLmlDjg%2BCnF640ocZ8WFceuGdFQARV7Qbtcbjmg48miPI6DrcT%2F9tIkQBNhy1eVn4eCIKUtd8kvfuk9lZgkU9tHmvtk2ccoBVuByvthnX7yvXNLPi%2F2GJKj1hBZt%2BJCccZ%2BAAv8CBxn3L%2FP%2F6ImvT6xUtMJqa%2B9cGOpgBH8yOZjHQ7c79R%2BuYK8mbNgM%2FbzoO4mA0diVDnyx3YlBq57C12YYNTDu0BYu%2FK7wUW608tdc8K7iETCKvCWF601ehPKHWQhW0QO8jyuwGmXtIcMkHvuOrwHjXswsjJ07geAB697bNOajrAz8tsTpS00gLpk2Xuh88dZbpU71lf5tTO4halwHHfTUjDbbHniGv9euoi8syP%2Fk%3D&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=c6c5337248242066f5d83d0d0141939d1280efbd4a4787aef2138d7551d45620)

## Recommended versions

- Python 3.11
- FastAPI + Uvicorn
- LangChain **optional**; build the pipeline manually for better control
- ChromaDB for local vector storage
- `sentence-transformers`: `all-MiniLM-L6-v2` for embeddings
- Cross-encoder: `cross-encoder/ms-marco-MiniLM-L-6-v2`
- NLI: `roberta-large-mnli`
- Gemini: `gemini-2.0-flash` or current available Gemini model via API

## Core Python packages

```bash
pip install fastapi uvicorn python-multipart
pip install pymupdf python-docx pandas
pip install sentence-transformers transformers torch
pip install chromadb rank-bm25 spacy
pip install google-genai
pip install pydantic python-dotenv
```

## Minimal architecture

```text
React UI
   ↓
FastAPI backend
   ↓
Query analyzer → adaptive retrieval → ChromaDB + BM25
   ↓
Reranker → evidence sufficiency check
   ↓
Gemini grounded generation
   ↓
Claim extraction → semantic similarity + NLI
   ↓
Trust score → accept / clarify / re-retrieve / regenerate / abstain
```

## Start with

1. FastAPI backend + document upload.
2. PDF/DOCX parsing, chunking, ChromaDB indexing.
3. Hybrid retrieval: ChromaDB + BM25 + RRF.
4. Gemini grounded answer generation with citations.
5. Claim extraction and NLI verification.
6. Trust dashboard in React.

Use **ChromaDB + Sentence Transformers + Gemini + FastAPI + React** as the initial implementation stack. [ppl-ai-file-upload.s3.amazonaws](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/72979063/03c7b1c5-172c-49db-bedf-63aa01341c59/TrustRAG_PPT.pptx?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=ASIA2F3EMEYEU4QMOPVM%2F20261119%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20261119T105701Z&X-Amz-Expires=1264&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEEsaCXVzLWVhc3QtMSJHMEUCIQCVyylOdm5AlXNO8wVpQ9YgKKVfK%2Fmbj0RZ5x6WGz2RIwIgE7q55GWDp1mNsHOK3gzhRgPkOFUZMbykMQ8Q1dgmPdgqgAUIExABGgw2OTk3NTMzMDk3MDUiDE0Sp3t%2FVUYPuq4MECrdBBnxFUhHNSRVBap5dO1Uf7k69XE1hznGrVpPBDnflyj2tLWPXO%2FQ5rgkwavCiUKC3JdkgzJKq0P05Rgt7NSmCRLoVoPrBvOjF5WG060TZSMd2G7kGKWHSCiD%2FQ%2BsRCCFQDEDHjQHxVRsXVmcD6molnU6hQj4JEFuc2rVHS1vrk4oqmCJsKiN%2BFNHjEQ71Ww46j0AFa1Z9iBr7JXREekTN9TMEupIFJTtH2ByxYYXDU9%2B8pPgnrG0nZpVBQk6K%2FROJXlPU9qQR%2Ba4lSLCRlBGWQRyhr59B7eib7RoYae%2BwHeZZdCDd%2BMK6RsjO9j3UoovTPOAKnYe5FUIfpAf2gBS06Va%2BwXxKjm4ppdqZTJCECO3WPv0RvXVNYBdEz%2BmvOfB3c%2BLy6EYi0DHgMuTv7F0SjKzwlnekELl8GANfYge0h9VDj2dsQ%2F3jZzvGYZWTl0eov4uM%2BbmbpN1QYHbexJUyF0517JxOjO3qF761bpCLUYQJ31kTcFmnQqu%2FSbH8sf25ymUQd7vqVg3lbI2bSdi%2B6NzQLrmpPf0q4BQvVGHCmLMHNQgCxq%2BUkN896iojuZMMYIylsdmANJR4ZIUZXCw1vc94ugolDRIxeazwiwXGGzECzInchdutPI0bpWphMnDJ4xnr9LoigrUa6D%2BLmlDjg%2BCnF640ocZ8WFceuGdFQARV7Qbtcbjmg48miPI6DrcT%2F9tIkQBNhy1eVn4eCIKUtd8kvfuk9lZgkU9tHmvtk2ccoBVuByvthnX7yvXNLPi%2F2GJKj1hBZt%2BJCccZ%2BAAv8CBxn3L%2FP%2F6ImvT6xUtMJqa%2B9cGOpgBH8yOZjHQ7c79R%2BuYK8mbNgM%2FbzoO4mA0diVDnyx3YlBq57C12YYNTDu0BYu%2FK7wUW608tdc8K7iETCKvCWF601ehPKHWQhW0QO8jyuwGmXtIcMkHvuOrwHjXswsjJ07geAB697bNOajrAz8tsTpS00gLpk2Xuh88dZbpU71lf5tTO4halwHHfTUjDbbHniGv9euoi8syP%2Fk%3D&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=c6c5337248242066f5d83d0d0141939d1280efbd4a4787aef2138d7551d45620)