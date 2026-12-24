
import re
from urllib.parse import urlparse, parse_qs

from youtube_transcript_api import YouTubeTranscriptApi


def extract_video_id(url: str) -> str:

    parsed_url = urlparse(url)

    if parsed_url.hostname in ["youtu.be", "www.youtu.be"]:
        video_id = parsed_url.path.lstrip("/")

    elif parsed_url.hostname in [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com"
    ]:
        video_id = parse_qs(parsed_url.query).get("v", [None])[0]

        if not video_id and parsed_url.path.startswith("/embed/"):
            video_id = parsed_url.path.split("/")[2]

        if not video_id and parsed_url.path.startswith("/shorts/"):
            video_id = parsed_url.path.split("/")[2]

    else:
        raise ValueError("Invalid YouTube URL")

    if not video_id or not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
        raise ValueError("Invalid YouTube video ID")

    return video_id


def select_transcript(transcript_list):

    available = list(transcript_list)

    if not available:
        return None, "none"

    # First priority: English, then Hindi
    priorities = ["en", "hi"]

    for language in priorities:

        matching = [
            t for t in available
            if t.language_code.split("-")[0] == language
        ]

        if matching:

            # Prefer manually created captions
            for transcript in matching:
                if not transcript.is_generated:
                    return transcript, "preferred"

            # Otherwise use auto-generated captions
            return matching[0], "preferred"

    # Third priority: Any other available language
    for transcript in available:
        if not transcript.is_generated:
            return transcript, "fallback"

    return available[0], "fallback"


def format_transcript(video_id, transcript, selection):

    fetched = transcript.fetch()

    transcript_data = []

    for item in fetched:

        transcript_data.append({
            "text": item.text,
            "start": item.start,
            "duration": item.duration,
            "end": item.start + item.duration
        })

    return {
        "video_id": video_id,
        "language": transcript.language,
        "language_code": transcript.language_code,
        "is_generated": transcript.is_generated,
        "selection": selection,
        "transcript": transcript_data
    }


def get_transcript(video_id: str):

    api = YouTubeTranscriptApi()

    transcript_list = api.list(video_id)

    transcript, selection = select_transcript(transcript_list)

    if transcript is None:
        return {
            "success": False,
            "message": "No subtitles or transcripts are available for this video.",
            "video_id": video_id,
            "transcript": []
        }

    result = format_transcript(
        video_id,
        transcript,
        selection
    )

    result["success"] = True

    return result


def get_translated_transcript(video_id: str, target_language="hi"):

    api = YouTubeTranscriptApi()

    transcript_list = api.list(video_id)

    transcript, selection = select_transcript(transcript_list)

    if transcript is None:
        return {
            "success": False,
            "message": "No subtitles or transcripts are available for this video.",
            "video_id": video_id,
            "transcript": []
        }

    translation_applied = False

    if transcript.language_code != target_language:

        available_languages = [
            language.language_code
            for language in transcript.translation_languages
        ]

        if target_language in available_languages:

            transcript = transcript.translate(target_language)
            translation_applied = True

    result = format_transcript(
        video_id,
        transcript,
        selection
    )

    result["success"] = True
    result["translation_applied"] = translation_applied
    result["requested_language"] = target_language

    return result
