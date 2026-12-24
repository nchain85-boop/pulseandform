import { Q, $, esc, t, langSwitch, createStore, parse, weekday, dayMonth, dateLabel, yuan, toast, paint } from './kit.js';
import { FOCUS, COACHES, NOTES, PRICE, SPOTS, classesOn, classOf, dates, roster, isFree, sense, spot } from './studio.js';
import { planSvg, POSE } from './plan.js';

function seed() {
  const D = dates(), k = `${D[1]} 10:00`, s = { key: k, spot: null, evening: false, focus: 'all', pay: 'one', notes: [], name: '', booked: [], in: {}, mine: null };
  if (Q.get('ns') === 'slides') { const id = SPOTS.find((x) => x.id > 1 && isFree(k, x.id)).id; s.booked.push({ key: k, spot: id, name: '小禾', notes: ['back'], pay: 'one', me: true }); s.spot = SPOTS.find((x) => x.id > id && isFree(k, x.id)).id; }
  return s;
}
const store = createStore('pulseform', seed), get = store.get;
if (Q.has('d')) { try { const d = JSON.parse(Q.get('d')), S = get(); if (d.time) { const day = d.day ?? 1; S.key = `${dates()[day]} ${d.time}`; S.evening = d.time > '17:00'; } Object.assign(S, d); if (d.free) S.spot = SPOTS.filter((x) => isFree(S.key, x.id))[d.free - 1]?.id; } catch { /* ignore a broken link */ } }
let sheet = false, done = null, ownKey = null;
const lab = (o) => t(o.zh, o.en), spotName = (s) => t(`${s.id} 号${s.kind === 'bed' ? '床' : '垫'}`, `${s.kind === 'bed' ? 'Reformer' : 'Mat'} ${s.id}`), metres = (n) => t(`${n.toFixed(1)} 米`, `${n.toFixed(1)} m`);
const level = (n) => `<span class="level" role="img" aria-label="${t('强度', 'Intensity')} ${n} / 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

function customer() {
  const S = get(), c = classOf(S.key), day = classesOn(c.date), list = day.filter((x) => S.focus === 'all' || x.focus === S.focus), people = roster(S.key, S.booked), taken = people.map((p) => p.spot), s = S.spot && !taken.includes(S.spot) ? spot(S.spot) : null, q = s && sense(s), co = COACHES[c.coach], F = FOCUS[c.focus];
  return `<div class="filters row" data-scroll="f" role="group" aria-label="${t('想练什么', 'Focus')}">${[['all', { zh: '全部', en: 'All' }], ...Object.entries(FOCUS)].map(([k, f]) => `<button type="button" data-focus="${k}" data-k="f${k}" aria-pressed="${S.focus === k}">${lab(f)}${f.level ? level(f.level) : ''}</button>`).join('')}</div>
  <div class="week" role="group" aria-label="${t('日期', 'Day')}">${dates().map((d) => `<button type="button" data-date="${d}" data-k="d${d}" aria-pressed="${d === c.date}" aria-label="${dateLabel(d)}"><span>${weekday(parse(d)).replace('周', '')}</span><b>${parse(d).getDate()}</b></button>`).join('')}</div>
  <div class="times row" data-scroll="t" role="group" aria-label="${t('课程', 'Classes')}">${list.length ? list.map((x) => { const left = SPOTS.length - roster(x.key, S.booked).length; return `<button type="button" data-class="${x.key}" data-k="c${x.key}" aria-pressed="${x.key === S.key}"><b>${x.time}</b>${lab(FOCUS[x.focus])}<small>${t(`剩 ${left} 个位`, `${left} left`)}</small></button>`; }).join('') : `<p>${t('这天没有这类课，换一天看看。', 'No classes like this today. Try another day.')}</p>`}</div>
  <div class="room">${planSvg({ taken, mine: s?.id ?? null, evening: S.evening, label: t('教室平面图，点一个空位', 'Studio plan. Tap a free spot'), t })}<button type="button" class="light" data-act="light" data-k="light" aria-pressed="${S.evening}"><i></i>${S.evening ? t('夜晚灯光', 'Evening') : t('白天日光', 'Daylight')}</button></div>
  ${s ? `<dl class="sense"><div><dt>${t('看镜子', 'Mirror')}</dt><dd>${q.angle < 12 ? t('正对着', 'Straight on') : t(`偏 ${q.angle}°`, `${q.angle}° off`)}</dd></div><div><dt>${t('离窗', 'Window')}</dt><dd>${metres(q.window)}</dd></div><div><dt>${t('离教练', 'Coach')}</dt><dd>${metres(q.coach)}</dd></div></dl>` : `<p class="hint">${t('点一个空位，看看从那里能看到什么。', 'Tap a free spot to see what it is like from there.')}</p>`}
  <section class="coachcard">${POSE[c.focus]}<div><h2>${t(`${co.zh}的${F.zh}`, `${F.en} with ${co.en}`)}</h2><p>${t(...F.about)}</p><ul>${co.tags.map((x) => `<li>${t(...x)}</li>`).join('')}</ul></div></section>
  <div class="pay" role="group" aria-label="${t('怎么付', 'How to pay')}"><button type="button" data-pay="one" data-k="p1" aria-pressed="${S.pay === 'one'}">${t('单次', 'Drop-in')}<b>${yuan(PRICE.one)}</b></button><button type="button" data-pay="pack" data-k="p2" aria-pressed="${S.pay === 'pack'}">${t('10 次卡', '10 classes')}<b>${yuan(PRICE.pack)}</b><small>${t(`每次 ${yuan(PRICE.pack / 10)}`, `${yuan(PRICE.pack / 10)} each`)}</small></button></div>
  <p class="made">${t('呼吸律动是虚构的工作室，预约是演示。', 'Pulse & Form is invented, and booking is a demo.')} <button type="button" data-act="reset">${t('重新开始', 'Start again')}</button></p>
  <div class="dock"><button type="button" class="lock ${s ? '' : 'none'}" data-act="lock" data-k="lock">${s ? `<span>${t(`锁定 ${spotName(s)}`, `Lock in ${spotName(s).toLowerCase()}`)}</span><b>${yuan(PRICE[S.pay])}</b>` : `<span>${t('先选一个位置', 'Pick a spot first')}</span>`}</button></div>
  ${sheet && s ? confirmSheet(S, c, s) : ''}${done ? doneSheet(S) : ''}`;
}
const confirmSheet = (S, c, s) => `<div class="veil" data-act="close"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${t('确认预约', 'Confirm booking')}"><h2>${spotName(s)}</h2><p>${dateLabel(c.date)} ${c.time}${t('，', ', ')}${lab(FOCUS[c.focus])}</p><h3>${t('有什么想让教练知道的？', 'Anything your coach should know?')}</h3><div class="notes">${NOTES.map(([k, zh, en]) => `<button type="button" data-note="${k}" data-k="n${k}" aria-pressed="${S.notes.includes(k)}">${t(zh, en)}</button>`).join('')}</div><label>${t('怎么称呼你', 'What should we call you?')}<input id="name" maxlength="10" value="${esc(S.name)}" data-k="name" autocomplete="off" placeholder="${t('昵称就行', 'A nickname is fine')}"></label><button type="button" class="lock" data-act="book" data-k="book"><span>${t('确认预约', 'Confirm booking')}</span><b>${yuan(PRICE[S.pay])}</b></button><button type="button" class="plain" data-act="close">${t('再看看', 'Keep looking')}</button></section>`;
function doneSheet(S) {
  const b = S.booked.find((x) => x.id === done); if (!b) return ''; const c = classOf(b.key), s = spot(b.spot), inn = S.in[b.key]?.includes(b.spot);
  return `<section class="done" role="dialog" aria-modal="true" aria-label="${t('预约成功', 'Booked')}"><div class="zoom">${planSvg({ taken: roster(b.key, S.booked).map((p) => p.spot), mine: s.id, evening: c.evening, press: false, view: `${Math.min(200, Math.max(0, s.x - 95))} ${Math.min(214, Math.max(0, s.y - 105))} 190 210`, t })}</div><h2>${t('位置是你的了', 'It’s yours')}</h2><p class="when">${spotName(s)}<br>${dateLabel(c.date)} ${c.time}</p><p>${inn ? t('教练已经给你签到了，上课愉快。', 'Your coach has checked you in. Enjoy the class.') : t('提前 10 分钟到，带防滑袜。', 'Come 10 minutes early and bring grip socks.')}</p><button type="button" class="lock" data-act="again" data-k="again"><span>${t('再约一节', 'Book another')}</span></button><button type="button" class="plain switch" data-view="owner">${t('看看店里收到什么', 'See what the studio receives')}</button></section>`;
}

