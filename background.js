const m3u8ByTab = new Map();

const PLAYER_ORIGINS = [
  'https://player.mcue.cc',
  'https://www.yinhuadm.cc'
];

function isM3u8Url(url) {
  if (!url || url.startsWith('blob:')) return false;
  try {
    return new URL(url).pathname.toLowerCase().includes('.m3u8');
  } catch {
    return false;
  }
}

function isFromPlayer(initiator) {
  if (!initiator) return false;
  return PLAYER_ORIGINS.some((origin) => initiator.startsWith(origin));
}

function rememberUrl(tabId, url, initiator) {
  const fromPlayer = isFromPlayer(initiator);
  const existing = m3u8ByTab.get(tabId);

  if (existing?.fromPlayer && !fromPlayer) return;
  if (existing?.url === url) return;

  m3u8ByTab.set(tabId, { url, fromPlayer });
  chrome.tabs.sendMessage(tabId, {
    type: 'M3U8_FOUND',
    url
  }).catch(() => {});
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url || changeInfo.status === 'loading') {
    m3u8ByTab.delete(tabId);
  }
});

chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (details.tabId <= 0 || !isM3u8Url(details.url)) return;
    rememberUrl(details.tabId, details.url, details.initiator);
  },
  { urls: ['*://*/*.m3u8*'] }
);

chrome.tabs.onRemoved.addListener((tabId) => {
  m3u8ByTab.delete(tabId);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_M3U8' && sender.tab) {
    sendResponse({ url: m3u8ByTab.get(sender.tab.id)?.url || null });
  }
  return true;
});
