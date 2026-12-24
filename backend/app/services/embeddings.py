
from functools import lru_cache
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings


MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"



def create_documents(transcript_result):

    if not transcript_result.get("success"):
        raise ValueError(
            transcript_result.get(
                "message",
                "Transcript is not available"
            )
        )

    transcript = transcript_result.get("transcript", [])

    if not transcript:
        raise ValueError("Transcript is empty")

    documents = []

    current_text = []
    section_start = None
    section_end = None

    for item in transcript:

        text = item["text"].strip()

        if not text:
            continue

        if section_start is None:
            section_start = item["start"]

        current_text.append(text)
        section_end = item["end"]

        # Create a document after approximately 60 seconds
        if section_end - section_start >= 60:

            documents.append(
                Document(
                    page_content=" ".join(current_text),
                    metadata={
                        "video_id": transcript_result["video_id"],
                        "start": section_start,
                        "end": section_end,
                        "language": transcript_result.get(
                            "language_code", "unknown"
                        ),
                        "is_generated": transcript_result.get(
                            "is_generated", False
                        )
                    }
                )
            )

            current_text = []
            section_start = None
            section_end = None

    # Save remaining transcript entries
    if current_text:

        documents.append(
            Document(
                page_content=" ".join(current_text),
                metadata={
                    "video_id": transcript_result["video_id"],
                    "start": section_start,
                    "end": section_end,
                    "language": transcript_result.get(
                        "language_code", "unknown"
                    ),
                    "is_generated": transcript_result.get(
                        "is_generated", False
                    )
                }
            )
        )

    return documents


    if not transcript_result.get("success"):
        raise ValueError(
            transcript_result.get(
                "message",
                "Transcript is not available"
            )
        )

    transcript = transcript_result.get("transcript", [])

    if not transcript:
        raise ValueError("Transcript is empty")

    documents = []

    for item in transcript:

        text = item["text"].strip()

        if not text:
            continue

        doc = Document(
            page_content=text,
            metadata={
                "video_id": transcript_result["video_id"],
                "start": item["start"],
                "end": item["end"],
                "language": transcript_result.get(
                    "language_code", "unknown"
                ),
                "is_generated": transcript_result.get(
                    "is_generated", False
                )
            }
        )

        documents.append(doc)

    return documents


def create_chunks(documents):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=150,
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    chunks = splitter.split_documents(documents)

    return chunks


@lru_cache(maxsize=1)
def get_embedding_model():

    embeddings = HuggingFaceEmbeddings(
        model_name=MODEL_NAME,
        model_kwargs={
            "device": "cpu"
        },
        encode_kwargs={
            "normalize_embeddings": True
        }
    )

    return embeddings


def generate_embeddings(chunks):

    if not chunks:
        raise ValueError("No chunks available for embedding")

    embeddings = get_embedding_model()

    vectors = embeddings.embed_documents(
        [chunk.page_content for chunk in chunks]
    )

    return embeddings, vectors
