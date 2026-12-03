(function () {
  'use strict';

  if (!window.jQuery || !window.gsap || !window.ScrollTrigger) return;

  jQuery(async function ($) {
    await window.portfolioReady;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    const projects = document.querySelector('.projects');
    const viewport = projects.querySelector('.project-viewport');
    const track = projects.querySelector('.project-track');
    const cards = Array.from(track.querySelectorAll(':scope > .project-card'));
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

      const segmenter = Intl.Segmenter && new Intl.Segmenter(document.documentElement.lang, { granularity: 'grapheme' });
      const splitTextNodes = [];
      const revealInterval = .24;
      const letterDuration = 1.2;
      const aboutTitleDuration = .4;

      function splitText(element) {
        const letters = [];
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);

        textNodes.forEach(function (node) {
          if (!node.data.trim()) return;
          const wrapper = document.createElement('span');
          const readable = document.createElement('span');
          const visual = document.createElement('span');
          readable.className = 'reveal-readable';
          readable.textContent = node.data;
          visual.setAttribute('aria-hidden', 'true');

          node.data.split(/(\s+)/u).forEach(function (part) {
            if (!part.trim()) {
              visual.append(part);
              return;
            }

            const word = document.createElement('span');
            word.className = 'reveal-word';
            const segments = segmenter ? Array.from(segmenter.segment(part), ({ segment }) => segment) : Array.from(part);
            for (const segment of segments) {
              const letter = document.createElement('span');
              letter.className = 'reveal-letter';
              letter.textContent = segment;
              word.append(letter);
              letters.push(letter);
            }
            visual.append(word);
          });

          wrapper.append(readable, visual);
          node.replaceWith(wrapper);
          splitTextNodes.push({ wrapper, node });
        });

        return letters;
      }

      function revealText(timeline, elements) {
        const groups = elements.map((element, index) => ({
          element,
          letters: splitText(element),
          start: index * revealInterval
        }));
        const title = groups.find(({ element }) => element.id === 'portfolio-title');
        const titleEnd = title && title.start + letterDuration + (title.letters.length - 1) * revealInterval;
        const aboutTitle = groups.find(({ element }) => element.id === 'about-title');
        const aboutIntroDuration = .6;

        groups.forEach(function ({ element, letters, start }) {
          let duration = letterDuration;
          let stagger = revealInterval;

          if (title && element.matches('.hero-name, .hero-description') && letters.length > 1) {
            stagger = (titleEnd - start - letterDuration) / (letters.length - 1);
          }

          const isAboutTitle = element === aboutTitle?.element;
          const isAboutIntro = aboutTitle && element.matches('.intro-lead, .intro-name');
          const isProjectsOrFooterTitle = element.matches('#projects-title, .footer h2');
          const isFooterCopy = element.matches('.footer-message, .footer-contact, .footer small');
          const sectionTitleDuration = .6;
          let groupDuration;

          if (isAboutTitle) groupDuration = aboutTitleDuration;
          if (isAboutIntro) {
            groupDuration = aboutIntroDuration;
            start = aboutTitle.start + aboutTitleDuration;
          }
          if (isProjectsOrFooterTitle) groupDuration = sectionTitleDuration;
          if (isFooterCopy) {
            groupDuration = .7;
            start = sectionTitleDuration;
          }

          if (groupDuration !== undefined) {
            const normalDuration = letterDuration + (letters.length - 1) * revealInterval;
            const timeScale = groupDuration / normalDuration;
            duration *= timeScale;
            stagger *= timeScale;
          }

          timeline.fromTo(letters, {
            clipPath: 'inset(-4px 100% -4px -4px)'
          }, {
            clipPath: 'inset(-4px -5% -4px -4px)',
            duration,
            stagger,
            ease: 'power3.out'
          }, start);
        });
      }

      $('[data-reveal-group]').each(function () {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: this, start: 'top 85%', toggleActions: 'play none none reverse' }
        });
        const text = $(this).find('[data-text-reveal]').toArray();
        if (text.length) revealText(timeline, text);

        const portrait = this.querySelector('.portrait');

        if (portrait) {
          timeline.from(portrait, { y: 28, autoAlpha: 0, duration: .75, ease: 'power3.out' });
          timeline.from(this.querySelectorAll('.profile-data > div'), {
            y: 18,
            autoAlpha: 0,
            duration: .5,
            stagger: .15,
            ease: 'power3.out'
          });
        }
      });

      const projectsTitle = document.querySelector('#projects-title');
      const projectsTitleTimeline = gsap.timeline({
        scrollTrigger: { trigger: projectsTitle, start: 'top 95%', toggleActions: 'play none none reverse' }
      });
      revealText(projectsTitleTimeline, [projectsTitle]);

      return function () {
        splitTextNodes.forEach(({ wrapper, node }) => wrapper.replaceWith(node));
      };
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
          pin: viewport,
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

    ScrollTrigger.refresh();
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
}());
