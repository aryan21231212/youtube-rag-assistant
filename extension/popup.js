// TubeRAG — Toolbar Popup Controller

const LANGUAGES = [
  { code: "auto", label: "Original (Auto)" },
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi (हिन्दी)" },
  { code: "es", label: "Spanish (Español)" },
  { code: "fr", label: "French (Français)" },
  { code: "de", label: "German (Deutsch)" },
  { code: "pt", label: "Portuguese" },
  { code: "it", label: "Italian (Italiano)" },
  { code: "ja", label: "Japanese (日本語)" },
  { code: "ko", label: "Korean (한국어)" },
  { code: "ar", label: "Arabic (العربية)" },
  { code: "ru", label: "Russian (Русский)" },
  { code: "zh-Hans", label: "Chinese (中文)" }
];

const $ = (id) => document.getElementById(id);

function sendMsg(payload) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(payload, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message });
      } else {
        resolve(res || { ok: false });
      }
    });
  });
}

function extractVideoIdFromUrl(href) {
  try {
    const url = new URL(href);
    if (!url.hostname.includes("youtube.com")) return null;
    if (url.pathname === "/watch") return url.searchParams.get("v");
    if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2];
    if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2];
    return null;
  } catch {
    return null;
  }
}

function setStatus(state) {
  const pill = $("status-pill");
  const label = $("status-label");
  pill.classList.remove("online", "offline");
  if (state === "online") {
    pill.classList.add("online");
    label.textContent = "Online";
    $("cmd-wrap").hidden = true;
  } else if (state === "offline") {
    pill.classList.add("offline");
    label.textContent = "Offline";
    $("cmd-wrap").hidden = false;
  } else {
    label.textContent = "Checking";
  }
}

async function checkBackend(baseUrl = null) {
  setStatus("checking");
  const res = await sendMsg({
    type: "API_REQUEST",
    path: "/health",
    method: "GET",
    baseUrl,
    timeoutMs: 4500
  });
  setStatus(res.ok ? "online" : "offline");
  return res.ok;
}

async function openInTab(tabId, tabName = "chat") {
  chrome.tabs.sendMessage(tabId, { type: "OPEN_DRAWER", tab: tabName }, () => {
    if (chrome.runtime.lastError) {
      $("save-status").textContent = "Refresh YouTube tab";
      $("save-status").style.color = "#f59e0b";
      return;
    }
    window.close();
  });
}

async function init() {
  // Populate languages
  const langSel = $("default-lang");
  LANGUAGES.forEach((l) => {
    const opt = document.createElement("option");
    opt.value = l.code;
    opt.textContent = l.label;
    langSel.appendChild(opt);
  });

  // Load settings
  const settingsRes = await sendMsg({ type: "GET_SETTINGS" });
  const settings = settingsRes.data || {};
  $("api-url").value = settings.apiBaseUrl || "http://127.0.0.1:8000";
  langSel.value = settings.defaultLanguage || "auto";

  // Check active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const videoId = tab?.url ? extractVideoIdFromUrl(tab.url) : null;

  if (videoId && tab?.id) {
    $("video-section").hidden = false;
    $("empty-section").hidden = true;
    $("video-thumb").src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    $("video-title").textContent = (tab.title || "YouTube Video").replace(/\s*-\s*YouTube$/, "");

    $("open-assistant-btn").addEventListener("click", () => openInTab(tab.id, "chat"));
    $("open-transcript-btn").addEventListener("click", () => openInTab(tab.id, "transcript"));
    $("open-history-btn").addEventListener("click", () => openInTab(tab.id, "history"));

    // Check index status for this video
    const st = await sendMsg({
      type: "API_REQUEST",
      path: `/status?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`,
      method: "GET",
      timeoutMs: 4500
    });
    if (st.ok && st.data?.indexed) {
      const badge = $("video-badge");
      badge.classList.add("ready");
      const parts = ["Indexed"];
      if (st.data.chunks_count) parts.push(`${st.data.chunks_count} chunks`);
      if (st.data.language_code) parts.push(st.data.language_code.toUpperCase());
      badge.textContent = parts.join(" · ");
    }
  } else {
    $("video-section").hidden = true;
    $("empty-section").hidden = false;
    $("go-youtube-btn").addEventListener("click", () => {
      chrome.tabs.create({ url: "https://www.youtube.com" });
      window.close();
    });
  }

  // Health check
  checkBackend();

  // Save settings
  $("save-btn").addEventListener("click", async () => {
    const url = $("api-url").value.trim().replace(/\/+$/, "");
    if (!url) return;
    $("save-status").textContent = "Testing…";
    $("save-status").style.color = "#94a3b8";
    await sendMsg({ type: "SAVE_SETTINGS", settings: { apiBaseUrl: url } });
    const ok = await checkBackend(url);
    $("save-status").textContent = ok ? "Connected ✓" : "Offline";
    $("save-status").style.color = ok ? "#22c55e" : "#ef4444";
  });

  langSel.addEventListener("change", async () => {
    await sendMsg({ type: "SAVE_SETTINGS", settings: { defaultLanguage: langSel.value } });
    $("save-status").textContent = "Language saved";
    $("save-status").style.color = "#22c55e";
    setTimeout(() => ($("save-status").textContent = ""), 1600);
  });

  $("copy-cmd-btn").addEventListener("click", async () => {
    await navigator.clipboard.writeText("uvicorn app.main:app --reload");
    $("copy-cmd-btn").textContent = "Copied!";
    setTimeout(() => ($("copy-cmd-btn").textContent = "Copy"), 1500);
  });
}

init();
