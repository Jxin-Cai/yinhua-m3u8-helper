let currentM3u8Url = null;
let panel = null;

function createPanel() {
  panel = document.createElement('div');
  panel.id = 'yinhua-m3u8-panel';
  panel.innerHTML = `
    <div class="ym-header">
      <span class="ym-title">M3U8 提取</span>
      <span class="ym-close">&times;</span>
    </div>
    <div class="ym-body">
      <div class="ym-status">正在监听视频地址...</div>
      <a class="ym-btn" href="#" target="_blank" style="display:none;">打开 M3U8 播放</a>
      <button class="ym-copy" style="display:none;">复制地址</button>
      <div class="ym-url" style="display:none;"></div>
    </div>
  `;
  document.body.appendChild(panel);

  panel.querySelector('.ym-close').addEventListener('click', () => {
    panel.style.display = 'none';
  });

  panel.querySelector('.ym-copy').addEventListener('click', () => {
    if (currentM3u8Url) {
      navigator.clipboard.writeText(currentM3u8Url).then(() => {
        const btn = panel.querySelector('.ym-copy');
        btn.textContent = '已复制!';
        setTimeout(() => { btn.textContent = '复制地址'; }, 1500);
      });
    }
  });
}

function showUrl(url) {
  currentM3u8Url = url;
  if (!panel) return;

  panel.style.display = 'block';
  panel.querySelector('.ym-status').textContent = '已捕获视频地址:';

  const btn = panel.querySelector('.ym-btn');
  btn.href = url;
  btn.style.display = 'inline-block';

  const copyBtn = panel.querySelector('.ym-copy');
  copyBtn.style.display = 'inline-block';

  const urlDiv = panel.querySelector('.ym-url');
  urlDiv.style.display = 'block';
  urlDiv.textContent = url;
}

function resetPanel() {
  currentM3u8Url = null;
  if (!panel) return;

  panel.querySelector('.ym-status').textContent = '正在监听视频地址...';
  panel.querySelector('.ym-btn').style.display = 'none';
  panel.querySelector('.ym-copy').style.display = 'none';
  panel.querySelector('.ym-url').style.display = 'none';
}

createPanel();

chrome.runtime.sendMessage({ type: 'GET_M3U8' }, (response) => {
  if (chrome.runtime.lastError) return;
  if (response && response.url) {
    showUrl(response.url);
  }
});

setTimeout(() => {
  if (!currentM3u8Url && panel) {
    panel.querySelector('.ym-status').textContent =
      '暂未捕获到地址，请确认视频已开始播放';
  }
}, 8000);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'M3U8_FOUND') {
    showUrl(msg.url);
  }
  if (msg.type === 'PAGE_NAVIGATED') {
    resetPanel();
  }
});
