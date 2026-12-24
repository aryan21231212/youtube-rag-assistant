// TubeRAG — Shadow DOM Drawer Styles & DOM Template Builder

(() => {
  if (window.TubeRAGStyles) return;

  const DRAWER_CSS = `
    :host {
      all: initial;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      color-scheme: dark;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .tr-root {
      --tr-bg: rgba(11, 13, 21, 0.92);
      --tr-bg-solid: #0b0d15;
      --tr-surface: rgba(255, 255, 255, 0.045);
      --tr-surface-hover: rgba(255, 255, 255, 0.08);
      --tr-surface-strong: rgba(255, 255, 255, 0.075);
      --tr-border: rgba(255, 255, 255, 0.09);
      --tr-border-strong: rgba(255, 255, 255, 0.16);
      --tr-text: #f8fafc;
      --tr-text-secondary: #cbd5e1;
      --tr-text-muted: #8b98ae;
      --tr-accent-1: #ff2e5b;
      --tr-accent-2: #ff6b4a;
      --tr-accent-3: #7c5cff;
      --tr-gradient: linear-gradient(135deg, #ff2e5b 0%, #ff6b4a 48%, #7c5cff 100%);
      --tr-gradient-soft: linear-gradient(135deg, rgba(255,46,91,0.16) 0%, rgba(255,107,74,0.12) 50%, rgba(124,92,255,0.18) 100%);
      --tr-success: #22c55e;
      --tr-warning: #f59e0b;
      --tr-danger: #ef4444;
      --tr-shadow: -18px 0 60px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08);
      --tr-ts-bg: rgba(124, 92, 255, 0.2);
      --tr-ts-border: rgba(124, 92, 255, 0.4);
      --tr-ts-text: #d8ccff;
      --tr-code-bg: rgba(0, 0, 0, 0.35);
      --tr-input-bg: rgba(255, 255, 255, 0.055);
      --tr-scroll: rgba(255, 255, 255, 0.14);
      --tr-active-line: rgba(255, 46, 91, 0.14);
      --tr-drawer-width: 420px;
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2147483640;
    }

    .tr-root.tr-light {
      color-scheme: light;
      --tr-bg: rgba(248, 250, 253, 0.94);
      --tr-bg-solid: #f8fafd;
      --tr-surface: rgba(15, 23, 42, 0.038);
      --tr-surface-hover: rgba(15, 23, 42, 0.07);
      --tr-surface-strong: rgba(15, 23, 42, 0.06);
      --tr-border: rgba(15, 23, 42, 0.1);
      --tr-border-strong: rgba(15, 23, 42, 0.18);
      --tr-text: #0f172a;
      --tr-text-secondary: #334155;
      --tr-text-muted: #64748b;
      --tr-shadow: -16px 0 48px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.08);
      --tr-ts-bg: rgba(124, 92, 255, 0.12);
      --tr-ts-border: rgba(124, 92, 255, 0.28);
      --tr-ts-text: #5b3df5;
      --tr-code-bg: rgba(15, 23, 42, 0.07);
      --tr-input-bg: rgba(255, 255, 255, 0.85);
      --tr-scroll: rgba(15, 23, 42, 0.18);
      --tr-active-line: rgba(255, 46, 91, 0.1);
    }

    /* Floating Launcher Pill */
    .tr-launcher {
      position: fixed;
      right: 22px;
      bottom: 24px;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 10px 16px 10px 12px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: linear-gradient(135deg, #131624 0%, #1c192b 100%);
      color: #fff;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      box-shadow:
        0 10px 30px rgba(0, 0, 0, 0.45),
        0 0 0 1px rgba(255, 46, 91, 0.25),
        0 0 26px rgba(124, 92, 255, 0.28);
      transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.26s ease,
                  opacity 0.2s ease;
      overflow: hidden;
    }

    .tr-launcher::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--tr-gradient);
      opacity: 0.18;
      transition: opacity 0.25s ease;
    }

    .tr-launcher:hover {
      transform: translateY(-2px) scale(1.03);
      box-shadow:
        0 14px 36px rgba(0, 0, 0, 0.5),
        0 0 0 1px rgba(255, 107, 74, 0.55),
        0 0 34px rgba(255, 46, 91, 0.4);
    }

    .tr-launcher:hover::before {
      opacity: 0.32;
    }

    .tr-launcher:active {
      transform: translateY(0) scale(0.98);
    }

    .tr-launcher.tr-hidden {
      opacity: 0;
      pointer-events: none;
      transform: translateY(14px) scale(0.92);
    }

    .tr-launcher-icon {
      position: relative;
      z-index: 1;
      width: 26px;
      height: 26px;
      border-radius: 8px;
      display: grid;
      place-items: center;
      background: var(--tr-gradient);
      box-shadow: 0 2px 10px rgba(255, 46, 91, 0.45);
    }

    .tr-launcher-icon svg {
      width: 17px;
      height: 17px;
    }

    .tr-launcher-text {
      position: relative;
      z-index: 1;
      white-space: nowrap;
    }

    .tr-launcher-dot {
      position: relative;
      z-index: 1;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #64748b;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }

    .tr-launcher-dot.tr-online {
      background: var(--tr-success);
      box-shadow: 0 0 8px rgba(34, 197, 94, 0.8);
    }

    /* Drawer Panel */
    .tr-drawer {
      position: fixed;
      top: 10px;
      right: 10px;
      bottom: 10px;
      width: min(var(--tr-drawer-width), calc(100vw - 20px));
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      border-radius: 20px;
      background: var(--tr-bg);
      backdrop-filter: blur(24px) saturate(165%);
      -webkit-backdrop-filter: blur(24px) saturate(165%);
      box-shadow: var(--tr-shadow);
      color: var(--tr-text);
      overflow: hidden;
      transform: translateX(calc(100% + 28px));
      opacity: 0;
      transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
                  opacity 0.24s ease;
    }

    .tr-drawer.tr-open {
      transform: translateX(0);
      opacity: 1;
    }

    /* Ambient Glow Orb */
    .tr-aura {
      position: absolute;
      top: -90px;
      right: -70px;
      width: 260px;
      height: 220px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 46, 91, 0.22) 0%, rgba(124, 92, 255, 0.14) 45%, transparent 72%);
      filter: blur(22px);
      pointer-events: none;
      z-index: 0;
    }

    .tr-aura-2 {
      position: absolute;
      top: -60px;
      left: -60px;
      width: 200px;
      height: 180px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(124, 92, 255, 0.18) 0%, transparent 70%);
      filter: blur(22px);
      pointer-events: none;
      z-index: 0;
    }

    .tr-light .tr-aura { opacity: 0.55; }
    .tr-light .tr-aura-2 { opacity: 0.45; }

    /* Resize Handle */
    .tr-resize-handle {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: 6px;
      cursor: ew-resize;
      z-index: 10;
      background: transparent;
      transition: background 0.18s ease;
    }

    .tr-resize-handle:hover,
    .tr-resize-handle.tr-dragging {
      background: linear-gradient(180deg, transparent, rgba(255, 46, 91, 0.55), rgba(124, 92, 255, 0.55), transparent);
    }

    /* Header */
    .tr-header {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 13px 14px 11px 16px;
      border-bottom: 1px solid var(--tr-border);
    }

    .tr-brand {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .tr-brand-mark {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: var(--tr-gradient);
      display: grid;
      place-items: center;
      color: #fff;
      box-shadow: 0 4px 14px rgba(255, 46, 91, 0.35);
      flex-shrink: 0;
    }

    .tr-brand-mark svg {
      width: 19px;
      height: 19px;
    }

    .tr-brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }

    .tr-brand-name {
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: -0.02em;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .tr-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 1.5px 7px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      background: var(--tr-surface-strong);
      color: var(--tr-text-muted);
      border: 1px solid var(--tr-border);
    }

    .tr-status-pill .tr-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 50%;
      background: var(--tr-text-muted);
    }

    .tr-status-pill.tr-is-online {
      color: var(--tr-success);
      border-color: rgba(34, 197, 94, 0.3);
      background: rgba(34, 197, 94, 0.1);
    }

    .tr-status-pill.tr-is-online .tr-dot {
      background: var(--tr-success);
      box-shadow: 0 0 6px var(--tr-success);
      animation: tr-pulse 2.2s infinite;
    }

    .tr-status-pill.tr-is-offline {
      color: var(--tr-danger);
      border-color: rgba(239, 68, 68, 0.3);
      background: rgba(239, 68, 68, 0.1);
    }

    .tr-status-pill.tr-is-offline .tr-dot {
      background: var(--tr-danger);
    }

    .tr-brand-sub {
      font-size: 10.5px;
      color: var(--tr-text-muted);
      margin-top: 2px;
    }

    .tr-header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .tr-icon-btn {
      width: 30px;
      height: 30px;
      border: 1px solid transparent;
      border-radius: 9px;
      background: transparent;
      color: var(--tr-text-secondary);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
    }

    .tr-icon-btn:hover {
      background: var(--tr-surface-hover);
      color: var(--tr-text);
      border-color: var(--tr-border);
    }

    .tr-icon-btn:active {
      transform: scale(0.92);
    }

    .tr-icon-btn.tr-active {
      background: var(--tr-surface-strong);
      color: var(--tr-text);
      border-color: var(--tr-border-strong);
    }

    .tr-icon-btn svg {
      width: 16px;
      height: 16px;
    }

    /* Settings Popover */
    .tr-settings {
      position: relative;
      z-index: 3;
      max-height: 0;
      opacity: 0;
      overflow: hidden;
      background: var(--tr-surface);
      border-bottom: 0 solid var(--tr-border);
      transition: max-height 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                  opacity 0.2s ease,
                  padding 0.28s ease;
      padding: 0 16px;
    }

    .tr-settings.tr-open {
      max-height: 290px;
      opacity: 1;
      padding: 13px 16px;
      border-bottom-width: 1px;
    }

    .tr-field-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--tr-text-muted);
      margin-bottom: 6px;
    }

    .tr-settings-row {
      display: flex;
      gap: 6px;
      margin-bottom: 10px;
    }

    .tr-input {
      flex: 1;
      min-width: 0;
      padding: 7px 10px;
      border-radius: 9px;
      border: 1px solid var(--tr-border);
      background: var(--tr-input-bg);
      color: var(--tr-text);
      font-family: inherit;
      font-size: 12.5px;
      outline: none;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }

    .tr-input:focus {
      border-color: rgba(124, 92, 255, 0.65);
      box-shadow: 0 0 0 3px rgba(124, 92, 255, 0.18);
    }

    .tr-cmd-box {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      border-radius: 8px;
      background: var(--tr-code-bg);
      border: 1px solid var(--tr-border);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      color: var(--tr-text-secondary);
      margin-top: 6px;
    }

    .tr-cmd-box span {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Video Hero Card */
    .tr-video-card {
      position: relative;
      z-index: 2;
      margin: 12px 14px 8px;
      padding: 10px;
      border-radius: 14px;
      background: var(--tr-surface);
      border: 1px solid var(--tr-border);
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .tr-video-top {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .tr-thumb-wrap {
      position: relative;
      width: 78px;
      height: 46px;
      border-radius: 8px;
      overflow: hidden;
      background: #000;
      flex-shrink: 0;
      border: 1px solid var(--tr-border);
    }

    .tr-thumb-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .tr-video-meta {
      flex: 1;
      min-width: 0;
    }

    .tr-video-title {
      font-size: 12.8px;
      font-weight: 600;
      color: var(--tr-text);
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .tr-video-sub {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 3px;
      font-size: 11px;
      color: var(--tr-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tr-index-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 1.5px 6.5px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      flex-shrink: 0;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface-strong);
      color: var(--tr-text-muted);
    }

    .tr-index-badge.tr-ready {
      color: var(--tr-success);
      border-color: rgba(34, 197, 94, 0.32);
      background: rgba(34, 197, 94, 0.12);
    }

    .tr-index-badge.tr-indexing {
      color: var(--tr-warning);
      border-color: rgba(245, 158, 11, 0.32);
      background: rgba(245, 158, 11, 0.12);
    }

    .tr-controls-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .tr-select-wrap {
      position: relative;
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
    }

    .tr-select-icon {
      position: absolute;
      left: 9px;
      width: 13px;
      height: 13px;
      color: var(--tr-text-muted);
      pointer-events: none;
      display: grid;
      place-items: center;
    }

    .tr-select-icon svg {
      width: 13px;
      height: 13px;
    }

    .tr-select {
      width: 100%;
      appearance: none;
      -webkit-appearance: none;
      padding: 6.5px 26px 6.5px 28px;
      border-radius: 9px;
      border: 1px solid var(--tr-border);
      background: var(--tr-input-bg);
      color: var(--tr-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      outline: none;
      transition: border-color 0.16s ease, background 0.16s ease;
    }

    .tr-select option {
      background: #141824;
      color: #f8fafc;
    }

    .tr-light .tr-select option {
      background: #ffffff;
      color: #0f172a;
    }

    .tr-select:hover {
      border-color: var(--tr-border-strong);
    }

    .tr-select:focus {
      border-color: rgba(124, 92, 255, 0.65);
    }

    .tr-select-chevron {
      position: absolute;
      right: 8px;
      width: 13px;
      height: 13px;
      color: var(--tr-text-muted);
      pointer-events: none;
    }

    .tr-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6.5px 12px;
      border-radius: 9px;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface-strong);
      color: var(--tr-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.15s ease, background 0.18s ease, box-shadow 0.2s ease, opacity 0.2s ease, border-color 0.18s ease;
    }

    .tr-btn svg {
      width: 13.5px;
      height: 13.5px;
    }

    .tr-btn:hover:not(:disabled) {
      background: var(--tr-surface-hover);
      border-color: var(--tr-border-strong);
    }

    .tr-btn:active:not(:disabled) {
      transform: scale(0.96);
    }

    .tr-btn:disabled {
      opacity: 0.52;
      cursor: not-allowed;
    }

    .tr-btn-primary {
      background: var(--tr-gradient);
      color: #fff;
      border-color: transparent;
      box-shadow: 0 4px 14px rgba(255, 46, 91, 0.28);
    }

    .tr-btn-primary:hover:not(:disabled) {
      box-shadow: 0 6px 20px rgba(255, 46, 91, 0.42);
      filter: brightness(1.06);
      border-color: transparent;
    }

    .tr-progress-bar {
      height: 3px;
      border-radius: 99px;
      background: var(--tr-surface-strong);
      overflow: hidden;
      display: none;
    }

    .tr-progress-bar.tr-show {
      display: block;
    }

    .tr-progress-fill {
      height: 100%;
      width: 45%;
      border-radius: 99px;
      background: var(--tr-gradient);
      animation: tr-indeterminate 1.25s infinite ease-in-out;
    }

    /* Tabs */
    .tr-tabs {
      position: relative;
      z-index: 2;
      margin: 0 14px 8px;
      padding: 3px;
      border-radius: 11px;
      background: var(--tr-surface);
      border: 1px solid var(--tr-border);
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2px;
    }

    .tr-tab {
      position: relative;
      z-index: 1;
      border: none;
      background: transparent;
      color: var(--tr-text-muted);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      padding: 7px 6px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: color 0.18s ease, background 0.2s ease;
    }

    .tr-tab svg {
      width: 13.5px;
      height: 13.5px;
    }

    .tr-tab:hover {
      color: var(--tr-text-secondary);
    }

    .tr-tab.tr-active {
      color: var(--tr-text);
      background: var(--tr-surface-strong);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    }

    .tr-light .tr-tab.tr-active {
      background: #ffffff;
      box-shadow: 0 1px 5px rgba(15, 23, 42, 0.08);
    }

    /* Offline / Error Banner */
    .tr-banner {
      position: relative;
      z-index: 2;
      margin: 0 14px 8px;
      padding: 9px 11px;
      border-radius: 11px;
      background: rgba(239, 68, 68, 0.11);
      border: 1px solid rgba(239, 68, 68, 0.28);
      color: var(--tr-text);
      font-size: 12px;
      display: none;
      flex-direction: column;
      gap: 6px;
    }

    .tr-banner.tr-show {
      display: flex;
      animation: tr-fade-up 0.22s ease;
    }

    .tr-banner-head {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      line-height: 1.35;
    }

    .tr-banner-head svg {
      width: 15px;
      height: 15px;
      color: var(--tr-danger);
      flex-shrink: 0;
      margin-top: 1px;
    }

    /* Body Panels */
    .tr-body {
      position: relative;
      z-index: 2;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .tr-panel {
      display: none;
      flex: 1;
      min-height: 0;
      flex-direction: column;
    }

    .tr-panel.tr-active {
      display: flex;
      animation: tr-fade-in 0.2s ease;
    }

    .tr-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 6px 14px 12px;
      scroll-behavior: smooth;
    }

    .tr-scroll::-webkit-scrollbar {
      width: 6px;
    }

    .tr-scroll::-webkit-scrollbar-track {
      background: transparent;
    }

    .tr-scroll::-webkit-scrollbar-thumb {
      background: var(--tr-scroll);
      border-radius: 99px;
    }

    /* Empty Welcome State */
    .tr-welcome {
      padding: 16px 6px 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .tr-orb {
      width: 56px;
      height: 56px;
      border-radius: 18px;
      background: var(--tr-gradient);
      display: grid;
      place-items: center;
      color: #fff;
      box-shadow: 0 10px 30px rgba(255, 46, 91, 0.35), 0 0 28px rgba(124, 92, 255, 0.3);
      margin-bottom: 13px;
      animation: tr-float 4s ease-in-out infinite;
    }

    .tr-orb svg {
      width: 30px;
      height: 30px;
    }

    .tr-welcome h3 {
      margin: 0 0 18px;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .tr-welcome p {
      margin: 0 0 16px;
      font-size: 12.5px;
      color: var(--tr-text-muted);
      max-width: 310px;
      line-height: 1.48;
    }

    .tr-starters {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .tr-starter {
      text-align: left;
      padding: 10px 11px;
      border-radius: 12px;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface);
      color: var(--tr-text);
      font-family: inherit;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.18s ease,
                  background 0.18s ease;
    }

    .tr-starter:hover {
      transform: translateY(-2px);
      background: var(--tr-gradient-soft);
      border-color: rgba(124, 92, 255, 0.38);
    }

    .tr-starter-icon {
      width: 24px;
      height: 24px;
      border-radius: 7px;
      display: grid;
      place-items: center;
      background: var(--tr-surface-strong);
      color: var(--tr-accent-2);
    }

    .tr-starter-icon svg {
      width: 13.5px;
      height: 13.5px;
    }

    .tr-starter-label {
      font-size: 12px;
      font-weight: 600;
      line-height: 1.28;
    }

    /* Chat Messages */
    .tr-messages {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .tr-msg {
      display: flex;
      flex-direction: column;
      gap: 5px;
      animation: tr-fade-up 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tr-msg-user {
      align-items: flex-end;
    }

    .tr-msg-assistant {
      align-items: flex-start;
    }

    .tr-bubble-user {
      max-width: 86%;
      padding: 9.5px 13px;
      border-radius: 15px 15px 4px 15px;
      background: var(--tr-gradient);
      color: #fff;
      font-size: 13.2px;
      line-height: 1.48;
      box-shadow: 0 5px 16px rgba(255, 46, 91, 0.24);
      word-break: break-word;
      white-space: pre-wrap;
    }

    .tr-msg-head {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
      color: var(--tr-text-muted);
      padding-left: 2px;
    }

    .tr-avatar-ai {
      width: 18px;
      height: 18px;
      border-radius: 6px;
      background: var(--tr-gradient);
      display: grid;
      place-items: center;
      color: #fff;
    }

    .tr-avatar-ai svg {
      width: 11px;
      height: 11px;
    }

    .tr-bubble-ai {
      width: 100%;
      padding: 11px 13px;
      border-radius: 4px 15px 15px 15px;
      background: var(--tr-surface);
      border: 1px solid var(--tr-border);
      color: var(--tr-text);
      font-size: 13.1px;
      line-height: 1.56;
      word-break: break-word;
    }

    .tr-bubble-error {
      border-color: rgba(239, 68, 68, 0.35);
      background: rgba(239, 68, 68, 0.1);
      color: var(--tr-text);
    }

    /* Markdown inside AI bubble */
    .tr-md-p {
      margin: 0 0 8px;
    }

    .tr-md-p:last-child {
      margin-bottom: 0;
    }

    .tr-md-h {
      margin: 10px 0 5px;
      font-weight: 700;
      letter-spacing: -0.015em;
    }

    .tr-md-h:first-child { margin-top: 0; }
    .tr-md-h1 { font-size: 14.5px; }
    .tr-md-h2 { font-size: 13.8px; }
    .tr-md-h3 { font-size: 13.2px; }

    .tr-md-list {
      margin: 4px 0 8px;
      padding-left: 18px;
    }

    .tr-md-list:last-child { margin-bottom: 0; }
    .tr-md-list li {
      margin-bottom: 4px;
    }

    .tr-inline-code {
      padding: 1px 5px;
      border-radius: 5px;
      background: var(--tr-code-bg);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
    }

    .tr-code-block {
      margin: 8px 0;
      padding: 9px 11px;
      border-radius: 9px;
      background: var(--tr-code-bg);
      border: 1px solid var(--tr-border);
      overflow-x: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11.8px;
      line-height: 1.45;
    }

    /* Clickable Timestamp Chip */
    .tr-ts-chip {
      display: inline-flex;
      align-items: center;
      padding: 0.5px 6px;
      margin: 0 1px;
      border-radius: 6px;
      border: 1px solid var(--tr-ts-border);
      background: var(--tr-ts-bg);
      color: var(--tr-ts-text);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11.2px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      vertical-align: baseline;
      transition: transform 0.14s ease, filter 0.14s ease, background 0.14s ease;
    }

    .tr-ts-chip:hover {
      transform: translateY(-1px);
      filter: brightness(1.15);
    }

    /* Message Actions & Sources */
    .tr-msg-footer {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      padding-left: 2px;
    }

    .tr-mini-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      border-radius: 7px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--tr-text-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .tr-mini-btn:hover {
      background: var(--tr-surface-hover);
      color: var(--tr-text);
      border-color: var(--tr-border);
    }

    .tr-mini-btn svg {
      width: 12px;
      height: 12px;
    }

    .tr-sources-box {
      width: 100%;
      margin-top: 2px;
      border-radius: 10px;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface);
      overflow: hidden;
    }

    .tr-sources-toggle {
      width: 100%;
      padding: 7px 10px;
      border: none;
      background: transparent;
      color: var(--tr-text-secondary);
      font-family: inherit;
      font-size: 11.3px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .tr-sources-toggle:hover {
      background: var(--tr-surface-hover);
    }

    .tr-sources-toggle svg {
      width: 13px;
      height: 13px;
      transition: transform 0.2s ease;
    }

    .tr-sources-box.tr-open .tr-sources-toggle svg {
      transform: rotate(180deg);
    }

    .tr-sources-list {
      display: none;
      border-top: 1px solid var(--tr-border);
      padding: 6px;
      flex-direction: column;
      gap: 6px;
    }

    .tr-sources-box.tr-open .tr-sources-list {
      display: flex;
    }

    .tr-source-item {
      padding: 7px 9px;
      border-radius: 8px;
      background: var(--tr-surface);
      border: 1px solid var(--tr-border);
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      text-align: left;
      color: inherit;
      font-family: inherit;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .tr-source-item:hover {
      background: var(--tr-surface-hover);
      border-color: rgba(124, 92, 255, 0.4);
    }

    .tr-source-time {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 10.5px;
      font-weight: 600;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: var(--tr-ts-text);
    }

    .tr-source-time svg {
      width: 10px;
      height: 10px;
    }

    .tr-source-text {
      font-size: 11.4px;
      color: var(--tr-text-secondary);
      line-height: 1.42;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Thinking Loader */
    .tr-thinking {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 10px 13px;
      border-radius: 4px 15px 15px 15px;
      background: var(--tr-surface);
      border: 1px solid var(--tr-border);
      color: var(--tr-text-secondary);
      font-size: 12.2px;
    }

    .tr-dots {
      display: inline-flex;
      gap: 4px;
    }

    .tr-dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--tr-accent-2);
      animation: tr-bounce 1.2s infinite ease-in-out;
    }

    .tr-dots span:nth-child(2) { animation-delay: 0.15s; background: var(--tr-accent-1); }
    .tr-dots span:nth-child(3) { animation-delay: 0.3s; background: var(--tr-accent-3); }

    /* Chat Utility Bar */
    .tr-chat-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px 14px 4px;
      font-size: 11px;
      color: var(--tr-text-muted);
    }

    /* Composer */
    .tr-composer-wrap {
      position: relative;
      z-index: 2;
      padding: 8px 14px 13px;
      border-top: 1px solid var(--tr-border);
      background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.12));
    }

    .tr-light .tr-composer-wrap {
      background: linear-gradient(180deg, transparent, rgba(15, 23, 42, 0.03));
    }

    .tr-composer {
      display: flex;
      align-items: flex-end;
      gap: 7px;
      padding: 6px 7px 6px 12px;
      border-radius: 15px;
      border: 1px solid var(--tr-border-strong);
      background: var(--tr-input-bg);
      transition: border-color 0.18s ease, box-shadow 0.2s ease;
    }

    .tr-composer:focus-within {
      border-color: rgba(124, 92, 255, 0.65);
      box-shadow: 0 0 0 3px rgba(124, 92, 255, 0.16), 0 0 18px rgba(255, 46, 91, 0.12);
    }

    .tr-textarea {
      flex: 1;
      min-height: 24px;
      max-height: 112px;
      border: none;
      background: transparent;
      color: var(--tr-text);
      font-family: inherit;
      font-size: 13.2px;
      line-height: 1.45;
      padding: 4px 0;
      resize: none;
      outline: none;
    }

    .tr-textarea::placeholder {
      color: var(--tr-text-muted);
    }

    .tr-send-btn {
      width: 34px;
      height: 34px;
      border: none;
      border-radius: 11px;
      background: var(--tr-gradient);
      color: #fff;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(255, 46, 91, 0.32);
      transition: transform 0.16s ease, box-shadow 0.2s ease, opacity 0.18s ease;
    }

    .tr-send-btn svg {
      width: 15.5px;
      height: 15.5px;
    }

    .tr-send-btn:hover:not(:disabled) {
      transform: scale(1.06);
      box-shadow: 0 6px 18px rgba(255, 46, 91, 0.45);
    }

    .tr-send-btn:active:not(:disabled) {
      transform: scale(0.94);
    }

    .tr-send-btn:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      box-shadow: none;
    }

    .tr-composer-hint {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      padding: 0 4px;
      font-size: 10.5px;
      color: var(--tr-text-muted);
    }

    /* Transcript View */
    .tr-transcript-toolbar {
      padding: 4px 14px 8px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .tr-search-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .tr-search-wrap svg {
      position: absolute;
      left: 10px;
      width: 14px;
      height: 14px;
      color: var(--tr-text-muted);
      pointer-events: none;
    }

    .tr-search-input {
      width: 100%;
      padding: 7.5px 10px 7.5px 31px;
      border-radius: 10px;
      border: 1px solid var(--tr-border);
      background: var(--tr-input-bg);
      color: var(--tr-text);
      font-family: inherit;
      font-size: 12.2px;
      outline: none;
    }

    .tr-search-input:focus {
      border-color: rgba(124, 92, 255, 0.6);
    }

    .tr-transcript-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: var(--tr-text-muted);
    }

    .tr-transcript-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .tr-chip-toggle {
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface);
      color: var(--tr-text-muted);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.16s ease;
    }

    .tr-chip-toggle.tr-on {
      color: #fff;
      background: var(--tr-gradient);
      border-color: transparent;
    }

    .tr-cue-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .tr-cue {
      width: 100%;
      border: 1px solid transparent;
      border-radius: 9px;
      background: transparent;
      padding: 6.5px 8px;
      display: flex;
      gap: 10px;
      align-items: flex-start;
      text-align: left;
      cursor: pointer;
      color: var(--tr-text-secondary);
      font-family: inherit;
      font-size: 12.3px;
      line-height: 1.44;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }

    .tr-cue:hover {
      background: var(--tr-surface-hover);
      color: var(--tr-text);
    }

    .tr-cue.tr-current {
      background: var(--tr-active-line);
      border-color: rgba(255, 46, 91, 0.3);
      color: var(--tr-text);
    }

    .tr-cue-time {
      flex-shrink: 0;
      padding: 1.5px 6px;
      border-radius: 6px;
      background: var(--tr-surface-strong);
      color: var(--tr-ts-text);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 10.8px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      margin-top: 1px;
    }

    .tr-cue.tr-current .tr-cue-time {
      background: var(--tr-gradient);
      color: #fff;
    }

    .tr-highlight {
      background: rgba(255, 107, 74, 0.32);
      color: inherit;
      border-radius: 3px;
      padding: 0 2px;
    }

    /* History View */
    .tr-history-head {
      padding: 4px 14px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      color: var(--tr-text-muted);
    }

    .tr-history-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tr-history-card {
      padding: 9px;
      border-radius: 12px;
      border: 1px solid var(--tr-border);
      background: var(--tr-surface);
      display: flex;
      gap: 10px;
      align-items: center;
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
    }

    .tr-history-card:hover {
      background: var(--tr-surface-hover);
      border-color: var(--tr-border-strong);
      transform: translateY(-1px);
    }

    .tr-history-card.tr-current-video {
      border-color: rgba(124, 92, 255, 0.48);
      background: var(--tr-gradient-soft);
    }

    .tr-history-thumb {
      width: 66px;
      height: 40px;
      border-radius: 7px;
      object-fit: cover;
      flex-shrink: 0;
      background: #000;
    }

    .tr-history-meta {
      flex: 1;
      min-width: 0;
    }

    .tr-history-title {
      font-size: 12.2px;
      font-weight: 600;
      color: var(--tr-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tr-history-sub {
      font-size: 10.8px;
      color: var(--tr-text-muted);
      margin-top: 2px;
    }

    /* Empty/Loading States */
    .tr-empty-box {
      padding: 36px 20px;
      text-align: center;
      color: var(--tr-text-muted);
      font-size: 12.5px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .tr-skeleton {
      height: 14px;
      border-radius: 7px;
      background: linear-gradient(90deg, var(--tr-surface) 25%, var(--tr-surface-hover) 50%, var(--tr-surface) 75%);
      background-size: 200% 100%;
      animation: tr-shimmer 1.3s infinite linear;
      margin-bottom: 10px;
    }

    /* Toast */
    .tr-toast {
      position: absolute;
      left: 50%;
      bottom: 84px;
      transform: translateX(-50%) translateY(12px);
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(15, 18, 28, 0.94);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      opacity: 0;
      pointer-events: none;
      z-index: 20;
      transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      white-space: nowrap;
    }

    .tr-toast.tr-show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    @keyframes tr-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }

    @keyframes tr-indeterminate {
      0% { transform: translateX(-110%); }
      100% { transform: translateX(260%); }
    }

    @keyframes tr-fade-up {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes tr-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes tr-bounce {
      0%, 80%, 100% { transform: translateY(0); opacity: 0.55; }
      40% { transform: translateY(-4px); opacity: 1; }
    }

    @keyframes tr-float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    @keyframes tr-shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    @keyframes tr-spin {
      to { transform: rotate(360deg); }
    }

    .tr-spin {
      animation: tr-spin 0.9s linear infinite;
    }
  `;

  window.TubeRAGStyles = { DRAWER_CSS };
})();
