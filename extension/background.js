// TubeRAG — MV3 Background Service Worker
// Proxies API requests from content scripts (avoiding Mixed Content / PNA blocks on youtube.com)
// and manages settings + persisted per-video chat history.

const DEFAULT_SETTINGS = {
  apiBaseUrl: "http://127.0.0.1:8000",
  defaultLanguage: "auto",
  theme: "dark",
  autoFollowTranscript: true
};

const STORAGE_KEYS = {
  settings: "tuberag_settings",
  chats: "tuberag_chats"
};

const MAX_SAVED_VIDEOS = 40;

async function getSettings() {
  const data = await chrome.storage.local.get(STORAGE_KEYS.settings);
  return { ...DEFAULT_SETTINGS, ...(data[STORAGE_KEYS.settings] || {}) };
}

async function saveSettings(partial) {
  const current = await getSettings();
  const next = { ...current, ...partial };
  if (typeof next.apiBaseUrl === "string") {
    next.apiBaseUrl = next.apiBaseUrl.trim().replace(/\/+$/, "") || DEFAULT_SETTINGS.apiBaseUrl;
  }
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: next });
  return next;
}

async function getAllChats() {
  const data = await chrome.storage.local.get(STORAGE_KEYS.chats);
  return data[STORAGE_KEYS.chats] || {};
}

async function getVideoChat(videoId) {
  const chats = await getAllChats();
  return chats[videoId] || null;
}

async function saveVideoChat(videoId, payload) {
  const chats = await getAllChats();
  chats[videoId] = {
    videoId,
    title: payload.title || chats[videoId]?.title || "YouTube Video",
    channel: payload.channel || chats[videoId]?.channel || "",
    thumbnail: payload.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    url: payload.url || `https://www.youtube.com/watch?v=${videoId}`,
    language: payload.language || chats[videoId]?.language || "auto",
    messages: Array.isArray(payload.messages) ? payload.messages.slice(-100) : [],
    updatedAt: Date.now()
  };

  // Prune oldest videos if over limit
  const entries = Object.entries(chats).sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));
  const trimmed = Object.fromEntries(entries.slice(0, MAX_SAVED_VIDEOS));
  await chrome.storage.local.set({ [STORAGE_KEYS.chats]: trimmed });
  return chats[videoId];
}

async function deleteVideoChat(videoId) {
  const chats = await getAllChats();
  delete chats[videoId];
  await chrome.storage.local.set({ [STORAGE_KEYS.chats]: chats });
  return true;
}

async function clearAllChats() {
  await chrome.storage.local.set({ [STORAGE_KEYS.chats]: {} });
  return true;
}

async function proxyApiRequest({ path, method = "GET", body = null, timeoutMs = 120000, baseUrl = null }) {
  const settings = await getSettings();
  const root = (baseUrl || settings.apiBaseUrl).replace(/\/+$/, "");
  const url = `${root}${path.startsWith("/") ? path : `/${path}`}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const fetchOpts = {
      method,
      signal: controller.signal,
      headers: { Accept: "application/json" }
    };

    if (body !== null && method !== "GET" && method !== "HEAD") {
      fetchOpts.headers["Content-Type"] = "application/json";
      fetchOpts.body = JSON.stringify(body);
    }

    const res = await fetch(url, fetchOpts);
    clearTimeout(timer);

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const detail =
        (isJson && data && (data.detail || data.message || data.error)) ||
        (typeof data === "string" && data) ||
        `Request failed (${res.status})`;
      return { ok: false, status: res.status, offline: false, error: detail, data };
    }

    return { ok: true, status: res.status, data };
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === "AbortError") {
      return {
        ok: false,
        status: 0,
        offline: false,
        error: "Request timed out. The video may be long or the server is still processing."
      };
    }
    return {
      ok: false,
      status: 0,
      offline: true,
      error: `Cannot reach backend at ${root}. Make sure FastAPI is running.`
    };
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      switch (message?.type) {
        case "API_REQUEST":
          sendResponse(await proxyApiRequest(message));
          break;
        case "GET_SETTINGS":
          sendResponse({ ok: true, data: await getSettings() });
          break;
        case "SAVE_SETTINGS":
          sendResponse({ ok: true, data: await saveSettings(message.settings || {}) });
          break;
        case "GET_CHAT":
          sendResponse({ ok: true, data: await getVideoChat(message.videoId) });
          break;
        case "SAVE_CHAT":
          sendResponse({ ok: true, data: await saveVideoChat(message.videoId, message.payload || {}) });
          break;
        case "DELETE_CHAT":
          sendResponse({ ok: true, data: await deleteVideoChat(message.videoId) });
          break;
        case "LIST_CHATS": {
          const all = await getAllChats();
          const list = Object.values(all).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          sendResponse({ ok: true, data: list });
          break;
        }
        case "CLEAR_ALL_CHATS":
          sendResponse({ ok: true, data: await clearAllChats() });
          break;
        default:
          sendResponse({ ok: false, error: "Unknown message type" });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || "Unexpected extension error" });
    }
  })();

  return true; // keep async response channel open
});
