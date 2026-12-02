let enabled = true;

// 단축키(Alt+R) → 현재 탭 라디오 모드 토글
chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== "toggle-radio" || !tab?.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "toggle" }).catch(() => {});
});

// 전체 OFF면 회색 OFF, 라디오 모드 켜진 탭은 빨간 ON
function setBadge(tabId, radioOn) {
  const opts = tabId ? { tabId } : {};
  const text = !enabled ? "OFF" : radioOn ? "ON" : "";
  chrome.action.setBadgeText({ ...opts, text });
  chrome.action.setBadgeBackgroundColor({ ...opts, color: enabled ? "#e53935" : "#757575" });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "state" || !sender.tab) return;
  if (typeof msg.enabled === "boolean") enabled = msg.enabled;
  setBadge(sender.tab.id, !!msg.on);
});

chrome.storage.sync.get({ enabled: true }, (s) => { enabled = s.enabled !== false; setBadge(null, false); });
chrome.storage.onChanged.addListener((c, area) => {
  if (area !== "sync" || !c.enabled) return;
  enabled = c.enabled.newValue !== false;
  setBadge(null, false);
});
