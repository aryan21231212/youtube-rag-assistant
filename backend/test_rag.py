
from app.services.rag import get_video_answer

video_id = "EzYaFF7ahKw"

question = "What is this video about?"

result = get_video_answer(video_id, question)

print("\nANSWER:")
print(result["answer"])

print("\nSOURCES:")

for source in result["sources"]:
    print("\nText:", source["text"])
    print("Start:", source["start"])
    print("End:", source["end"])
