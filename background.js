// 단축키(Alt+R) → 현재 탭 라디오 모드 토글
chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== "toggle-radio" || !tab?.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "toggle" }).catch(() => {});
});

// 라디오 모드가 켜진 탭은 아이콘에 ON 배지
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "state" || !sender.tab) return;
  const tabId = sender.tab.id;
  chrome.action.setBadgeText({ tabId, text: msg.on ? "ON" : "" });
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#e53935" });
});
