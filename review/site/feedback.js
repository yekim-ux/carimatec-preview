/* 검토용 시안 전용 피드백 도구. 아임웹에는 올리지 않는다.
   '시안 올리기.bat' 이 공개 시안의 모든 페이지에 자동으로 붙인다.
   저장: 구글 시트 + Apps Script (tools/feedback-apps-script.gs) */
(function () {
  'use strict';
  // Apps Script 배포 후 나오는 웹 앱 주소(…/exec)를 따옴표 안에 넣는다. 비어 있으면 이 기기에만 저장(시험용).
  var API = 'https://script.google.com/macros/s/AKfycbw-PYpiV183S8iQzHTRz_r1NDDGMSaqsRjmd7SIa55IKXidSM3VoFxCQKsJkfTsjqiq/exec';

  if (window.__cmfb) return;
  window.__cmfb = true;

  var script = document.currentScript;
  var root = new URL('../', script.src);            // 시안 최상위 폴더
  var VER = script.getAttribute('data-ver') || '';
  var PAGE = decodeURIComponent(location.pathname.slice(root.pathname.length)) || 'index.html';

  // 1차 피드백 원본은 v7 보관본(review-v7/)에서만 보이고, 지금 시안(v8)에는 요약과 새 댓글만 보인다.
  var ROUND2 = Date.parse('2026-12-16T00:00:00Z');   // 이 시각 전 댓글 = 1차(v7)
  var ARCHIVE = /\/review-v7\/$/.test(root.pathname);  // 보관본은 읽기 전용
  var V7 = new URL('../review-v7/', root);
  var firstRound = function (c) { return Date.parse(c.time) < ROUND2; };
  var v7Page = function (page) { return new URL(page === 'main-v8.html' ? 'main-v7.html' : page, V7).href; };

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; }
  }
  var CID = store('cmfb-cid');
  if (!CID) { CID = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); store('cmfb-cid', CID); }

  // 기획 의도 메모는 시트가 아니라 site/memos.txt (원본: 저장소의 의도메모.txt)에서만 읽는다.
  // 웹에서는 쓰거나 고칠 수 없다.
  var MEMO = '의도메모';
  var memoData = [];
  function parseMemos(txt) {
    var out = [], page = '', cur = null;
    txt.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line) {
      var m;
      if (/^\/\//.test(line)) return;
      if ((m = /^===\s*(\S+)/.exec(line))) { page = m[1]; cur = null; return; }
      if ((m = /^\[([^\]]+)\]\s*(.*)$/.exec(line))) {
        cur = { id: 'memo' + out.length, device: MEMO, page: page, sel: m[1] === '페이지' ? '' : m[1], where: m[2] || m[1], text: '', x: 0.98, y: 0, parent: '' };
        out.push(cur); return;
      }
      if (cur) cur.text += line + '\n';
    });
    out.forEach(function (c) { c.text = c.text.trim(); });
    return out.filter(function (c) { return c.page && c.text; });
  }
  fetch(new URL('site/memos.txt', root), { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (t) { memoData = parseMemos(t); if (loaded) render(); })
    .catch(function () { });
  var loaded = false;
  var summary = {};                                  // 페이지별 1차 피드백 반영 요약 (원본: 저장소의 피드백요약.txt)
  if (!ARCHIVE) fetch(new URL('site/feedback-summary.txt', root), { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (t) {
      var page = '';
      t.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line) {
        var m;
        if (/^\/\//.test(line)) return;
        if ((m = /^===\s*(\S+)/.exec(line))) { page = m[1]; summary[page] = ''; return; }
        if (page) summary[page] += line + '\n';
      });
      Object.keys(summary).forEach(function (k) { summary[k] = summary[k].trim(); });
      if (loaded) render();
    })
    .catch(function () { });

  /* ---------- 저장소 ---------- */
  function local() { try { return JSON.parse(store('cmfb-local') || '[]'); } catch (e) { return []; } }
  function load() {
    if (!API) return Promise.resolve(local());
    return fetch(API + '?cid=' + encodeURIComponent(CID))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.ok) throw new Error(d.error); return d.items; });
  }
  function send(body) {
    body.cid = CID;
    if (!API) {
      var all = local();
      if (body.action === 'delete') all = all.filter(function (c) { return c.id !== body.id && c.parent !== body.id; });
      else {
        var c = body.comment;
        c.id = 'L' + Date.now().toString(36); c.time = new Date().toISOString(); c.status = '신규'; c.mine = true;
        all.push(c);
      }
      store('cmfb-local', JSON.stringify(all));
      return Promise.resolve();
    }
    // text/plain 으로 보내야 Apps Script 가 사전 요청(preflight) 없이 받는다
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.ok) throw new Error(d.error); });
  }

  /* ---------- 화면 ---------- */
  var host = document.createElement('div');
  host.id = 'cmfb-host';
  host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483000';
  document.documentElement.appendChild(host);
  var sh = host.attachShadow({ mode: 'open' });
  sh.innerHTML = '<style>' +
    '*{box-sizing:border-box;margin:0;padding:0;font-family:Pretendard,"Malgun Gothic",system-ui,sans-serif;letter-spacing:0}' +
    '[hidden]{display:none!important}' +
    'button{cursor:pointer;border:0;background:none;color:inherit;font-size:14px}' +
    '.fabs{position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-end;gap:8px}' +
    '.fab{background:#5E2A84;color:#fff;border:2px solid #5E2A84;border-radius:999px;padding:11px 16px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.28);white-space:nowrap}' +
    '.fab.alt{background:#fff;color:#5E2A84}' +
    '.panel{position:fixed;top:0;right:0;bottom:0;width:360px;background:#fff;color:#1d1b20;box-shadow:-6px 0 28px rgba(0,0,0,.2);display:flex;flex-direction:column;font-size:14px;line-height:1.5}' +
    '.head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #e6e3ea}' +
    '.head b{font-size:16px}.x{font-size:22px;line-height:1;padding:4px 8px}' +
    '.acts{display:flex;gap:8px;padding:12px 16px}' +
    '.btn{flex:1;border:1px solid #5E2A84;border-radius:8px;padding:10px;font-weight:700;color:#5E2A84}' +
    '.btn.p{background:#5E2A84;color:#fff}.btn:disabled{opacity:.5}' +
    '.note{margin:0 16px 8px;padding:8px 10px;border-radius:8px;background:#fff4d6;font-size:13px}' +
    '.list{flex:1;overflow:auto;padding:0 16px 20px;overscroll-behavior:contain}' +
    '.item{border:1px solid #e6e3ea;border-radius:10px;padding:10px 12px;margin-top:10px}' +
    '.item.on{border-color:#5E2A84;box-shadow:0 0 0 2px #C9A2E6}' +
    '.meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:#6b6670}' +
    '.meta b{color:#1d1b20;font-size:13px}' +
    '.num{background:#5E2A84;color:#fff;border-radius:999px;min-width:20px;height:20px;display:inline-grid;place-items:center;font-size:12px;font-weight:700;padding:0 5px}' +
    '.tag{border-radius:4px;padding:0 6px;background:#eee9f3}.tag.done{background:#dcf3e1;color:#17632c}.tag.hold{background:#fff0d0;color:#7a5200}' +
    '.txt{white-space:pre-wrap;word-break:break-word;margin-top:4px}' +
    '.where{font-size:12px;color:#6b6670;margin-top:2px}' +
    '.small{font-size:12px;color:#5E2A84;margin-top:6px;margin-right:10px;text-decoration:underline}' +
    '.reply{border-left:3px solid #e6e3ea;padding-left:8px;margin-top:8px}' +
    '.empty{color:#6b6670;text-align:center;padding:28px 0}' +
    '.others{margin-top:18px;font-size:13px}.others a{display:block;color:#5E2A84;padding:4px 0}' +
    '.form{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,calc(100vw - 24px));background:#fff;color:#1d1b20;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:16px;font-size:14px}' +
    '.form b{display:block;margin-bottom:8px}' +
    '.form input,.form textarea{width:100%;border:1px solid #cfcad6;border-radius:8px;padding:9px 10px;font-size:16px;margin-bottom:8px;background:#fff;color:#1d1b20}' +
    '.form textarea{min-height:90px;resize:vertical}.row{display:flex;gap:8px}' +
    '.hint{color:#6b6670;font-size:12px;margin:-2px 0 8px}' +
    '.err{color:#b3261e;font-size:13px;margin-bottom:8px}' +
    '.bar{position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#1d1b20;color:#fff;border-radius:999px;padding:9px 10px 9px 18px;font-size:14px;display:flex;gap:12px;align-items:center;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.3)}' +
    '.bar button{background:#fff;color:#1d1b20;border-radius:999px;padding:5px 12px;font-weight:700}' +
    '.pin{position:absolute;width:28px;height:28px;margin:-28px 0 0 -14px;border-radius:50% 50% 50% 4px;background:#5E2A84;color:#fff;border:2px solid #fff;font-size:13px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.35)}' +
    '.pin.done{background:#2e7d43}.pin.hold{background:#9a6b00}.pin.on,.pin.draft{background:#e0457b}' +
    '.memo{position:absolute;transform:translateX(-100%);margin-top:12px;width:max-content;max-width:min(280px,80vw);background:#fff3a8;color:#2b2600;border-radius:4px 4px 14px 4px;box-shadow:0 6px 18px rgba(0,0,0,.28);font-size:13px;line-height:1.55;text-align:left}' +
    '.memo.page{position:fixed;transform:none;margin:0;left:12px;max-width:min(280px,calc(100vw - 200px));bottom:calc(24px + env(safe-area-inset-bottom,0px))}' +
    '.memo>button{display:block;width:100%;text-align:left;padding:7px 12px;font-weight:700;font-size:13px}' +
    '.memo>div{padding:0 12px 10px;white-space:pre-wrap;word-break:break-word;max-height:40vh;overflow:auto}' +
    '.dock{position:fixed;left:12px;bottom:calc(24px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-start;gap:8px;max-width:min(300px,calc(100vw - 200px))}' +
    '.dock .memo{position:static;transform:none;margin:0;max-width:100%}' +
    '.memo.fbsum,.sumcard{background:#e3f4e8;color:#12351d}.sumcard{border-radius:10px;padding:10px 12px;margin-top:10px}' +
    '.memo a,.sumcard a{color:#17632c;font-weight:700;display:inline-block;margin-top:6px}' +
    '.old{position:fixed;left:50%;top:10px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 24px);background:#1d1b20;color:#fff;border-radius:12px;padding:9px 16px;font-size:13px;line-height:1.5;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.3)}.old a{color:#E2C8F5;font-weight:700;margin-left:8px}' +
    '.sticky{background:#fff3a8;border-radius:4px 4px 14px 4px;padding:10px 12px;margin-top:10px;color:#2b2600}' +
    '.sticky .where{color:#6e6200}.sub{margin-top:16px;font-weight:700}' +
    '@media(max-width:640px){.old{top:130px;font-size:12px}.fab{font-size:13px;padding:9px 13px}.panel{top:auto;left:0;width:auto;height:68vh;border-radius:16px 16px 0 0}.bar{font-size:13px}}' +
    '</style>' +
    '<div class="pins"></div>' +
    '<div class="fabs"><button type="button" class="fab" data-f="point">📍 위치 찍고 피드백</button><button type="button" class="fab alt" data-f="page">📝 페이지 피드백</button></div>' +
    '<aside class="panel" hidden><div class="head"><b>이 페이지 피드백</b><button type="button" class="x" aria-label="닫기">×</button></div>' +
    '<div class="acts"><button type="button" class="btn p" data-a="point">📍 위치 찍고 댓글</button><button type="button" class="btn" data-a="page">📝 페이지 댓글</button></div>' +
    '<div class="note" hidden></div><div class="list"></div></aside>' +
    '<div class="bar" hidden><span>고칠 곳을 눌러 주세요</span><button type="button">취소</button></div>' +
    '<form class="form" hidden></form>';

  var $ = function (s) { return sh.querySelector(s); };
  var fab = $('.fabs'), pageFab = $('[data-f="page"]'), panel = $('.panel'), list = $('.list'), bar = $('.bar'), form = $('.form'), note = $('.note'), pins = $('.pins');
  var all = [], items = [], pinned = [], opened = {}, picking = false, draft = null, active = '', loadError = '';

  if (ARCHIVE) {
    $('[data-f="point"]').hidden = true; $('.acts').hidden = true;
    $('.head b').textContent = '1차 피드백 원본 (v7)';
    var old = document.createElement('div'); old.className = 'old';
    old.textContent = '이전 버전(v7) · 1차 피드백 원본 보관용';
    var go = document.createElement('a');
    go.href = new URL('../review/' + (PAGE === 'main-v7.html' ? 'main-v8.html' : PAGE), root).href; go.textContent = '최신 시안(v8) 보기 →';
    old.appendChild(go); sh.appendChild(old);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    return e;
  }

  /* ---------- 위치 기억 ---------- */
  function selectorOf(node) {
    var parts = [];
    while (node && node.nodeType === 1 && node !== document.body && node !== document.documentElement) {
      if (node.id && document.querySelectorAll('#' + CSS.escape(node.id)).length === 1) { parts.unshift('#' + CSS.escape(node.id)); return parts.join('>'); }
      var i = 1, s = node;
      while ((s = s.previousElementSibling)) if (s.localName === node.localName) i++;
      parts.unshift(CSS.escape(node.localName) + ':nth-of-type(' + i + ')');
      node = node.parentElement;
    }
    parts.unshift('body');
    return parts.join('>');
  }
  function describe(node) {
    var t = (node.getAttribute('alt') || node.getAttribute('aria-label') || node.textContent || '').replace(/\s+/g, ' ').trim();
    if (t) return '"' + t.slice(0, 40) + (t.length > 40 ? '…' : '') + '"';
    var n = node.localName;
    return n === 'img' ? '사진' : n === 'video' ? '영상' : (n === 'svg' || n === 'canvas') ? '그림' : '영역';
  }
  function visible(node) {
    if (!node.getClientRects().length) return false;
    if (node.checkVisibility) return node.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    return getComputedStyle(node).visibility !== 'hidden';
  }
  // 저장된 위치를 지금 화면의 문서 좌표로 바꾼다. 안 보이면(숨은 슬라이드·접힌 메뉴 등) null.
  function pointOf(c) {
    var node = null;
    try { node = document.querySelector(c.sel); } catch (e) { }
    if (!node || !visible(node)) return null;
    var r = node.getBoundingClientRect();
    var x = r.left + r.width * Number(c.x) + scrollX, y = r.top + r.height * Number(c.y) + scrollY;
    if (x < 0 || x > document.documentElement.clientWidth) return null;   // 옆으로 밀려난 슬라이드
    return { x: x, y: y };
  }
  function hostOffset() {
    var r = host.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY };
  }
  function drawPins() {
    var o = hostOffset();
    pinned.concat(draft ? [{ c: draft, b: draft.pin }] : []).forEach(function (p) {
      var at = pointOf(p.c);
      p.b.hidden = !at;
      if (at) { p.b.style.left = (at.x - o.x) + 'px'; p.b.style.top = (at.y - o.y) + 'px'; }
    });
  }

  /* ---------- 목록 ---------- */
  function when(t) {
    var d = new Date(t);
    return isNaN(d) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function cls(status) { return status === '반영' ? 'done' : status === '보류' ? 'hold' : ''; }
  function body(c, num) {
    var box = el('div'), meta = el('div', 'meta');
    if (num) meta.appendChild(el('span', 'num', num));
    meta.appendChild(el('b', '', c.name));
    meta.appendChild(el('span', '', when(c.time) + (c.device ? ' · ' + c.device : '')));
    if (cls(c.status)) meta.appendChild(el('span', 'tag ' + cls(c.status), c.status));
    box.appendChild(meta);
    box.appendChild(el('div', 'txt', c.text));
    return box;
  }
  function delButton(c) {
    var b = el('button', 'small', '삭제');
    b.onclick = function (e) {
      e.stopPropagation();
      if (b.textContent === '삭제') { b.textContent = '한 번 더 누르면 삭제'; return; }
      b.disabled = true;
      send({ action: 'delete', id: c.id }).then(refresh, function () { b.disabled = false; b.textContent = '삭제 실패 · 다시'; });
    };
    return b;
  }
  function render() {
    var mine = items.filter(function (c) { return c.page === PAGE && c.device !== MEMO; });
    var memos = memoData.filter(function (c) { return c.page === PAGE; });
    var tops = mine.filter(function (c) { return !c.parent; });
    pageFab.textContent = (ARCHIVE ? '📝 1차 피드백 원본' : '📝 페이지 피드백') + (tops.length ? ' ' + tops.length : '');

    pins.textContent = ''; pinned = []; list.textContent = '';
    var n = 0;
    dock = el('div', 'dock'); pins.appendChild(dock);
    renderSummary();
    renderMemos(memos);
    if (memos.length || summary[PAGE]) list.appendChild(el('div', 'sub', '의견 (' + tops.length + ')'));
    tops.forEach(function (c) {
      var num = '';
      if (c.sel) {
        num = String(++n);
        var pin = el('button', 'pin ' + cls(c.status) + (c.id === active ? ' on' : ''), num);
        pin.title = c.name + ': ' + c.text;
        pin.onclick = function () { open(); focus(c, false); };
        pins.appendChild(pin);
        pinned.push({ c: c, b: pin });
      }
      var card = el('div', 'item' + (c.id === active ? ' on' : ''));
      card.dataset.id = c.id;
      card.appendChild(body(c, num));
      card.appendChild(el('div', 'where', c.sel ? '📍 ' + c.where + (pointOf(c) ? '' : ' (지금 화면에는 안 보임)') : '📝 페이지 전체'));
      mine.filter(function (r) { return r.parent === c.id; }).forEach(function (r) {
        var rb = body(r); rb.className = 'reply';
        if (r.mine && !ARCHIVE) rb.appendChild(delButton(r));
        card.appendChild(rb);
      });
      var rep = el('button', 'small', '답글');
      rep.onclick = function (e) { e.stopPropagation(); showForm({ parent: c.id }, c.name + '님에게 답글'); };
      if (!ARCHIVE) card.appendChild(rep);
      if (c.mine && !ARCHIVE) card.appendChild(delButton(c));
      if (c.sel) card.onclick = function () { focus(c, true); };
      list.appendChild(card);
    });
    if (!tops.length) list.appendChild(el('div', 'empty', loadError ? '' : '아직 댓글이 없습니다.'));

    var count = {};
    items.forEach(function (c) { if (!c.parent && c.device !== MEMO && c.page !== PAGE) count[c.page] = (count[c.page] || 0) + 1; });
    var keys = Object.keys(count).sort();
    if (keys.length) {
      var others = el('div', 'others');
      others.appendChild(el('b', '', '다른 페이지 댓글'));
      keys.forEach(function (k) {
        var a = el('a', '', k + ' · ' + count[k] + '개');
        a.href = new URL(k, root).href;
        others.appendChild(a);
      });
      list.appendChild(others);
    }

    note.textContent = loadError || (API ? '' : '시험 모드: 아직 구글 시트에 연결되지 않아 이 기기에만 저장됩니다.');
    note.hidden = !note.textContent;
    drawPins();
  }
  // 노란 메모지: 섹션 메모는 해당 섹션 오른쪽 위, 페이지 메모는 화면 왼쪽 아래. 누르면 펼쳐진다.
  function sticker(cls, label, list_, key) {
    var box = el('div', cls), head = el('button', '', label), text = el('div');
    text.textContent = list_.map(function (c) { return c.text; }).join('\n\n');
    text.hidden = !opened[key];
    head.onclick = function () { opened[key] = !opened[key]; text.hidden = !opened[key]; };
    box.appendChild(head); box.appendChild(text);
    pins.appendChild(box);
    return box;
  }
  // 1차 피드백은 짧은 요약만 보여 주고, 원본은 v7 보관본으로 연결한다
  var dock;
  function v7Link() {
    var a = el('a', '', '원본 댓글 보기 (v7) →');
    a.href = v7Page(PAGE); a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  function renderSummary() {
    if (!summary[PAGE]) return;
    var box = sticker('memo fbsum', '✅ 1차 피드백 반영 요약', [{ text: summary[PAGE] }], 'fbsum');
    box.lastChild.appendChild(el('br')); box.lastChild.appendChild(v7Link());
    dock.appendChild(box);
    list.appendChild(el('div', 'sub', '✅ 1차 피드백 반영 요약'));
    var card = el('div', 'sumcard');
    card.appendChild(el('div', 'txt', summary[PAGE])); card.appendChild(v7Link());
    list.appendChild(card);
  }
  function renderMemos(memos) {
    if (!memos.length) return;
    var whole = memos.filter(function (c) { return !c.sel; });
    if (whole.length) dock.appendChild(sticker('memo', '🗒 이 페이지의 기획 의도', whole, 'page'));
    var bySel = {};
    memos.forEach(function (c) { if (c.sel) (bySel[c.sel] = bySel[c.sel] || []).push(c); });
    Object.keys(bySel).forEach(function (sel) {
      pinned.push({ c: bySel[sel][0], b: sticker('memo', '🗒 기획 의도', bySel[sel], sel) });
    });
    list.appendChild(el('div', 'sub', '🗒 기획 의도'));
    memos.slice().sort(function (a, b) { return (a.sel ? 1 : 0) - (b.sel ? 1 : 0); }).forEach(function (c) {
      var card = el('div', 'sticky');
      card.appendChild(el('div', 'where', c.sel ? '섹션 · ' + c.where : '페이지 전체'));
      card.appendChild(el('div', 'txt', c.text));
      if (c.sel) card.onclick = function () { opened[c.sel] = true; focus(c, true); };
      list.appendChild(card);
    });
  }
  function focus(c, scroll) {
    active = c.id;
    var at = scroll && pointOf(c);
    if (at) {
      // 휴대폰에서는 아래 패널에 가리지 않게 위쪽에 놓는다
      window.scrollTo({ top: Math.max(0, at.y - innerHeight * (innerWidth <= 640 ? .18 : .4)), behavior: 'smooth' });
    }
    render();
    var card = list.querySelector('[data-id="' + CSS.escape(c.id) + '"]');
    if (card && !scroll) card.scrollIntoView({ block: 'nearest' });
  }
  function refresh() {
    return load().then(function (d) { all = d.filter(function (c) { return c.device !== MEMO; }); items = all.filter(function (c) { return firstRound(c) === ARCHIVE; }); loadError = ''; }, function () { loadError = '댓글을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.'; })
      .then(function () { loaded = true; render(); });
  }

  /* ---------- 쓰기 ---------- */
  function open() { panel.hidden = false; fab.hidden = true; }
  function close() { panel.hidden = true; fab.hidden = false; }
  function endForm() {
    form.hidden = true; form.textContent = '';
    if (draft) { draft.pin.remove(); draft = null; }
  }
  function showForm(extra, title) {
    endForm();
    form.appendChild(el('b', '', title));
    var name = el('input'); name.placeholder = '이름 (선택사항, 예: 영업 김OO)'; name.maxLength = 30; name.value = store('cmfb-name');
    var text = el('textarea'); text.placeholder = '어떻게 바꾸면 좋을지 적어 주세요'; text.maxLength = 2000;
    var hint = el('div', 'hint', '이름은 선택사항입니다. 비워 두면 "익명"으로 등록됩니다.');
    var err = el('div', 'err'); err.hidden = true;
    var row = el('div', 'row'), cancel = el('button', 'btn', '취소'), ok = el('button', 'btn p', '등록');
    ok.type = 'submit';
    row.appendChild(cancel); row.appendChild(ok);
    [name, hint, text, err, row].forEach(function (e) { form.appendChild(e); });
    if (extra.sel) {
      draft = extra;
      draft.pin = el('button', 'pin draft', '+');
      pins.appendChild(draft.pin);
      drawPins();
    }
    cancel.onclick = endForm;
    form.onsubmit = function (e) {
      e.preventDefault();
      var nm = name.value.trim(), tx = text.value.trim();
      if (!tx) { err.textContent = '내용을 적어 주세요.'; err.hidden = false; return; }
      store('cmfb-name', nm);
      ok.disabled = true; ok.textContent = '저장 중…'; err.hidden = true;
      var c = {
        name: nm || '익명', text: tx, page: PAGE, title: document.title, url: location.href.split('#')[0], ver: VER,
        parent: extra.parent || '', sel: extra.sel || '', x: extra.sel ? extra.x : '', y: extra.sel ? extra.y : '', where: extra.where || '',
        device: (innerWidth <= 640 ? '휴대폰' : innerWidth <= 1024 ? '태블릿' : 'PC'), width: innerWidth
      };
      send({ action: 'add', comment: c }).then(function () {
        endForm(); open(); return refresh();
      }, function () {
        ok.disabled = false; ok.textContent = '등록';
        err.textContent = '저장하지 못했습니다. 다시 눌러 주세요.'; err.hidden = false;
      });
    };
    form.hidden = false;
    text.focus();
  }

  function setPicking(on) {
    picking = on; bar.hidden = !on; fab.hidden = on || !panel.hidden;
    document.documentElement.style.cursor = on ? 'crosshair' : '';
  }
  // 위치 찍기 중에는 링크·버튼이 동작하지 않게 먼저 가로챈다
  window.addEventListener('click', function (e) {
    if (!picking || e.composedPath().indexOf(host) >= 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var node = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (node.ownerSVGElement) { while (node.ownerSVGElement) node = node.ownerSVGElement; }
    var r = node.getBoundingClientRect();
    var where = describe(node);
    setPicking(false);
    showForm({
      sel: selectorOf(node), where: where,
      x: +((e.clientX - r.left) / (r.width || 1)).toFixed(4),
      y: +((e.clientY - r.top) / (r.height || 1)).toFixed(4)
    }, '📍 ' + where);
  }, true);

  // 위치 찍기는 바로 시작, 페이지 피드백은 목록과 입력창을 함께 연다
  $('[data-f="point"]').onclick = function () { endForm(); setPicking(true); refresh(); };
  pageFab.onclick = function () { open(); refresh(); if (!ARCHIVE) showForm({}, '📝 페이지 전체 의견'); };
  $('.x').onclick = close;
  bar.querySelector('button').onclick = function () { setPicking(false); open(); };
  $('[data-a="point"]').onclick = function () { endForm(); close(); setPicking(true); };
  $('[data-a="page"]').onclick = function () { showForm({}, '📝 페이지 전체 의견'); };
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (picking) { setPicking(false); open(); } else if (!form.hidden) endForm();
  });
  // 페이지 쪽 단축키(슬라이드 넘기기 등)가 입력 중에 반응하지 않게
  ['keydown', 'keyup'].forEach(function (t) { form.addEventListener(t, function (e) { if (e.key !== 'Escape') e.stopPropagation(); }); });

  setInterval(function () { if (!document.hidden) drawPins(); }, 300);
  addEventListener('scroll', drawPins, { passive: true, capture: true });
  addEventListener('resize', drawPins);
  setInterval(function () { if (!document.hidden && !panel.hidden && form.hidden) refresh(); }, 30000);

  refresh().then(function () {
    // 시트의 '바로가기' 링크(#fb=번호)로 들어오면 그 댓글을 바로 보여 준다
    var m = /^#fb=([\w-]+)$/.exec(location.hash);
    var c = m && items.filter(function (i) { return i.id === m[1]; })[0];
    // 1차 댓글의 예전 바로가기는 v7 보관본으로 보낸다
    var was = m && !c && !ARCHIVE && all.filter(function (i) { return i.id === m[1]; })[0];
    if (was) { location.replace(v7Page(was.page) + location.hash); return; }
    if (c) { open(); setTimeout(function () { focus(c, true); }, 600); }
  });
})();
