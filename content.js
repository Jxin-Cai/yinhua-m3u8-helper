let currentM3u8Url = null;
let panel = null;
let launcher = null;

const SAKURA_MARK = `
  <svg class="ym-mark" viewBox="0 0 32 32" aria-hidden="true">
    <g fill="#ff8fab">
      <ellipse cx="16" cy="8.2" rx="4" ry="6.6"></ellipse>
      <ellipse cx="16" cy="8.2" rx="4" ry="6.6" transform="rotate(72 16 16)"></ellipse>
      <ellipse cx="16" cy="8.2" rx="4" ry="6.6" transform="rotate(144 16 16)"></ellipse>
      <ellipse cx="16" cy="8.2" rx="4" ry="6.6" transform="rotate(216 16 16)"></ellipse>
      <ellipse cx="16" cy="8.2" rx="4" ry="6.6" transform="rotate(288 16 16)"></ellipse>
    </g>
    <circle cx="16" cy="16" r="3.1" fill="#ffd76a"></circle>
  </svg>
`;

function createPanel() {
  panel = document.createElement('div');
  panel.id = 'yinhua-m3u8-panel';
  panel.className = 'ym-state-listening';
  panel.innerHTML = `
    <div class="ym-glow"></div>
    <div class="ym-header">
      <div class="ym-brand">
        ${SAKURA_MARK}
        <div class="ym-heading">
          <span class="ym-title">樱花 M3U8</span>
          <span class="ym-kicker">播放源提取</span>
        </div>
      </div>
      <button type="button" class="ym-close" aria-label="最小化面板">&times;</button>
    </div>
    <div class="ym-body">
      <div class="ym-status">
        <span class="ym-dot" aria-hidden="true"></span>
        <span class="ym-status-text">正在监听视频地址...</span>
      </div>
      <div class="ym-actions">
        <a class="ym-btn" href="#" target="_blank" hidden>打开 M3U8 播放</a>
        <button type="button" class="ym-copy" hidden>复制地址</button>
      </div>
      <div class="ym-url" hidden></div>
    </div>
  `;
  document.body.appendChild(panel);

  launcher = document.createElement('button');
  launcher.id = 'yinhua-m3u8-launcher';
  launcher.type = 'button';
  launcher.hidden = true;
  launcher.setAttribute('aria-label', '展开 M3U8 提取面板');
  launcher.innerHTML = SAKURA_MARK;
  document.body.appendChild(launcher);

  panel.querySelector('.ym-close').addEventListener('click', () => {
    panel.hidden = true;
    launcher.hidden = false;
  });

  launcher.addEventListener('click', () => {
    panel.hidden = false;
    launcher.hidden = true;
  });

  panel.querySelector('.ym-copy').addEventListener('click', () => {
    if (!currentM3u8Url) return;
    navigator.clipboard.writeText(currentM3u8Url).then(() => {
      const btn = panel.querySelector('.ym-copy');
      btn.classList.add('is-copied');
      btn.textContent = '已复制';
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = '复制地址';
      }, 1600);
    });
  });
}

function setState(state, text) {
  if (!panel) return;
  panel.classList.remove('ym-state-listening', 'ym-state-ready', 'ym-state-empty');
  panel.classList.add(`ym-state-${state}`);
  panel.querySelector('.ym-status-text').textContent = text;
}

function showUrl(url) {
  currentM3u8Url = url;
  if (!panel) return;

  panel.hidden = false;
  if (launcher) launcher.hidden = true;
  setState('ready', '已捕获可用播放地址');

  const btn = panel.querySelector('.ym-btn');
  btn.href = url;
  btn.hidden = false;

  panel.querySelector('.ym-copy').hidden = false;

  const urlDiv = panel.querySelector('.ym-url');
  urlDiv.hidden = false;
  urlDiv.textContent = url;
}

function resetPanel() {
  currentM3u8Url = null;
  if (!panel) return;

  setState('listening', '正在监听视频地址...');
  panel.querySelector('.ym-btn').hidden = true;
  panel.querySelector('.ym-copy').hidden = true;
  panel.querySelector('.ym-url').hidden = true;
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
    setState('empty', '暂未捕获到地址，请确认视频已开始播放');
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
