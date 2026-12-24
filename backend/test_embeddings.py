
from app.services.transcript import (
    extract_video_id,
    get_transcript
)

from app.services.embeddings import (
    create_documents,
    create_chunks,
    generate_embeddings
)


url = "https://www.youtube.com/watch?v=ReXw6TOnUOc&list=RDdCTDna2vf1I&index=4"

video_id = extract_video_id(url)

# Step 1: Extract transcript
transcript_result = get_transcript(video_id)

print("Transcript extracted successfully!")


# Step 2: Convert transcript into documents
documents = create_documents(transcript_result)

print("Total documents:", len(documents))


# Step 3: Create chunks
chunks = create_chunks(documents)

print("Total chunks:", len(chunks))


# Step 4: Generate embeddings
embedding_model, vectors = generate_embeddings(chunks)

print("Total embeddings:", len(vectors))


# Step 5: Inspect first chunk
print("\nFirst chunk:")
print(chunks[0].page_content)

print("\nMetadata:")
print(chunks[0].metadata)

print("\nEmbedding dimension:")
print(vectors[0])
