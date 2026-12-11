import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';

const app = fileURLToPath(new URL('../', import.meta.url));
const sources = resolve(app, '../03-Recursos');
const media = join(app, 'public/media');
mkdirSync(join(media, 'frames'), { recursive: true });
const video = join(sources, 'duo-opening.mp4');
const sheet = readdirSync(sources).find(name => name.startsWith('Hoja de vistas') && name.endsWith('.png'));
if (!sheet) throw new Error('Falta la hoja de vistas en 03-Recursos.');

function webp(input, name, filter, quality, options = [], sequence = false) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...options, '-i', input,
    '-an', '-vf', filter, ...(sequence ? [] : ['-frames:v', '1']),
    '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '5',
    ...(sequence ? ['-fps_mode', 'vfr', '-start_number', '0'] : []), join(media, name)], { stdio: 'inherit' });
}

webp(video, 'hero.webp', 'crop=1250:1080,scale=1150:-2', 89, ['-ss', '1.83']);
webp(join(sources, 'duo-close.png'), 'closed.webp', 'crop=1100:940,scale=760:-2', 86);
webp(video, 'open.webp', 'crop=1400:1080,scale=960:-2', 87, ['-ss', '8.8']);
webp(join(sources, sheet), 'back.webp', 'crop=550:450:565:18', 88);
webp(join(sources, sheet), 'profile.webp', 'crop=460:450:1125:18', 88);

execFileSync('python', [join(app, 'scripts/silueta.py'), join(sources, 'duo-close.png'), join(media, 'silueta.webp')]);
execFileSync('python', [join(app, 'scripts/silueta.py'), join(sources, sheet), join(media, 'trasera.webp'), 'trasera']);
webp(join(sources, 'duo-open.jpg'), 'pantalla.webp', 'crop=iw*0.51:ih*0.69:iw*0.245:ih*0.14,scale=820:-2', 91);
webp(join(sources, 'Storyboard-vert.png'), 'camara.webp', 'crop=445:265:24:845', 92);
webp(join(sources, 'Storyboard-vert.png'), 'bisagra.webp', 'crop=257:390:491:840', 92);

const usesVideo = join(media, 'uses-video.mp4');
execFileSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-ss', '16',
  '-i', join(sources, 'Introducing-the-new-iPhone-Duo.mp4'),
  '-t', '22', '-an',
  '-vf', 'fps=24,crop=640:450:320:125',
  '-c:v', 'libx264', '-preset', 'medium', '-tune', 'fastdecode', '-crf', '23',
  '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-bf', '0', '-g', '2',
  '-keyint_min', '2', '-sc_threshold', '0', '-movflags', '+faststart',
  usesVideo
], { stdio: 'inherit' });
webp(usesVideo, 'uses-poster.webp', 'scale=640:-2', 88, ['-ss', '0.3']);
mkdirSync(join(media, 'uses-frames'), { recursive: true });
webp(usesVideo, 'uses-frames/use-%03d.webp', 'fps=6,scale=640:450', 78, [], true);
const useFrameNames = readdirSync(join(media, 'uses-frames')).filter(name => /^use-\d{3}\.webp$/.test(name)).sort();
writeFileSync(join(app, 'uses-frames.json'), JSON.stringify({ count: useFrameNames.length, width: 640, height: 450 }) + '\n');

// Conserva la cadencia nativa en la bisagra y espacia el lento acercamiento final.
const select = "select='eq(n,0)+between(n,19,93)+gte(n,96)*not(mod(n,8))+eq(n,214)',crop=1400:1080,scale=840:648";
webp(video, 'frames/duo-%03d.webp', select, 76, [], true);
const names = readdirSync(join(media, 'frames')).filter(name => /^duo-\d{3}\.webp$/.test(name)).sort();
if (names.length !== 92) throw new Error('Se esperaban 92 fotogramas. Revisa la secuencia.');
writeFileSync(join(app, 'frames.json'), JSON.stringify({ count: names.length, width: 840, height: 648 }) + '\n');
const fonts = join(media, 'fonts');
mkdirSync(fonts, { recursive: true });
copyFileSync(join(sources, 'fuentes/space-grotesk/SpaceGrotesk[wght].ttf'), join(fonts, 'space-grotesk.ttf'));
copyFileSync(join(sources, 'fuentes/space-grotesk/OFL.txt'), join(fonts, 'OFL.txt'));
console.log(names.length + ' fotogramas WebP y vistas listos.');
