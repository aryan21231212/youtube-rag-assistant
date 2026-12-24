// TubeRAG — YouTube Content Script Controller

(() => {
  if (window.__TUBERAG_INITIALIZED__) return;
  window.__TUBERAG_INITIALIZED__ = true;

  const U = window.TubeRAGUtils;
  const { DRAWER_CSS } = window.TubeRAGStyles;
  const I = U.SVG_ICONS;

  const START_CMD = "uvicorn app.main:app --reload";

  const state = {
    isOpen: false,
    activeTab: "chat",
    settingsOpen: false,
    settings: {
      apiBaseUrl: "http://127.0.0.1:8000",
      defaultLanguage: "auto",
      theme: "dark",
      autoFollowTranscript: true,
      drawerWidth: 420
    },
    backendStatus: "checking", // checking | online | offline
    video: null,
    indexInfo: { indexed: false },
    selectedLanguage: "auto",
    isIndexing: false,
    indexingText: "",
    isAsking: false,
    askingStage: "",
    messages: [],
    transcript: null,
    transcriptLanguage: null,
    transcriptLoading: false,
    transcriptError: null,
    transcriptSearch: "",
    history: [],
    bannerError: null,
    bannerOffline: false,
    lastUrl: location.href
  };

  let host, shadow, el;
  let toastTimer = null;
  let syncTimer = null;

  // ---------- Mount Shadow DOM ----------
  function mount() {
    if (document.getElementById("tuberag-extension-root")) return;

    host = document.createElement("div");
    host.id = "tuberag-extension-root";
    shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = DRAWER_CSS;
    shadow.appendChild(style);

    const root = document.createElement("div");
    root.className = "tr-root";
    root.innerHTML = buildTemplate();
    shadow.appendChild(root);

    document.documentElement.appendChild(host);
    cacheElements(root);
    populateLanguages();
    bindEvents();
    applyTheme();
    applyDrawerWidth();
  }

  function buildTemplate() {
    return `
      <button type="button" class="tr-launcher" id="tr-launcher" title="Open TubeRAG Assistant (Alt+Y)">
        <span class="tr-launcher-icon">${I.logo}</span>
        <span class="tr-launcher-text">Ask AI</span>
        <span class="tr-launcher-dot" id="tr-launcher-dot"></span>
      </button>

      <aside class="tr-drawer" id="tr-drawer" aria-label="TubeRAG YouTube Assistant">
        <div class="tr-resize-handle" id="tr-resize"></div>
        <div class="tr-aura"></div>
        <div class="tr-aura-2"></div>

        <header class="tr-header">
          <div class="tr-brand">
            <div class="tr-brand-mark">${I.logo}</div>
            <div class="tr-brand-text">
              <div class="tr-brand-name">
                <span>TubeRAG</span>
                <span class="tr-status-pill" id="tr-backend-pill">
                  <span class="tr-dot"></span>
                  <span id="tr-backend-label">Checking</span>
                </span>
              </div>
              <div class="tr-brand-sub">YouTube Assistant</div>
            </div>
          </div>

          <div class="tr-header-actions">
            <button type="button" class="tr-icon-btn" id="tr-theme-btn" title="Toggle theme">${I.sun}</button>
            <button type="button" class="tr-icon-btn" id="tr-settings-btn" title="Settings">${I.settings}</button>
            <button type="button" class="tr-icon-btn" id="tr-close-btn" title="Close (Esc)">${I.close}</button>
          </div>
        </header>

        <section class="tr-settings" id="tr-settings-panel">
          <div class="tr-field-label">
            <span>Backend Server URL</span>
            <span id="tr-conn-feedback"></span>
          </div>
          <div class="tr-settings-row">
            <input type="url" class="tr-input" id="tr-api-input" placeholder="http://127.0.0.1:8000" />
            <button type="button" class="tr-btn tr-btn-primary" id="tr-save-settings-btn">Save &amp; Test</button>
          </div>
          <div class="tr-field-label">
            <span>Default Subtitle Language</span>
          </div>
          <div class="tr-select-wrap" style="margin-bottom:8px;">
            <span class="tr-select-icon">${I.globe}</span>
            <select class="tr-select" id="tr-default-lang"></select>
            <span class="tr-select-chevron">${I.chevron}</span>
          </div>
          <div class="tr-field-label"><span>Run Backend Locally</span></div>
          <div class="tr-cmd-box">
            <span>${START_CMD}</span>
            <button type="button" class="tr-icon-btn" id="tr-copy-cmd-settings" style="width:24px;height:24px;" title="Copy command">${I.copy}</button>
          </div>
        </section>

        <section class="tr-video-card" id="tr-video-card">
          <div class="tr-video-top">
            <div class="tr-thumb-wrap">
              <img id="tr-video-thumb" alt="Video thumbnail" />
            </div>
            <div class="tr-video-meta">
              <div class="tr-video-title" id="tr-video-title">Detecting video…</div>
              <div class="tr-video-sub">
                <span class="tr-index-badge" id="tr-index-badge">Not indexed</span>
                <span id="tr-video-channel" style="overflow:hidden;text-overflow:ellipsis;"></span>
              </div>
            </div>
          </div>

          <div class="tr-controls-row">
            <div class="tr-select-wrap">
              <span class="tr-select-icon">${I.globe}</span>
              <select class="tr-select" id="tr-lang-select" title="Subtitle / translation language"></select>
              <span class="tr-select-chevron">${I.chevron}</span>
            </div>
            <button type="button" class="tr-btn tr-btn-primary" id="tr-index-btn">
              ${I.bolt}
              <span id="tr-index-btn-label">Index Video</span>
            </button>
          </div>

          <div class="tr-progress-bar" id="tr-index-progress">
            <div class="tr-progress-fill"></div>
          </div>
        </section>

        <nav class="tr-tabs" role="tablist">
          <button type="button" class="tr-tab tr-active" data-tab="chat" role="tab">
            ${I.chat}<span>Chat</span>
          </button>
          <button type="button" class="tr-tab" data-tab="transcript" role="tab">
            ${I.transcript}<span>Transcript</span>
          </button>
          <button type="button" class="tr-tab" data-tab="history" role="tab">
            ${I.history}<span>History</span>
          </button>
        </nav>

        <div class="tr-banner" id="tr-banner">
          <div class="tr-banner-head">
            ${I.alert}
            <div id="tr-banner-text"></div>
          </div>
          <div id="tr-banner-extra" style="display:none;">
            <div class="tr-cmd-box">
              <span>${START_CMD}</span>
              <button type="button" class="tr-icon-btn" id="tr-copy-cmd-banner" style="width:24px;height:24px;" title="Copy command">${I.copy}</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="tr-btn" id="tr-retry-btn" style="padding:4px 10px;font-size:11px;">${I.refresh}<span>Retry</span></button>
            <button type="button" class="tr-btn" id="tr-dismiss-banner" style="padding:4px 10px;font-size:11px;">Dismiss</button>
          </div>
        </div>

        <main class="tr-body">
          <!-- CHAT TAB -->
          <section class="tr-panel tr-active" data-panel="chat">
            <div class="tr-chat-toolbar" id="tr-chat-toolbar" style="display:none;">
              <span id="tr-msg-count"></span>
              <button type="button" class="tr-mini-btn" id="tr-clear-chat-btn">${I.trash}<span>Clear chat</span></button>
            </div>
            <div class="tr-scroll" id="tr-chat-scroll">
              <div id="tr-chat-content"></div>
            </div>
            <div class="tr-composer-wrap">
              <div class="tr-composer">
                <textarea
                  id="tr-input"
                  class="tr-textarea"
                  rows="1"
                  placeholder="Ask anything about this video…"
                ></textarea>
                <button type="button" class="tr-send-btn" id="tr-send-btn" title="Send (Enter)" disabled>
                  ${I.send}
                </button>
              </div>
              <div class="tr-composer-hint">
                <span id="tr-hint-left">Enter to send · Shift+Enter newline</span>
                <span>Alt+Y to toggle</span>
              </div>
            </div>
          </section>

          <!-- TRANSCRIPT TAB -->
          <section class="tr-panel" data-panel="transcript">
            <div class="tr-transcript-toolbar">
              <div class="tr-search-wrap">
                ${I.search}
                <input type="text" class="tr-search-input" id="tr-transcript-search" placeholder="Search captions or keywords…" />
              </div>
              <div class="tr-transcript-meta-row">
                <span id="tr-transcript-meta">Click any line to jump video</span>
                <div class="tr-transcript-actions">
                  <button type="button" class="tr-chip-toggle tr-on" id="tr-follow-btn" title="Auto-scroll with video playback">Sync</button>
                  <button type="button" class="tr-mini-btn" id="tr-refresh-transcript-btn" title="Reload / Translate">${I.refresh}</button>
                  <button type="button" class="tr-mini-btn" id="tr-copy-transcript-btn" title="Copy full transcript">${I.copy}</button>
                </div>
              </div>
            </div>
            <div class="tr-scroll" id="tr-transcript-scroll">
              <div id="tr-transcript-content"></div>
            </div>
          </section>

          <!-- HISTORY TAB -->
          <section class="tr-panel" data-panel="history">
            <div class="tr-history-head">
              <span id="tr-history-count">Saved video chats</span>
              <button type="button" class="tr-mini-btn" id="tr-clear-history-btn" style="display:none;">${I.trash}<span>Clear all</span></button>
            </div>
            <div class="tr-scroll">
              <div id="tr-history-content"></div>
            </div>
          </section>
        </main>

        <div class="tr-toast" id="tr-toast"></div>
      </aside>
    `;
  }

  function cacheElements(root) {
    const q = (id) => root.getElementById ? root.getElementById(id) : root.querySelector(`#${id}`);
    el = {
      root,
      launcher: q("tr-launcher"),
      launcherDot: q("tr-launcher-dot"),
      drawer: q("tr-drawer"),
      resize: q("tr-resize"),
      backendPill: q("tr-backend-pill"),
      backendLabel: q("tr-backend-label"),
      themeBtn: q("tr-theme-btn"),
      settingsBtn: q("tr-settings-btn"),
      closeBtn: q("tr-close-btn"),
      settingsPanel: q("tr-settings-panel"),
      apiInput: q("tr-api-input"),
      connFeedback: q("tr-conn-feedback"),
      saveSettingsBtn: q("tr-save-settings-btn"),
      defaultLang: q("tr-default-lang"),
      copyCmdSettings: q("tr-copy-cmd-settings"),
      videoThumb: q("tr-video-thumb"),
      videoTitle: q("tr-video-title"),
      videoChannel: q("tr-video-channel"),
      indexBadge: q("tr-index-badge"),
      langSelect: q("tr-lang-select"),
      indexBtn: q("tr-index-btn"),
      indexBtnLabel: q("tr-index-btn-label"),
      indexProgress: q("tr-index-progress"),
      banner: q("tr-banner"),
      bannerText: q("tr-banner-text"),
      bannerExtra: q("tr-banner-extra"),
      copyCmdBanner: q("tr-copy-cmd-banner"),
      retryBtn: q("tr-retry-btn"),
      dismissBanner: q("tr-dismiss-banner"),
      tabs: Array.from(root.querySelectorAll(".tr-tab")),
      panels: Array.from(root.querySelectorAll(".tr-panel")),
      chatToolbar: q("tr-chat-toolbar"),
      msgCount: q("tr-msg-count"),
      clearChatBtn: q("tr-clear-chat-btn"),
      chatScroll: q("tr-chat-scroll"),
      chatContent: q("tr-chat-content"),
      input: q("tr-input"),
      sendBtn: q("tr-send-btn"),
      transcriptSearch: q("tr-transcript-search"),
      transcriptMeta: q("tr-transcript-meta"),
      followBtn: q("tr-follow-btn"),
      refreshTranscriptBtn: q("tr-refresh-transcript-btn"),
      copyTranscriptBtn: q("tr-copy-transcript-btn"),
      transcriptScroll: q("tr-transcript-scroll"),
      transcriptContent: q("tr-transcript-content"),
      historyCount: q("tr-history-count"),
      clearHistoryBtn: q("tr-clear-history-btn"),
      historyContent: q("tr-history-content"),
      toast: q("tr-toast")
    };
  }

  function populateLanguages() {
    [el.langSelect, el.defaultLang].forEach((sel) => {
      sel.textContent = "";
      U.LANGUAGES.forEach((lang) => {
        const opt = document.createElement("option");
        opt.value = lang.code;
        opt.textContent = lang.label;
        sel.appendChild(opt);
      });
    });
  }

  // ---------- Events ----------
  function bindEvents() {
    el.launcher.addEventListener("click", () => toggleDrawer(true));
    el.closeBtn.addEventListener("click", () => toggleDrawer(false));

    el.themeBtn.addEventListener("click", async () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      applyTheme();
      await U.sendMessage({ type: "SAVE_SETTINGS", settings: { theme: state.settings.theme } });
    });

    el.settingsBtn.addEventListener("click", () => {
      state.settingsOpen = !state.settingsOpen;
      el.settingsPanel.classList.toggle("tr-open", state.settingsOpen);
      el.settingsBtn.classList.toggle("tr-active", state.settingsOpen);
      if (state.settingsOpen) {
        el.apiInput.value = state.settings.apiBaseUrl;
        el.defaultLang.value = state.settings.defaultLanguage;
        el.connFeedback.textContent = "";
      }
    });

    el.saveSettingsBtn.addEventListener("click", handleSaveSettings);
    el.defaultLang.addEventListener("change", async () => {
      state.settings.defaultLanguage = el.defaultLang.value;
      await U.sendMessage({ type: "SAVE_SETTINGS", settings: { defaultLanguage: state.settings.defaultLanguage } });
      showToast(`Default language saved`);
    });

    [el.copyCmdSettings, el.copyCmdBanner].forEach((btn) => {
      btn.addEventListener("click", async () => {
        await U.copyToClipboard(START_CMD);
        showToast("Command copied!");
      });
    });

    el.langSelect.addEventListener("change", () => {
      state.selectedLanguage = el.langSelect.value;
      renderIndexControls();
      if (state.activeTab === "transcript") {
        loadTranscript(true);
      }
    });

    el.indexBtn.addEventListener("click", () => {
      const shouldForce = Boolean(state.indexInfo.indexed);
      indexCurrentVideo({ force: shouldForce });
    });

    el.retryBtn.addEventListener("click", async () => {
      hideBanner();
      await checkBackendHealth();
      if (state.video) {
        await checkVideoStatus();
        if (state.activeTab === "transcript" && !state.transcript) {
          loadTranscript(false);
        }
      }
    });

    el.dismissBanner.addEventListener("click", hideBanner);

    el.tabs.forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    el.input.addEventListener("input", () => {
      autoResizeTextarea();
      el.sendBtn.disabled = !el.input.value.trim() || state.isAsking || state.isIndexing;
    });

    el.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!el.sendBtn.disabled) {
          handleAsk(el.input.value);
        }
      }
    });

    el.sendBtn.addEventListener("click", () => handleAsk(el.input.value));

    el.clearChatBtn.addEventListener("click", async () => {
      if (!state.video) return;
      state.messages = [];
      await U.sendMessage({ type: "DELETE_CHAT", videoId: state.video.videoId });
      renderChat();
      loadHistory();
      showToast("Chat cleared");
    });

    el.transcriptSearch.addEventListener("input", (e) => {
      state.transcriptSearch = e.target.value;
      renderTranscript();
    });

    el.followBtn.addEventListener("click", async () => {
      state.settings.autoFollowTranscript = !state.settings.autoFollowTranscript;
      el.followBtn.classList.toggle("tr-on", state.settings.autoFollowTranscript);
      await U.sendMessage({
        type: "SAVE_SETTINGS",
        settings: { autoFollowTranscript: state.settings.autoFollowTranscript }
      });
    });

    el.refreshTranscriptBtn.addEventListener("click", () => loadTranscript(true));

    el.copyTranscriptBtn.addEventListener("click", async () => {
      if (!state.transcript?.transcript?.length) return;
      const text = state.transcript.transcript
        .map((c) => `[${U.formatTime(c.start)}] ${c.text}`)
        .join("\n");
      await U.copyToClipboard(text);
      showToast("Transcript copied!");
    });

    el.clearHistoryBtn.addEventListener("click", async () => {
      await U.sendMessage({ type: "CLEAR_ALL_CHATS" });
      state.history = [];
      renderHistory();
      showToast("All history cleared");
    });

    // Prevent YouTube keyboard shortcuts (Space, k, j, l, f, m, c, 0-9, arrows)
    // from firing while typing inside any Shadow DOM input/textarea/select.
    // Shadow DOM retargets e.target to the host DIV, which fools YouTube's input check.
    const blockYouTubeShortcuts = (e) => {
      const path = e.composedPath ? e.composedPath() : [];
      const target = path[0] || e.target;
      const tag = target?.tagName;
      const isField =
        tag === "TEXTAREA" ||
        tag === "INPUT" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);

      if (!isField) return;

      // Allow Alt+Y shortcut to still toggle the drawer
      if (e.altKey && (e.key === "y" || e.key === "Y")) {
        return;
      }

      // Handle Escape locally inside inputs before stopping propagation
      if (e.key === "Escape") {
        if (e.type === "keydown") {
          if (state.settingsOpen) {
            state.settingsOpen = false;
            el.settingsPanel.classList.remove("tr-open");
            el.settingsBtn.classList.remove("tr-active");
          } else if (state.isOpen) {
            toggleDrawer(false);
          }
        }
        e.stopPropagation();
        return;
      }

      e.stopPropagation();
    };

    ["keydown", "keypress", "keyup"].forEach((evtName) => {
      el.drawer.addEventListener(evtName, blockYouTubeShortcuts);
    });

    // Global keyboard shortcut: Alt+Y toggles drawer, Esc closes
    window.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "y" || e.key === "Y")) {
        if (U.extractVideoInfo()) {
          e.preventDefault();
          toggleDrawer();
        }
      } else if (e.key === "Escape" && state.isOpen) {
        if (state.settingsOpen) {
          state.settingsOpen = false;
          el.settingsPanel.classList.remove("tr-open");
          el.settingsBtn.classList.remove("tr-active");
        } else {
          toggleDrawer(false);
        }
      }
    });

    // Smooth Drag-to-Resize
    let isDragging = false;
    el.resize.addEventListener("mousedown", (e) => {
      e.preventDefault();
      isDragging = true;
      el.resize.classList.add("tr-dragging");
      el.drawer.style.transition = "none";

      const onMove = (ev) => {
        if (!isDragging) return;
        const width = Math.max(340, Math.min(640, window.innerWidth - ev.clientX - 10));
        state.settings.drawerWidth = width;
        applyDrawerWidth();
      };

      const onUp = () => {
        isDragging = false;
        el.resize.classList.remove("tr-dragging");
        el.drawer.style.transition = "";
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        U.sendMessage({ type: "SAVE_SETTINGS", settings: { drawerWidth: state.settings.drawerWidth } });
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  }

  // ---------- UI Helpers ----------
  function applyTheme() {
    const isLight = state.settings.theme === "light";
    el.root.classList.toggle("tr-light", isLight);
    el.themeBtn.innerHTML = isLight ? I.moon : I.sun;
    el.themeBtn.title = isLight ? "Switch to dark theme" : "Switch to light theme";
  }

  function applyDrawerWidth() {
    el.root.style.setProperty("--tr-drawer-width", `${state.settings.drawerWidth || 420}px`);
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("tr-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("tr-show"), 2000);
  }

  function showBanner(text, isOffline = false) {
    state.bannerError = text;
    state.bannerOffline = isOffline;
    el.bannerText.textContent = text;
    el.bannerExtra.style.display = isOffline ? "block" : "none";
    el.banner.classList.add("tr-show");
  }

  function hideBanner() {
    state.bannerError = null;
    state.bannerOffline = false;
    el.banner.classList.remove("tr-show");
  }

  function autoResizeTextarea() {
    el.input.style.height = "auto";
    el.input.style.height = `${Math.min(el.input.scrollHeight, 112)}px`;
  }

  function toggleDrawer(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !state.isOpen;
    state.isOpen = next;
    el.drawer.classList.toggle("tr-open", next);
    el.launcher.classList.toggle("tr-hidden", next);

    if (next) {
      checkBackendHealth();
      if (state.video) {
        refreshVideoTitle();
        checkVideoStatus();
        if (state.activeTab === "transcript" && !state.transcript) {
          loadTranscript(false);
        }
        if (state.activeTab === "history") {
          loadHistory();
        }
      }
      startTranscriptSync();
      setTimeout(() => el.input?.focus(), 260);
    } else {
      stopTranscriptSync();
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    el.tabs.forEach((t) => t.classList.toggle("tr-active", t.dataset.tab === tabName));
    el.panels.forEach((p) => p.classList.toggle("tr-active", p.dataset.panel === tabName));

    if (tabName === "transcript") {
      if (!state.transcript && state.video) loadTranscript(false);
      startTranscriptSync();
    } else if (tabName === "history") {
      loadHistory();
      stopTranscriptSync();
    } else {
      stopTranscriptSync();
    }
  }

  function jumpToTimestamp(seconds) {
    const ok = U.seekYouTubeVideo(seconds);
    if (ok) {
      showToast(`Jumped to ${U.formatTime(seconds)}`);
    } else {
      showToast("Video player not found");
    }
  }

  // ---------- Settings ----------
  async function loadSettings() {
    const res = await U.sendMessage({ type: "GET_SETTINGS" });
    if (res.ok && res.data) {
      state.settings = { ...state.settings, ...res.data };
      state.selectedLanguage = state.settings.defaultLanguage || "auto";
      el.langSelect.value = state.selectedLanguage;
      el.defaultLang.value = state.settings.defaultLanguage || "auto";
      el.followBtn.classList.toggle("tr-on", state.settings.autoFollowTranscript !== false);
      applyTheme();
      applyDrawerWidth();
    }
  }

  async function handleSaveSettings() {
    const rawUrl = el.apiInput.value.trim().replace(/\/+$/, "");
    if (!rawUrl) {
      el.connFeedback.textContent = "Enter a valid URL";
      return;
    }
    el.saveSettingsBtn.disabled = true;
    el.connFeedback.textContent = "Testing…";

    const test = await U.sendMessage({
      type: "API_REQUEST",
      path: "/health",
      method: "GET",
      baseUrl: rawUrl,
      timeoutMs: 6000
    });

    await U.sendMessage({ type: "SAVE_SETTINGS", settings: { apiBaseUrl: rawUrl } });
    state.settings.apiBaseUrl = rawUrl;
    el.saveSettingsBtn.disabled = false;

    if (test.ok) {
      setBackendStatus("online");
      hideBanner();
      el.connFeedback.textContent = "Connected ✓";
      el.connFeedback.style.color = "var(--tr-success)";
      showToast("Backend connected!");
      if (state.video) checkVideoStatus();
    } else {
      setBackendStatus("offline");
      el.connFeedback.textContent = "Offline";
      el.connFeedback.style.color = "var(--tr-danger)";
      showBanner(test.error || "Unable to reach backend.", Boolean(test.offline));
    }
  }

  // ---------- Backend Health & Video Status ----------
  function setBackendStatus(status) {
    state.backendStatus = status;
    el.backendPill.classList.remove("tr-is-online", "tr-is-offline");
    if (status === "online") {
      el.backendPill.classList.add("tr-is-online");
      el.backendLabel.textContent = "Online";
    } else if (status === "offline") {
      el.backendPill.classList.add("tr-is-offline");
      el.backendLabel.textContent = "Offline";
    } else {
      el.backendLabel.textContent = "Checking";
    }
    el.launcherDot.classList.toggle("tr-online", status === "online" && state.indexInfo.indexed);
  }

  async function checkBackendHealth() {
    setBackendStatus("checking");
    const res = await U.sendMessage({
      type: "API_REQUEST",
      path: "/health",
      method: "GET",
      timeoutMs: 5000
    });
    if (res.ok) {
      setBackendStatus("online");
      if (state.bannerOffline) hideBanner();
    } else {
      setBackendStatus("offline");
      if (state.isOpen) {
        showBanner(res.error || "Backend server is not running.", true);
      }
    }
    return res.ok;
  }

  async function checkVideoStatus() {
    if (!state.video) return;
    const videoId = state.video.videoId;
    const res = await U.sendMessage({
      type: "API_REQUEST",
      path: `/status?url=${encodeURIComponent(state.video.url)}`,
      method: "GET",
      timeoutMs: 8000
    });
    if (!state.video || state.video.videoId !== videoId) return;

    if (res.ok && res.data) {
      state.indexInfo = res.data;
      setBackendStatus("online");
    } else if (res.offline) {
      setBackendStatus("offline");
    }
    renderIndexControls();
  }

  function refreshVideoTitle() {
    const info = U.extractVideoInfo();
    if (!info || !state.video || info.videoId !== state.video.videoId) return;
    state.video.title = info.title;
    state.video.channel = info.channel;
    el.videoTitle.textContent = info.title;
    el.videoChannel.textContent = info.channel ? `· ${info.channel}` : "";
  }

  function renderVideoCard() {
    if (!state.video) return;
    el.videoThumb.src = state.video.thumbnail;
    el.videoTitle.textContent = state.video.title;
    el.videoChannel.textContent = state.video.channel ? `· ${state.video.channel}` : "";
    renderIndexControls();
  }

  function renderIndexControls() {
    const badge = el.indexBadge;
    badge.classList.remove("tr-ready", "tr-indexing");

    if (state.isIndexing) {
      badge.classList.add("tr-indexing");
      badge.textContent = state.indexingText || "Indexing…";
      el.indexProgress.classList.add("tr-show");
      el.indexBtn.disabled = true;
      el.indexBtnLabel.textContent = "Indexing…";
    } else if (state.indexInfo.indexed) {
      badge.classList.add("tr-ready");
      const parts = ["Ready"];
      if (state.indexInfo.chunks_count) parts.push(`${state.indexInfo.chunks_count} chunks`);
      if (state.indexInfo.language_code) parts.push(state.indexInfo.language_code.toUpperCase());
      if (state.indexInfo.translation_applied) parts.push("Translated");
      badge.textContent = parts.join(" · ");
      el.indexProgress.classList.remove("tr-show");
      el.indexBtn.disabled = false;

      const wantsDifferentLang =
        state.selectedLanguage !== "auto" &&
        state.indexInfo.language_code &&
        !state.indexInfo.language_code.startsWith(state.selectedLanguage.split("-")[0]);
      el.indexBtnLabel.textContent = wantsDifferentLang ? `Translate & Index` : "Re-index";
    } else {
      badge.textContent = "Not indexed";
      el.indexProgress.classList.remove("tr-show");
      el.indexBtn.disabled = false;
      el.indexBtnLabel.textContent = state.selectedLanguage !== "auto" ? "Translate & Index" : "Index Video";
    }

    el.launcherDot.classList.toggle("tr-online", state.backendStatus === "online" && Boolean(state.indexInfo.indexed));
  }

  // ---------- Indexing ----------
  async function indexCurrentVideo({ force = false, silentToast = false } = {}) {
    if (!state.video || state.isIndexing) return false;
    const videoId = state.video.videoId;
    state.isIndexing = true;
    state.indexingText =
      state.selectedLanguage !== "auto" ? "Translating & embedding…" : "Building embeddings…";
    hideBanner();
    renderIndexControls();
    el.sendBtn.disabled = true;

    const res = await U.sendMessage({
      type: "API_REQUEST",
      path: "/index",
      method: "POST",
      body: {
        url: state.video.url,
        language: state.selectedLanguage !== "auto" ? state.selectedLanguage : null,
        force
      },
      timeoutMs: 180000
    });

    state.isIndexing = false;
    el.sendBtn.disabled = !el.input.value.trim() || state.isAsking;

    if (!state.video || state.video.videoId !== videoId) return false;

    if (res.ok && res.data) {
      state.indexInfo = { ...res.data, indexed: true };
      setBackendStatus("online");
      renderIndexControls();
      if (!silentToast) {
        const msg = res.data.already_indexed
          ? "Video already indexed!"
          : `Indexed ${res.data.chunks_count || ""} chunks ✓`;
        showToast(msg);
      }
      return true;
    }

    renderIndexControls();
    if (res.offline) setBackendStatus("offline");
    showBanner(res.error || "Unable to index video.", Boolean(res.offline));
    return false;
  }

  // ---------- Chat ----------
  async function loadCurrentChat() {
    if (!state.video) return;
    const res = await U.sendMessage({ type: "GET_CHAT", videoId: state.video.videoId });
    state.messages = res.ok && res.data?.messages ? res.data.messages : [];
    renderChat();
  }

  async function persistCurrentChat() {
    if (!state.video) return;
    await U.sendMessage({
      type: "SAVE_CHAT",
      videoId: state.video.videoId,
      payload: {
        title: state.video.title,
        channel: state.video.channel,
        thumbnail: state.video.thumbnail,
        url: state.video.url,
        language: state.selectedLanguage,
        messages: state.messages
      }
    });
  }

  async function handleAsk(rawQuestion) {
    const question = String(rawQuestion || "").trim();
    if (!question || !state.video || state.isAsking || state.isIndexing) return;

    const videoSnapshot = state.video;
    el.input.value = "";
    autoResizeTextarea();
    el.sendBtn.disabled = true;
    hideBanner();

    if (state.activeTab !== "chat") switchTab("chat");

    state.messages.push({ role: "user", content: question, ts: Date.now() });
    state.isAsking = true;
    state.askingStage = state.indexInfo.indexed
      ? "Searching transcript & thinking…"
      : "Indexing video captions first…";
    renderChat(true);

    // Auto-index transparently if not indexed yet
    if (!state.indexInfo.indexed) {
      const ok = await indexCurrentVideo({ force: false, silentToast: true });
      if (!ok) {
        state.isAsking = false;
        state.messages.push({
          role: "assistant",
          error: true,
          content: state.bannerError || "Could not index this video before answering.",
          ts: Date.now()
        });
        renderChat(true);
        el.sendBtn.disabled = !el.input.value.trim();
        return;
      }
      state.askingStage = "Searching transcript & generating answer…";
      renderChat(true);
    }

    const res = await U.sendMessage({
      type: "API_REQUEST",
      path: "/ask",
      method: "POST",
      body: {
        url: videoSnapshot.url,
        question,
        language: state.selectedLanguage !== "auto" ? state.selectedLanguage : null,
        auto_index: true
      },
      timeoutMs: 120000
    });

    state.isAsking = false;
    el.sendBtn.disabled = !el.input.value.trim();

    if (!state.video || state.video.videoId !== videoSnapshot.videoId) return;

    if (res.ok && res.data) {
      setBackendStatus("online");
      state.messages.push({
        role: "assistant",
        content: res.data.answer || "No answer returned.",
        sources: Array.isArray(res.data.sources) ? res.data.sources : [],
        question,
        ts: Date.now()
      });
      await persistCurrentChat();
    } else {
      if (res.offline) {
        setBackendStatus("offline");
        showBanner(res.error || "Backend is offline.", true);
      }
      state.messages.push({
        role: "assistant",
        error: true,
        content: res.error || "Failed to generate an answer. Please try again.",
        question,
        ts: Date.now()
      });
    }

    renderChat(true);
  }

  function renderChat(scrollToBottom = false) {
    const container = el.chatContent;
    container.textContent = "";

    const hasMessages = state.messages.length > 0;
    el.chatToolbar.style.display = hasMessages ? "flex" : "none";
    el.msgCount.textContent = `${state.messages.length} message${state.messages.length === 1 ? "" : "s"}`;

    if (!hasMessages && !state.isAsking) {
      const welcome = document.createElement("div");
      welcome.className = "tr-welcome";

      const orb = document.createElement("div");
      orb.className = "tr-orb";
      orb.innerHTML = I.sparkles;

      const h3 = document.createElement("h3");
      h3.textContent = "Ask anything about this video";

      const starters = document.createElement("div");
      starters.className = "tr-starters";

      U.STARTER_PROMPTS.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tr-starter";
        btn.innerHTML = `<span class="tr-starter-icon">${I[item.icon] || I.sparkles}</span><span class="tr-starter-label"></span>`;
        btn.querySelector(".tr-starter-label").textContent = item.label;
        btn.addEventListener("click", () => handleAsk(item.prompt));
        starters.appendChild(btn);
      });

      welcome.append(orb, h3, starters);
      container.appendChild(welcome);
      return;
    }

    const list = document.createElement("div");
    list.className = "tr-messages";

    state.messages.forEach((msg) => {
      const wrap = document.createElement("div");
      wrap.className = `tr-msg tr-msg-${msg.role}`;

      if (msg.role === "user") {
        const bubble = document.createElement("div");
        bubble.className = "tr-bubble-user";
        bubble.textContent = msg.content;
        wrap.appendChild(bubble);
      } else {
        const head = document.createElement("div");
        head.className = "tr-msg-head";
        head.innerHTML = `<span class="tr-avatar-ai">${I.sparkles}</span><span>TubeRAG AI</span>`;

        const bubble = document.createElement("div");
        bubble.className = `tr-bubble-ai${msg.error ? " tr-bubble-error" : ""}`;
        bubble.appendChild(U.renderSafeMarkdown(msg.content, jumpToTimestamp));

        wrap.append(head, bubble);

        // Sources accordion
        if (Array.isArray(msg.sources) && msg.sources.length > 0) {
          const box = document.createElement("div");
          box.className = "tr-sources-box";

          const toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "tr-sources-toggle";
          const labelSpan = document.createElement("span");
          labelSpan.textContent = `View ${msg.sources.length} transcript source${msg.sources.length === 1 ? "" : "s"}`;
          const chev = document.createElement("span");
          chev.innerHTML = I.chevron;
          toggle.append(labelSpan, chev);
          toggle.addEventListener("click", () => box.classList.toggle("tr-open"));

          const sList = document.createElement("div");
          sList.className = "tr-sources-list";

          msg.sources.forEach((src) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "tr-source-item";

            const time = document.createElement("span");
            time.className = "tr-source-time";
            time.innerHTML = `${I.play}`;
            time.appendChild(
              document.createTextNode(`${U.formatTime(src.start)} – ${U.formatTime(src.end)}`)
            );

            const txt = document.createElement("span");
            txt.className = "tr-source-text";
            txt.textContent = src.text;

            item.append(time, txt);
            item.addEventListener("click", () => jumpToTimestamp(src.start));
            sList.appendChild(item);
          });

          box.append(toggle, sList);
          wrap.appendChild(box);
        }

        // Actions row
        const footer = document.createElement("div");
        footer.className = "tr-msg-footer";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "tr-mini-btn";
        copyBtn.innerHTML = `${I.copy}<span>Copy</span>`;
        copyBtn.addEventListener("click", async () => {
          await U.copyToClipboard(msg.content);
          copyBtn.innerHTML = `${I.check}<span>Copied</span>`;
          setTimeout(() => {
            copyBtn.innerHTML = `${I.copy}<span>Copy</span>`;
          }, 1500);
        });
        footer.appendChild(copyBtn);

        if (msg.question && !state.isAsking) {
          const regenBtn = document.createElement("button");
          regenBtn.type = "button";
          regenBtn.className = "tr-mini-btn";
          regenBtn.innerHTML = `${I.refresh}<span>Retry</span>`;
          regenBtn.addEventListener("click", () => handleAsk(msg.question));
          footer.appendChild(regenBtn);
        }

        wrap.appendChild(footer);
      }

      list.appendChild(wrap);
    });

    if (state.isAsking) {
      const loader = document.createElement("div");
      loader.className = "tr-msg tr-msg-assistant";
      loader.innerHTML = `
        <div class="tr-msg-head"><span class="tr-avatar-ai">${I.sparkles}</span><span>TubeRAG AI</span></div>
        <div class="tr-thinking">
          <span class="tr-dots"><span></span><span></span><span></span></span>
          <span id="tr-asking-stage"></span>
        </div>
      `;
      loader.querySelector("#tr-asking-stage").textContent = state.askingStage || "Thinking…";
      list.appendChild(loader);
    }

    container.appendChild(list);

    if (scrollToBottom) {
      requestAnimationFrame(() => {
        el.chatScroll.scrollTop = el.chatScroll.scrollHeight;
      });
    }
  }

  // ---------- Transcript ----------
  async function loadTranscript(forceReload = false) {
    if (!state.video || state.transcriptLoading) return;
    if (state.transcript && !forceReload && state.transcriptLanguage === state.selectedLanguage) {
      renderTranscript();
      return;
    }

    const videoId = state.video.videoId;
    const targetLang = state.selectedLanguage;
    state.transcriptLoading = true;
    state.transcriptError = null;
    renderTranscript();

    const path =
      targetLang && targetLang !== "auto"
        ? `/transcript/translate?url=${encodeURIComponent(state.video.url)}&language=${encodeURIComponent(targetLang)}`
        : `/transcript?url=${encodeURIComponent(state.video.url)}`;

    const res = await U.sendMessage({
      type: "API_REQUEST",
      path,
      method: "GET",
      timeoutMs: 45000
    });

    state.transcriptLoading = false;
    if (!state.video || state.video.videoId !== videoId) return;

    if (res.ok && res.data && res.data.success !== false) {
      state.transcript = res.data;
      state.transcriptLanguage = targetLang;
      setBackendStatus("online");
    } else {
      state.transcript = null;
      state.transcriptError = res.data?.message || res.error || "No transcript available for this video.";
      if (res.offline) setBackendStatus("offline");
    }

    renderTranscript();
  }

  function highlightMatches(parent, text, query) {
    if (!query) {
      parent.textContent = text;
      return;
    }
    const lower = text.toLowerCase();
    const qLower = query.toLowerCase();
    let idx = 0;
    let found;
    while ((found = lower.indexOf(qLower, idx)) !== -1) {
      if (found > idx) {
        parent.appendChild(document.createTextNode(text.slice(idx, found)));
      }
      const mark = document.createElement("span");
      mark.className = "tr-highlight";
      mark.textContent = text.slice(found, found + query.length);
      parent.appendChild(mark);
      idx = found + query.length;
    }
    if (idx < text.length) {
      parent.appendChild(document.createTextNode(text.slice(idx)));
    }
  }

  function renderTranscript() {
    const container = el.transcriptContent;
    container.textContent = "";

    if (state.transcriptLoading) {
      for (let i = 0; i < 8; i++) {
        const sk = document.createElement("div");
        sk.className = "tr-skeleton";
        sk.style.width = `${65 + ((i * 19) % 32)}%`;
        container.appendChild(sk);
      }
      el.transcriptMeta.textContent = "Loading subtitles…";
      return;
    }

    if (state.transcriptError || !state.transcript?.transcript?.length) {
      const empty = document.createElement("div");
      empty.className = "tr-empty-box";
      empty.textContent = state.transcriptError || "No subtitles found for this video.";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tr-btn";
      btn.innerHTML = `${I.refresh}<span>Try again</span>`;
      btn.addEventListener("click", () => loadTranscript(true));
      empty.appendChild(btn);
      container.appendChild(empty);
      el.transcriptMeta.textContent = "Unavailable";
      return;
    }

    const query = state.transcriptSearch.trim();
    const items = state.transcript.transcript;
    const filtered = query
      ? items.filter((c) => c.text.toLowerCase().includes(query.toLowerCase()))
      : items;

    const langBadge = state.transcript.language_code?.toUpperCase() || "";
    const genTag = state.transcript.is_generated ? "Auto" : "Manual";
    el.transcriptMeta.textContent = query
      ? `${filtered.length} of ${items.length} lines · ${langBadge}`
      : `${items.length} lines · ${langBadge} (${genTag})`;

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "tr-empty-box";
      empty.textContent = `No caption matches for "${query}"`;
      container.appendChild(empty);
      return;
    }

    const list = document.createElement("div");
    list.className = "tr-cue-list";

    filtered.forEach((cue) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "tr-cue";
      row.dataset.start = String(cue.start);
      row.dataset.end = String(cue.end);

      const time = document.createElement("span");
      time.className = "tr-cue-time";
      time.textContent = U.formatTime(cue.start);

      const text = document.createElement("span");
      highlightMatches(text, cue.text, query);

      row.append(time, text);
      row.addEventListener("click", () => jumpToTimestamp(cue.start));
      list.appendChild(row);
    });

    container.appendChild(list);
  }

  function startTranscriptSync() {
    stopTranscriptSync();
    syncTimer = setInterval(() => {
      if (!state.isOpen || state.activeTab !== "transcript" || !state.transcript?.transcript?.length) return;
      const now = U.getCurrentVideoTime();
      const rows = el.transcriptContent.querySelectorAll(".tr-cue");
      let activeRow = null;
      rows.forEach((row) => {
        const s = Number(row.dataset.start);
        const e = Number(row.dataset.end);
        const isCurrent = now >= s && now < e + 0.15;
        row.classList.toggle("tr-current", isCurrent);
        if (isCurrent) activeRow = row;
      });
      if (activeRow && state.settings.autoFollowTranscript && !state.transcriptSearch.trim()) {
        const scroller = el.transcriptScroll;
        const rTop = activeRow.offsetTop;
        const viewTop = scroller.scrollTop;
        const viewBottom = viewTop + scroller.clientHeight;
        if (rTop < viewTop + 30 || rTop > viewBottom - 70) {
          scroller.scrollTo({ top: Math.max(0, rTop - scroller.clientHeight * 0.35), behavior: "smooth" });
        }
      }
    }, 450);
  }

  function stopTranscriptSync() {
    if (syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
  }

  // ---------- History ----------
  async function loadHistory() {
    const res = await U.sendMessage({ type: "LIST_CHATS" });
    state.history = res.ok && Array.isArray(res.data) ? res.data : [];
    renderHistory();
  }

  function renderHistory() {
    const container = el.historyContent;
    container.textContent = "";

    el.clearHistoryBtn.style.display = state.history.length ? "inline-flex" : "none";
    el.historyCount.textContent = state.history.length
      ? `${state.history.length} saved video${state.history.length === 1 ? "" : "s"}`
      : "Saved video chats";

    if (!state.history.length) {
      const empty = document.createElement("div");
      empty.className = "tr-empty-box";
      empty.textContent = "Your video conversations will automatically be saved here so you can revisit them anytime.";
      container.appendChild(empty);
      return;
    }

    const list = document.createElement("div");
    list.className = "tr-history-list";

    state.history.forEach((item) => {
      const card = document.createElement("div");
      const isCurrent = state.video?.videoId === item.videoId;
      card.className = `tr-history-card${isCurrent ? " tr-current-video" : ""}`;

      const thumb = document.createElement("img");
      thumb.className = "tr-history-thumb";
      thumb.src = item.thumbnail || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;
      thumb.alt = "";

      const meta = document.createElement("div");
      meta.className = "tr-history-meta";

      const title = document.createElement("div");
      title.className = "tr-history-title";
      title.textContent = item.title || item.videoId;

      const sub = document.createElement("div");
      sub.className = "tr-history-sub";
      const count = item.messages?.length || 0;
      sub.textContent = `${count} msg${count === 1 ? "" : "s"} · ${U.formatRelativeTime(item.updatedAt)}`;

      meta.append(title, sub);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "tr-icon-btn";
      delBtn.style.width = "26px";
      delBtn.style.height = "26px";
      delBtn.title = "Delete chat";
      delBtn.innerHTML = I.trash;
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await U.sendMessage({ type: "DELETE_CHAT", videoId: item.videoId });
        if (state.video?.videoId === item.videoId) {
          state.messages = [];
          renderChat();
        }
        loadHistory();
      });

      card.append(thumb, meta, delBtn);
      card.addEventListener("click", () => {
        if (isCurrent) {
          switchTab("chat");
        } else {
          window.location.href = item.url || `https://www.youtube.com/watch?v=${item.videoId}`;
        }
      });

      list.appendChild(card);
    });

    container.appendChild(list);
  }

  // ---------- Navigation Sync ----------
  async function handleRouteChange() {
    const info = U.extractVideoInfo();

    if (!info) {
      if (el?.root) {
        el.launcher.classList.add("tr-hidden");
        if (state.isOpen) toggleDrawer(false);
      }
      state.video = null;
      return;
    }

    el.launcher.classList.toggle("tr-hidden", state.isOpen);

    const isNewVideo = !state.video || state.video.videoId !== info.videoId;
    state.video = info;

    if (isNewVideo) {
      state.indexInfo = { indexed: false };
      state.transcript = null;
      state.transcriptError = null;
      state.transcriptLanguage = null;
      state.transcriptSearch = "";
      el.transcriptSearch.value = "";
      renderVideoCard();
      await loadCurrentChat();
      checkVideoStatus();
      if (state.isOpen && state.activeTab === "transcript") {
        loadTranscript(false);
      }
      // Retry reading title after YouTube finishes hydrating metadata
      setTimeout(refreshVideoTitle, 800);
      setTimeout(refreshVideoTitle, 2000);
    } else {
      refreshVideoTitle();
    }
  }

  // Listen to Popup commands
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "TOGGLE_DRAWER") {
      if (U.extractVideoInfo()) {
        toggleDrawer();
        sendResponse({ ok: true, isOpen: state.isOpen });
      } else {
        sendResponse({ ok: false, error: "Open a YouTube video first." });
      }
      return;
    }
    if (message?.type === "OPEN_DRAWER") {
      if (U.extractVideoInfo()) {
        toggleDrawer(true);
        if (message.tab) switchTab(message.tab);
        sendResponse({ ok: true });
      } else {
        sendResponse({ ok: false, error: "Open a YouTube video first." });
      }
      return;
    }
    if (message?.type === "GET_PAGE_VIDEO") {
      sendResponse({ ok: true, video: U.extractVideoInfo(), isOpen: state.isOpen });
      return;
    }
  });

  // Boot!
  async function init() {
    mount();
    await loadSettings();
    await handleRouteChange();
    checkBackendHealth();

    window.addEventListener("yt-navigate-finish", () => setTimeout(handleRouteChange, 120));
    window.addEventListener("popstate", () => setTimeout(handleRouteChange, 120));

    // Lightweight SPA fallback check
    setInterval(() => {
      if (location.href !== state.lastUrl) {
        state.lastUrl = location.href;
        handleRouteChange();
      }
    }, 900);
  }

  init();
})();
