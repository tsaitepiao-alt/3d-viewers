/* gsap-fx.js — GSAP 動效層（3d-viewers 首頁）
   安全原則：
   ・GSAP 沒載入（CDN 被擋／離線）→ 直接 return，交給 scroll-fx.js 的淡入，內容照常顯示
   ・prefers-reduced-motion → 不做任何動畫
   ・只有 GSAP 真的可用時才設 window.__gsapFx，scroll-fx.js 看到這個旗標就跳過自己的淡入 */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);
  window.__gsapFx = true;

  if (reduce) { ScrollTrigger.refresh(); return; }

  function boot() {
    /* ① Hero 進場 */
    var hero = document.querySelector('.hero');
    if (hero) {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero .badge',    { y: 14, autoAlpha: 0, duration: .5 })
        .from('.hero .eb',       { y: 14, autoAlpha: 0, duration: .5 }, '-=.3')
        .from('.hero h1',        { y: 26, autoAlpha: 0, duration: .7 }, '-=.34')
        .from('.hero p',         { y: 20, autoAlpha: 0, duration: .6 }, '-=.46')
        .from('.hero #hstart',   { y: 14, autoAlpha: 0, duration: .5 }, '-=.36')
        .from('.hero .scrolltip',{ autoAlpha: 0, duration: .6 }, '-=.2');

      /* Hero 整塊隨滾動上移（子元素不受影響，避免與進場撞屬性） */
      gsap.to(hero, {
        yPercent: -8, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 }
      });
    }

    /* ② 卡片：進入畫面時淡入＋上移，依序錯開 */
    var cards = document.querySelectorAll('[data-reveal]');
    if (cards.length) {
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.fromTo(batch, { y: 34, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: .75, stagger: .09, ease: 'power3.out', overwrite: true });
        }
      });
    }

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });

    /* 保險：3.5 秒後任何還停在不可見狀態的元素一律還原，絕不讓內容留白 */
    setTimeout(function () {
      var els = document.querySelectorAll('[data-reveal]');
      for (var i = 0; i < els.length; i++) {
        if (parseFloat(getComputedStyle(els[i]).opacity) < 0.9) {
          gsap.set(els[i], { clearProps: 'opacity,visibility,transform' });
        }
      }
      var heroKids = document.querySelectorAll('.hero .badge, .hero .eb, .hero h1, .hero p, .hero #hstart, .hero .scrolltip');
      for (var j = 0; j < heroKids.length; j++) {
        if (parseFloat(getComputedStyle(heroKids[j]).opacity) < 0.9) {
          gsap.set(heroKids[j], { clearProps: 'opacity,visibility,transform' });
        }
      }
    }, 3500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
