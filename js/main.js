(function () {
  'use strict';

  if (!window.jQuery || !window.gsap || !window.ScrollTrigger) return;

  jQuery(function ($) {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    const projects = document.querySelector('.projects');
    const viewport = projects.querySelector('.project-viewport');
    const track = projects.querySelector('.project-track');
    const cards = Array.from(track.children);
    const $current = $('#project-current');

    function nearestCard() {
      const bounds = viewport.getBoundingClientRect();
      const center = bounds.left + bounds.width / 2;
      let nearest = 0;
      let shortestDistance = Infinity;

      cards.forEach(function (card, index) {
        const box = card.getBoundingClientRect();
        const distance = Math.abs(box.left + box.width / 2 - center);
        if (distance < shortestDistance) {
          nearest = index;
          shortestDistance = distance;
        }
      });

      $current.text(String(nearest + 1).padStart(2, '0'));
      return nearest;
    }

    $(viewport).on('scroll', nearestCard);

    media.add('(prefers-reduced-motion: no-preference)', function () {
      gsap.from('.hero-art img', { scale: 1.12, yPercent: -3, duration: 2.2, ease: 'power2.out' });

      gsap.to('.hero-art', {
        yPercent: 17,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });

      function revealText(timeline, elements, position = 0) {
        timeline.fromTo(elements, {
          clipPath: 'inset(100% -4px -4px -4px)'
        }, {
          clipPath: 'inset(-5% -4px -4px -4px)',
          duration: .8,
          stagger: .085,
          ease: 'power3.out',
          clearProps: 'clipPath'
        }, position);
      }

      $('[data-reveal-group]').each(function () {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: this, start: 'top 85%', once: true }
        });
        const portrait = this.querySelector('.portrait');

        if (portrait) {
          timeline.from(portrait, { y: 28, autoAlpha: 0, duration: .75, ease: 'power3.out' });
        }

        revealText(timeline, $(this).find('[data-text-reveal]').toArray(), portrait ? .15 : 0);
      });

      // 카드 문구는 세로 스크롤과 가로 스크롤에서 모두 카드가 보일 때 공개합니다.
      const projectText = new Map();
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio < .35) return;
          projectText.get(entry.target).play();
          observer.unobserve(entry.target);
        });
      }, { threshold: .35 });

      cards.forEach(function (element) {
        const timeline = gsap.timeline({ paused: true });
        revealText(timeline, Array.from(element.querySelectorAll('[data-text-reveal]')));
        projectText.set(element, timeline);
        observer.observe(element);
      });

      $('#projects-title, .project-hint').each(function () {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: this, start: 'top 95%', once: true }
        });
        revealText(timeline, [this]);
      });

      gsap.from('.footer h2, .footer-message, .footer-contact, .footer small', {
        y: index => 36 - index * 8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.footer',
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true
        }
      });

      return () => observer.disconnect();
    });

    media.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', function () {
      viewport.scrollLeft = 0;
      projects.classList.add('is-pinned');

      const distance = () => Math.max(0, track.offsetWidth - viewport.clientWidth);
      const scaleCard = cards.map(card => gsap.quickSetter(card, 'scale'));

      function updateCards() {
        const nearest = nearestCard();
        scaleCard.forEach((set, index) => set(index === nearest ? 1 : .96));
      }

      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        onUpdate: updateCards,
        scrollTrigger: {
          trigger: projects,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: .45,
          invalidateOnRefresh: true,
          onRefresh: updateCards
        }
      });

      $(viewport).on('keydown.projects', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const position = slide.scrollTrigger.start - Number(gsap.getProperty(track, 'x'));
        const step = cards[1].offsetLeft - cards[0].offsetLeft;
        const next = position + (event.key === 'ArrowRight' ? step : -step);
        window.scrollTo(0, gsap.utils.clamp(slide.scrollTrigger.start, slide.scrollTrigger.end, next));
      });

      return function () {
        $(viewport).off('keydown.projects');
        projects.classList.remove('is-pinned');
        gsap.set(cards, { clearProps: 'transform' });
        nearestCard();
      };
    });

    $(window).on('load', () => ScrollTrigger.refresh());
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
}());
