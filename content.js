// 설정 적용(숨기기 CSS) + 확장 ↔ 페이지(main.js) 중계
const DEFAULTS = {
  enabled: true,
  h264: true,
  noAmbient: true,
  noPreview: true,
  hideComments: false,
  hideRelated: false,
  hideChat: false,
  hideShorts: false,
};

const CLASS_MAP = {
  noAmbient: "yl-no-ambient",
  noPreview: "yl-no-preview",
  hideComments: "yl-no-comments",
  hideRelated: "yl-no-related",
  hideChat: "yl-no-chat",
  hideShorts: "yl-no-shorts",
};

const CSS = `
  html.yl-no-ambient #cinematics,
  html.yl-no-ambient #cinematics-container { display: none !important; }

  html.yl-no-preview #video-preview { display: none !important; }

  html.yl-no-comments ytd-comments#comments { display: none !important; }

  html.yl-no-related ytd-watch-flexy #secondary #related { display: none !important; }

  html.yl-no-chat ytd-watch-flexy #chat-container,
  html.yl-no-chat ytd-live-chat-frame { display: none !important; }

  html.yl-no-shorts ytd-reel-shelf-renderer,
  html.yl-no-shorts ytd-rich-shelf-renderer[is-shorts],
  html.yl-no-shorts grid-shelf-view-model:has(ytm-shorts-lockup-view-model),
  html.yl-no-shorts ytd-rich-section-renderer:has(ytm-shorts-lockup-view-model),
  html.yl-no-shorts ytd-video-renderer:has(a[href^="/shorts/"]),
  html.yl-no-shorts ytd-rich-item-renderer:has(a[href^="/shorts/"]),
  html.yl-no-shorts ytd-compact-video-renderer:has(a[href^="/shorts/"]),
  html.yl-no-shorts ytd-guide-entry-renderer:has(a[href^="/shorts"]),
  html.yl-no-shorts ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]) { display: none !important; }
`;

let settings = { ...DEFAULTS };

function injectStyle() {
  if (document.getElementById("yl-style")) return;
  const s = document.createElement("style");
  s.id = "yl-style";
  s.textContent = CSS;
  (document.head || document.documentElement).appendChild(s);
}

function apply() {
  const root = document.documentElement;
  const enabled = settings.enabled !== false;
  root.classList.toggle("yl-disabled", !enabled); // main.js(라디오 모드)가 이 클래스를 보고 멈춤
  for (const [key, cls] of Object.entries(CLASS_MAP)) {
    root.classList.toggle(cls, enabled && !!settings[key]);
  }
  // early.js(페이지 쪽)가 다음 로드 때 읽을 수 있도록 복사
  try { localStorage.setItem("ytLightSettings", JSON.stringify(settings)); } catch (e) {}
}

// 홈·검색 썸네일 미리보기 자동재생 막기
// 미리보기 영상은 높이 0인 #video-preview 안에서 재생돼서 CSS로 숨겨도 계속 돌아간다.
// → 썸네일 위 마우스 이벤트가 유튜브 스크립트에 전달되지 않게 막는다 (클릭은 그대로 동작).
const THUMB_SEL = [
  "ytd-thumbnail", "a#thumbnail", "yt-thumbnail-view-model", "yt-lockup-view-model",
  "ytd-rich-grid-media", "ytd-video-renderer", "ytd-compact-video-renderer",
].join(",");
for (const type of ["mouseover", "mouseenter", "mousemove", "pointerover", "pointerenter", "pointermove"]) {
  window.addEventListener(type, (e) => {
    if (settings.enabled !== false && settings.noPreview && e.target instanceof Element && e.target.closest(THUMB_SEL)) {
      e.stopImmediatePropagation();
    }
  }, true);
}
// 혹시 다른 경로로 미리보기가 시작되면 바로 정지
document.addEventListener("play", (e) => {
  const v = e.target;
  if (settings.enabled !== false && settings.noPreview && v instanceof HTMLVideoElement && v.closest("#video-preview")) v.pause();
}, true);

// 실시간 채팅은 숨겨도 iframe이 뒤에서 계속 돌아가므로 아예 제거
setInterval(() => {
  if (settings.enabled === false || !settings.hideChat) return;
  document.querySelectorAll("ytd-live-chat-frame iframe#chatframe").forEach((f) => f.remove());
}, 2000);

injectStyle();
apply();
chrome.storage.sync.get(DEFAULTS, (s) => { settings = s; apply(); });
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  for (const [k, v] of Object.entries(changes)) settings[k] = v.newValue;
  apply();
});
document.addEventListener("DOMContentLoaded", injectStyle);

// ---- 라디오 모드 중계 ----
let radioOn = false;

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "toggle") {
    window.dispatchEvent(new CustomEvent("yt-radio-toggle"));
    setTimeout(() => sendResponse({ radio: radioOn }), 100);
    return true;
  }
  if (msg?.type === "getState") sendResponse({ radio: radioOn });
});

window.addEventListener("yt-radio-state", (e) => {
  radioOn = !!e.detail?.on;
  chrome.runtime.sendMessage({ type: "state", on: radioOn, enabled: settings.enabled !== false }).catch(() => {});
});
