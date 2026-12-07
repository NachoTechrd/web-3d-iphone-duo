import { gsap } from 'gsap';

export function setupCameraStudy() {
  const section = document.querySelector('#camara');
  const stage = section.querySelector('.camera-stage');
  const layers = [...section.querySelectorAll('.camera-layer')];
  const sepPct = section.querySelector('#camera-sep-pct');

  // El SVG describe la vista abierta, que también sirve para la lectura estática.
  const positions = layers.map(layer => {
    const { e: x, f: y } = layer.transform.baseVal.getItem(0).matrix;
    return { x, y };
  });

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 470px)', () => {
    section.classList.add('camera-animated');
    const timeline = gsap.timeline({
      defaults: { ease: 'power1.inOut' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + (section.offsetHeight - stage.offsetHeight),
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: self => {
          if (sepPct) sepPct.textContent = Math.round(self.progress * 100) + '%';
        }
      }
    });

    timeline.fromTo('.camera-product',
      { svgOrigin: '283 392', x: -8, y: -105, scale: 1.22 },
      { x: 0, y: 0, scale: 1, duration: 1 }, 0);

    timeline.fromTo('.camera-laser-axis',
      { strokeDashoffset: 315, opacity: 0 },
      { strokeDashoffset: 0, opacity: 1, duration: .85 }, .04);

    timeline.fromTo('.camera-laser-ticks',
      { opacity: 0 },
      { opacity: .55, duration: .65 }, .14);

    timeline.fromTo('.camera-holo-rings',
      { opacity: 0, scale: .62, svgOrigin: '0 0' },
      { opacity: 1, scale: 1.05, duration: .72 }, .02);

    layers.forEach((layer, index) => {
      // El cristal exterior inicia el recorrido antes que las piezas interiores.
      const start = (layers.length - index - 1) * .035;
      timeline.fromTo(layer, { x: 0, y: 0 },
        { ...positions[index], duration: .82 }, start);
      const callout = layer.querySelector('.camera-callout');
      const path = callout.querySelector('path');
      const length = Math.ceil(path.getTotalLength());
      timeline.fromTo(callout, { opacity: 0 },
        { opacity: 1, duration: .22 }, .34 + start);
      timeline.fromTo(path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: .30 }, .34 + start);
    });
    timeline.fromTo('.camera-socket, .camera-layer > g:not(.camera-callout)',
      { opacity: 0 }, { opacity: 1, duration: .12 }, .015);
    timeline.fromTo('.camera-glint', { opacity: .15 },
      { opacity: .95, duration: .46, yoyo: true, repeat: 1 }, .03);

    return () => {
      section.classList.remove('camera-animated');
      if (sepPct) sepPct.textContent = '100%';
    };
  }, section);
}
