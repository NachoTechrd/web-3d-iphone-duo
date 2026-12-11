import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import usesManifest from './uses-frames.json';

gsap.registerPlugin(ScrollTrigger);

export function setupUseCases() {
  const section = document.querySelector('#usos');
  const scroller = section.querySelector('.uses-scroller');
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const currentLabel = section.querySelector('.uses-current');
  const progressDots = [...section.querySelectorAll('.uses-progress i')];
  const stage = section.querySelector('.duo-stage');
  const sheen = section.querySelector('.uses-sheen');
  const video = section.querySelector('#uses-video');
  const frameImg = section.querySelector('#uses-frame');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;

  let trigger;
  let activeIndex = -1;
  let targetProgress = 0;
  let smoothProgress = 0;
  let lastTick = 0;
  let frame = 0;
  let destroyed = false;

  const stops = [.12, .47, .83];
  const bounds = [[0, .32], [.32, .66], [.66, 1]];
  const stateFor = p => p < .32 ? 0 : p < .66 ? 1 : 2;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  // ── Secuencia WebP sobre <img> (100% fiable en iOS Safari, Android Chrome y WebViews)
  const lastFrame = Math.max(0, (usesManifest?.count || 0) - 1);
  const frameCache = new Map();
  const pendingFrames = new Set();
  const anchorIndices = new Set([
    0,
    Math.round(lastFrame * stops[0]),
    Math.round(lastFrame * stops[1]),
    Math.round(lastFrame * stops[2]),
    lastFrame
  ]);
  const framesEnabled = Boolean(frameImg && lastFrame > 0 && !connection?.saveData);
  let targetFrame = 0;
  let displayedFrame = -1;
  let direction = 1;
  let nearSection = true;

  function frameUrl(index) {
    return import.meta.env.BASE_URL + 'media/uses-frames/use-' + String(index).padStart(3, '0') + '.webp';
  }

  async function loadUseFrame(index) {
    if (!framesEnabled || destroyed || frameCache.has(index) || pendingFrames.has(index)) return;
    pendingFrames.add(index);
    const img = new Image();
    img.decoding = 'async';
    img.src = frameUrl(index);
    try {
      await img.decode();
      if (!destroyed && framesEnabled) frameCache.set(index, img);
    } catch {
      // Si un fotograma falla, mantenemos el último visible sin parpadeo blanco.
    } finally {
      pendingFrames.delete(index);
      if (!destroyed && nearSection && framesEnabled) renderUseFrame(smoothProgress);
    }
  }

  function renderUseFrame(progressValue) {
    if (!framesEnabled || !frameImg || !nearSection) return;
    const next = Math.round(lastFrame * clamp(progressValue, 0, 1));
    if (next !== targetFrame) direction = Math.sign(next - targetFrame) || 1;
    targetFrame = next;

    // Prioriza el fotograma actual, vecinos en dirección del scroll y anclas de las 3 pestañas.
    const wanted = [targetFrame];
    for (let step = 1; step <= 6; step++) {
      wanted.push(targetFrame + step * direction, targetFrame - step * direction);
    }
    for (const anchor of anchorIndices) wanted.push(anchor);

    for (const idx of wanted) {
      if (pendingFrames.size >= 4) break;
      if (idx >= 0 && idx <= lastFrame && !frameCache.has(idx) && !pendingFrames.has(idx)) {
        void loadUseFrame(idx);
      }
    }

    const available = [...frameCache.keys()].sort((a, b) => Math.abs(a - targetFrame) - Math.abs(b - targetFrame));
    if (available.length && available[0] !== displayedFrame) {
      displayedFrame = available[0];
      const nextImg = frameCache.get(displayedFrame);
      if (nextImg && frameImg.src !== nextImg.src) {
        frameImg.src = nextImg.src;
      }
      frameImg.dataset.frame = String(displayedFrame);
    }

    // Mantiene memoria acotada en móvil conservando siempre las anclas principales.
    if (frameCache.size > 36) {
      for (const idx of available.slice(24)) {
        if (!anchorIndices.has(idx)) frameCache.delete(idx);
      }
    }
  }

  function warmAnchors() {
    if (!framesEnabled) return;
    for (const idx of anchorIndices) void loadUseFrame(idx);
  }

  function syncBars(p) {
    progressDots.forEach((dot, i) => {
      const [start, end] = bounds[i];
      const local = clamp((p - start) / (end - start), 0, 1);
      dot.style.setProperty('--fill', local.toFixed(4));
    });
  }

  function setCurrent(index) {
    if (index === activeIndex) return;
    const previous = activeIndex;
    activeIndex = index;
    tabs.forEach((tab, i) => {
      const current = i === index;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
    });
    video.parentElement.setAttribute('aria-labelledby', tabs[index].id);
    if (stage) stage.dataset.mode = String(index);
    currentLabel.textContent = tabs[index].textContent;
    if (previous >= 0 && !reduced.matches) {
      gsap.fromTo(currentLabel, { y: index > previous ? 5 : -5, opacity: .6 },
        { y: 0, opacity: 1, duration: .28, ease: 'power2.out', overwrite: true });
      if (sheen) {
        gsap.fromTo(sheen, { xPercent: -115, opacity: .85 },
          { xPercent: 115, opacity: 0, duration: .62, ease: 'power2.out', overwrite: true });
      }
    }
    progressDots.forEach((dot, i) => dot.classList.toggle('is-current', i === index));
  }

  function updateVideo(now = performance.now()) {
    frame = 0;
    const dt = lastTick ? Math.min(.05, (now - lastTick) / 1000) : .016;
    lastTick = now;

    if (reduced.matches) {
      smoothProgress = stops[stateFor(targetProgress)];
    } else {
      const diff = targetProgress - smoothProgress;
      // Interpolación suave independiente de los Hz de pantalla para imitar tacto directo.
      if (Math.abs(diff) < .0008) smoothProgress = targetProgress;
      else smoothProgress += diff * (1 - Math.exp(-13 * dt));
    }

    syncBars(smoothProgress);
    renderUseFrame(smoothProgress);

    if (video.readyState >= 1 && Number.isFinite(video.duration)) {
      const time = Math.min(video.duration - .04, Math.max(0, smoothProgress * video.duration));
      if (!video.seeking && Math.abs(video.currentTime - time) > .016) {
        try {
          video.currentTime = time;
        } catch {}
      }
    }

    const remaining = Math.abs(targetProgress - smoothProgress);
    if (!reduced.matches && (remaining >= .0008 || (!framesEnabled && video.seeking))) {
      frame = requestAnimationFrame(updateVideo);
    } else {
      lastTick = 0;
    }
  }

  function queueVideoUpdate(value = targetProgress) {
    targetProgress = clamp(value, 0, 1);
    if (!frame) frame = requestAnimationFrame(updateVideo);
  }

  function syncVideo() {
    queueVideoUpdate();
  }

  const context = gsap.context(() => {
    trigger = ScrollTrigger.create({
      trigger: scroller,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => {
        setCurrent(stateFor(self.progress));
        queueVideoUpdate(self.progress);
      }
    });
  }, section);

  const handlers = tabs.map((tab, index) => {
    const onClick = () => {
      if (!trigger) return;
      const destination = trigger.start + (trigger.end - trigger.start) * stops[index];
      window.scrollTo({ top: destination, behavior: reduced.matches ? 'auto' : 'smooth' });
    };
    const onKeyDown = event => {
      const keys = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!(event.key in keys)) return;
      event.preventDefault();
      tabs[keys[event.key]].focus();
      tabs[keys[event.key]].click();
    };
    tab.addEventListener('click', onClick);
    tab.addEventListener('keydown', onKeyDown);
    return { onClick, onKeyDown };
  });

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(([entry]) => {
      nearSection = entry.isIntersecting;
      if (nearSection) {
        warmAnchors();
        renderUseFrame(smoothProgress);
      }
    }, { rootMargin: '600px' });
    io.observe(section);
  } else {
    warmAnchors();
  }

  video.pause();
  video.addEventListener('loadedmetadata', syncVideo);
  video.addEventListener('seeked', syncVideo);
  reduced.addEventListener('change', syncVideo);
  section.querySelector('.choices').hidden = false;
  setCurrent(stateFor(trigger.progress));
  warmAnchors();
  queueVideoUpdate(trigger.progress);

  return () => {
    destroyed = true;
    context.revert();
    io?.disconnect();
    frameCache.clear();
    pendingFrames.clear();
    video.removeEventListener('loadedmetadata', syncVideo);
    video.removeEventListener('seeked', syncVideo);
    reduced.removeEventListener('change', syncVideo);
    tabs.forEach((tab, index) => {
      tab.removeEventListener('click', handlers[index].onClick);
      tab.removeEventListener('keydown', handlers[index].onKeyDown);
    });
    if (frame) cancelAnimationFrame(frame);
  };
}
