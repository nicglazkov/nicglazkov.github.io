// Dithered band from the old site (Paper Shaders 0.0.81, Apache-2.0, bundled in paper-dither.min.js).
// If WebGL is unavailable the CSS hairline pattern stays. With data-follow, the band speeds up with the filmstrip.
import { ShaderMount, ditheringFragmentShader, getShaderColorFromString, ShaderFitOptions, defaultObjectSizing as s }
  from './paper-dither.min.js';

const band = document.querySelector('.band');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = 0.18;
let mount = null;

function start() {
  if (!band) return;
  const holder = band.querySelector('.mount');
  if (mount) { mount.dispose(); mount = null; holder.replaceChildren(); }
  const front = getComputedStyle(document.documentElement).getPropertyValue('--dither').trim();
  try {
    mount = new ShaderMount(holder, ditheringFragmentShader, {
      u_colorBack: getShaderColorFromString('rgba(0,0,0,0)'),
      u_colorFront: getShaderColorFromString(front),
      u_shape: 2, u_type: 4, u_pxSize: 3,
      u_fit: ShaderFitOptions[s.fit], u_scale: 1.4, u_rotation: 0, u_offsetX: 0, u_offsetY: 0,
      u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
    }, undefined, still ? 0 : BASE);
    band.classList.add('on');
  } catch (e) { band.classList.remove('on'); }
}
start();
new MutationObserver(start).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// follow the filmstrip: drift speed is about 38 px/s, a fling is up to 3200
const film = band && band.hasAttribute('data-follow') && !still ? document.getElementById('ff') : null;
if (film) {
  let cur = BASE;
  (function tick() {
    const v = Math.abs(film.filmV || 0);
    const goal = v < 1 ? 0.04 : BASE * Math.min(6, Math.max(1, v / 38));
    cur += (goal - cur) * 0.08;
    if (mount) mount.setSpeed(cur);
    requestAnimationFrame(tick);
  })();
}
