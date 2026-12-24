// TubeRAG — Shared Content Script Utilities

(() => {
  if (window.TubeRAGUtils) return;

  const LANGUAGES = [
    { code: "auto", label: "Original (Auto)", short: "AUTO" },
    { code: "en", label: "English", short: "EN" },
    { code: "hi", label: "Hindi (हिन्दी)", short: "HI" },
    { code: "es", label: "Spanish (Español)", short: "ES" },
    { code: "fr", label: "French (Français)", short: "FR" },
    { code: "de", label: "German (Deutsch)", short: "DE" },
    { code: "pt", label: "Portuguese", short: "PT" },
    { code: "it", label: "Italian (Italiano)", short: "IT" },
    { code: "ja", label: "Japanese (日本語)", short: "JA" },
    { code: "ko", label: "Korean (한국어)", short: "KO" },
    { code: "ar", label: "Arabic (العربية)", short: "AR" },
    { code: "ru", label: "Russian (Русский)", short: "RU" },
    { code: "zh-Hans", label: "Chinese (中文)", short: "ZH" }
  ];

  const STARTER_PROMPTS = [
    { icon: "sparkles", label: "Summarize this video", prompt: "Give me a clear, concise summary of this video with key timestamps." },
    { icon: "list", label: "Key takeaways", prompt: "What are the top 5 key takeaways from this video? Include timestamps." },
    { icon: "clock", label: "Important moments", prompt: "Break down the main topics covered in this video in chronological order with timestamps." },
    { icon: "bulb", label: "Explain simply", prompt: "Explain the main concept of this video in simple terms with examples from the transcript." }
  ];

  const SVG_ICONS = {
    logo: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 7.1c0-.95 1.04-1.53 1.85-1.03l7.35 4.55a1.2 1.2 0 0 1 0 2.04l-7.35 4.55c-.81.5-1.85-.08-1.85-1.03V7.1Z" fill="currentColor"/><path d="M19.2 3.2l.55 1.65L21.4 5.4l-1.65.55-.55 1.65-.55-1.65L17 5.4l1.65-.55.55-1.65Z" fill="#FFF6D6"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>`,
    send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.65.17 1.15.68 1.51 1H21a2 2 0 1 1 0 4h-.09c-.65.17-1.15.68-1.51 1Z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7Z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    transcript: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5M8 9h2"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`
  };

  function sendMessage(payload) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(payload, (response) => {
          if (chrome.runtime.lastError) {
            resolve({
              ok: false,
              error: "Extension updated. Please refresh this YouTube tab."
            });
            return;
          }
          resolve(response || { ok: false, error: "No response from extension background." });
        });
      } catch (_err) {
        resolve({
          ok: false,
          error: "Extension context invalidated. Please refresh this YouTube tab."
        });
      }
    });
  }

  function extractVideoInfo(href = window.location.href) {
    try {
      const url = new URL(href);
      let videoId = null;

      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else if (url.pathname.startsWith("/shorts/")) {
        videoId = url.pathname.split("/")[2];
      } else if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/")[2];
      }

      if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return null;
      }

      const titleEl =
        document.querySelector("ytd-watch-metadata h1 yt-formatted-string") ||
        document.querySelector("h1.ytd-watch-metadata") ||
        document.querySelector("ytd-reel-video-renderer[is-active] h2");
      const rawTitle = titleEl?.textContent?.trim() || document.title.replace(/\s*-\s*YouTube$/, "").trim() || "YouTube Video";

      const channelEl =
        document.querySelector("ytd-watch-metadata ytd-channel-name a") ||
        document.querySelector("#owner #channel-name a");
      const channel = channelEl?.textContent?.trim() || "";

      return {
        videoId,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        title: rawTitle,
        channel,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        isShorts: url.pathname.startsWith("/shorts/")
      };
    } catch (_e) {
      return null;
    }
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function formatRelativeTime(timestamp) {
    const diff = Date.now() - (timestamp || 0);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  }

  function getVideoElement() {
    return document.querySelector("video.html5-main-video") || document.querySelector("video");
  }

  function seekYouTubeVideo(seconds) {
    const video = getVideoElement();
    if (!video) return false;
    const target = Math.max(0, Number(seconds) || 0);
    video.currentTime = target;
    if (video.paused) {
      video.play().catch(() => {});
    }
    return true;
  }

  function getCurrentVideoTime() {
    const video = getVideoElement();
    return video ? video.currentTime : 0;
  }

  function parseTimestampToken(raw) {
    const secMatch = raw.match(/^(\d+)\s*(?:seconds?|secs?|s)$/i);
    if (secMatch) {
      return Number(secMatch[1]);
    }
    const clockMatch = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (clockMatch) {
      if (clockMatch[3] !== undefined) {
        return Number(clockMatch[1]) * 3600 + Number(clockMatch[2]) * 60 + Number(clockMatch[3]);
      }
      return Number(clockMatch[1]) * 60 + Number(clockMatch[2]);
    }
    return null;
  }

  function appendInlineWithFormatting(parent, text, onTimestampClick) {
    // Handles **bold**, *italic*, `code`, and timestamps like 01:23 / 1:02:03 / 120 seconds
    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*|\b\d{1,2}:\d{2}(?::\d{2})?\b|\b\d{1,5}\s*(?:seconds?|secs?)\b)/gi;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }

      const token = match[0];

      if (token.startsWith("**") && token.endsWith("**")) {
        const strong = document.createElement("strong");
        appendInlineWithFormatting(strong, token.slice(2, -2), onTimestampClick);
        parent.appendChild(strong);
      } else if (token.startsWith("`") && token.endsWith("`")) {
        const code = document.createElement("code");
        code.className = "tr-inline-code";
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      } else if (token.startsWith("*") && token.endsWith("*")) {
        const em = document.createElement("em");
        em.textContent = token.slice(1, -1);
        parent.appendChild(em);
      } else {
        const seconds = parseTimestampToken(token);
        if (seconds !== null && typeof onTimestampClick === "function") {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "tr-ts-chip";
          chip.title = `Jump video to ${formatTime(seconds)}`;
          chip.textContent = formatTime(seconds);
          chip.addEventListener("click", (e) => {
            e.stopPropagation();
            onTimestampClick(seconds);
          });
          parent.appendChild(chip);
        } else {
          parent.appendChild(document.createTextNode(token));
        }
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderSafeMarkdown(markdown, onTimestampClick) {
    const frag = document.createDocumentFragment();
    const text = String(markdown || "").replace(/\r\n/g, "\n").trim();
    if (!text) return frag;

    const lines = text.split("\n");
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (line.trim().startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        const pre = document.createElement("pre");
        pre.className = "tr-code-block";
        const code = document.createElement("code");
        code.textContent = codeLines.join("\n");
        pre.appendChild(code);
        frag.appendChild(pre);
        continue;
      }

      // Skip blank lines
      if (!line.trim()) {
        i++;
        continue;
      }

      // Headings
      const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        const h = document.createElement("h4");
        h.className = `tr-md-h tr-md-h${headingMatch[1].length}`;
        appendInlineWithFormatting(h, headingMatch[2].trim(), onTimestampClick);
        frag.appendChild(h);
        i++;
        continue;
      }

      // Unordered list
      if (/^\s*[-*•]\s+/.test(line)) {
        const ul = document.createElement("ul");
        ul.className = "tr-md-list";
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          const li = document.createElement("li");
          appendInlineWithFormatting(li, lines[i].replace(/^\s*[-*•]\s+/, ""), onTimestampClick);
          ul.appendChild(li);
          i++;
        }
        frag.appendChild(ul);
        continue;
      }

      // Ordered list
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const ol = document.createElement("ol");
        ol.className = "tr-md-list tr-md-ol";
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          const li = document.createElement("li");
          appendInlineWithFormatting(li, lines[i].replace(/^\s*\d+[.)]\s+/, ""), onTimestampClick);
          ol.appendChild(li);
          i++;
        }
        frag.appendChild(ol);
        continue;
      }

      // Paragraph (join consecutive non-special lines)
      const pLines = [line.trim()];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !/^\s*[-*•]\s+/.test(lines[i]) &&
        !/^\s*\d+[.)]\s+/.test(lines[i])
      ) {
        pLines.push(lines[i].trim());
        i++;
      }

      const p = document.createElement("p");
      p.className = "tr-md-p";
      appendInlineWithFormatting(p, pLines.join(" "), onTimestampClick);
      frag.appendChild(p);
    }

    return frag;
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    }
  }

  window.TubeRAGUtils = {
    LANGUAGES,
    STARTER_PROMPTS,
    SVG_ICONS,
    sendMessage,
    extractVideoInfo,
    formatTime,
    formatRelativeTime,
    seekYouTubeVideo,
    getCurrentVideoTime,
    renderSafeMarkdown,
    copyToClipboard
  };
})();
