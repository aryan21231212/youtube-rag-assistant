
from pathlib import Path
from langchain_community.vectorstores import FAISS
from app.services.embeddings import get_embedding_model


VECTOR_STORE_DIR = Path(__file__).resolve().parents[2] / "vector_store"


def create_vector_store(chunks):
    if not chunks:
        raise ValueError("No chunks available to create vector store")

    embeddings = get_embedding_model()

    vector_store = FAISS.from_documents(
        documents=chunks,
        embedding=embeddings
    )

    return vector_store


def save_vector_store(vector_store, video_id):
    save_path = VECTOR_STORE_DIR / video_id

    save_path.mkdir(parents=True, exist_ok=True)

    vector_store.save_local(str(save_path))

    return str(save_path)


def load_vector_store(video_id):
    save_path = VECTOR_STORE_DIR / video_id

    if not save_path.exists():
        raise FileNotFoundError(
            f"Vector store not found for video: {video_id}"
        )

    embeddings = get_embedding_model()

    vector_store = FAISS.load_local(
        str(save_path),
        embeddings,
        allow_dangerous_deserialization=True
    )

    return vector_store
