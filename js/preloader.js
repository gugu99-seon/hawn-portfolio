(function () {
  'use strict';

  const screen = document.querySelector('.loading-screen');
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  let resolveReady;
  let page;
  let finished = false;
  let progressFrame;
  window.portfolioReady = new Promise(resolve => { resolveReady = resolve; });
  screen.hidden = false;
  root.classList.add('is-preloading');

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const domReady = document.readyState !== 'loading' ? Promise.resolve() :
    new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const windowLoaded = document.readyState === 'complete' ? Promise.resolve() :
    new Promise(resolve => window.addEventListener('load', resolve, { once: true }));

  function resize() {
    const ornamentWidth = innerWidth <= 600 ? (innerWidth - 48) / 650 : innerWidth / 1440;
    screen.style.setProperty('--ornament-scale', Math.min(1, ornamentWidth, innerHeight / 900));
    screen.style.setProperty('--cover-scale-x', innerWidth / 1440);
    screen.style.setProperty('--cover-scale-y', innerHeight / 900);
  }
  resize();
  window.addEventListener('resize', resize);

  // 모션 도중 설정이 바뀌어도 진행 중인 애니메이션을 끝내고 다음 단계로 이동합니다.
  const reduceMotion = () => {
    if (motion.matches) animations.forEach(animation => animation.finish());
  };
  motion.addEventListener('change', reduceMotion);

  async function animate(element, keyframes, options) {
    if (motion.matches || !element.animate) {
      Object.assign(element.style, keyframes[keyframes.length - 1]);
      return;
    }
    const animation = element.animate(keyframes, { fill: 'forwards', ...options });
    animations.add(animation);
    try {
      await animation.finished;
      Object.assign(element.style, keyframes[keyframes.length - 1]);
    } finally {
      animations.delete(animation);
      animation.cancel();
    }
  }

  function showStage(name) {
    screen.dataset.stage = name;
    screen.querySelectorAll('.preloader-stage').forEach(stage => {
      stage.hidden = !stage.classList.contains('preloader-' + name);
    });
  }

  function cleanup() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(progressFrame);
    screen.hidden = true;
    screen.dataset.stage = 'complete';
    root.classList.remove('is-preloading');
    if (page) page.inert = false;
    window.removeEventListener('resize', resize);
    motion.removeEventListener('change', reduceMotion);
    resolveReady();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  async function run() {
    await domReady;
    page = document.querySelector('.page');
    if (page) page.inert = true;
    const fontReady = document.fonts ? document.fonts.ready : Promise.resolve();
    // 2단계에 사용할 실제 리소스 상태를 타이핑 중부터 수집합니다.
    // 실패한 이미지도 settled로 처리하여 네트워크 오류가 화면을 영구 차단하지 않게 합니다.
    const images = Array.from(document.images);
    const total = images.length + 2; // 이미지 + 폰트 + window.load
    let settled = 0;
    let resourcesReady = false;
    const track = promise => promise.catch(() => {}).then(() => { settled++; });
    function imageReady(image) {
      const loaded = image.complete ? Promise.resolve() : new Promise(resolve => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
      return loaded.then(() => image.naturalWidth && image.decode ? image.decode() : undefined);
    }
    const resources = Promise.all([
      ...images.map(image => track(imageReady(image))),
      track(fontReady), track(windowLoaded)
    ]).then(() => { resourcesReady = true; });

    // 1. Typography — 완성 폭을 확보한 단어를 왼쪽부터 9글자, 1초 동안 표시합니다.
    await fontReady;
    showStage('intro');
    screen.querySelector('.preloader-intro').style.opacity = '1';
    await animate(screen.querySelector('.preloader-title span'), [
      { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }
    ], { duration: 1000, easing: 'steps(9, end)' });
    if (!motion.matches) await wait(350);

    // 2. Loading — 100%는 load/폰트/이미지 디코드가 전부 끝난 뒤에만 표시합니다.
    showStage('loading');
    const percent = screen.querySelector('.preloader-percent');
    const bar = screen.querySelector('.preloader-progress');
    const fill = screen.querySelector('.preloader-progress-fill');
    await new Promise(resolve => {
      const start = performance.now();
      let displayed = 0;
      let last = start;
      function update(now) {
        const duration = motion.matches ? 0 : 1800;
        const elapsed = duration ? Math.min(1, (now - start) / duration) : 1;
        const target = Math.min(resourcesReady ? 100 : 99, settled / total * 100);
        // 캐시된 페이지에서도 0 → 100을 읽을 수 있고 느린 네트워크에서도 역행하지 않습니다.
        displayed = Math.max(displayed, Math.min(target, elapsed * 100));
        if (elapsed === 1 && displayed < target) displayed = Math.min(target, displayed + (now - last) * .08);
        last = now;
        const value = Math.floor(displayed);
        percent.textContent = value + '%';
        fill.style.transform = 'scaleX(' + value / 100 + ')';
        bar.setAttribute('aria-valuenow', value);
        if (value === 100 && resourcesReady) resolve();
        else progressFrame = requestAnimationFrame(update);
      }
      progressFrame = requestAnimationFrame(update);
    });
    await resources;
    if (motion.matches) { cleanup(); return; }
    await wait(160);

    // 3. Flowing Variation — Figma 회전값, 하단 회전축(520,301), 72ms × 15 + 590ms.
    showStage('variation');
    await Promise.all(Array.from(screen.querySelectorAll('.preloader-panel'), panel => {
      const index = Number(panel.dataset.panel) - 1;
      return animate(panel, [
        { transform: 'rotate(' + (-9.2 * index) + 'deg)', opacity: 0 },
        { transform: 'rotate(0deg)', opacity: 1 }
      ], { duration: 590, delay: index * 72, easing: 'ease-out' });
    }));
    if (!motion.matches) await wait(180);

    // 4a. 좌측 중앙에서 V형 틈을 열어 원본 대각선 커버를 0.7초 동안 드러냅니다.
    screen.dataset.stage = 'cover';
    const cover = screen.querySelector('.preloader-cover');
    cover.hidden = false;
    await animate(cover, [
      { clipPath: 'polygon(0 50%, 0 50%, 0 50%, 0 50%, 0 50%)' },
      { clipPath: 'polygon(0 50%, 0 -50%, 200% 50%, 0 150%, 0 50%)' }
    ], { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)' });
    screen.querySelector('.preloader-surface').hidden = true;
    cover.style.clipPath = 'none';
    if (!motion.matches) await wait(160);

    // 4b. Full Cover 아래의 기존 Hero 모션을 시작하고, V형 구멍을 0.8초간 벌립니다.
    // evenodd: 바깥 사각형에서 좌측 중앙의 삼각형을 빼므로 오른쪽은 틈이 닿기 전까지 유지됩니다.
    // Hero는 기존 DOM 그대로 사용하므로 중간 화면 교체나 배경 깜빡임이 없습니다.
    screen.dataset.stage = 'reveal';
    resolveReady();
    await animate(cover, [
      { clipPath: 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 0 50%, 0 50%, 0 50%, 0 50%, 0 50%, 0 0)' },
      { clipPath: 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 0 50%, 0 -50%, 200% 50%, 0 150%, 0 50%, 0 0)' }
    ], { duration: 800, easing: 'cubic-bezier(.65, 0, .35, 1)' });
    cleanup();
  }

  // 예외가 발생해도 기존 페이지를 사용할 수 있도록 잠금/Promise를 반드시 해제합니다.
  run().catch(error => { console.error('Preloader:', error); cleanup(); });
  window.addEventListener('pageshow', event => { if (event.persisted) cleanup(); });
}());
