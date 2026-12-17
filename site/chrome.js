/* 검토용 미리보기 전용: 아임웹이 그리는 상단 헤더·하단 푸터를 흉내 낸다.
   아임웹에 올릴 때는 쓰지 않는다(아임웹 헤더·푸터 편집에서 만든다). */
(function () {
  var here = location.pathname.split('/').slice(-2).join('/');  // 예: v2/x1.html, carimatec-preview/main-v8.html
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
    '/Contact_Us': 'v2/contact.html', '/AS': 'v2/as.html', '/Support_Manual': 'v2/support.html', '/support': 'v2/support.html', '/contact': 'v2/contact.html',
    '/': 'main-v8.html'
  };
  function route() {
    document.querySelectorAll('a[href^="/"]').forEach(function (a) {
      var raw = a.getAttribute('href'), path = raw.split('#')[0].split('?')[0];
      if (ROUTES[path]) a.setAttribute('href', P(ROUTES[path]));
      else { a.setAttribute('data-soon', '1'); a.setAttribute('data-real-href', raw); }
    });
  }

  // 2026-12-17 개편: 소프트웨어는 단독 메뉴, 핵심 기술·뉴스는 회사소개로, 사례는 응용 분야 한곳으로, 리소스 → 고객지원
  var MENU = [
    { label: '제품', href: P('v2/products.html'), cols: [
      { title: '산업용', items: [['X1', 'v2/x1.html'], ['DM400', 'v2/dm400.html'], ['DM4K', 'v2/dm4k.html'], ['DM4K Ultra', 'v2/dm4k-ultra.html']] },
      { title: '데스크탑', items: [['IML-16K', 'v2/iml-16k.html'], ['IML-16K Ultra', 'v2/iml-16k-ultra.html'], ['IMD-C', 'v2/imd-c.html']] },
      { title: '바이오', items: [['ZENESIS', 'v2/zenesis.html']] },
      { title: '후처리', items: [['CL 후경화기', 'v2/cl.html']] }
    ], foot: [['전체 제품 보기', 'v2/products.html'], ['전체 제품 비교', 'v2/compare.html']] },
    { label: '소재', href: P('v2/materials.html'), cols: [
      { title: '소재 분류', items: [['General', 'v2/materials.html#general'], ['Engineering', 'v2/materials.html#engineering'], ['Elastomer', 'v2/materials.html#elastomer'], ['Functional', 'v2/materials.html#functional']] },
      { title: '찾기 · 주문', items: [['용도로 고르기', 'v2/materials.html#mt2-need'], ['전체 물성표', 'v2/materials.html#mt2-list'], ['주문 · MSDS 요청', 'v2/materials.html#mt2-info']] }
    ] },
    { label: '소프트웨어', href: P('v2/software.html'), cols: [{ items: [['CARIMA Slicer V2', 'v2/software.html#sw2-slicer'], ['CHITUBOX Pro', 'v2/software.html#sw2-chitu']] }] },
    { label: '응용 분야', href: P('v2/applications.html'), cols: [
      { title: '의료 · 바이오', items: [['치과', 'v2/applications.html#ap2-dental'], ['의료기기', 'v2/applications.html#ap2-medical'], ['의료 모형', 'v2/applications.html#ap2-model'], ['바이오', 'v2/applications.html#ap2-bio']] },
      { title: '산업 · 제조', items: [['정밀 부품 · 지그', 'v2/applications.html#ap2-parts'], ['대량 생산 · 자동화', 'v2/applications.html#ap2-mass'], ['소비재 · 스포츠', 'v2/applications.html#ap2-consumer'], ['주얼리 · 피규어', 'v2/applications.html#ap2-jewelry'], ['세라믹 · 소재 연구', 'v2/applications.html#ap2-ceramic']] },
      { title: '사례', items: [['도입 사례', 'v2/applications.html#ap2-case']] }
    ] },
    { label: '고객지원', href: P('v2/support.html'), cols: [{ items: [['문의하기', 'v2/contact.html'], ['A/S 접수', 'v2/as.html'], ['자료 다운로드', 'v2/support.html'], ['출력 가이드', 'v2/resources.html#rs2-guide'], ['자주 묻는 질문', 'v2/applications.html#ap2-faq'], ['용어 사전', 'v2/resources.html#rs2-glossary']] }] },
    { label: '회사소개', href: P('v2/company.html'), cols: [{ items: [['회사 개요', 'v2/company.html'], ['핵심 기술', 'v2/technology.html'], ['연혁', 'v2/company.html#co2-history'], ['뉴스', 'v2/resources.html#rs2-news'], ['CI · 로고', 'v2/company.html#co2-ci'], ['오시는 길', 'v2/company.html#co2-loc']] }] }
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
    }).join('') + (m.foot ? '<div class="pvh-foot">' + m.foot.map(function (it) { return link(it[0], it[1]); }).join('') + '</div>' : '');
    var cur = m.href.slice(-(here.length)) === here ? ' aria-current="page"' : '';
    return '<li class="pvh-item"><a class="pvh-top" href="' + m.href + '"' + cur + '>' + m.label + '</a>' +
      '<button type="button" class="pvh-tog" aria-label="' + m.label + ' 하위 메뉴" aria-expanded="false"></button><div class="pvh-drop' + (m.cols.length > 1 ? ' is-wide' : '') + '">' + cols + '</div></li>';
  }).join('');

  var header =
    '<header class="pvh" role="banner">' +
      '<div class="pvh-in">' +
        '<a class="pvh-logo" href="' + P('main-v8.html') + '" aria-label="캐리마텍 홈"><img src="' + P('site/logo.png') + '" alt="CARIMATEC" width="150" height="31"></a>' +
        '<nav class="pvh-nav" aria-label="주 메뉴"><ul>' + nav + '</ul></nav>' +
        '<div class="pvh-btns"><a class="pvh-btn" href="' + P('v2/as.html') + '">A/S 접수</a><a class="pvh-btn is-fill" href="' + P('v2/contact.html') + '">문의하기</a></div>' +
        '<button type="button" class="pvh-burger" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '</div>' +
    '</header>';

  var footer =
    '<footer class="pvf" role="contentinfo"><div class="pvf-in">' +
      '<div class="pvf-top"><img src="' + P('site/logo.png') + '" alt="CARIMATEC" width="130" height="27">' +
        '<nav class="pvf-links"><a href="' + SOON + '" data-soon="1">개인정보처리방침</a><a href="' + SOON + '" data-soon="1">이용약관</a><a href="' + P('v2/as.html') + '">A/S 접수</a><a href="' + P('v2/contact.html') + '">문의하기</a></nav></div>' +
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
    addTop();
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
        li.classList.remove('is-shut');
        if (open) { li.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
    h.querySelectorAll('.pvh-item').forEach(function (li) {
      ['mouseleave', 'focusin'].forEach(function (ev) { li.addEventListener(ev, function () { li.classList.remove('is-shut'); }); });
    });
    // 같은 페이지 안 위치로 가는 항목을 눌러도 펼침 메뉴가 닫히게 (PC에서는 마우스가 나갈 때까지 잠시 숨김)
    h.querySelectorAll('.pvh-drop a').forEach(function (a) {
      a.addEventListener('click', function () {
        var li = a.closest('.pvh-item'); a.blur();
        h.classList.remove('is-open'); li.classList.remove('is-open'); li.classList.add('is-shut');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-soon]');
      if (a) { e.preventDefault(); toast(); }
      if (!e.target.closest || !e.target.closest('.pvh')) h.querySelectorAll('.pvh-item').forEach(function (x) { x.classList.remove('is-open'); });
    });
  }
  /* 맨 위로 버튼: imweb/공통_맨위로_버튼.html 과 같은 코드 */
  var TOP = "<!-- 맨 위로 버튼 — 아임웹 [환경설정 > SEO/고급 설정 > 바디(Body) 코드]에 넣으면 모든 페이지에 나옵니다. 2026-12-11 -->\n<button type=\"button\" id=\"cm-top\" aria-label=\"맨 위로 가기\" hidden>\n<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path d=\"M12 19V5M5 12l7-7 7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>\n</button>\n<style>\n#cm-top{position:fixed;right:24px;bottom:24px;z-index:9990;width:52px;height:52px;border-radius:50%;border:0;padding:0;background:#5E2A84;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(20,18,26,.25);opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s,background .2s;pointer-events:none}\n#cm-top.is-on{opacity:1;transform:none;pointer-events:auto}\n#cm-top:hover{background:#7A2E9A}\n#cm-top:focus-visible{outline:3px solid #C9A2E6;outline-offset:3px}\n#cm-top[hidden]{display:flex}\n@media (max-width:768px){#cm-top{right:16px;bottom:16px;width:46px;height:46px}}\n</style>\n<script>\n(function(){\n  var b=document.getElementById('cm-top'); if(!b) return;\n  function on(){ b.classList.toggle('is-on',window.pageYOffset>600); }\n  window.addEventListener('scroll',on,{passive:true}); on();\n  b.addEventListener('click',function(){\n    var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;\n    window.scrollTo({top:0,behavior:rm?'auto':'smooth'});\n  });\n})();\n</script>\n";
  function addTop() {
    var d = document.createElement('div'); d.innerHTML = TOP;
    [].slice.call(d.childNodes).forEach(function (n) {
      if (n.tagName === 'SCRIPT') { var sc = document.createElement('script'); sc.textContent = n.textContent; document.body.appendChild(sc); }
      else document.body.appendChild(n);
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
