// ==UserScript==
// @name         Twitch Chat Resizer
// @match        https://www.twitch.tv/*
// @author       rebel_bandit
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const KEY = 'twitch_video_only_chat_width';

  const MIN = 300;
  const MAX = 760;

  const CHAT_TOP = 0;
  const CHAT_BOTTOM = 50;

  const VIDEO_GAP = 50;
  const VIDEO_LEFT_MARGIN = 0;

  const HANDLE_GAP = 0;
  const HANDLE_WIDTH = 3;

  let width = Number(localStorage.getItem(KEY)) || 420;
  let handle;
  let dragging = false;

  const clamp = v => Math.max(MIN, Math.min(MAX, v));

  function liveChat() {
    return document.querySelector('#live-page-chat');
  }

  function rightColumn() {
    return document.querySelector('[data-a-target="right-column-chat-bar"]') ||
           document.querySelector('.right-column.right-column--beside');
  }

  function innerChat() {
    return document.querySelector(
      '.channel-root__right-column.channel-root__right-column--expanded'
    );
  }

  function player() {
    return document.querySelector(
      '.channel-root__player.channel-root__player--with-chat'
    );
  }

  function videoBox() {
    return document.querySelector('.channel-page__video-player') ||
           document.querySelector('.tw-aspect');
  }

  function infoSection() {
    return document.querySelector(
      '.channel-root__info.channel-root__info--with-chat'
    );
  }

  function infoContent() {
    return document.querySelector('.channel-info-content');
  }

  function liveStreamInformation() {
    return document.querySelector('#live-channel-stream-information');
  }

  function aboutPanel() {
    return document.querySelector('#live-channel-about-panel');
  }

  function apply(v) {
    width = clamp(v);

    const chat = liveChat();
    const rc = rightColumn();
    const ic = innerChat();
    const p = player();
    const vb = videoBox();

    const info = infoSection();
    const infoInner = infoContent();
    const streamInfo = liveStreamInformation();
    const about = aboutPanel();

    if (!chat || !p) return;

    const leftEdge = VIDEO_LEFT_MARGIN;
    const playerWidth =
      window.innerWidth - leftEdge - width - VIDEO_GAP;

    // CHAT
    chat.style.setProperty('position', 'fixed', 'important');
    chat.style.setProperty('top', `${CHAT_TOP}px`, 'important');
    chat.style.setProperty('right', '0px', 'important');
    chat.style.setProperty('left', 'auto', 'important');
    chat.style.setProperty('bottom', `${CHAT_BOTTOM}px`, 'important');

    chat.style.setProperty('width', `${width}px`, 'important');
    chat.style.setProperty('min-width', `${width}px`, 'important');
    chat.style.setProperty('max-width', `${width}px`, 'important');

    chat.style.setProperty(
      'height',
      `calc(100vh - ${CHAT_TOP}px - ${CHAT_BOTTOM}px)`,
      'important'
    );

    chat.style.setProperty('z-index', '9999999', 'important');

    for (const el of [rc, ic]) {
      if (!el) continue;

      el.style.setProperty('width', `${width}px`, 'important');
      el.style.setProperty('min-width', `${width}px`, 'important');
      el.style.setProperty('max-width', `${width}px`, 'important');
      el.style.setProperty('height', '100%', 'important');

      el.style.setProperty(
        'transform',
        'translateX(0px) translateZ(0px)',
        'important'
      );
    }

    // VIDEO
    p.style.setProperty('position', 'absolute', 'important');
    p.style.setProperty('left', `${leftEdge}px`, 'important');
    p.style.setProperty('right', 'auto', 'important');
    p.style.setProperty('width', `${playerWidth}px`, 'important');
    p.style.setProperty('max-width', `${playerWidth}px`, 'important');
    p.style.setProperty('transform', 'none', 'important');

    if (vb) {
      vb.style.setProperty('width', '100%', 'important');
      vb.style.setProperty('max-width', '100%', 'important');
      vb.style.setProperty('margin-left', '0px', 'important');
      vb.style.setProperty('left', '0px', 'important');
      vb.style.setProperty('transform', 'none', 'important');
    }

    // CHANNEL INFO / ABOUT AREA MATCHES VIDEO WIDTH
const infoWidth = Math.round(playerWidth * 1); // 93%

for (const el of [info, infoInner, streamInfo, about]) {
  if (!el) continue;

  el.style.setProperty('width', `${infoWidth}px`, 'important');
  el.style.setProperty('max-width', `${infoWidth}px`, 'important');
  el.style.setProperty('box-sizing', 'border-box', 'important');
}

    if (info) {
      info.style.setProperty('margin-left', `${leftEdge}px`, 'important');
      info.style.setProperty('margin-right', '0px', 'important');
      info.style.setProperty('padding-left', '0px', 'important');
    }

    localStorage.setItem(KEY, String(width));
    placeHandle();
  }

  function placeHandle() {
    if (!handle) return;

    handle.style.left =
      `${window.innerWidth - width - HANDLE_GAP - HANDLE_WIDTH / 2}px`;

    handle.style.top = `${CHAT_TOP}px`;

    handle.style.height =
      `calc(100vh - ${CHAT_TOP}px - ${CHAT_BOTTOM}px)`;
  }

  function createHandle() {
    if (handle) return;

    handle = document.createElement('div');
    handle.id = 'twitch-video-only-chat-handle';

    Object.assign(handle.style, {
      position: 'fixed',
      width: `${HANDLE_WIDTH}px`,
      zIndex: '2147483647',
      cursor: 'col-resize',
      background: 'rgba(145,70,255,.6)',
      opacity: '0',
      transition: 'opacity 0.15s ease'
    });

    handle.addEventListener('mouseenter', () => {
      handle.style.opacity = '1';
    });

    handle.addEventListener('mouseleave', () => {
      if (!dragging) {
        handle.style.opacity = '0';
      }
    });

    handle.addEventListener('mousedown', e => {
      dragging = true;
      handle.style.opacity = '1';

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      const handleX = window.innerWidth - width;

      if (
        Math.abs(e.clientX - handleX) < 20 ||
        dragging
      ) {
        handle.style.opacity = '1';
      } else {
        handle.style.opacity = '0';
      }

      if (!dragging) return;

      apply(window.innerWidth - e.clientX);
    });

    document.addEventListener('mouseup', () => {
      dragging = false;

      document.body.style.cursor = '';
      document.body.style.userSelect = '';

      handle.style.opacity = '0';
    });

    document.body.appendChild(handle);
  }

  function init() {
    if (!liveChat() || !player()) return;

    createHandle();
    apply(width);
  }

  setInterval(init, 500);

  window.addEventListener('resize', () => {
    apply(width);
  });

})();
