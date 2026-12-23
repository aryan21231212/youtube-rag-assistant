from fastapi import FastAPI
from app.services.llm import llm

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