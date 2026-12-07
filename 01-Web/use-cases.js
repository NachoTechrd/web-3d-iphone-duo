import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let trigger;
  let activeIndex = -1;
  let progress = 0;
  let frame = 0;
  const stops = [.12, .47, .83];
  const stateFor = p => p < .32 ? 0 : p < .66 ? 1 : 2;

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

  function updateVideo() {
    frame = 0;
    // Conserva el destino más reciente mientras el navegador decodifica el anterior.
    if (video.seeking || video.readyState < 1 || !Number.isFinite(video.duration)) return;
    const position = reduced.matches ? stops[stateFor(progress)] : progress;
    const time = Math.min(video.duration - .04, Math.max(0, position * video.duration));
    if (Math.abs(video.currentTime - time) > .04) video.currentTime = time;
  }

  function queueVideoUpdate(value = progress) {
    progress = value;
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

  video.pause();
  video.addEventListener('loadedmetadata', syncVideo);
  video.addEventListener('seeked', syncVideo);
  reduced.addEventListener('change', syncVideo);
  section.querySelector('.choices').hidden = false;
  setCurrent(stateFor(trigger.progress));
  queueVideoUpdate(trigger.progress);
  return () => {
    context.revert();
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
