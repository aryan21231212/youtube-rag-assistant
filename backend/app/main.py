import json
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.services.embeddings import create_chunks, create_documents
from app.services.llm import llm
from app.services.rag import get_video_answer
from app.services.transcript import (
    extract_video_id,
    get_transcript,
    get_translated_transcript
)
from app.services.vectorstore import (
    VECTOR_STORE_DIR,
    create_vector_store,
    save_vector_store
)

app = FastAPI(
    title="YouTube RAG Assistant",
    description="Ask questions about YouTube videos using RAG",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IndexRequest(BaseModel):
    url: str
    language: Optional[str] = None
    force: bool = False


class AskRequest(BaseModel):
    url: str
    question: str = Field(..., min_length=1, max_length=2000)
    language: Optional[str] = None
    auto_index: bool = False


def _meta_path(video_id: str):
    return VECTOR_STORE_DIR / video_id / "meta.json"


def _is_indexed(video_id: str) -> bool:
    return (VECTOR_STORE_DIR / video_id / "index.faiss").exists()


def _read_meta(video_id: str) -> dict:
    path = _meta_path(video_id)
    if path.exists():
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def _index_video(video_id: str, language: Optional[str] = None) -> dict:
    if language and language != "auto":
        transcript_result = get_translated_transcript(video_id, language)
    else:
        transcript_result = get_transcript(video_id)

    if not transcript_result.get("success"):
        raise ValueError(
            transcript_result.get(
                "message",
                "No subtitles or transcripts are available for this video."
            )
        )

    documents = create_documents(transcript_result)
    chunks = create_chunks(documents)
    vector_store = create_vector_store(chunks)
    save_vector_store(vector_store, video_id)

    meta = {
        "video_id": video_id,
        "language": transcript_result.get("language"),
        "language_code": transcript_result.get("language_code"),
        "is_generated": transcript_result.get("is_generated", False),
        "selection": transcript_result.get("selection"),
        "translation_applied": transcript_result.get("translation_applied", False),
        "requested_language": transcript_result.get("requested_language"),
        "segments_count": len(transcript_result.get("transcript", [])),
        "chunks_count": len(chunks),
        "indexed_at": datetime.now(timezone.utc).isoformat()
    }
    _meta_path(video_id).write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


@app.get("/")
def home():
    return {
        "message": "YouTube RAG Assistant Backend is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/test-groq")
def test_groq():

    response = llm.invoke(
        "Explain what RAG is in two simple sentences."
    )

    return {
        "response": response.content
    }



@app.get("/transcript")
def fetch_transcript(url: str):

    try:
        video_id = extract_video_id(url)
        return get_transcript(video_id)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=502, detail="Unable to retrieve YouTube transcript. Please try again.")


@app.get("/transcript/translate")
def fetch_translated_transcript(url: str, language: str = "hi"):

    try:
        video_id = extract_video_id(url)

        return get_translated_transcript(
            video_id,
            language
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=502, detail="Unable to retrieve or translate YouTube transcript. Please try again.")


@app.get("/status")
def video_status(url: str):
    try:
        video_id = extract_video_id(url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    indexed = _is_indexed(video_id)
    meta = _read_meta(video_id) if indexed else {}

    return {
        "video_id": video_id,
        "indexed": indexed,
        **meta
    }


@app.post("/index")
def index_video(payload: IndexRequest):
    try:
        video_id = extract_video_id(payload.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if _is_indexed(video_id) and not payload.force:
        meta = _read_meta(video_id)
        return {
            "success": True,
            "already_indexed": True,
            "video_id": video_id,
            **meta
        }

    try:
        meta = _index_video(video_id, payload.language)
        return {
            "success": True,
            "already_indexed": False,
            **meta
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to index this YouTube video. Please ensure subtitles are available and try again."
        )


@app.post("/ask")
def ask_video(payload: AskRequest):
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    try:
        video_id = extract_video_id(payload.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not _is_indexed(video_id):
        if not payload.auto_index:
            raise HTTPException(
                status_code=404,
                detail="This video has not been indexed yet. Please index it first."
            )
        try:
            _index_video(video_id, payload.language)
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
        except Exception:
            raise HTTPException(
                status_code=502,
                detail="Unable to index this YouTube video. Please try again."
            )

    try:
        result = get_video_answer(video_id, question)
        return {
            "success": True,
            "video_id": video_id,
            "question": question,
            **result
        }
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Failed to generate an answer. Please check your Groq API key and backend logs."
        )