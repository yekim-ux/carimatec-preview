/* 검토용 미리보기 전용: 아임웹이 그리는 상단 헤더·하단 푸터를 흉내 낸다.
   아임웹에 올릴 때는 쓰지 않는다(아임웹 헤더·푸터 편집에서 만든다). */
(function () {
  var here = location.pathname.split('/').slice(-2).join('/');  // 예: v2/x1.html, carimatec-preview/main-v7.html
  // 하위 폴더(v2/ 등)에서도 열리도록, 이 스크립트 위치를 기준으로 경로를 붙인다
  var ME = document.currentScript && document.currentScript.getAttribute('src') || 'site/chrome.js';
  var B = ME.replace(/site\/chrome\.js.*$/, '');
  var P = function (file) { return B + file; };   // 미리보기 안의 페이지
  var SOON = '#soon';                            // 아직 시안이 없는 페이지

  // 아임웹 주소(/X1 등)를 미리보기 페이지로 연결 — 메인과 장비 v2 페이지가 서로 오갈 수 있게
  var ROUTES = {
    '/X1': 'v2/x1.html', '/DM400': 'v2/dm400.html', '/DM4K': 'v2/dm4k.html',
    '/DM4K-Ultra': 'v2/dm4k-ultra.html', '/82': 'v2/dm4k-ultra.html',
    '/IML-16K': 'v2/iml-16k.html', '/IML': 'v2/iml-16k.html', '/78': 'v2/iml-16k.html',
    '/IML-16K-Ultra': 'v2/iml-16k-ultra.html', '/100': 'v2/iml-16k-ultra.html',
    '/IMD-C': 'v2/imd-c.html', '/ZENESIS': 'v2/zenesis.html', '/bioprinting': 'v2/zenesis.html',
    '/Curing_Machine': 'v2/cl.html', '/CL300Pro': 'v2/cl.html', '/CL-Series': 'v2/cl.html', '/CL300PRO': 'v2/cl.html', '/software': 'v2/software.html', '/Carimatec_Slicer_V2': 'v2/software.html', '/110': 'v2/software.html', '/compare': 'v2/compare.html', '/technology': 'v2/technology.html', '/3d-printers': 'v2/products.html', '/products': 'v2/products.html', '/resin-materials': 'v2/materials.html', '/company': 'v2/company.html', '/applications': 'v2/applications.html', '/resources': 'v2/resources.html', '/Support': 'v2/resources.html', '/Newsletter': 'v2/resources.html#rs2-news', '/Application': 'v2/applications.html#ap2-dental', '/45864': 'v2/applications.html#ap2-dental', '/Medical': 'v2/applications.html#ap2-medical', '/Jewelry': 'v2/applications.html#ap2-jewelry', '/CaseStudy': 'v2/applications.html#ap2-case', '/CARIMATEC': 'v2/company.html', '/company-intro': 'v2/company.html', '/CompanyOverview': 'v2/company.html', '/General': 'v2/materials.html#general', '/Functional': 'v2/materials.html#functional', '/DentalResin': 'v2/materials.html', '/Enginnering': 'v2/materials.html#engineering', '/ceramic': 'v2/materials.html',
    '/': 'main-v7.html'
  };
  function route() {
    document.querySelectorAll('a[href^="/"]').forEach(function (a) {
      var raw = a.getAttribute('href'), path = raw.split('#')[0].split('?')[0];
      if (ROUTES[path]) a.setAttribute('href', P(ROUTES[path]));
      else { a.setAttribute('data-soon', '1'); a.setAttribute('data-real-href', raw); }
    });
  }

  var MENU = [
    { label: '제품', href: P('v2/products.html'), cols: [
      { title: '산업용', items: [['X1', 'v2/x1.html'], ['DM400', 'v2/dm400.html'], ['DM4K', 'v2/dm4k.html'], ['DM4K Ultra', 'v2/dm4k-ultra.html']] },
      { title: '데스크탑', items: [['IML-16K', 'v2/iml-16k.html'], ['IML-16K Ultra', 'v2/iml-16k-ultra.html'], ['IMD-C', 'v2/imd-c.html']] },
      { title: '바이오', items: [['ZENESIS', 'v2/zenesis.html']] },
      { title: '후처리 · 기타', items: [['CL 후경화기', 'v2/cl.html'], ['전체 제품 비교', 'v2/compare.html'], ['핵심 기술', 'v2/technology.html']] }
    ] },
    { label: '소재', href: P('v2/materials.html'), cols: [{ items: [['용도로 고르기', 'v2/materials.html#mt2-need'], ['전체 물성표', 'v2/materials.html#mt2-list'], ['구매 · 자료', 'v2/materials.html#mt2-info']] }] },
    { label: '소프트웨어', href: P('v2/software.html'), cols: [{ items: [['CARIMA Slicer V2', 'v2/software.html#sw2-slicer'], ['CHITUBOX Pro', 'v2/software.html#sw2-chitu']] }] },
    { label: '응용 분야', href: P('v2/applications.html'), cols: [{ items: [['분야별 장비 · 소재', 'v2/applications.html#ap2-list'], ['도입 사례', 'v2/applications.html#ap2-case'], ['자주 묻는 질문', 'v2/applications.html#ap2-faq']] }] },
    { label: '리소스', href: P('v2/resources.html'), cols: [{ items: [['실적 · 사례', 'v2/resources.html#rs2-case'], ['기술 가이드 · 자료', 'v2/resources.html#rs2-guide'], ['뉴스 · 뉴스레터', 'v2/resources.html#rs2-news'], ['용어 사전', 'v2/resources.html#rs2-glossary']] }] },
    { label: '회사소개', href: P('v2/company.html'), cols: [{ items: [['회사소개', 'v2/company.html'], ['연혁', 'v2/company.html#co2-history'], ['CI · 로고', 'v2/company.html#co2-ci'], ['오시는 길', 'v2/company.html#co2-loc']] }] }
  ];

  function link(t, h) {
    var on = (here === h || here.slice(-h.length - 1) === '/' + h) ? ' aria-current="page"' : '';
    var soon = h === SOON ? ' data-soon="1"' : '';
    return '<a href="' + (h === SOON ? h : P(h)) + '"' + on + soon + '>' + t + '</a>';
  }

  var nav = MENU.map(function (m, i) {
    var cols = m.cols.map(function (c) {
      return '<div class="pvh-col">' + (c.title ? '<b>' + c.title + '</b>' : '') +
        c.items.map(function (it) { return link(it[0], it[1]); }).join('') + '</div>';
    }).join('');
    var cur = m.href.slice(-(here.length)) === here ? ' aria-current="page"' : '';
    return '<li class="pvh-item"><a class="pvh-top" href="' + m.href + '"' + cur + '>' + m.label + '</a>' +
      '<button type="button" class="pvh-tog" aria-label="' + m.label + ' 하위 메뉴" aria-expanded="false"></button><div class="pvh-drop' + (m.cols.length > 1 ? ' is-wide' : '') + '">' + cols + '</div></li>';
  }).join('');

  var header =
    '<header class="pvh" role="banner">' +
      '<div class="pvh-in">' +
        '<a class="pvh-logo" href="' + P('main-v7.html') + '" aria-label="캐리마텍 홈"><img src="' + P('site/logo.png') + '" alt="CARIMATEC" width="150" height="31"></a>' +
        '<nav class="pvh-nav" aria-label="주 메뉴"><ul>' + nav + '</ul></nav>' +
        '<div class="pvh-btns"><a class="pvh-btn" href="' + SOON + '" data-soon="1">A/S 접수</a><a class="pvh-btn is-fill" href="' + SOON + '" data-soon="1">문의하기</a></div>' +
        '<button type="button" class="pvh-burger" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '</div>' +
    '</header>';

  var footer =
    '<footer class="pvf" role="contentinfo"><div class="pvf-in">' +
      '<div class="pvf-top"><img src="' + P('site/logo.png') + '" alt="CARIMATEC" width="130" height="27">' +
        '<nav class="pvf-links"><a href="' + SOON + '" data-soon="1">개인정보처리방침</a><a href="' + SOON + '" data-soon="1">이용약관</a><a href="' + SOON + '" data-soon="1">A/S 접수</a><a href="' + SOON + '" data-soon="1">문의하기</a></nav></div>' +
      '<p>상호명: ㈜캐리마텍 <i>|</i> 대표자: 이광민 <i>|</i> 사업자등록번호: 505-86-03049</p>' +
      '<p>주소: 서울 강서구 양천로 551-17 (가양동, 한화비즈메트로1차) 1211호</p>' +
      '<p>Tel. 02-3663-8877 <i>|</i> Fax. 02-3283-4466 <i>|</i> 이메일: sales@carima.co.kr</p>' +
      '<p class="pvf-copy">Copyright ⓒ 2026 ㈜캐리마텍 All rights reserved.</p>' +
    '</div></footer>';

  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = P('site/chrome.css');
  document.head.appendChild(css);

  function mount() {
    document.body.insertAdjacentHTML('afterbegin', header);
    document.body.insertAdjacentHTML('beforeend', footer);
    route();
    var h = document.querySelector('.pvh');
    var burger = h.querySelector('.pvh-burger');
    burger.addEventListener('click', function () {
      var open = h.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open);
    });
    h.querySelectorAll('.pvh-tog').forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.parentNode, open = !li.classList.contains('is-open');
        h.querySelectorAll('.pvh-item').forEach(function (x) { x.classList.remove('is-open'); x.querySelector('.pvh-tog').setAttribute('aria-expanded', 'false'); });
        if (open) { li.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-soon]');
      if (a) { e.preventDefault(); toast(); }
      if (!e.target.closest || !e.target.closest('.pvh')) h.querySelectorAll('.pvh-item').forEach(function (x) { x.classList.remove('is-open'); });
    });
  }
  var t;
  function toast() {
    var el = document.querySelector('.pv-toast');
    if (!el) { el = document.createElement('div'); el.className = 'pv-toast'; el.textContent = '이 페이지는 아직 시안 준비 중입니다.'; document.body.appendChild(el); }
    el.classList.add('is-on'); clearTimeout(t); t = setTimeout(function () { el.classList.remove('is-on'); }, 1800);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
