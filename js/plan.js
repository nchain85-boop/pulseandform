// The studio from above, and the line figures.
import { SPOTS, COACH, MIRROR_Y, WINDOW_X, sense, spot } from './studio.js';
const bed = `<rect class="frame" x="-19" y="-52" width="38" height="104" rx="9"/><path class="rail" d="M-12 -44V44M12 -44V44"/><path class="spring" d="M-7 -44l3 4-3 4 3 4-3 4M0 -44l3 4-3 4 3 4-3 4M7 -44l3 4-3 4 3 4-3 4"/><rect class="pad" x="-15" y="-22" width="30" height="56" rx="7"/><path class="rest" d="M-10 -14h6M4 -14h6"/><path class="bar" d="M-19 -40h38"/>`;
const mat = '<rect class="pad" x="-17" y="-39" width="34" height="78" rx="6"/><path class="rail" d="M-17 -30h34"/>';
export function planSvg({ taken = [], mine = null, evening = false, names = {}, done = [], view = '0 0 390 424', label = '', press = true, t = (z) => z, focus = null }) {
  const s = mine ? spot(mine) : null, q = s && sense(s), head = s && s.y - (s.kind === 'bed' ? 50 : 36);
  return `<svg class="plan ${evening ? 'eve' : 'day'}" viewBox="${view}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="${label}">
  <defs><linearGradient id="sun" x1="0" x2="1"><stop stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></linearGradient><radialGradient id="lamp"><stop stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
  <rect class="floor" x="-200" y="-100" width="800" height="700"/><path class="board" d="${Array.from({ length: 17 }, (_, i) => `M${i * 24 + 3} 20V424`).join('')}"/>
  ${evening ? [[66, 200], [195, 110], [324, 200], [146, 350], [244, 350]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="92" ry="80" fill="url(#lamp)"/>`).join('') : [96, 176, 256].map((y) => `<path d="M12 ${y}L250 ${y + 74}V${y + 138}L12 ${y + 58}Z" fill="url(#sun)"/>`).join('')}
  <path class="wall" d="M12 424V20H378V424"/><path class="mirror" d="M52 ${MIRROR_Y}H338"/>${[96, 176, 256].map((y) => `<path class="glass" d="M${WINDOW_X} ${y}v58"/>`).join('')}
  <text class="lbl" x="58" y="42">${t('镜子', 'Mirror')}</text><text class="lbl" transform="translate(30 88)">${t('窗', 'Window')}</text>
  <g class="coach" transform="translate(${COACH})"><rect x="-34" y="-17" width="68" height="34" rx="17"/><text y="5">${t('教练', 'Coach')}</text></g>
  ${s && press ? `<g class="sight"><path d="M${s.x} ${head}L${COACH[0]} ${COACH[1] + 17}"/><path d="M${s.x - 20} ${s.y + 6}H${WINDOW_X + 4}"/></g>` : ''}
  ${SPOTS.map((p) => { const T = taken.includes(p.id), m = p.id === mine, st = m ? 'mine' : T ? 'taken' : 'open', nm = names[p.id]; return `<g class="spot ${st}${done.includes(p.id) ? ' done' : ''}" transform="translate(${p.x} ${p.y})" ${press ? `role="button" tabindex="${T && !m ? -1 : 0}" data-spot="${p.id}" data-k="sp${p.id}" aria-pressed="${m}" aria-disabled="${T && !m}" aria-label="${p.id}${t(p.kind === 'bed' ? '号床' : '号垫', p.kind === 'bed' ? ', reformer' : ', mat')}${T && !m ? t('，有人了', ', taken') : ''}"` : ''}>${p.kind === 'bed' ? bed : mat}${nm ? `<text class="nm" y="${p.kind === 'bed' ? 12 : 6}">${nm}</text>` : `<text y="${p.kind === 'bed' ? 13 : 7}">${p.id}</text>`}</g>`; }).join('')}</svg>`;
}
// Thick-line bodies, one per kind of class. Head is a dot, limbs are single strokes.
const pose = (head, d) => `<svg class="pose" viewBox="0 0 120 80" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${head[0]}" cy="${head[1]}" r="8" fill="currentColor"/></svg>`;
export const POSE = { core: pose([29, 14], 'M37 28L57 66L104 22M39 34L80 30'), mobility: pose([63, 18], 'M50 66C40 50 44 34 56 30M54 34C66 26 82 30 94 44M50 66H92C100 66 98 56 88 56M46 46L26 66'), hiit: pose([18, 30], 'M28 38L70 48L108 66M32 40L32 68M70 48L56 66L68 68') };
