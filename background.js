const m3u8Urls = new Map();

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url || changeInfo.status === 'loading') {
    m3u8Urls.delete(tabId);
  }
});

chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (details.url.includes('.m3u8')) {
      const tabId = details.tabId;
      if (tabId > 0) {
        m3u8Urls.set(tabId, details.url);
        chrome.tabs.sendMessage(tabId, {
          type: 'M3U8_FOUND',
          url: details.url
        }).catch(() => {});
      }
    }
  },
  { urls: ["https://*.lzcdn27.com/*"] }
);

chrome.tabs.onRemoved.addListener((tabId) => {
  m3u8Urls.delete(tabId);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_M3U8' && sender.tab) {
    const url = m3u8Urls.get(sender.tab.id);
    sendResponse({ url: url || null });
  }
  return true;
});