function owner() {
  const S = get(), key = ownKey ?? S.booked.at(-1)?.key ?? S.key, c = classOf(key), P = roster(key, S.booked), inn = S.in[key] ?? [], care = P.filter((p) => p.notes.some((n) => n !== 'first')), pct = Math.round(P.length / SPOTS.length * 100);
  return `<div class="desk"><div class="tabs row" data-scroll="ot" role="group" aria-label="${dateLabel(c.date)}">${classesOn(c.date).map((x) => `<button type="button" data-own="${x.key}" data-k="ow${x.key}" aria-pressed="${x.key === key}">${x.time}<small>${lab(FOCUS[x.focus])}</small></button>`).join('')}</div>
  <h1>${dateLabel(c.date)} ${c.time}</h1><p class="who">${t(`${COACHES[c.coach].zh}带${FOCUS[c.focus].zh}`, `${FOCUS[c.focus].en} with ${COACHES[c.coach].en}`)}</p>
  <div class="fill" role="img" aria-label="${t('上座率', 'Filled')} ${pct}%"><b>${pct}%</b><div>${SPOTS.map((s) => `<i class="${inn.includes(s.id) ? 'in' : P.some((p) => p.spot === s.id) ? 'on' : ''}"></i>`).join('')}</div><span>${t(`${P.length} / ${SPOTS.length} 位，${inn.length} 人已到`, `${P.length} of ${SPOTS.length} booked, ${inn.length} here`)}</span></div>
  <div class="split"><div class="map">${planSvg({ taken: P.map((p) => p.spot), names: Object.fromEntries(P.map((p) => [p.spot, esc(p.name)])), done: inn, press: false, evening: c.evening, label: t('谁在哪个位置', 'Who is where'), t })}</div>
  <div>${care.length ? `<p class="care">${t(`上课前先看一眼：${care.length} 位需要调整动作`, `Before class: ${care.length} ${care.length === 1 ? 'person needs' : 'people need'} changes`)}</p>` : ''}
  <ul class="list">${P.map((p) => `<li class="${inn.includes(p.spot) ? 'in' : ''}"><b class="no">${p.spot}</b><div><strong>${esc(p.name)}</strong>${p.me ? `<em>${t('刚约的', 'New')}</em>` : ''}${p.notes.map((n) => { const x = NOTES.find((y) => y[0] === n); return `<span class="${n === 'first' ? 'soft' : 'alert'}">${t(x[1], x[2])}</span>`; }).join('')}</div><button type="button" role="switch" aria-checked="${inn.includes(p.spot)}" data-in="${p.spot}" data-key="${key}" data-k="in${p.spot}" aria-label="${esc(p.name)} ${t('签到', 'check in')}">${inn.includes(p.spot) ? t('已到', 'Here') : t('签到', 'Check in')}</button></li>`).join('')}</ul></div></div></div>`;
}

