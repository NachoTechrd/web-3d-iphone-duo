import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setupSequence } from './sequence.js';
import { setupCameraStudy } from './camera.js';
import { setupUseCases } from './use-cases.js';
import { setupSiteMotion } from './site-motion.js';

gsap.registerPlugin(ScrollTrigger);

const media = import.meta.env.BASE_URL + 'media/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const views = [
  ['camara.webp', 'Doble cámara', 'Dos lentes sobre el acabado blanco plata.', 'Detalle del módulo plateado con dos lentes traseras'],
  ['bisagra.webp', 'La bisagra', 'La unión entre ambas mitades, vista de cerca.', 'Acercamiento al canto redondeado y a la unión de la bisagra'],
  ['back.webp', 'Blanco plata', 'El acabado continúa desde la trasera hasta el borde.', 'Vista trasera completa del teléfono plateado'],
  ['open.webp', 'Pantalla interior', 'El paisaje se extiende a ambos lados del pliegue.', 'Pantalla interior desplegada con un paisaje de montañas']
];
const detailsSection = document.querySelector('#vistas');
const detailsStage = detailsSection.querySelector('.details-stage');
const controls = document.querySelector('.view-controls');
const figure = document.querySelector('.detail-photo');
const image = document.querySelector('#detail-image');
const scanBeam = document.querySelector('.detail-scan');
const meters = [...document.querySelectorAll('.detail-meters i')];
let selected = 0;
let lastClickScrollY = -9999;
function setView(nextIndex, direction = 1, animate = true) {
  const index = (nextIndex + views.length) % views.length;
  if (index === selected && image.dataset.loaded === String(index)) return;
  selected = index;
  const [file, label, description, alt] = views[selected];
  image.src = media + file;
  image.alt = alt;
  image.dataset.loaded = String(selected);
  figure.dataset.view = selected;
  const labelEl = document.querySelector('#view-label');
  const descEl = document.querySelector('#view-description');
  document.querySelector('#view-number').textContent = String(selected+1).padStart(2,'0');
  labelEl.textContent = label;
  descEl.textContent = description;
  document.querySelector('#hero-caption').textContent = label;
  meters.forEach((m, i) => m.classList.toggle('is-current', i === selected));
  if (animate && !reduced.matches) {
    gsap.fromTo(image,{scale:1.05,filter:'brightness(1.18)'},{scale:1,filter:'brightness(1)',duration:.52,ease:'power2.out',overwrite:true});
    gsap.fromTo([labelEl, descEl],{y: direction > 0 ? 10 : -10, opacity: .35},{y:0,opacity:1,stagger:.05,duration:.36,ease:'power2.out',overwrite:true});
    if (scanBeam) {
      gsap.fromTo(scanBeam,{yPercent:-105,opacity:.95},{yPercent:110,opacity:0,duration:.55,ease:'power2.inOut',overwrite:true});
    }
  }
}
function changeView(step) {
  lastClickScrollY = scrollY;
  setView(selected + step, step, true);
}
controls.hidden = false;
controls.querySelector('.prev').addEventListener('click', () => changeView(-1));
controls.querySelector('.next').addEventListener('click', () => changeView(1));

// Precarga las vistas macro cuando el usuario se acerca a la sección de detalles.
if ('IntersectionObserver' in window) {
  const preloadViews = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    for (const [file] of views.slice(1)) { const img = new Image(); img.src = media + file; }
    preloadViews.disconnect();
  }, { rootMargin: '400px' });
  preloadViews.observe(detailsSection);
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 470px)', () => {
  detailsSection.classList.add('details-animated');
  const trigger = ScrollTrigger.create({
    trigger: detailsSection,
    start: 'top top',
    end: () => '+=' + (detailsSection.offsetHeight - detailsStage.offsetHeight),
    invalidateOnRefresh: true,
    onUpdate: self => {
      if (Math.abs(scrollY - lastClickScrollY) < 24) return;
      lastClickScrollY = -9999;
      const nextIndex = Math.min(views.length - 1, Math.floor(self.progress * views.length));
      if (nextIndex !== selected) {
        setView(nextIndex, nextIndex > selected ? 1 : -1, true);
      }
    }
  });
  return () => {
    trigger.kill();
    detailsSection.classList.remove('details-animated');
  };
}, detailsSection);

