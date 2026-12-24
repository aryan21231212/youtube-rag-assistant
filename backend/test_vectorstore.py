
from app.services.transcript import (
    extract_video_id,
    get_transcript
)

from app.services.embeddings import (
    create_documents,
    create_chunks
)

from app.services.vectorstore import (
    create_vector_store,
    save_vector_store,
    load_vector_store
)


url = "https://www.youtube.com/watch?v=EzYaFF7ahKw&list=PLKnIA16_RmvaTbihpo4MtzVm4XOQa0ER0&index=22"

video_id = extract_video_id(url)

transcript_result = get_transcript(video_id)

documents = create_documents(transcript_result)

chunks = create_chunks(documents)

print("Total chunks:", len(chunks))


# Create FAISS vector store
vector_store = create_vector_store(chunks)

print("Vector store created successfully!")


# Save vector store
path = save_vector_store(vector_store, video_id)

print("Vector store saved at:", path)


# Load saved vector store
loaded_store = load_vector_store(video_id)

print("Vector store loaded successfully!")


# Test similarity search
question = "What is this video about?"

results = loaded_store.similarity_search(
    question,
    k=3
)

print("\nRelevant results:")

for result in results:
    print("\nText:", result.page_content)
    print("Timestamp:", result.metadata["start"])
    print("Metadata:", result.metadata)
