// H.264 강제 — 유튜브 플레이어가 코덱을 고르기 전에(document_start) 실행되어야 함.
// 페이지 쪽에서는 chrome.storage를 못 읽으므로 content.js가 localStorage에 복사해 둔 설정을 읽는다.
(() => {
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem("ytLightSettings") || "{}"); } catch (e) {}
  if (settings.enabled === false || settings.h264 === false) return; // 기본값: 켜짐

  const blocked = (type) => /vp0?9|vp8|av01/i.test(String(type || ""));

  const wrapIsTypeSupported = (MS) => {
    if (!MS || !MS.isTypeSupported) return;
    const orig = MS.isTypeSupported.bind(MS);
    MS.isTypeSupported = (type) => (blocked(type) ? false : orig(type));
  };
  wrapIsTypeSupported(window.MediaSource);
  wrapIsTypeSupported(window.ManagedMediaSource);

  const origCanPlay = HTMLMediaElement.prototype.canPlayType;
  HTMLMediaElement.prototype.canPlayType = function (type) {
    return blocked(type) ? "" : origCanPlay.call(this, type);
  };

  const mc = navigator.mediaCapabilities;
  if (mc && mc.decodingInfo) {
    const origDecoding = mc.decodingInfo.bind(mc);
    mc.decodingInfo = (config) => {
      if (config && config.video && blocked(config.video.contentType)) {
        return Promise.resolve({ supported: false, smooth: false, powerEfficient: false });
      }
      return origDecoding(config);
    };
  }
})();
