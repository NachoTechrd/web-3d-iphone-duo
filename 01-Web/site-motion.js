import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function setupSiteMotion() {
  const motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const context = gsap.context(() => {
      const headings = document.querySelectorAll('#vistas h2, #camara h2, #usos h2, #end-title');
      headings.forEach(heading => {
        const closingTitle = heading.id === 'end-title';
        gsap.fromTo(heading,
          closingTitle ? { y: 22, autoAlpha: .86 } : { y: 22, clipPath: 'inset(0 0 14% 0)' },
          {
            y: 0,
            ...(closingTitle ? { autoAlpha: 1 } : { clipPath: 'inset(0 0 0 0)' }),
            ease: 'none',
            scrollTrigger: {
              trigger: heading,
              start: 'top 96%',
              end: 'top 61%',
              scrub: true,
              invalidateOnRefresh: true
            }
          });
      });

      gsap.fromTo('.detail-photo',
        { y: 26, autoAlpha: .72, clipPath: 'inset(8% 0 0 0)' },
        {
          y: 0,
          autoAlpha: 1,
          clipPath: 'inset(0 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: '#vistas',
            start: 'top 78%',
            end: 'top 38%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      gsap.fromTo('#detail-image', { yPercent: -2 }, {
        yPercent: 2,
        ease: 'none',
        scrollTrigger: {
          trigger: '#vistas',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true
        }
      });

      gsap.fromTo('.camera-figure',
        { y: 20, autoAlpha: .78, clipPath: 'inset(7% 0 0 0)' },
        {
          y: 0,
          autoAlpha: 1,
          clipPath: 'inset(0 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: '#camara',
            start: 'top 84%',
            end: 'top 46%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });

      gsap.fromTo('.uses-copy',
        { y: 16, autoAlpha: .78 },
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#usos',
            start: 'top 82%',
            end: 'top 42%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      gsap.fromTo('.duo-stage',
        { y: 22, autoAlpha: .78, clipPath: 'inset(6% 0 0 0)' },
        {
          y: 0,
          autoAlpha: 1,
          clipPath: 'inset(0 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: '#usos',
            start: 'top 80%',
            end: 'top 55%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });

      gsap.fromTo('.end-photo',
        { y: 20, autoAlpha: .75, clipPath: 'inset(7% 0 0 0)' },
        {
          y: 0,
          autoAlpha: 1,
          clipPath: 'inset(0 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.availability',
            start: 'top 82%',
            end: 'top 44%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      gsap.fromTo('.end-text',
        { y: 14, autoAlpha: .8 },
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.availability',
            start: 'top 78%',
            end: 'top 40%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
      gsap.fromTo('.end-photo',
        { xPercent: -1 },
        {
          xPercent: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.availability',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true
          }
        });

      const availability = document.querySelector('.availability');
      const lightTransition = gsap.timeline({
        scrollTrigger: {
          trigger: availability,
          start: 'top bottom',
          end: 'top 28%',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
      lightTransition
        .fromTo(availability, { backgroundColor: '#111923', color: '#eef3f8' }, {
          backgroundColor: '#eef0ef', color: '#15191e', ease: 'none'
        }, 0)
        .fromTo('.availability .section-top', { color: '#ccd9e5' }, {
          color: '#364454', ease: 'none'
        }, 0)
        .fromTo('.end-text .mono', { color: '#bfd0e0' }, {
          color: '#465564', ease: 'none'
        }, 0)
        .fromTo('.end-text em', { color: '#c4dbef' }, {
          color: '#455d74', ease: 'none'
        }, 0)
        .fromTo('.end-sub', { color: '#a8bdd1' }, {
          color: '#4f6172', ease: 'none'
        }, 0)
        .fromTo('.direct', { backgroundColor: '#dce8f1', color: '#0c1520' }, {
          backgroundColor: '#121a20', color: '#ffffff', ease: 'none'
        }, 0)
        .fromTo('#contact-status', { color: '#b7c8d8' }, {
          color: '#475562', ease: 'none'
        }, 0);
    });

    return () => context.revert();
  });

  motion.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const inset = document.querySelector('.detail-photo .photo-inset');
    const light = inset.querySelector('.detail-light');
    gsap.set(light, { xPercent: -50, yPercent: -50 });
    const moveX = gsap.quickTo(light, 'x', { duration: .32, ease: 'power2.out' });
    const moveY = gsap.quickTo(light, 'y', { duration: .32, ease: 'power2.out' });
    const tiltX = gsap.quickTo(inset, 'rotationX', { duration: .42, ease: 'power2.out' });
    const tiltY = gsap.quickTo(inset, 'rotationY', { duration: .42, ease: 'power2.out' });
    gsap.set(inset, { transformPerspective: 900 });
    function move(event) {
      const bounds = inset.getBoundingClientRect();
      const px = event.clientX - bounds.left;
      const py = event.clientY - bounds.top;
      moveX(px);
      moveY(py);
      tiltY((px / bounds.width - .5) * 4.5);
      tiltX((py / bounds.height - .5) * -3.5);
      inset.classList.add('is-lit');
    }
    function reset() {
      moveX(inset.clientWidth / 2);
      moveY(inset.clientHeight / 2);
      tiltX(0);
      tiltY(0);
      inset.classList.remove('is-lit');
    }

    const aura = document.querySelector('.cursor-aura');
    let auraX, auraY, onGlobalMove, onGlobalLeave;
    if (aura) {
      gsap.set(aura, { xPercent: -50, yPercent: -50 });
      auraX = gsap.quickTo(aura, 'x', { duration: .48, ease: 'power2.out' });
      auraY = gsap.quickTo(aura, 'y', { duration: .48, ease: 'power2.out' });
      const availability = document.querySelector('.availability');
      onGlobalMove = event => {
        auraX(event.clientX);
        auraY(event.clientY);
        aura.classList.add('is-visible');
        if (availability) {
          const rect = availability.getBoundingClientRect();
          aura.classList.toggle('is-light', event.clientY >= rect.top);
        }
      };
      onGlobalLeave = () => aura.classList.remove('is-visible');
      window.addEventListener('pointermove', onGlobalMove, { passive: true });
      document.addEventListener('pointerleave', onGlobalLeave);
    }

    inset.addEventListener('pointermove', move);
    inset.addEventListener('pointerleave', reset);
    return () => {
      inset.removeEventListener('pointermove', move);
      inset.removeEventListener('pointerleave', reset);
      moveX.tween.kill();
      moveY.tween.kill();
      tiltX.tween.kill();
      tiltY.tween.kill();
      inset.classList.remove('is-lit');
      if (aura && onGlobalMove) {
        window.removeEventListener('pointermove', onGlobalMove);
        document.removeEventListener('pointerleave', onGlobalLeave);
        auraX.tween.kill();
        auraY.tween.kill();
        aura.classList.remove('is-visible', 'is-light');
      }
    };
  });

  return () => motion.revert();
}
