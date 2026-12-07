import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import manifest from './frames.json';

gsap.registerPlugin(ScrollTrigger);
const clamp = gsap.utils.clamp(0, 1);

export function setupSequence() {
  const section = document.querySelector('.sequence');
  const canvas = section.querySelector('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const pin = section.querySelector('.pin');
  const timeline = section.querySelector('.timeline');
  const fill = timeline.querySelector('.fill');
  const percent = timeline.querySelector('output');
  const foldAngle = section.querySelector('#fold-angle');
  const hudArc = section.querySelector('.hud-progress-arc');
  const label = section.querySelector('#chapter-label');
  const number = section.querySelector('.chapter b');
  const cache = new Map();
  const pending = new Set();
  const last = manifest.count - 1;
  let sceneTrigger;
  let progress = 0, target = 0, direction = 1, displayed = -1, raf = 0;
  let active = false, near = true, failed = false, choreography;

  canvas.width = manifest.width;
  canvas.height = manifest.height;

  function schedule() {
    if (near && active && !raf) raf = requestAnimationFrame(draw);
  }
  async function loadFrame(index) {
    pending.add(index);
    const img = new Image();
    img.decoding = 'async';
    img.src = import.meta.env.BASE_URL + 'media/frames/duo-' + String(index).padStart(3, '0') + '.webp';
    try {
      await img.decode();
      if (active) cache.set(index, img);
    } catch {
      failed = true;
      setMode();
    } finally {
      pending.delete(index);
      schedule();
    }
  }
  function draw() {
    raf = 0;
    if (!active || !near) return;
    const next = Math.round(last * clamp((progress - .20) / .55));
    if (next !== target) direction = Math.sign(next - target);
    target = next;
    const wanted = [target];
    for (let step = 1; step <= 5; step++) wanted.push(target + step * direction, target - step * direction);
    for (const index of wanted) {
      if (pending.size >= 3) break;
      if (index >= 0 && index <= last && !cache.has(index) && !pending.has(index)) void loadFrame(index);
    }
    const closest = [...cache.keys()].sort((a,b) => Math.abs(a-target) - Math.abs(b-target));
    if (closest.length && closest[0] !== displayed) {
      displayed = closest[0];
      context.drawImage(cache.get(displayed), 0, 0);
      canvas.dataset.frame = String(displayed);
      canvas.hidden = false;
      section.classList.add('has-frame');
    }
    for (const i of closest.slice(14)) cache.delete(i);
  }
  function sync(p) {
    progress = p;
    const opening = p >= .14;
    const unfoldRatio = clamp((p - .20) / .55);
    label.textContent = opening ? 'Apertura' : 'Presentación';
    number.textContent = opening ? '02' : '01';
    section.classList.toggle('opening', opening);
    fill.style.transform = 'scaleX(' + p + ')';
    percent.textContent = Math.round(p * 100) + '%';
    if (foldAngle) foldAngle.textContent = String(Math.round(unfoldRatio * 180)).padStart(3, '0') + '°';
    if (hudArc) hudArc.style.strokeDashoffset = String(Math.round(1910 * (1 - unfoldRatio)));
    schedule();
  }
  function setMode() {
    choreography?.revert();
    active = !failed && !preference.matches && !connection?.saveData;
    section.classList.toggle('is-active', active);
    timeline.hidden = !active;
    if (!active) {
      cache.clear();
      displayed = -1;
      canvas.hidden = true;
      section.classList.remove('has-frame');
      sync(0);
      ScrollTrigger.refresh();
      return;
    }

    choreography = gsap.context(() => {
      const motion = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: section, start: 'top top', end: () => '+=' + (section.offsetHeight - pin.offsetHeight),
        scrub: true, invalidateOnRefresh: true,
        onUpdate: self => sync(self.progress)
      }});
      motion.to('.hero-title', { scale: .49, y: () => -pin.offsetHeight * .15, duration: .20 }, 0)
        .to('.initial-copy, .finish, .orbit', { autoAlpha: 0, y: 12, duration: .12 }, 0)
        .to('.angle', { rotation: 0, duration: .20 }, 0)
        .to('.stage', { top: '50%', scale: .90, duration: .20 }, 0)
        .to('.hero-title h1 span:first-child', { xPercent: -82, duration: .30 }, .20)
        .to('.hero-title h1 span:last-child', { xPercent: 82, duration: .30 }, .20)
        .to('.hero-title', { autoAlpha: 0, duration: .065 }, .075)
        .fromTo('.side-words', { autoAlpha: 0 }, { autoAlpha: 1, duration: .10 }, .20)
        .fromTo('.side-words span', { xPercent: 14 }, { xPercent: 0, duration: .50 }, .20)
        .fromTo('.side-words em', { xPercent: -14 }, { xPercent: 0, duration: .50 }, .20)
        .to('.side-words', { autoAlpha: 0, duration: .10 }, .66)
        .to('.light', { opacity: .24, duration: .20 }, .02)
        .to('.tech-grid', { opacity: .62, duration: .30 }, .18)
        .to('.volumetric-beam', { scaleX: 1, opacity: .88, duration: .45 }, .20)
        .to('.volumetric-beam', { opacity: .22, duration: .20 }, .74)
        .to('.hud-reticle', { scale: 1.16, duration: .55 }, .20)
        .fromTo('.hud-shockwave', { scale: .88, opacity: 0 }, { scale: 1.32, opacity: .65, duration: .12 }, .72)
        .to('.hud-shockwave', { scale: 1.54, opacity: 0, duration: .14 }, .84)
        .to('.recording', { opacity: 1, duration: .06 }, .14)
        .to('.cutout', { opacity: 0, duration: .035 }, .165)
        .to('.stage', { x: () => innerWidth > 760 ? innerWidth * .16 : 0, duration: .25 }, .75)
        .to('.hud-reticle', { x: () => innerWidth > 760 ? innerWidth * .16 : 0, scale: 1.24, opacity: .45, duration: .25 }, .75)
        .fromTo('.unfold-copy', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .17 }, .78);
      sceneTrigger = motion.scrollTrigger;
    }, section);
    sync(sceneTrigger.progress);
    ScrollTrigger.refresh();
    schedule();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; schedule(); }, { rootMargin:'150px' }).observe(section);
  }
  preference.addEventListener('change', setMode);
  connection?.addEventListener('change', setMode);
  setMode();
}
