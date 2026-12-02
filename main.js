// YouTube 라디오 모드 — 페이지(MAIN world)에서 실행
// 유튜브는 Trusted Types 때문에 innerHTML을 막으므로 DOM은 전부 createElement로 만든다.
(() => {
  if (window.__ytRadioLoaded) return;
  window.__ytRadioLoaded = true;

  const KEY = "ytRadioMode";
  const QKEY = "ytRadioPrevQuality";
  const LOW = "tiny"; // 144p
  let on = false;
  try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  let lastVideoId = null;
  let wasDisabled = false;
  const isDisabled = () => document.documentElement.classList.contains("yl-disabled");

  const getPlayer = () => document.getElementById("movie_player");

  // ---------- 스타일 ----------
  const style = document.createElement("style");
  style.id = "yt-radio-style";
  style.textContent = `
    html.yt-radio:not(.yl-disabled) #movie_player video.html5-main-video { opacity: 0 !important; }
    html.yt-radio:not(.yl-disabled) #movie_player .ytp-ce-element,
    html.yt-radio:not(.yl-disabled) #movie_player .ytp-cards-teaser,
    html.yt-radio:not(.yl-disabled) #movie_player .ytp-pause-overlay,
    html.yt-radio:not(.yl-disabled) #movie_player .ytp-endscreen-content { display: none !important; }

    #yt-radio-overlay {
      position: absolute; inset: 0; z-index: 20; display: none;
      align-items: center; justify-content: center; overflow: hidden;
      pointer-events: none; background: #0f0f0f; font-family: Roboto, "Noto Sans KR", sans-serif;
    }
    html.yt-radio:not(.yl-disabled) #yt-radio-overlay { display: flex; }
    html.yl-disabled .yt-radio-btn { display: none !important; }
    #yt-radio-overlay .yr-bg {
      position: absolute; inset: -40px; background-size: cover; background-position: center;
      filter: blur(40px) brightness(0.35); transform: scale(1.1);
    }
    #yt-radio-overlay .yr-card {
      position: relative; display: flex; align-items: center; gap: 28px;
      max-width: 86%; padding-bottom: 40px; color: #fff;
    }
    #yt-radio-overlay .yr-art {
      width: min(34vh, 300px); aspect-ratio: 1; flex-shrink: 0; border-radius: 12px;
      background-size: cover; background-position: center; box-shadow: 0 12px 40px rgba(0,0,0,.6);
    }
    #yt-radio-overlay .yr-info { min-width: 0; }
    #yt-radio-overlay .yr-label {
      font-size: 12px; letter-spacing: 2px; color: #ff5252; font-weight: 700; margin-bottom: 10px;
      display: flex; align-items: center; gap: 8px;
    }
    #yt-radio-overlay .yr-title {
      font-size: clamp(16px, 2.6vh, 26px); font-weight: 700; line-height: 1.3;
      display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
    }
    #yt-radio-overlay .yr-author { font-size: clamp(13px, 1.8vh, 17px); color: #bbb; margin-top: 8px; }
    #yt-radio-overlay .yr-eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
    #yt-radio-overlay .yr-eq i { width: 3px; height: 4px; background: #ff5252; border-radius: 1px; }
    #yt-radio-overlay.playing .yr-eq i { animation: yr-bounce .9s ease-in-out infinite; }
    #yt-radio-overlay.playing .yr-eq i:nth-child(2) { animation-delay: .2s; }
    #yt-radio-overlay.playing .yr-eq i:nth-child(3) { animation-delay: .4s; }
    @keyframes yr-bounce { 0%,100% { height: 3px; } 50% { height: 12px; } }

    /* 미니 플레이어·작은 화면에서는 앨범아트만 */
    .ytp-player-minimized #yt-radio-overlay .yr-info { display: none; }
    .ytp-player-minimized #yt-radio-overlay .yr-art { width: 45%; }

    .yt-radio-btn { display: inline-flex !important; align-items: center; justify-content: center; }
    .yt-radio-btn svg { width: 24px; height: 24px; fill: #fff; opacity: .9; }
    html.yt-radio .yt-radio-btn svg { fill: #ff5252; opacity: 1; }
  `;
  (document.head || document.documentElement).appendChild(style);

  // ---------- 오버레이 ----------
  const el = (tag, cls, parent) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  };
  const overlay = el("div");
  overlay.id = "yt-radio-overlay";
  const bg = el("div", "yr-bg", overlay);
  const card = el("div", "yr-card", overlay);
  const art = el("div", "yr-art", card);
  const info = el("div", "yr-info", card);
  const label = el("div", "yr-label", info);
  const eq = el("span", "yr-eq", label);
  el("i", "", eq); el("i", "", eq); el("i", "", eq);
  label.appendChild(document.createTextNode("RADIO MODE"));
  const titleEl = el("div", "yr-title", info);
  const authorEl = el("div", "yr-author", info);

  function updateMeta(p) {
    const d = p.getVideoData ? p.getVideoData() : null;
    if (!d || !d.video_id) return;
    if (d.video_id !== lastVideoId) {
      lastVideoId = d.video_id;
      const thumb = `url("https://i.ytimg.com/vi/${d.video_id}/hqdefault.jpg")`;
      art.style.backgroundImage = thumb;
      bg.style.backgroundImage = thumb;
    }
    if (titleEl.textContent !== (d.title || "")) titleEl.textContent = d.title || "";
    if (authorEl.textContent !== (d.author || "")) authorEl.textContent = d.author || "";
  }

  // ---------- 플레이어 버튼 ----------
  function makeButton() {
    const b = document.createElement("button");
    b.className = "ytp-button yt-radio-btn";
    b.title = "라디오 모드 (Alt+R)";
    b.setAttribute("aria-label", "라디오 모드");
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d",
      "M3.24 6.15C2.51 6.43 2 7.17 2 8v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34-.68-1.66L3.24 6.15zM7 20c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-8h-2v-2h-2v2H4V8h16v4z");
    svg.appendChild(path);
    b.appendChild(svg);
    b.addEventListener("click", (e) => { e.stopPropagation(); setMode(!on); });
    return b;
  }

  // ---------- 화질 ----------
  function forceLow(p) {
    try {
      const levels = p.getAvailableQualityLevels ? p.getAvailableQualityLevels() : [];
      if (levels.length && !levels.includes(LOW)) return; // 광고 등
      if (p.getPlaybackQuality && p.getPlaybackQuality() === LOW) return;
      const v = p.querySelector("video.html5-main-video");
      if (v && v.videoHeight > 0 && v.videoHeight <= 144) return; // 이미 144p로 재생 중
      p.setPlaybackQualityRange && p.setPlaybackQualityRange(LOW, LOW);
      p.setPlaybackQuality && p.setPlaybackQuality(LOW);
    } catch (e) {}
  }

  function restoreQuality(p) {
    if (!p) return;
    let prev = null;
    try { prev = localStorage.getItem(QKEY); } catch (e) {}
    try {
      if (prev && prev !== LOW && prev !== "auto") {
        p.setPlaybackQualityRange(prev, prev);
        p.setPlaybackQuality && p.setPlaybackQuality(prev);
      } else {
        p.setPlaybackQualityRange("auto", "auto");
      }
    } catch (e) {}
  }

  // ---------- 상태 ----------
  function announce() {
    window.dispatchEvent(new CustomEvent("yt-radio-state", { detail: { on: on && !isDisabled() } }));
  }

  function setMode(next) {
    const p = getPlayer();
    if (next && !on && p && p.getPlaybackQuality) {
      try {
        const q = p.getPlaybackQuality();
        if (q && q !== LOW) localStorage.setItem(QKEY, q);
      } catch (e) {}
    }
    on = next;
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    document.documentElement.classList.toggle("yt-radio", on);
    if (!on) restoreQuality(p);
    tick();
    announce();
  }

  function tick() {
    const p = getPlayer();
    if (!p) return;
    // 전체 OFF: 라디오 모드가 켜져 있었으면 화질만 원래대로 돌려놓고 멈춤 (다시 ON 하면 이어서 동작)
    const disabled = isDisabled();
    if (disabled !== wasDisabled) {
      wasDisabled = disabled;
      if (disabled && on) restoreQuality(p);
      announce();
    }
    if (disabled) return;
    // 버튼 (재생바 오른쪽)
    const controls = p.querySelector(".ytp-right-controls");
    if (controls && !controls.querySelector(".yt-radio-btn")) {
      controls.insertBefore(makeButton(), controls.firstChild);
    }
    if (!on) return;
    if (overlay.parentElement !== p) {
      const container = p.querySelector(".html5-video-container");
      if (container && container.nextSibling) p.insertBefore(overlay, container.nextSibling);
      else p.appendChild(overlay);
    }
    updateMeta(p);
    overlay.classList.toggle("playing", p.getPlayerState && p.getPlayerState() === 1);
    forceLow(p);
  }

  window.addEventListener("yt-radio-toggle", () => { if (!isDisabled()) setMode(!on); });
  window.addEventListener("yt-radio-request-state", announce);
  document.addEventListener("yt-navigate-finish", () => setTimeout(tick, 300));

  document.documentElement.classList.toggle("yt-radio", on);
  new MutationObserver(() => { if (isDisabled() !== wasDisabled) tick(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  setInterval(tick, 1500);
  tick();
  announce();
})();
