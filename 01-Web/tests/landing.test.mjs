import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

let browser, server, url;
const qa = resolve('../09-Final/capturas');
before(async () => {
  mkdirSync(qa, { recursive: true });
  server = await preview({ preview:{host:'127.0.0.1',port:0,open:false} });
  url = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
  const executablePath = [process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && existsSync(p));
  browser = await chromium.launch({ executablePath,headless:true });
});
after(async () => { await browser?.close(); await server?.close(); });

for (const [name,viewport] of [['escritorio',{width:1440,height:900}],['movil',{width:390,height:844}]]) {
  test(name + ' · recorrido completo y controles', async t => {
    const page = await browser.newPage({viewport,isMobile:name==='movil',hasTouch:name==='movil'});
    t.after(() => page.close());
    const errors = [], frames = new Set();
    page.on('pageerror',error => errors.push(error.message));
    page.on('response',r => {
      if (r.status()>=400) errors.push(r.url());
      if (r.url().includes('/frames/duo-')) frames.add(r.url());
    });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.cutout').evaluate(img => img.decode());
    await page.waitForFunction(() => document.querySelector('.sequence').classList.contains('has-frame'));
    await page.waitForTimeout(1100);
    assert.equal(await page.getByRole('heading',{name:'iPhone Duo',exact:true}).count(),1);
    assert.equal(await page.getByRole('heading',{name:'El futuro se despliega.'}).count(),1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.fonts.check('500 16px Space')));
    const shot = label => page.screenshot({path:resolve(qa,name+'-'+label+'.png')});
    await shot('portada');
    assert.ok(frames.size<12);
    await page.getByRole('link',{name:'Desliza para descubrir'}).click();
    assert.ok(page.url().endsWith('#apertura'));
    for (const [p,n] of [[.25,8],[.5,50],[.75,91],[1,91],[.25,8],[0,0]]) {
      await page.evaluate(p => {
        const s = document.querySelector('.sequence');
        scrollTo(0,scrollY+s.getBoundingClientRect().top+p*(s.offsetHeight-document.querySelector('.pin').offsetHeight));
      },p);
      await page.waitForFunction(n => Math.abs(Number(document.querySelector('canvas').dataset.frame)-n)<=1,n);
      await page.waitForFunction(p => Math.abs(parseInt(document.querySelector('output').textContent)-p)<2,100*p);
      assert.ok(await page.locator('.pin').evaluate(el => Math.abs(el.getBoundingClientRect().top)<=2));
      assert.ok(await page.locator('canvas').isVisible());
      if (p) await shot('apertura-'+100*p);
    }
    assert.ok(frames.size<92);
    await page.getByRole('link',{name:'Desliza para descubrir'}).click();
    await page.getByRole('link',{name:'Saltar a las vistas'}).click();
    await page.locator('#detail-image').evaluate(img => img.decode());
    await shot('detalles');
    for (const n of ['02','03','04','01']) {
      await page.getByRole('button',{name:'Vista siguiente'}).click();
      assert.equal(await page.locator('#view-number').innerText(),n);
      await page.locator('#detail-image').evaluate(img => img.decode());
    }
    await page.getByRole('button',{name:'Vista anterior'}).click();
    assert.equal(await page.locator('#view-number').innerText(),'04');
    // Verifica también el cambio automático de vistas con scroll (ida y vuelta)
    for (const [p, expected] of [[.35,'02'],[.62,'03'],[.92,'04'],[.35,'02'],[0,'01']]) {
      await page.evaluate(p => {
        const s = document.querySelector('#vistas');
        const stage = s.querySelector('.details-stage');
        scrollTo(0, scrollY + s.getBoundingClientRect().top + p * (s.offsetHeight - stage.offsetHeight));
      }, p);
      await page.waitForFunction(n => document.querySelector('#view-number').textContent === n, expected);
    }
    await page.locator('#usos').evaluate(el => el.scrollIntoView());
    const usesLayout = await page.evaluate(() => {
      const stage = document.querySelector('.duo-stage').getBoundingClientRect();
      return {
        center: stage.left + stage.width / 2,
        width: stage.width,
        viewportCenter: innerWidth / 2,
        viewportWidth: innerWidth,
        textAlignment: getComputedStyle(document.querySelector('.uses-copy')).textAlign
      };
    });
    assert.ok(Math.abs(usesLayout.center - usesLayout.viewportCenter) < 2);
    assert.ok(usesLayout.width > usesLayout.viewportWidth * .44);
    assert.equal(usesLayout.textAlignment,'center');
    await page.waitForFunction(() => {
      const video = document.querySelector('#uses-video');
      return video.readyState >= 2 && !video.seeking;
    });
    assert.ok(await page.locator('#uses-video').evaluate(video => video.duration >= 21.9 && video.duration <= 22.1));
    assert.equal(await page.locator('.screen-panel').count(),0);
    await shot('entretenimiento');
    await page.getByRole('tab',{name:'Entretenimiento'}).focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => {
      const video = document.querySelector('#uses-video');
      return document.querySelector('#trabajo-tab').getAttribute('aria-selected') === 'true'
        && video.currentTime > video.duration * .32 && video.currentTime < video.duration * .66;
    });
    assert.equal(await page.getByRole('tab',{name:'Productividad'}).getAttribute('aria-selected'),'true');
    await page.waitForFunction(() => !document.querySelector('#uses-video').seeking);
    await shot('productividad');
    await page.evaluate(() => {
      const scroller = document.querySelector('.uses-scroller');
      scrollTo(0,scrollY+scroller.getBoundingClientRect().top+(scroller.offsetHeight-innerHeight));
    });
    await page.waitForFunction(() => {
      const video = document.querySelector('#uses-video');
      return document.querySelector('#multitarea-tab').getAttribute('aria-selected') === 'true'
        && video.currentTime > video.duration * .75;
    });
    assert.equal(await page.getByRole('tab',{name:'Multitarea'}).getAttribute('aria-selected'),'true');
    assert.equal(await page.locator('.uses-current').innerText(),'Multitarea');
    await page.waitForFunction(() => !document.querySelector('#uses-video').seeking);
    await shot('multitarea');
    await page.evaluate(() => {
      const scroller = document.querySelector('.uses-scroller');
      scrollTo(0,scrollY+scroller.getBoundingClientRect().top+(scroller.offsetHeight-innerHeight)*.12);
    });
    await page.waitForFunction(() => {
      const video = document.querySelector('#uses-video');
      return document.querySelector('#cine-tab').getAttribute('aria-selected') === 'true'
        && video.currentTime < video.duration * .25;
    });
    await page.waitForFunction(() => !document.querySelector('#uses-video').seeking);
    await page.locator('#disponibilidad').evaluate(el => el.scrollIntoView());
    await page.locator('.end-photo img').evaluate(img => img.decode());
    await page.waitForTimeout(220);
    assert.equal(await page.getByRole('heading',{name:'Descubre una nueva forma de conectar.'}).count(),1);
    assert.equal(await page.locator('#end-title').evaluate(el => getComputedStyle(el).clipPath),'none');
    const cta=page.getByRole('link',{name:'Consultar disponibilidad'});
    assert.equal(await cta.count(),1);
    const titleBounds=await page.locator('#end-title').boundingBox();
    const ctaBounds=await cta.boundingBox();
    assert.ok(titleBounds.y+titleBounds.height < ctaBounds.y,JSON.stringify({titleBounds,ctaBounds}));
    await shot('cierre');
    if(name==='escritorio'){
      await cta.hover();
      await page.waitForTimeout(360);
      assert.notEqual(await cta.evaluate(el => getComputedStyle(el).transform),'none');
    }
    const ctaHref=await cta.getAttribute('href');
    assert.ok(ctaHref.startsWith('https://wa.me/18093408435'));
    assert.equal(await cta.getAttribute('target'),'_blank');
    assert.equal(await page.locator('a[href^="https://wa.me/18093408435"]').count(),2);
    assert.deepEqual(errors,[]);
    t.diagnostic('WebP de apertura solicitados durante los saltos: '+frames.size+' de 92.');
  });
}
test('Sección centrada · escritorio panorámico sin recorte',async t => {
  const page=await browser.newPage({viewport:{width:1350,height:640}});
  t.after(()=>page.close());
  await page.goto(url);
  await page.locator('#usos').evaluate(el => el.scrollIntoView());
  const frame=await page.locator('.duo-stage').evaluate(el => {
    const rect=el.getBoundingClientRect();
    return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:rect.width,center:rect.left+rect.width/2,viewportCenter:innerWidth/2,headerBottom:document.querySelector('.top').getBoundingClientRect().bottom};
  });
  assert.ok(Math.abs(frame.center-frame.viewportCenter)<2);
  assert.ok(frame.width>1350*.44);
  assert.ok(frame.top>=frame.headerBottom-1);
  assert.ok(frame.bottom<=640,JSON.stringify(frame));
  await page.screenshot({path:resolve(qa,'panoramico-posibilidades.png')});
});
test('Continuidad de movimiento · cierre reversible y luz de puntero',async t => {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  t.after(()=>page.close());
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const availabilityTop=await page.locator('.availability').evaluate(el => el.getBoundingClientRect().top+scrollY);
  const viewportHeight=await page.evaluate(() => innerHeight);
  const start=availabilityTop-viewportHeight;
  const end=availabilityTop-viewportHeight*.28;
  const sample=async progress => {
    if(progress==='finish') await page.locator('#disponibilidad').evaluate(el => el.scrollIntoView());
    else await page.evaluate(y => scrollTo(0,y),start+(end-start)*progress);
    await page.waitForTimeout(100);
    return page.locator('.availability').evaluate(el => {
      const read=selector => getComputedStyle(document.querySelector(selector)).color;
      const transform=getComputedStyle(document.querySelector('.reading')).transform;
      return {
        background:getComputedStyle(el).backgroundColor,
        foreground:getComputedStyle(el).color,
        button:read('.direct'),
        progress:transform==='none'?0:Number(transform.slice(7).split(',')[0])
      };
    });
  };
  const beginning=await sample(0);
  const middle=await sample(.55);
  const finish=await sample('finish');
  const reverse=await sample(.55);
  const rgb=value => value.match(/\d+/g).slice(0,3).map(Number);
  assert.ok(rgb(beginning.background)[0]<rgb(middle.background)[0]);
  assert.ok(rgb(middle.background)[0]<rgb(finish.background)[0]);
  assert.ok(rgb(beginning.foreground)[0]>rgb(finish.foreground)[0]);
  assert.ok(rgb(beginning.button)[0]<rgb(finish.button)[0]);
  assert.ok(Math.abs(rgb(middle.background)[0]-rgb(reverse.background)[0])<2);
  assert.ok(finish.progress>beginning.progress);

  await page.locator('#vistas').evaluate(el => el.scrollIntoView());
  const inset=page.locator('.detail-photo .photo-inset');
  const box=await inset.boundingBox();
  await page.mouse.move(box.x+box.width*.72,box.y+box.height*.38);
  await page.waitForTimeout(420);
  assert.ok(await inset.evaluate(el => el.classList.contains('is-lit')));
  const lightX=await inset.evaluate(el => {
    const light=el.querySelector('.detail-light').getBoundingClientRect();
    const bounds=el.getBoundingClientRect();
    return (light.left+light.width/2-bounds.left)/bounds.width*100;
  });
  assert.ok(lightX>65 && lightX<80,String(lightX));
  await page.mouse.move(10,10);
  await page.waitForTimeout(80);
  assert.equal(await inset.evaluate(el => el.classList.contains('is-lit')),false);
});
for (const [format, viewport] of [['escritorio', { width: 1440, height: 900 }], ['movil', { width: 390, height: 844 }]]) {
  test(format + ' · separación y retorno de las cuatro capas de cámara', async t => {
    const page = await browser.newPage({ viewport, isMobile: format === 'movil' });
    t.after(() => page.close());
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#camara');
    const layers = section.locator('.camera-layer');
    const positions = [];
    for (const progress of [0, .5, 1, .5, 0]) {
      await section.evaluate(async (el, p) => {
        const travel = el.offsetHeight - el.querySelector('.camera-stage').offsetHeight;
        scrollTo(0, scrollY + el.getBoundingClientRect().top + travel * p);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, progress);
      positions.push(await layers.evaluateAll(nodes => nodes.map(node => {
        const { e, f } = node.transform.baseVal.getItem(0).matrix;
        return [e, f];
      })));
      assert.ok(await section.locator('.camera-stage').evaluate(el => Math.abs(el.getBoundingClientRect().top) < 2));
      if (progress === 1) {
        assert.deepEqual(await section.locator('.camera-callout text').allTextContents(), ['Estructura','Sensor','Óptica','Lente']);
        for (const label of await section.locator('.camera-callout').all()) {
          assert.equal(await label.evaluate(el => getComputedStyle(el).opacity), '1');
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      if (positions.length <= 3) await page.screenshot({ path: resolve(qa, format + '-camara-' + progress * 100 + '.png') });
    }
    const [closed, halfway, open, reverseHalfway, returned] = positions;
    for (let i = 0; i < open.length; i++) {
      assert.ok(closed[i][1] > halfway[i][1] && halfway[i][1] > open[i][1]);
      assert.ok(i === 0 || open[i-1][1] > open[i][1]);
      for (const axis of [0, 1]) {
        assert.ok(Math.abs(halfway[i][axis] - reverseHalfway[i][axis]) < .5);
        assert.ok(Math.abs(closed[i][axis] - returned[i][axis]) < .5);
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.querySelector('#camara').classList.contains('camera-animated'));
    assert.equal(await section.locator('.camera-callout').last().evaluate(el => getComputedStyle(el).opacity), '1');
    assert.ok(await layers.last().evaluate(el => el.transform.baseVal.getItem(0).matrix.f < -260));
  });
}
for (const mode of ['movimiento reducido','JavaScript desactivado','fallo de fotogramas','canvas no disponible','ahorro de datos']) {
  test('Lectura estática · '+mode, async t => {
    const page = await browser.newPage({javaScriptEnabled:mode!=='JavaScript desactivado',reducedMotion:mode==='movimiento reducido'?'reduce':'no-preference'});
    t.after(() => page.close());
    let requests=0;
    page.on('request',r => {if(r.url().includes('/frames/')) requests++;});
    if(mode==='fallo de fotogramas') await page.route('**/frames/**',r => r.abort());
    if(mode==='canvas no disponible') await page.addInitScript(() => {HTMLCanvasElement.prototype.getContext=()=>null;});
    if(mode==='ahorro de datos') await page.addInitScript(() => Object.defineProperty(navigator.connection,'saveData',{value:true}));
    await page.goto(url+'#apertura');
    await page.locator('.static-open').waitFor();
    await page.locator('.static-open img').evaluate(img => img.decode());
    assert.equal(await page.locator('canvas').isVisible(),false);
    if(mode==='fallo de fotogramas') assert.ok(requests>0); else assert.equal(requests,0);
  });
}
test('WhatsApp configurado · destino y mensaje codificado',async t => {
  const page=await browser.newPage();
  t.after(()=>page.close());
  const fixture={telefono:'1'.repeat(11),mensaje:'Consulta de prueba & disponibilidad'};
  await page.route('**/contacto.js',r=>r.fulfill({contentType:'text/javascript',body:'window.DUO_CONTACTO='+JSON.stringify(fixture)}));
  await page.goto(url);
  for(const link of await page.locator('.contact').all()){
    const target=new URL(await link.getAttribute('href'));
    assert.equal(target.origin,'https://wa.me');
    assert.equal(target.pathname,'/'+fixture.telefono);
    assert.equal(target.searchParams.get('text'),fixture.mensaje);
    assert.equal(await link.isVisible(),true);
  }
});
