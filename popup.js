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
// 새로고침해야 반영되는 설정
const NEEDS_RELOAD = new Set(["h264", "enabled"]);

const radioBtn = document.getElementById("radio");
const reloadNote = document.getElementById("reload");
let tabId = null;

function setRadioUI(on) {
  radioBtn.classList.toggle("on", on);
  radioBtn.textContent = on ? "📻 라디오 모드 끄기" : "📻 라디오 모드 켜기";
}

function setEnabledUI(enabled) {
  document.body.classList.toggle("disabled", !enabled);
  document.getElementById("master-label").textContent = enabled ? "켜짐" : "꺼짐";
}

// 설정 체크박스
chrome.storage.sync.get(DEFAULTS, (s) => {
  setEnabledUI(s.enabled !== false);
  document.querySelectorAll("input[data-key]").forEach((box) => {
    const key = box.dataset.key;
    box.checked = !!s[key];
    box.addEventListener("change", () => {
      chrome.storage.sync.set({ [key]: box.checked });
      if (key === "enabled") setEnabledUI(box.checked);
      // 채팅은 켤 때는 바로 제거되지만, 다시 보이게 하려면 새로고침 필요
      if (NEEDS_RELOAD.has(key) || (key === "hideChat" && !box.checked)) {
        reloadNote.style.display = "block";
      }
    });
  });
});

// 라디오 모드 버튼
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab || !/^https:\/\/www\.youtube\.com\//.test(tab.url || "")) {
    radioBtn.disabled = true;
    radioBtn.textContent = "📻 유튜브 탭에서 사용 가능";
    return;
  }
  tabId = tab.id;
  chrome.tabs.sendMessage(tabId, { type: "getState" })
    .then((r) => setRadioUI(!!r?.radio))
    .catch(() => {
      radioBtn.disabled = true;
      radioBtn.textContent = "📻 탭을 새로고침해 주세요";
    });
});

radioBtn.addEventListener("click", () => {
  if (!tabId) return;
  chrome.tabs.sendMessage(tabId, { type: "toggle" })
    .then((r) => setRadioUI(!!r?.radio))
    .catch(() => {});
});