const app = $('#app'); app.innerHTML = '<header id="top"></header><main id="cust"></main><section id="own"></section>';
const view = () => (location.hash === '#owner' ? 'owner' : 'customer');
function draw() {
  const r = document.documentElement; r.dataset.view = view(); r.dataset.light = get().evening ? 'eve' : 'day'; document.title = t('呼吸律动', 'Pulse & Form');
  paint($('#top'), `<a href="#" class="brand"><svg viewBox="0 0 44 24" aria-hidden="true"><path d="M2 14C8 14 9 4 14 4S19 20 24 20S30 9 34 9S38 13 42 13"/></svg>${t('呼吸律动', 'Pulse & Form')}</a>${langSwitch()}<button type="button" class="sides" data-view="${view() === 'owner' ? 'customer' : 'owner'}" data-k="side">${view() === 'owner' ? t('顾客端', 'Customer') : t('店主端', 'Studio')}</button>`);
  paint($('#cust'), customer()); paint($('#own'), owner());
}
store.on(draw); addEventListener('lang', draw); addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
const choose = (S, key) => { S.key = key; S.evening = classOf(key).evening; if (S.spot && !isFree(key, S.spot, S.booked)) S.spot = null; };
const tap = (el) => {
  const s = el.dataset, S = get();
  if (s.spot) { const id = +s.spot; if (!isFree(S.key, id, S.booked)) { toast(t('这个位置有人了，换一个吧', 'That spot is taken. Try another')); return; } store.set((S) => { S.spot = S.spot === id ? null : id; }); }
  else if (s.focus) store.set((S) => { S.focus = s.focus; const c = classOf(S.key); if (s.focus !== 'all' && c.focus !== s.focus) { const n = classesOn(c.date).find((x) => x.focus === s.focus) ?? dates().flatMap(classesOn).find((x) => x.focus === s.focus); if (n) choose(S, n.key); } });
  else if (s.date) store.set((S) => { const day = classesOn(s.date), f = day.find((x) => S.focus === 'all' || x.focus === S.focus) ?? day[0]; choose(S, f.key); });
  else if (s.class) store.set((S) => choose(S, s.class)); else if (s.act === 'light') store.set((S) => { S.evening = !S.evening; }); else if (s.pay) store.set((S) => { S.pay = s.pay; });
  else if (s.note) store.set((S) => { S.notes = S.notes.includes(s.note) ? S.notes.filter((x) => x !== s.note) : [...S.notes, s.note]; });
  else if (s.act === 'lock') { if (!S.spot) { toast(t('先在图上点一个空位', 'Tap a free spot on the plan first')); return; } sheet = true; draw(); $('.sheet h2')?.scrollIntoView({ block: 'nearest' }); $('[data-k=book]')?.focus({ preventScroll: true }); }
  else if (s.act === 'close') { sheet = false; draw(); $('[data-k=lock]')?.focus({ preventScroll: true }); }
  else if (s.act === 'book') { if (!S.name.trim()) { toast(t('写个称呼，教练好叫你', 'Add a name so your coach can greet you')); $('#name').focus(); return; } const id = 'b' + Date.now(); done = id; sheet = false; ownKey = S.key; store.set((S) => { S.booked.push({ id, key: S.key, spot: S.spot, name: S.name.trim(), notes: [...S.notes], pay: S.pay, me: true }); S.spot = null; }); $('[data-k=again]')?.focus({ preventScroll: true }); }
  else if (s.act === 'again') { done = null; draw(); scrollTo(0, 0); } else if (s.act === 'reset') { done = null; ownKey = null; store.reset(); scrollTo(0, 0); }
  else if (s.view) { location.hash = s.view === 'owner' ? 'owner' : ''; } else if (s.own) { ownKey = s.own; draw(); }
  else if (s.in) store.set((S) => { const l = S.in[s.key] ?? [], id = +s.in; S.in[s.key] = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; });
};
app.addEventListener('click', (e) => { const b = e.target.closest('button, [data-spot], .veil'); if (b) tap(b); });
app.addEventListener('keydown', (e) => { if (['Enter', ' '].includes(e.key) && e.target.dataset?.spot) { e.preventDefault(); tap(e.target); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet) tap({ dataset: { act: 'close' } }); });
app.addEventListener('input', (e) => { if (e.target.id === 'name') get().name = e.target.value; });
draw();
