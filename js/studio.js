// The room, the timetable and the prices. No page code, so the tests can run it directly.
import { pick, iso, addDays } from './kit.js';
export const M = 44; // pixels per metre on the plan
export const MIRROR_Y = 20, WINDOW_X = 12, COACH = [195, 62];
const COL = [66, 146, 244, 324];
export const SPOTS = [...COL.map((x, i) => ({ id: i + 1, kind: 'bed', x, y: 150 })), ...COL.map((x, i) => ({ id: i + 5, kind: 'bed', x, y: 266 })), ...COL.map((x, i) => ({ id: i + 9, kind: 'mat', x, y: 370 }))];
export const spot = (id) => SPOTS.find((s) => s.id === id);
/** What you would notice from this spot: how far off straight the mirror view of the coach is, and metres to the window and the coach. */
export function sense(s) { const head = s.y - (s.kind === 'bed' ? 50 : 36); return { angle: Math.round(Math.abs(Math.atan2(s.x - COACH[0], head - MIRROR_Y)) * 57.2958), window: (s.x - 18 - WINDOW_X) / M, coach: Math.hypot(s.x - COACH[0], head - COACH[1]) / M }; }
export const FOCUS = {
  core: { zh: '核心塑形', en: 'Core Sculpt', level: 2, coach: 'lin', about: ['腹、背、臀，动作慢，控制多', 'Abs, back and glutes, slow and controlled'] },
  mobility: { zh: '舒展灵活', en: 'Mobility', level: 1, coach: 'noa', about: ['打开肩和髋，久坐的人很需要', 'Opens hips and shoulders after a day at a desk'] },
  hiit: { zh: '燃脂冲刺', en: 'HIIT Burn', level: 3, coach: 'zhou', about: ['跳板加间歇，出一身汗', 'Jump board intervals, expect to sweat'] },
};
export const COACHES = {
  lin: { zh: '林澈', en: 'Lin Che', tags: [['口令清楚', 'Clear cues'], ['慢，但很酸', 'Slow burn'], ['会帮你调整', 'Adjusts your form']] },
  noa: { zh: '诺亚', en: 'Noa', tags: [['新手放心来', 'Good for beginners'], ['音乐很轻', 'Quiet music'], ['带过孕期课', 'Taught prenatal']] },
  zhou: { zh: '大周', en: 'Da Zhou', tags: [['节奏快', 'Fast pace'], ['记得住每个人', 'Remembers names'], ['最后留够拉伸', 'Proper cool-down']] },
};
const PLAN = [['07:30', 'mobility'], ['10:00', 'core'], ['12:30', 'hiit'], ['18:30', 'core'], ['20:00', 'mobility']], SWAP = { core: 'hiit', hiit: 'mobility', mobility: 'core' };
export const classesOn = (date) => PLAN.map(([time, f], i) => { const focus = pick(date + i + 'f') > 0.6 ? SWAP[f] : f; return { key: `${date} ${time}`, date, time, focus, coach: FOCUS[focus].coach, evening: time > '17:00' }; });
export const classOf = (key) => classesOn(key.slice(0, 10)).find((c) => c.key === key);
export const dates = () => Array.from({ length: 7 }, (_, i) => iso(addDays(i + 1)));
export const PRICE = { one: 198, pack: 1580, packSize: 10 };
export const NOTES = [['back', '腰椎注意', 'Lower back'], ['pregnant', '孕期', 'Pregnant'], ['postnatal', '产后恢复', 'Postnatal'], ['knee', '膝盖有伤', 'Knee injury'], ['first', '第一次上课', 'First class']];
const NAMES = ['桃子', 'Mia', '阿宁', '小鹿', 'Joey', '可可', '一一', '老陆', 'Ivy', '安安', '麦子', 'Tess', '夏夏', '团子', 'Leo', '青青'];
/** The people already in a class. Invented, and the same every time you look. */
export function regulars(key) { const start = Math.floor(pick(key) * NAMES.length), rate = 0.42 + pick(key + 'r') * 0.3; let n = 0; return SPOTS.filter((s) => pick(key + s.id) < rate).slice(0, 10).map((s) => { const r = pick(key + s.id + 'n'); return { spot: s.id, name: NAMES[(start + n++) % NAMES.length], notes: r < 0.13 ? ['back'] : r < 0.2 ? ['pregnant'] : r < 0.28 ? ['postnatal'] : r < 0.36 ? ['knee'] : r < 0.44 ? ['first'] : [] }; }); }
/** Everyone in a class. `out` lists regulars who gave their spot up, so the waiting list can move in. */
export const roster = (key, booked = [], out = {}) => [...regulars(key).filter((p) => !out[key]?.includes(p.spot)), ...booked.filter((b) => b.key === key)].sort((a, b) => a.spot - b.spot);
export const isFree = (key, id, booked = [], out = {}) => !roster(key, booked, out).some((p) => p.spot === id);
// Reformer springs. Heavier is not harder: a light carriage makes your core work to stay steady.
export const SPRINGS = [{ id: 'a', c: '#d23b3b', kg: 11.5, zh: '红', en: 'Red' }, { id: 'b', c: '#d23b3b', kg: 11.5, zh: '红', en: 'Red' }, { id: 'c', c: '#3a72c9', kg: 7, zh: '蓝', en: 'Blue' }, { id: 'd', c: '#f0c22e', kg: 3.5, zh: '黄', en: 'Yellow' }];
export function feel(on) { const kg = SPRINGS.filter((s) => on.includes(s.id)).reduce((n, s) => n + s.kg, 0); return { kg, travel: kg ? Math.max(.18, 1 - kg / 40) : 0, say: !kg ? ['先挂一根弹簧，床才推得动', 'Hook on a spring before you push'] : kg <= 7 ? ['很轻，床会晃，核心要一直收住', 'Very light. The carriage wobbles, so your core never rests'] : kg <= 15 ? ['适合手臂和舒展，动作可以慢慢来', 'Good for arms and stretching, slow and easy'] : kg <= 24 ? ['大多数腿部动作用这个重量', 'What most leg work uses'] : ['推起来很沉，跳板课会用到', 'A heavy push, used in jump board classes'] }; }
