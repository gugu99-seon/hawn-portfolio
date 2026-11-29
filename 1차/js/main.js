/* jQuery: DOM 준비와 이벤트 / GSAP: 패럴랙스, ScrollTrigger 순차 등장 */
(function () {
  'use strict';

  // 라이브러리를 사용할 수 없어도 HTML 본문은 그대로 읽을 수 있습니다.
  if (!window.jQuery || !window.gsap || !window.ScrollTrigger) return;

  jQuery(function ($) {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    // OS의 동작 줄이기 설정이 바뀌면 진행 중인 효과도 자동으로 해제됩니다.
    media.add('(prefers-reduced-motion: no-preference)', function () {
      const $hero = $('.hero');
      const image = document.querySelector('.hero__image');
      const layer = document.querySelector('.hero__parallax');

      // 접속 시 물결이 천천히 가까워졌다가 원래 구도로 자리 잡습니다.
      // 별도의 wrapper에 스크롤 이동을 적용하여 두 효과가 충돌하지 않습니다.
      const entrance = gsap.fromTo(image,
        { scale: 1.12, filter: 'brightness(0.84)' },
        { scale: 1, filter: 'brightness(1)', duration: 2.2, ease: 'power2.out' }
      );

      gsap.to(layer, {
        yPercent: 16,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: $hero[0],
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          invalidateOnRefresh: true
        }
      });

      // 같은 그룹의 제목·설명·아이콘을 DOM 순서대로 등장시킵니다.
      $('[data-reveal-group]').each(function () {
        const elements = $(this).find('[data-reveal]').toArray();
        gsap.from(elements, {
          y: 36,
          autoAlpha: 0,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: this,
            start: 'top 88%',
            once: true
          }
        });
      });

      // 뒤로 가기 캐시에서 복귀할 때 최초 접속 효과를 재시작하지 않습니다.
      const restore = function (event) {
        if (event.originalEvent.persisted) {
          entrance.progress(1);
          ScrollTrigger.refresh();
        }
      };
      $(window).on('pageshow.profile', restore);
      return function () { $(window).off('pageshow.profile', restore); };
    });

    // 웹폰트 및 사진 로드 후 실제 위치로 스크롤 기준점을 다시 계산합니다.
    $(window).on('load.profile', function () { ScrollTrigger.refresh(); });
    if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  });
}());
