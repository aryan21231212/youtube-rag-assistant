from fastapi import FastAPI
from app.services.llm import llm
from fastapi import HTTPException
from app.services.transcript import (
    extract_video_id,
    get_transcript,
    get_translated_transcript
)

app = FastAPI(
    title="YouTube RAG Assistant",
    description="Ask questions about YouTube videos using RAG",
    version="1.0.0"
)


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