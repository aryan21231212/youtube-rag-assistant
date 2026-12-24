<div align="center">

<img src="extension/icons/icon128.png" width="84" height="84" alt="TubeRAG Logo" />

# TubeRAG — YouTube RAG Assistant

**Chat with any YouTube video using subtitles, instant translations, and clickable timestamps.**

A full-stack browser extension (Manifest V3) backed by a FastAPI + LangChain RAG pipeline, multilingual HuggingFace embeddings, FAISS vector search, and Groq LLM inference.

[![License: MIT](https://img.shields.io/badge/License-MIT-ff2e5b.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Extension-Manifest%20V3-7c5cff.svg)](extension/manifest.json)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](backend/app/main.py)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776ab.svg)](backend/requirements.txt)
[![Browsers](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Arc%20%7C%20Opera-ff6b4a.svg)](#2-install-the-browser-extension)

</div>

---

## Key Features

- **In-Page Floating Glass Drawer** — Cleanly isolated inside a Shadow DOM so YouTube styles never break it and your typing never triggers YouTube keyboard shortcuts.
- **Cross-Browser Support** — Works on any Chromium-based browser (Google Chrome, Microsoft Edge, Brave, Arc, Opera, Vivaldi).
- **Subtitle & Translation Support** — Query videos in their original language or translate captions into English, Hindi, Spanish, French, German, Portuguese, Italian, Japanese, Korean, Arabic, Russian, or Chinese.
- **Clickable Timestamps & Sources** — Click any timestamp chip inside an answer—or expand retrieved transcript source chunks—to jump the video player straight to that exact second.
- **Live-Synced Transcript Tab** — Search captions with instant keyword highlighting, copy the full transcript in one click, and auto-follow the active line during playback.
- **Auto-Indexing & Cached Embeddings** — Ask a question on an un-indexed video and it automatically fetches captions, chunks, embeds, and indexes into FAISS before answering.
- **Saved Chat History** — Per-video conversations are stored locally in `chrome.storage.local` so you can revisit them anytime.
- **Dark & Light Themes + Resizable Panel** — Drag the left edge to resize the drawer, toggle dark/light mode, or press **`Alt + Y`** to open/close instantly.
- **Toolbar Popup** — Monitor backend health, open the drawer on the active tab, configure the backend URL, and choose your default subtitle language.

---

## Architecture

```mermaid
flowchart LR
    YT["YouTube Tab\n(Content Script + Shadow DOM)"] <-->|chrome.runtime.sendMessage| SW["MV3 Service Worker\n(API Proxy + Storage)"]
    Popup["Extension Popup\n(Quick Controls)"] <--> SW
    SW <-->|HTTP JSON| API["FastAPI Backend\n(backend/app/main.py)"]
    API --> TR["youtube-transcript-api\n(Subtitles & Translation)"]
    API --> EMB["HuggingFace Embeddings\n(Multilingual MiniLM-L12-v2)"]
    EMB --> FAISS["Local FAISS Index\n(Per-Video Vector Store)"]
    FAISS --> LLM["Groq LLM\n(Grounded Answer + Sources)"]
    LLM --> API
```

Routing API calls through the MV3 background service worker avoids Mixed Content and Private Network Access (PNA) restrictions when talking to `http://127.0.0.1:8000` from `https://www.youtube.com`.

---

## Project Structure

```text
youtube-rag-assistant/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI routes, CORS, /status, /index, /ask
│   │   └── services/
│   │       ├── transcript.py        # Video ID extraction, captions & translation
│   │       ├── embeddings.py        # Chunking & cached multilingual embeddings
│   │       ├── vectorstore.py       # FAISS save/load per video ID
│   │       ├── llm.py               # Groq ChatGroq client
│   │       └── rag.py               # LangChain retriever + prompt + chain
│   ├── .env.example                 # Environment variable template
│   └── requirements.txt             # Python dependencies
├── extension/
│   ├── icons/                       # Extension icons (16, 32, 48, 128)
│   ├── content/
│   │   ├── utils.js                 # Helpers, Markdown + timestamp parser, player seek
│   │   ├── drawer.js                # Shadow DOM glassmorphic styles
│   │   └── content.js               # In-page assistant UI & shortcut guard
│   ├── background.js                # Service worker (API proxy & storage)
│   ├── popup.html / .css / .js      # Toolbar popup UI
│   └── manifest.json                # Manifest V3 configuration
├── .gitignore
├── LICENSE
└── README.md
```

---

## Quick Start

### 1. Start the Backend

```bash
cd backend

# Create & activate a virtual environment (if you don't have one yet)
python3 -m venv venv
source venv/bin/activate          # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure your Groq API key
cp .env.example .env              # Then paste your GROQ_API_KEY inside .env

# Run the FastAPI server
uvicorn app.main:app --reload
```

Confirm the server is healthy at `http://127.0.0.1:8000/health`.

### 2. Install the Browser Extension

1. Open your browser's extensions page:
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
   - **Arc:** `arc://extensions`
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the **`extension/`** folder from this repository.
4. Open any YouTube video (or Shorts) and click the glowing **Ask AI** pill in the bottom-right corner — or press **`Alt + Y`**.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt + Y` | Open / close the TubeRAG drawer |
| `Enter` | Send your question |
| `Shift + Enter` | Insert a new line |
| `Esc` | Close settings panel or collapse drawer |

> Typing inside the query box, transcript search bar, or settings input will **never** trigger YouTube's player shortcuts (`Space`, `k`, `j`, `l`, `f`, `m`, `c`, `0–9`, etc.).

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Root status message |
| `GET` | `/health` | Health check (`{"status": "healthy"}`) |
| `GET` | `/test-groq` | Smoke test Groq LLM connection |
| `GET` | `/transcript?url=...` | Fetch YouTube subtitles in the best available language |
| `GET` | `/transcript/translate?url=...&language=hi` | Fetch subtitles translated to the target language |
| `GET` | `/status?url=...` | Check whether a video is already indexed in FAISS |
| `POST` | `/index` | Build & persist FAISS index (`{ "url", "language?", "force?" }`) |
| `POST` | `/ask` | Ask a question against the indexed transcript (`{ "url", "question", "language?", "auto_index?" }`) |

Interactive OpenAPI docs are automatically available at `http://127.0.0.1:8000/docs`.

---

## Troubleshooting

- **Extension shows "Offline":** Make sure `uvicorn app.main:app --reload` is running on port `8000`, or update the **Backend Server URL** in the popup/settings panel.
- **No subtitles available:** Some YouTube videos disable captions or restrict transcript access. Try another video with CC enabled.
- **Reloading after updating code:** Go to your browser's extensions page, click the reload icon on **TubeRAG**, and refresh the YouTube tab.
- **Custom port:** Run `uvicorn app.main:app --port 8080` and set the Backend Server URL in the extension to `http://127.0.0.1:8080`.

---

## Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "feat: describe your change"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the [MIT License](LICENSE).
