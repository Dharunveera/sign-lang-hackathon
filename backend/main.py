"""
SignBridge AI - FastAPI Backend
================================
Processes YouTube transcripts and extracts meaningful words
that can be mapped to sign language animations.

Run with:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound, VideoUnavailable
import re

# ──────────────────────────────────────────────
# App Initialization
# ──────────────────────────────────────────────
app = FastAPI(
    title="SignBridge AI API",
    description="Extracts and simplifies YouTube transcript words for sign language mapping.",
    version="1.0.0",
)

# ──────────────────────────────────────────────
# CORS – allow the Vite dev server (port 5173) and any localhost origin
# ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",   # fallback CRA port
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────
# Common English stopwords to filter out
# (words that add little sign-language value)
# ──────────────────────────────────────────────
STOPWORDS = {
    "i", "me", "my", "myself", "we", "our", "ours", "ourselves",
    "you", "your", "yours", "yourself", "yourselves",
    "he", "him", "his", "himself", "she", "her", "hers", "herself",
    "it", "its", "itself", "they", "them", "their", "theirs", "themselves",
    "what", "which", "who", "whom", "this", "that", "these", "those",
    "am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "having", "do", "does", "did", "doing",
    "a", "an", "the",
    "and", "but", "if", "or", "because", "as", "until", "while",
    "of", "at", "by", "for", "with", "about", "against", "between",
    "into", "through", "during", "before", "after", "above", "below",
    "to", "from", "up", "down", "in", "out", "on", "off", "over",
    "under", "again", "further", "then", "once",
    "here", "there", "when", "where", "why", "how",
    "all", "both", "each", "few", "more", "most", "other",
    "some", "such", "no", "nor", "not", "only", "own", "same",
    "so", "than", "too", "very", "s", "t", "can", "will", "just",
    "don", "should", "now", "ll", "ve", "re", "d", "m",
    "uh", "um", "gonna", "wanna", "gotta",  # filler words common in spoken transcripts
}

# Minimum word length to keep (filters out 1-2 letter noise)
MIN_WORD_LENGTH = 3


# ──────────────────────────────────────────────
# Request / Response models
# ──────────────────────────────────────────────
class TranscriptRequest(BaseModel):
    video_id: str  # YouTube video ID, e.g. "dQw4w9WgXcQ"


class TranscriptResponse(BaseModel):
    words: list[str]


# ──────────────────────────────────────────────
# Helper functions
# ──────────────────────────────────────────────
def fetch_transcript(video_id: str) -> str:
    """
    Fetch the full transcript text from YouTube for the given video ID.
    Raises HTTPException with an appropriate status code on failure.
    """
    try:
        # Attempt to get transcript; prefers English but falls back to any available language
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
    except TranscriptsDisabled:
        raise HTTPException(
            status_code=404,
            detail="This video has captions disabled. No transcript available."
        )
    except NoTranscriptFound:
        raise HTTPException(
            status_code=404,
            detail="No transcript found for this video. It may not have captions."
        )
    except VideoUnavailable:
        raise HTTPException(
            status_code=404,
            detail="The video is unavailable. Please check the video ID."
        )
    except Exception as exc:
        # Catch-all for unexpected errors (network issues, API changes, etc.)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch transcript: {str(exc)}"
        )

    # Each item in transcript_list is a dict: {"text": "...", "start": ..., "duration": ...}
    full_text = " ".join(item["text"] for item in transcript_list)
    return full_text


def process_text(raw_text: str) -> list[str]:
    """
    Clean and filter the raw transcript text:
      1. Lowercase everything
      2. Remove all punctuation and special characters
      3. Split into individual words
      4. Remove stopwords and short words
      5. Deduplicate while preserving order
    Returns a list of meaningful words suitable for sign-language mapping.
    """
    # Step 1 – lowercase
    text = raw_text.lower()

    # Step 2 – remove punctuation / special chars; keep only letters and spaces
    text = re.sub(r"[^a-z\s]", "", text)

    # Step 3 – split on whitespace
    tokens = text.split()

    # Step 4 – filter stopwords and very short tokens
    filtered = [
        word for word in tokens
        if word not in STOPWORDS and len(word) >= MIN_WORD_LENGTH
    ]

    # Step 5 – deduplicate while preserving first-occurrence order
    seen = set()
    unique_words = []
    for word in filtered:
        if word not in seen:
            seen.add(word)
            unique_words.append(word)

    return unique_words


# ──────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────
@app.get("/", tags=["Health"])
def health_check():
    """Simple health-check endpoint."""
    return {"status": "ok", "message": "SignBridge AI backend is running."}


@app.post("/extract-sign-words", response_model=TranscriptResponse, tags=["Transcript"])
def extract_sign_words(request: TranscriptRequest):
    """
    Accept a YouTube video ID, fetch its transcript,
    process the text, and return deduplicated sign-language words.

    - **video_id**: The YouTube video identifier (e.g. 'dQw4w9WgXcQ')
    """
    video_id = request.video_id.strip()

    # Basic validation – YouTube IDs are typically 11 alphanumeric characters
    if not video_id or not re.match(r"^[A-Za-z0-9_\-]{5,20}$", video_id):
        raise HTTPException(
            status_code=422,
            detail="Invalid video_id format. Provide a valid YouTube video ID."
        )

    # Fetch raw transcript text
    raw_text = fetch_transcript(video_id)

    # Process into sign-language-friendly words
    words = process_text(raw_text)

    if not words:
        raise HTTPException(
            status_code=422,
            detail="Transcript was fetched but yielded no meaningful words after processing."
        )

    return TranscriptResponse(words=words)