function configureContact() {
  const { telefono, mensaje } = window.DUO_CONTACTO ?? {};
  if (typeof telefono !== 'string' || !/^[1-9]\d{6,14}$/.test(telefono)) return;
  const url = new URL('https://wa.me/' + telefono);
  if (typeof mensaje === 'string' && mensaje.trim()) url.searchParams.set('text',mensaje);
  for (const link of document.querySelectorAll('.contact')) {
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  document.querySelector('#contact-status').textContent = 'Consulta directa por WhatsApp con NachoTechRD.';
}
if (document.readyState === 'complete') configureContact();
else window.addEventListener('DOMContentLoaded',configureContact,{once:true});

setupSequence();
setupCameraStudy();
setupUseCases();
setupSiteMotion();
const links = [...document.querySelectorAll('nav a')];
const chapterStarts = links.map(link => document.querySelector(link.hash));
const rail = document.querySelector('.hud-rail');
const railFill = document.querySelector('.hud-rail-fill');
const railLinks = [...document.querySelectorAll('.hud-rail a')];
const railStarts = railLinks.map(link => document.querySelector(link.hash));
function updateNav() {
  const point = innerHeight*.35;
  const availTop = document.querySelector('#disponibilidad').getBoundingClientRect().top;
  let index = chapterStarts.findLastIndex(section => section.getBoundingClientRect().top <= point);
  if (availTop <= point) index = -1;
  links.forEach((link,i) => { if (i===index) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current'); });
  if (rail) {
    const railIndex = Math.max(0, railStarts.findLastIndex(section => section.getBoundingClientRect().top <= point));
    railLinks.forEach((link,i) => { if (i===railIndex) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current'); });
    rail.classList.toggle('is-light', availTop <= innerHeight * .55);
  }
}
ScrollTrigger.create({start:0,end:'max',onUpdate: self => {
  document.querySelector('.reading').style.transform = 'scaleX(' + self.progress + ')';
  if (railFill) railFill.style.transform = 'scaleY(' + self.progress + ')';
  updateNav();
},onRefresh:updateNav});
const motions = gsap.matchMedia();
motions.add('(prefers-reduced-motion: no-preference)', () => {
  if (scrollY < 12) {
    gsap.from('.hero-title h1',{yPercent:18,clipPath:'inset(0 0 85% 0)',duration:.85,ease:'power3.out',clearProps:'transform,clipPath'});
    gsap.from('.device',{y:22,scale:.92,duration:.95,ease:'power3.out',clearProps:'transform'});
    gsap.from('.hud-reticle',{scale:.84,opacity:0,duration:.95,ease:'power3.out',clearProps:'transform,opacity'});
    gsap.from('.volumetric-beam',{scaleX:.08,opacity:0,duration:.9,ease:'power2.out',clearProps:'transform,opacity'});
    gsap.from('.field i',{scale:.4,opacity:0,stagger:.05,duration:.6,ease:'power2.out',clearProps:'transform,opacity'});
    gsap.from('.finish',{x:16,opacity:0,duration:.7,delay:.2,ease:'power2.out',clearProps:'transform,opacity'});
    gsap.from('.top .brand, .top nav, .header-cta',{y:-9,opacity:.4,stagger:.07,duration:.55,clearProps:'transform,opacity'});
  }
});
motions.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
  const pin = document.querySelector('.pin');
  const moveX = gsap.quickTo('.cutout','x',{duration:.48,ease:'power2.out'});
  const moveY = gsap.quickTo('.cutout','y',{duration:.48,ease:'power2.out'});
  const tiltY = gsap.quickTo('.device','rotationY',{duration:.55,ease:'power2.out'});
  const tiltX = gsap.quickTo('.device','rotationX',{duration:.55,ease:'power2.out'});
  const titleX = gsap.quickTo('.hero-title h1','x',{duration:.65,ease:'power2.out'});
  const hudX = gsap.quickTo('.hud-reticle','x',{duration:.75,ease:'power2.out'});
  const hudY = gsap.quickTo('.hud-reticle','y',{duration:.75,ease:'power2.out'});
  function move(event) {
    if (scrollY > 12) return reset();
    const nx = event.clientX / innerWidth - .5;
    const ny = event.clientY / innerHeight - .5;
    moveX(8 * nx);
    moveY(8 * ny);
    tiltY(9 * nx);
    tiltX(-7 * ny);
    titleX(-14 * nx);
    hudX(-18 * nx);
    hudY(-12 * ny);
  }
  function reset(){moveX(0);moveY(0);tiltY(0);tiltX(0);titleX(0);hudX(0);hudY(0);}
  pin.addEventListener('pointermove',move);
  pin.addEventListener('pointerleave',reset);
  return () => {pin.removeEventListener('pointermove',move);pin.removeEventListener('pointerleave',reset);};
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
